#!/usr/bin/env python3
"""Hỏi Wikidata các báo, trang tin, hãng tin có trang chủ; lọc thành tệp ứng viên cho kiem-bao.py.
Dùng: python hoi-wikidata.py ung-vien.json [--nuoc VN] [--loai Q11032,Q17232649]
Nước và ngôn ngữ trên Wikidata có thể sai, nhất là với tạp chí quốc tế."""
import argparse, collections, json, re, time
from urllib.parse import urlparse
import requests

UA = {"User-Agent": "news-source-list-builder/1.0", "Accept": "application/sparql-results+json"}
LOAI = {"Q11032": "báo", "Q1110794": "nhật báo", "Q17232649": "trang tin", "Q1153191": "báo mạng",
        "Q192283": "hãng tin", "Q1684600": "tạp chí tin", "Q2305295": "tuần báo", "Q41298": "tạp chí"}
BO = ("facebook.", "twitter.", "instagram.", "youtube.", "wikipedia.", "archive.org", "blogspot.", "wordpress.com",
      "github.", "google.", "linkedin.", "vk.com", "tumblr.", "medium.com", "substack.com", "issuu.", "jstor.", "wixsite", "weebly")


def hoi(loai, nuoc):
    q = """SELECT ?item ?itemLabel ?site ?cc ?lang ?links ?ownerLabel WHERE {
 ?item wdt:P31 wd:%s; wdt:P856 ?site; wikibase:sitelinks ?links.
 FILTER NOT EXISTS {?item wdt:P576 ?d} FILTER NOT EXISTS {?item wdt:P2669 ?d2}
 ?item wdt:P17 ?c. ?c wdt:P297 ?cc. %s
 OPTIONAL {?item wdt:P407 ?l. ?l wdt:P218 ?lang} OPTIONAL {?item wdt:P127 ?owner}
 SERVICE wikibase:label {bd:serviceParam wikibase:language "en,mul,fr,es,de,vi,ja,zh,ko,ru,ar,pt"}
}""" % (loai, 'FILTER(?cc = "%s")' % nuoc if nuoc else "")
    for _ in range(3):
        r = requests.get("https://query.wikidata.org/sparql", params={"query": q}, headers=UA, timeout=120)
        if r.status_code == 200:
            return [{k: v["value"] for k, v in b.items()} for b in r.json()["results"]["bindings"]]
        time.sleep(max(10, int(r.headers.get("Retry-After", "0") or 0)) if r.headers.get("Retry-After", "0").isdigit() else 10)
    print("Bỏ qua", loai, "mã", r.status_code)
    return []


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("ra"); a.add_argument("--nuoc", type=str.upper); a.add_argument("--loai", default=",".join(LOAI))
    o = a.parse_args()
    if o.nuoc and not re.fullmatch("[A-Z]{2}", o.nuoc):
        a.error("--nuoc là mã hai chữ, ví dụ VN")
    ra, bo = {}, collections.Counter()
    for loai in o.loai.split(","):
        rows = hoi(loai, o.nuoc)
        print(loai, LOAI.get(loai, ""), len(rows), "dòng", flush=True)
        for r in sorted(rows, key=lambda r: -int(r.get("links", 0))):
            u = urlparse(r["site"]); host = u.netloc.lower(); mien = host.removeprefix("www."); ten = r.get("itemLabel", "")
            if not ten or re.fullmatch(r"Q\d+", ten): bo["không có tên"] += 1; continue
            if not host or mien in ("x.com", "t.me") or any(b in host for b in BO): bo["không phải trang riêng"] += 1; continue
            if len(u.path.strip("/")) > 3: bo["trang con"] += 1; continue
            if mien in ra: bo["trùng"] += 1; continue
            chu = r.get("ownerLabel", "")
            ra[mien] = {"name": ten[:60], "cc": r["cc"], "lang": r.get("lang", ""), "type": "hang_tin" if loai == "Q192283" else "bao",
                        "home": "https://" + host, "rss": [], "owner": "" if re.fullmatch(r"Q\d+", chu) else chu}
    json.dump(list(ra.values()), open(o.ra, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(len(ra), "ứng viên; bỏ:", dict(bo))


main()
