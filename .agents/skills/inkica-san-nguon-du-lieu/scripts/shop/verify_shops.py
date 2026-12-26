#!/usr/bin/env python3
"""Mo kiem nhe tung shop: trang chu, robots.txt, Shopify meta.json + products.json, WooCommerce Store API, sitemap.
Toi da ~6 yeu cau moi shop, gian 0,8 giay giua hai yeu cau cung mot may chu. Gap 401/403/429/CAPTCHA thi danh dau blocked va dung.
Dung: verify_shops.py <candidates.txt> <out.jsonl> [batch]   (dong: domain|name|country|language|niche)"""
import sys, re, json, time, threading
from concurrent.futures import ThreadPoolExecutor, as_completed
from urllib.parse import urljoin, urlparse
from datetime import datetime, timezone
import requests

UA = "Mozilla/5.0 (compatible; ShopReader/1.0)"  # ten chung, khong gia trinh duyet
HDR = {"User-Agent": UA, "Accept": "text/html,application/json,*/*;q=0.8", "Accept-Language": "en,*;q=0.5"}
TO = (10, 15)
GAP = 0.8
lock = threading.Lock()
BLOCK_CODES = {401, 403, 406, 429, 451, 503}
CAPTCHA = re.compile(r"just a moment|cf-chl|captcha|attention required|access denied|px-captcha|are you a human|verify you are human|incapsula|perimeterx|datadome", re.I)


def get(url, maxb=400_000):
    time.sleep(GAP)
    try:
        r = requests.get(url, headers=HDR, timeout=TO, stream=True, allow_redirects=True)
        buf, t0 = b"", time.time()
        for chunk in r.iter_content(32768):
            buf += chunk
            if len(buf) >= maxb or time.time() - t0 > 20:
                break
        r.close()
        return r.status_code, r.url, r.headers, buf.decode("utf-8", "replace")
    except Exception as e:
        return 0, url, {"x-err": type(e).__name__}, ""


def host(u):
    return (urlparse(u).hostname or "").lower().removeprefix("www.")


def find_logo(html, base):
    pats = [
        r'"logo"\s*:\s*\{[^}]*?"url"\s*:\s*"([^"]+)"',
        r'"logo"\s*:\s*"([^"]+)"',
        r'<img[^>]+(?:class|id|alt)="[^"]*logo[^"]*"[^>]*?\ssrc="([^"]+)"',
        r'<img[^>]+\ssrc="([^"]+)"[^>]*(?:class|id|alt)="[^"]*logo[^"]*"',
        r'<img[^>]+src="([^"]*logo[^"]*)"',
        r'<link[^>]+rel="apple-touch-icon[^"]*"[^>]*href="([^"]+)"',
        r'<link[^>]+rel="(?:shortcut )?icon"[^>]*href="([^"]+)"',
        r'<meta[^>]+property="og:image"[^>]*content="([^"]+)"',
    ]
    for p in pats:
        m = re.search(p, html, re.I | re.S)
        if m:
            u = m.group(1).replace("\\/", "/").replace("\\u0026", "&").replace("&amp;", "&").strip()
            if u and not u.startswith("data:"):
                return urljoin(base, u)
    return ""


def platform_hint(html, hdrs):
    h = html.lower()
    hs = " ".join(f"{k}:{v}" for k, v in hdrs.items()).lower()
    for name, keys in [
        ("shopify", ["cdn.shopify.com", "shopify.theme", "x-shopid"]),
        ("shopbase", ["shopbase", "img.btdmp.com", "sbasecdn"]),
        ("woocommerce", ["woocommerce", "wc-ajax", "wp-content/plugins/woo"]),
        ("bigcommerce", ["bigcommerce", "stencil-utils"]),
        ("magento", ["mage/cookies", "magento_", "/static/version", "mage-init"]),
        ("shopline", ["shoplineapp", "shopline"]),
        ("shoplazza", ["shoplazza"]),
        ("haravan", ["haravan"]),
        ("sapo", ["bizweb", "sapo.vn", "sapocdn"]),
        ("squarespace", ["squarespace"]),
        ("wix", ["wixstatic", "wix.com"]),
        ("salesforce-commerce", ["demandware"]),
        ("prestashop", ["prestashop"]),
        ("wordpress", ["wp-content"]),
    ]:
        if any(k in h or k in hs for k in keys):
            return name
    return "custom/unknown"


