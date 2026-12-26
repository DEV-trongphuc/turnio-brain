#!/usr/bin/env python3
"""Lọc kết quả của kiem-bao.py và đề xuất nhịp đọc. Dùng: python loc-va-chia-nhip.py ket-qua.jsonl nguon-bao.csv
Số bài mỗi ngày đo từ chính RSS (một lần đọc), nên chỉ là ước lượng; đo nhiều vòng thì chắc hơn."""
import collections, csv, importlib.util, json, os, re, sys, unicodedata
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from urllib.parse import urlparse

_s = importlib.util.spec_from_file_location("kiem_bao", os.path.join(os.path.dirname(os.path.abspath(__file__)), "kiem-bao.py"))
kiem = importlib.util.module_from_spec(_s); _s.loader.exec_module(kiem)
NAY = datetime.now(timezone.utc)
RAC = re.compile(r"\b(slot|slots|judi|casino|togel|betting|poker|domain for sale|buy this domain|parked)\b", re.I)
CHUNG = {"the", "la", "le", "el", "de", "news", "daily", "times", "del", "di", "der", "die", "das", "online"}


def gio_bai(text):
    tag = next((t for t in ("pubDate", "news:publication_date", "published", "dc:date", "updated") if "<" + t in text), "pubDate")
    ra = []
    for m in re.finditer("<" + tag + r"[^>]*>\s*(?:<!\[CDATA\[)?\s*([^<\]]+)", text):
        s = m.group(1).strip()
        try: d = parsedate_to_datetime(s)
        except Exception:
            try: d = datetime.fromisoformat(s.replace("Z", "+00:00"))
            except Exception: continue
        if d.tzinfo and d <= NAY + timedelta(minutes=10): ra.append(d)  # không múi giờ hoặc ở tương lai thì bỏ, không đoán
    return sorted(ra)


def bai_moi_ngay(url):
    st, _, _, body = kiem.get(url, 1_500_000)
    ds = gio_bai(body.decode("utf-8", "replace")) if st == 200 else []
    return round(len(ds) / max((NAY - ds[0]).total_seconds() / 86400, 0.25), 1) if len(ds) > 1 else None


def nhip(n):  # phút giữa hai lần đọc
    return 240 if n is None else 10 if n >= 96 else 20 if n >= 24 else 60 if n >= 6 else 240 if n >= 1 else 720


def chuan(s):
    s = unicodedata.normalize("NFKD", s or "").replace("đ", "d").replace("Đ", "D")
    return re.sub(r"[^\w ]", " ", "".join(c for c in s if not unicodedata.combining(c)).lower())


def khop(ten, tieu_de, host):
    tu = [t for t in chuan(ten).split() if len(t) > 2 and t not in CHUNG] or chuan(ten).split()
    noi = chuan(tieu_de) + " " + host.replace("-", "")
    return any(t in noi for t in tu) or chuan(ten).replace(" ", "") in noi.replace(" ", "")


def main():
    vao, ra = sys.argv[1:3]
    nhan, bo = {}, collections.Counter()
    for l in open(vao, encoding="utf-8"):
        r = json.loads(l); f, lg = r.get("feed"), r.get("logo")
        dich = urlparse(r["home_final"] if r.get("home_status") == 200 else r["home"])
        host = dich.netloc.lower().split(":")[0].removeprefix("www."); goc = urlparse(r["home"]).netloc.lower().removeprefix("www.")
        ly = ("không có RSS" if not f else "chỉ có mục lục sitemap" if f["kind"] == "sitemapindex" else "RSS không https" if not f["url"].startswith("https://")
              else "không rõ ngày bài" if not f["newest"] else "RSS cũ hơn 30 ngày" if NAY - datetime.fromisoformat(f["newest"]) > timedelta(days=30)
              else "thiếu logo vuông 64 px" if not lg or lg.get("small_or_not_square") else "đã gộp vào báo khác" if host != goc and len(dich.path.strip("/")) > 3
              else "tên miền đổi chủ" if RAC.search(r.get("title") or "") else "tên không khớp trang" if r.get("title") and not khop(r["name"], r["title"], host)
              else "trùng" if host in nhan else "")
        if ly: bo[ly] += 1; continue
        nhan[host] = r
    with ThreadPoolExecutor(12) as ex: so = list(ex.map(lambda r: bai_moi_ngay(r["feed"]["url"]), nhan.values()))
    dong = [{"ten": r["name"], "ten_mien": h, "nuoc": r["cc"], "ngon_ngu": r["lang"] or (r.get("html_lang") or "")[:2], "rss": r["feed"]["url"], "logo": r["logo"]["url"],
             "bai_moi_nhat": r["feed"]["newest"], "bai_moi_ngay": "" if n is None else n, "doc_moi_phut": nhip(n), "chu_so_huu": r.get("owner", ""), "nha_nuoc": "chua_tra",
             "robots_chan_het": r["robots"]["block_all"], "robots_chan_bot_ai": ";".join(r["robots"]["ai_blocked"])} for (h, r), n in zip(nhan.items(), so)]
    dong.sort(key=lambda d: -(d["bai_moi_ngay"] or 0))
    with open(ra, "w", newline="", encoding="utf-8-sig") as fo:
        if dong: w = csv.DictWriter(fo, list(dong[0])); w.writeheader(); w.writerows(dong)
    print("nhận", len(dong), "bỏ", dict(bo)); print("tổng yêu cầu mỗi phút:", round(sum(1 / d["doc_moi_phut"] for d in dong), 2))


main()
