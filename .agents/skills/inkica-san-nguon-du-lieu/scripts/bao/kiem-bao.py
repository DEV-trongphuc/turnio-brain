#!/usr/bin/env python3
"""Mở kiểm RSS, logo, robots.txt cho từng nguồn. Ghi từng dòng (JSONL), chạy lại được.
Dùng: [THREADS=14] python kiem-bao.py ket-qua.jsonl ung-vien.json hoặc danh-sach.txt
Tệp .txt: mỗi dòng "tên | nước | ngôn ngữ | loại | trang chủ | RSS nếu biết"
Cần: requests beautifulsoup4 lxml pillow"""
import sys, re, json, io, os, threading, time
from concurrent.futures import ThreadPoolExecutor, as_completed
from urllib.parse import urljoin, urlparse
from email.utils import parsedate_to_datetime
from datetime import datetime, timezone
import requests
from bs4 import BeautifulSoup
try:
    from PIL import Image
except Exception:
    Image = None

UA = "Mozilla/5.0 (compatible; FeedReader/1.0)"  # tên chung, không giả trình duyệt
HDR = {"User-Agent": UA, "Accept": "*/*", "Accept-Language": "en,*;q=0.5"}
TO = (10, 15)
MAXB = 700_000
AI_BOTS = ["GPTBot", "ClaudeBot", "CCBot", "Google-Extended", "anthropic-ai", "PerplexityBot", "Bytespider"]
lock = threading.Lock()


def get(url, maxb=MAXB):
    try:
        r = requests.get(url, headers=HDR, timeout=TO, stream=True, allow_redirects=True)
        buf = b""
        t0 = time.time()
        for chunk in r.iter_content(32768):
            buf += chunk
            if len(buf) >= maxb or time.time() - t0 > 25:
                break
        r.close()
        return r.status_code, r.url, r.headers.get("content-type", ""), buf
    except Exception as e:
        return 0, url, type(e).__name__, b""


def parse_dates(text):
    best = None
    for m in re.finditer(r"<(?:pubDate|updated|published|dc:date|lastmod|news:publication_date)[^>]*>\s*(?:<!\[CDATA\[)?([^<\]]+)", text[:400_000]):
        s = m.group(1).strip()
        d = None
        try:
            d = parsedate_to_datetime(s)
        except Exception:
            try:
                d = datetime.fromisoformat(s.replace("Z", "+00:00"))
            except Exception:
                d = None
        if d:
            if d.tzinfo is None:
                d = d.replace(tzinfo=timezone.utc)
            if best is None or d > best:
                best = d
    return best.astimezone(timezone.utc).isoformat(timespec="minutes") if best else ""


def check_feed(url):
    if url.startswith("http://"):
        r = check_feed("https://" + url[7:])
        if r:
            return r
    st, final, ct, body = get(url)
    if st != 200 or not body:
        return None
    text = body.decode("utf-8", "replace")
    head = text[:3000].lower()
    kind = None
    if "<rss" in head or "<rdf:rdf" in head:
        kind, n = "rss", len(re.findall(r"<item[\s>]", text))
    elif "<feed" in head:
        kind, n = "atom", len(re.findall(r"<entry[\s>]", text))
    elif "<urlset" in head:
        kind, n = "sitemap", len(re.findall(r"<url[\s>]", text))
    elif "<sitemapindex" in head:
        kind, n = "sitemapindex", len(re.findall(r"<sitemap[\s>]", text))
    if not kind or n < 1:
        return None
    return {"url": final if final.startswith("https://") else url, "kind": kind, "items": n, "newest": parse_dates(text)}


def icon_ok(url):
    st, final, ct, body = get(url, 400_000)
    if st != 200 or len(body) < 100:
        return None
    low = body[:600].lower()
    if b"<svg" in low or "svg" in ct:
        if b"<svg" in body[:4000].lower():
            return {"url": final, "w": 0, "h": 0, "fmt": "svg"}
        return None
    if b"<html" in low or b"<!doctype" in low:
        return None
    if Image is None:
        return {"url": final, "w": -1, "h": -1, "fmt": "?"}
    try:
        im = Image.open(io.BytesIO(body))
        w, h = im.size
        if im.format == "ICO":
            sizes = im.info.get("sizes") or {(w, h)}
            w, h = max(sizes)
        return {"url": final, "w": w, "h": h, "fmt": (im.format or "").lower()}
    except Exception:
        return None


def size_of(tag):
    m = re.search(r"(\d+)x(\d+)", tag.get("sizes", "") or tag.get("href", ""))
    return int(m.group(1)) if m else 0


def find_logo(home, soup):
    cands = []
    if soup:
        for l in soup.find_all("link"):
            rel = " ".join(l.get("rel") or []).lower()
            href = l.get("href")
            if not href or href.startswith("data:"):
                continue
            u = urljoin(home, href)
            if "apple-touch-icon" in rel:
                cands.append((1000 + size_of(l), u))
            elif "icon" in rel and "mask" not in rel:
                svg = u.lower().split("?")[0].endswith(".svg")
                cands.append(((900 if svg else 0) + size_of(l), u))
    cands.sort(key=lambda x: -x[0])
    seen, tried = set(), 0
    best = None
    base = "{0.scheme}://{0.netloc}".format(urlparse(home))
    for _, u in cands + [(0, base + "/apple-touch-icon.png"), (0, base + "/favicon.ico")]:
        if u in seen or tried >= 6:
            continue
        seen.add(u); tried += 1
        r = icon_ok(u)
        if not r or not r["url"].startswith("https://"):
            continue
        if r["fmt"] == "svg" or (min(r["w"], r["h"]) >= 64 and abs(r["w"] - r["h"]) <= max(r["w"], r["h"]) * 0.1):
            return r
        if best is None or r["w"] > best["w"]:
            best = r
    if best:
        best["small_or_not_square"] = True
    return best