def check(line, batch):
    p = [x.strip() for x in line.split("|")]
    p += [""] * (5 - len(p))
    domain, name, country, lang, niche = p[:5]
    now = datetime.now(timezone.utc).isoformat(timespec="seconds")
    row = dict(name=name, domain=domain, country=country, language=lang, niche=niche, platform="", read_method="none",
               products_estimate="", bestseller_sort="unknown", logo_url="", status="", terms_note="chua doc dieu khoan",
               checked_at_utc=now, batch=batch, site_title="", final_host="", sample_product="", requests=0, note="")
    n = 0
    st, final, hd, body = get(f"https://{domain}/"); n += 1
    if st == 0:
        st, final, hd, body = get(f"https://www.{domain}/"); n += 1
    row["requests"] = n
    if st == 0:
        row.update(status="unreachable", note=f"khong ket noi duoc ({hd.get('x-err','')})"); return row
    fh = host(final); row["final_host"] = fh
    if st in BLOCK_CODES or (st >= 400 and CAPTCHA.search(body[:5000])) or (len(body) < 6000 and CAPTCHA.search(body) and "<title>just a moment" in body.lower()):
        row.update(status="blocked", note=f"trang chu tra {st}"); return row
    if st >= 400:
        row.update(status="dead", note=f"trang chu tra {st}"); return row
    if fh and fh != domain.removeprefix("www."):
        row["note"] = f"chuyen huong sang {fh}"
    base = f"https://{urlparse(final).hostname}"
    m = re.search(r'<meta[^>]+property="og:site_name"[^>]*content="([^"]+)"', body, re.I) or re.search(r"<title[^>]*>([^<]+)", body, re.I)
    row["site_title"] = re.sub(r"\s+", " ", m.group(1)).strip()[:120] if m else ""
    if not lang:
        m = re.search(r'<html[^>]+lang="([^"]+)"', body, re.I)
        row["language"] = m.group(1)[:8] if m else ""
    row["logo_url"] = find_logo(body, base)
    plat = platform_hint(body, hd); row["platform"] = plat
    # robots
    rs, _, _, rb = get(base + "/robots.txt", 60_000); n += 1
    notes = []
    if rs == 200:
        star = re.split(r"(?im)^user-agent:\s*", rb)
        for blk in star:
            if blk.strip().startswith("*"):
                if re.search(r"(?im)^disallow:\s*/\s*$", blk): notes.append("robots: Disallow / cho moi bot")
                if re.search(r"(?im)^disallow:.*products\.json", blk): notes.append("robots: Disallow products.json")
                if re.search(r"(?im)^disallow:.*wp-json", blk): notes.append("robots: Disallow wp-json")
        if re.search(r"(?i)user-agent:\s*(gptbot|claudebot|ccbot)", rb): notes.append("robots: co dong rieng cho bot AI")
    if notes: row["terms_note"] = "; ".join(notes) + "; chua doc trang dieu khoan"
    # Shopify
    if plat in ("shopify", "custom/unknown", "wordpress"):
        ps, _, ph, pb = get(base + "/products.json?limit=1", 300_000); n += 1
        if ps == 200 and pb.lstrip().startswith("{") and '"products"' in pb[:200]:
            row["platform"] = "shopify"; row["read_method"] = "shopify_products_json"
            try:
                pr = json.loads(pb)["products"]
                if pr: row["sample_product"] = pr[0].get("title", "")[:100]
                else: row["note"] += " products.json rong"
            except Exception:
                m = re.search(r'"title"\s*:\s*"([^"]{1,100})', pb); row["sample_product"] = m.group(1) if m else ""
            ms, _, _, mb = get(base + "/meta.json", 20_000); n += 1
            if ms == 200 and mb.lstrip().startswith("{"):
                try:
                    mj = json.loads(mb)
                    if mj.get("published_products_count") is not None: row["products_estimate"] = ">= 25000" if mj["published_products_count"] > 25000 else mj["published_products_count"]
                    if not row["country"]: row["country"] = mj.get("country", "")
                    if mj.get("name") and not row["site_title"]: row["site_title"] = mj["name"]
                except Exception: pass
            bs, bf, _, _ = get(base + "/collections/all?sort_by=best-selling", 2_000); n += 1
            row["bestseller_sort"] = "yes: /collections/all?sort_by=best-selling (HTML)" if bs == 200 else f"chua ro (collections/all tra {bs})"
            if row["products_estimate"] == "":
                ss, _, _, sb = get(base + "/sitemap.xml", 200_000); n += 1
                k = len(re.findall(r"sitemap_products_\d+\.xml", sb))
                if k: row["products_estimate"] = f"<= {k*2500} ({k} sitemap san pham)" if k > 1 else "<= 2500 (1 sitemap san pham)"
            row.update(status="ok", requests=n); return row
        elif plat == "shopify":
            row["requests"] = n
            if ps in BLOCK_CODES:
                row.update(status="blocked", note=row["note"] + f" products.json tra {ps}"); return row
            row["note"] += f" products.json tra {ps}"
    # WooCommerce
    if plat in ("woocommerce", "wordpress", "custom/unknown"):
        ws, _, wh, wb = get(base + "/wp-json/wc/store/v1/products?per_page=1&orderby=popularity", 300_000); n += 1
        if ws == 200 and wb.lstrip().startswith("["):
            row["platform"] = "woocommerce"; row["read_method"] = "woocommerce_store_api"
            row["products_estimate"] = wh.get("X-WP-Total", wh.get("x-wp-total", ""))
            row["bestseller_sort"] = "yes: orderby=popularity"
            m = re.search(r'"name"\s*:\s*"([^"]{1,100})', wb); row["sample_product"] = m.group(1) if m else ""
            row.update(status="ok", requests=n); return row
        elif plat == "woocommerce":
            row["note"] += f" Store API tra {ws}"
    # sitemap fallback
    ss, sf, _, sb = get(base + "/sitemap.xml", 300_000); n += 1
    row["requests"] = n
    if ss == 200 and ("<urlset" in sb or "<sitemapindex" in sb):
        row["read_method"] = "sitemap"
        k = len(re.findall(r"sitemap_products_\d+\.xml", sb))
        if k:
            row["products_estimate"] = f"<= {k*2500} ({k} sitemap san pham)"
            row["platform"] = "shopify"; row["note"] += " co sitemap san pham kieu Shopify nhung products.json khong mo"
        else:
            k2 = len(re.findall(r"<loc>[^<]*(?:/products?/|/p/|product-)[^<]*</loc>", sb))
            if k2: row["products_estimate"] = f">= {k2} (dem trong sitemap.xml goc, co the thieu)"
        row["status"] = "ok"
    else:
        row["status"] = "no_public_feed"; row["note"] += f" sitemap.xml tra {ss}"
    return row


def main():
    src, out = sys.argv[1], sys.argv[2]
    batch = sys.argv[3] if len(sys.argv) > 3 else "1"
    done = set()
    try:
        for l in open(out, encoding="utf-8"): done.add(json.loads(l)["domain"])
    except FileNotFoundError: pass
    lines, seen = [], set()
    for l in open(src, encoding="utf-8"):
        l = l.strip()
        if not l or l.startswith("#"): continue
        d = l.split("|")[0].strip().lower()
        if d in seen or d in done: continue
        seen.add(d); lines.append(l)
    print(len(lines), "shop can kiem", flush=True)
    with ThreadPoolExecutor(int(sys.argv[4]) if len(sys.argv) > 4 else 20) as ex, open(out, "a", encoding="utf-8") as f:
        futs = [ex.submit(check, l, batch) for l in lines]
        for i, fu in enumerate(as_completed(futs), 1):
            try: r = fu.result()
            except Exception as e: print("ERR", e); continue
            with lock:
                f.write(json.dumps(r, ensure_ascii=False) + "\n"); f.flush()
            if i % 25 == 0: print(i, "/", len(lines), flush=True)

if __name__ == "__main__":
    main()
