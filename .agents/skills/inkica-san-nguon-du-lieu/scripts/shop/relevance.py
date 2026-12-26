#!/usr/bin/env python3
"""Do shop co dung nganh khong bang TEN SAN PHAM THAT (100 san pham moi nhat, 1 yeu cau moi shop), khong dua vao nhan danh ba.
Dung: relevance.py <domains.tsv> <out.jsonl> [threads]"""
import sys, re, json, html, requests
from concurrent.futures import ThreadPoolExecutor, as_completed
UA = "Mozilla/5.0 (compatible; ShopReader/1.0)"  # ten chung, khong gia trinh duyet
N = {
 "personalized-gift": r"personali[sz]ed|personnalis|personalisiert|personalizad|custom (?:name|photo|text|gift|portrait|pet|face|made|design|family|dog|cat)|engraved|name necklace|your (?:name|photo|text)|c[aá] nh[aâ]n h[oó]a",
 "embroidery-design": r"machine embroidery|embroidery (?:design|file|font|pattern)|applique (?:design|embroidery|pattern)|digitizing|in the hoop|\bith\b|cross[- ]stitch (?:pattern|chart)|embroidery kit",
 "embroidered-apparel": r"embroider(?:ed|y)|monogram|\bbrod[eé]|bestickt|bordad[oa]|th[eê]u",
 "tee": r"t-?shirts?\b|\btees?\b|sweatshirt|\bhoodies?\b|crewneck|\b[aá]o thun\b|\bonesie",
 "mug-tumbler": r"\bmugs?\b|tumbler|coffee cup|pint glass|koozie|can cooler",
 "wall-art-decor": r"\bposters?\b|wall art|art print|canvas (?:print|art|wall|painting)|doormat|metal sign|neon sign|ornament|garden flag|throw blanket|throw pillow|tapestry",
 "sticker-patch-pin": r"stickers?\b|decals?\b|\bpatch(?:es)?\b|enamel pin|keychain|magnet\b",
 "craft-file": r"\bsvg\b|sublimation|\bdtf\b|cut file|clipart|screen print transfer",
 "phone-case": r"phone case|(?:iphone|galaxy|samsung)[^|]{0,30}case|\bcase\b[^|]{0,20}iphone",
 "hat-sock": r"trucker hat|dad hat|snapback|\bbeanie|embroidered (?:hat|cap)|\bsocks\b",
}
NC = {k: re.compile(v, re.I) for k, v in N.items()}
def one(d, plat):
    u = f"https://{d}/products.json?limit=100" if plat == "shopify" else f"https://{d}/wp-json/wc/store/v1/products?per_page=50"
    o = {"domain": d, "rel_n": 0}
    try:
        r = requests.get(u, headers={"User-Agent": UA, "Accept": "application/json"}, timeout=(8, 40))
        o["rel_code"] = r.status_code
        j = r.json(); P = j["products"] if plat == "shopify" else j
        if not isinstance(P, list): raise ValueError("khong phai danh sach")
    except Exception as e:
        o["rel_err"] = type(e).__name__; return o
    h = {}; anyhit = 0
    for p in P:
        t = " | ".join([p.get("title") or p.get("name") or "", p.get("product_type") or ""])
        t = html.unescape(t); hit = False
        for k, rx in NC.items():
            if rx.search(t): h[k] = h.get(k, 0) + 1; hit = True
        anyhit += hit
    o.update(rel_n=len(P), rel_hits=h, rel_share=round(anyhit / len(P), 2) if P else 0,
             samples=[html.unescape(p.get("title") or p.get("name") or "")[:80] for p in P[:3]])
    return o
def main():
    done = set()
    try:
        for l in open(sys.argv[2]): done.add(json.loads(l)["domain"])
    except FileNotFoundError: pass
    D = {}
    for l in open(sys.argv[1]):
        if l.strip():
            d, p = l.strip().split("\t")
            if d not in done: D[d] = p
    print(len(D), flush=True)
    with ThreadPoolExecutor(int(sys.argv[3]) if len(sys.argv) > 3 else 16) as ex, open(sys.argv[2], "a") as f:
        for i, fu in enumerate(as_completed([ex.submit(one, *x) for x in D.items()]), 1):
            f.write(json.dumps(fu.result(), ensure_ascii=False) + "\n"); f.flush()
            if i % 100 == 0: print(i, flush=True)
if __name__ == "__main__": main()