def robots(base):
    st, final, ct, body = get(base + "/robots.txt", 300_000)
    out = {"status": st, "url": base + "/robots.txt", "block_all": False, "ai_blocked": [], "sitemaps": []}
    if st != 200 or b"<html" in body[:500].lower():
        return out
    agents, groups, last_was_agent = [], {}, False
    for line in body.decode("utf-8", "replace").splitlines():
        line = line.split("#")[0].strip()
        if ":" not in line:
            continue
        k, v = [x.strip() for x in line.split(":", 1)]
        k = k.lower()
        if k == "user-agent":
            if not last_was_agent:
                agents = []
            agents.append(v.lower()); last_was_agent = True
            groups.setdefault(v.lower(), [])
        else:
            last_was_agent = False
            if k == "disallow":
                for a in agents:
                    groups.setdefault(a, []).append(v)
            elif k == "sitemap":
                out["sitemaps"].append(v)
    out["block_all"] = "/" in groups.get("*", [])
    out["ai_blocked"] = [b for b in AI_BOTS if "/" in groups.get(b.lower(), [])]
    return out


def process(src):
    home = src["home"]
    res = dict(src)
    st, final, ct, body = get(home)
    res["home_status"] = st if st else ct
    res["home_final"] = final
    soup = None
    if st == 200 and body:
        try:
            soup = BeautifulSoup(body, "lxml")
        except Exception:
            soup = None
    if soup:
        try:
            res["html_lang"] = (soup.html.get("lang") or "")[:10] if soup.html else ""
            res["title"] = (soup.title.string or "").strip()[:120] if soup.title else ""
            res["alt_feeds"] = [urljoin(final, l["href"]) for l in soup.find_all("link")
                                if l.get("href") and ("rss" in (l.get("type") or "").lower() or "atom" in (l.get("type") or "").lower())][:20]
        except Exception:
            pass
    base = "{0.scheme}://{0.netloc}".format(urlparse(final if st == 200 else home))
    rb = robots(base)
    res["robots"] = rb
    feed, src_kind = None, ""
    for u in src["rss"]:
        feed = check_feed(u)
        if feed:
            src_kind = "ung_vien"; break
    if not feed and soup:
        hrefs = []
        for l in soup.find_all("link"):
            t = (l.get("type") or "").lower()
            if ("rss" in t or "atom" in t) and l.get("href"):
                hrefs.append(urljoin(final, l["href"]))
        for u in hrefs[:3]:
            feed = check_feed(u)
            if feed:
                src_kind = "tu_trang_chu"; break
    if not feed and st == 200:
        for p in ["/feed/", "/rss", "/rss.xml", "/feed.xml", "/atom.xml", "/index.xml"]:
            feed = check_feed(home.rstrip("/") + p)
            if feed:
                src_kind = "duong_pho_bien"; break
    if not feed:
        for u in [s for s in rb["sitemaps"] if "news" in s.lower()][:2]:
            feed = check_feed(u)
            if feed:
                src_kind = "sitemap_robots"; break
    res["feed"] = feed
    res["feed_found_by"] = src_kind
    res["logo"] = find_logo(final if st == 200 else home, soup)
    res["checked_at"] = datetime.now(timezone.utc).isoformat(timespec="seconds")
    return res


def load(paths):
    out = []
    for p in paths:
        for line in open(p, encoding="utf-8"):
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            f = [x.strip() for x in line.split(" | ")]
            if len(f) == 5 and f[4].endswith(" |"):
                f[4] = f[4][:-2].strip(); f.append("")
            while len(f) < 6:
                f.append("")
            f[4] = f[4].rstrip("|").strip()
            out.append({"name": f[0], "cc": f[1], "lang": f[2], "type": f[3], "home": f[4],
                        "rss": [u for u in f[5].split(",") if u.strip()]})
    return out


if __name__ == "__main__":
    outp = sys.argv[1]
    srcs = []
    for p in sys.argv[2:]:
        srcs += json.load(open(p, encoding="utf-8")) if p.endswith(".json") else load([p])
    done = set()
    if os.path.exists(outp):
        for l in open(outp, encoding="utf-8"):
            try:
                done.add(json.loads(l)["home"])
            except Exception:
                pass
    todo = [s for s in srcs if s["home"] not in done]
    print(len(srcs), "sources,", len(todo), "to do", flush=True)
    with ThreadPoolExecutor(int(os.environ.get("THREADS", "14"))) as ex, open(outp, "a", encoding="utf-8") as fo:
        futs = {ex.submit(process, s): s for s in todo}
        for i, f in enumerate(as_completed(futs)):
            try:
                r = f.result()
            except Exception as e:
                r = dict(futs[f]); r["error"] = repr(e)
            with lock:
                fo.write(json.dumps(r, ensure_ascii=False) + "\n"); fo.flush()
            if i % 25 == 0:
                print(i, flush=True)
