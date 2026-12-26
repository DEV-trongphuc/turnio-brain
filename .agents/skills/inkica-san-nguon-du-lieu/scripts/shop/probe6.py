#!/usr/bin/env python3
"""Do ten mien chua biet nen tang. Toi da 2 yeu cau moi ten mien, dung ngay khi gap 401/402/403/406/429.
1) /collections/all/products.json?limit=100 : Shopify, Haravan va Sapo deu mo duong dan nay.
2) neu 404 hoac tra HTML: /wp-json/wc/store/v1/products?per_page=50 : WooCommerce.
Cham dung nganh theo ten san pham (Anh va Viet), lay luon dau hieu hoat dong. Dung: probe6.py <domains.txt> <out.jsonl> [threads]"""
import sys, re, json, html, requests, unicodedata
from datetime import datetime, timezone
from concurrent.futures import ThreadPoolExecutor, as_completed
from relevance import NC, UA
VI = {
 "personalized-gift": r"khắc tên|in tên|theo yêu cầu|in ảnh|cá nhân hóa|thiết kế riêng|quà tặng",
 "embroidered-apparel": r"\bthêu\b",
 "tee": r"áo thun|áo phông|áo hoodie|áo nỉ|áo lớp|đồng phục|áo polo",
 "mug-tumbler": r"cốc sứ|ly sứ|bình giữ nhiệt",
 "wall-art-decor": r"tranh (?:canvas|treo|thêu|gỗ|in)|đèn neon|gối tựa",
 "sticker-patch-pin": r"móc khóa|móc khoá|huy hiệu|sticker|nhãn dán",
 "phone-case": r"ốp lưng", "hat-sock": r"\bnón\b|\bmũ (?:lưỡi trai|bucket|len)|\bvớ\b|\btất\b|túi tote|túi vải",
}
VC = {k: re.compile(v, re.I) for k, v in VI.items()}
STOP = {401, 402, 403, 406, 429, 451}
NOW = datetime.now(timezone.utc)
def get(u):
    try:
        r = requests.get(u, headers={"User-Agent": UA, "Accept": "application/json"}, timeout=(7, 25), stream=True)
        b = r.raw.read(9_000_000, decode_content=True); f = r.url; h = r.headers; c = r.status_code; r.close()
        return c, f, h, b.decode("utf-8", "replace")
    except Exception as e: return 0, u, {}, type(e).__name__
def js(b):
    try: return json.loads(b)
    except Exception: return None
def d2(s):
    try:
        x = datetime.fromisoformat(s.replace("Z", "+00:00")); x = x if x.tzinfo else x.replace(tzinfo=timezone.utc); return (NOW - x).days
    except Exception: return None
def one(d):
    o = {"domain": d, "rel_n": 0, "platform": ""}
    c, f, h, b = get(f"https://{d}/collections/all/products.json?limit=100"); o["code"] = c; o["final_host"] = (re.sub(r"^https?://(www\.)?", "", f).split("/")[0]).lower()
    P = None; j = js(b) if c == 200 and b.lstrip()[:1] == "{" else None
    if isinstance(j, dict) and isinstance(j.get("products"), list):
        P = j["products"]; hs = " ".join(f"{k}:{v}" for k, v in h.items()).lower()
        o["platform"] = "sapo" if P and "name" in P[0] and "title" not in P[0] else "haravan" if "haravan" in hs or "hstatic" in b[:200000] else "shopify"
    elif c in STOP or c == 0: return o
    else:
        c, f, h, b = get(f"https://{d}/wp-json/wc/store/v1/products?per_page=50&orderby=date&order=desc"); o["code2"] = c
        j = js(b) if c == 200 and b.lstrip()[:1] == "[" else None
        if isinstance(j, list): P = j; o["platform"] = "woocommerce"; o["total"] = h.get("X-WP-Total", "")
    if not P: return o
    hits, anyh = {}, 0
    for p in P:
        t = unicodedata.normalize("NFC", html.unescape(" | ".join(str(p.get(k) or "") for k in ("title", "name", "product_type")))); got = False
        for M in (NC, VC):
            for k, rx in M.items():
                if rx.search(t): hits[k] = hits.get(k, 0) + 1; got = True
        anyh += got
    o.update(rel_n=len(P), rel_hits=hits, rel_share=round(anyh / len(P), 2), samples=[html.unescape(str(p.get("title") or p.get("name") or ""))[:80] for p in P[:3]])
    ds = [str(p.get("published_at") or p.get("published_on") or p.get("created_at") or p.get("created_on") or "") for p in P]; ag = [(d2(s), s[:10]) for s in ds if s]; ag = [x for x in ag if x[0] is not None]
    if ag: o["newest"] = min(ag)[1]; o["n30"] = sum(x[0] <= 30 for x in ag); o["n90"] = sum(x[0] <= 90 for x in ag)
    if o["platform"] == "woocommerce": av = [p.get("is_in_stock") for p in P]
    else: av = [any(v.get("available", v.get("inventory_quantity", 1) != 0) for v in p.get("variants") or []) if p.get("variants") else p.get("available") for p in P]
    av = [bool(x) for x in av if x is not None]
    if av: o["stock"] = round(sum(av) / len(av), 2)
    return o
def main():
    done = set()
    try:
        for l in open(sys.argv[2]): done.add(json.loads(l)["domain"])
    except FileNotFoundError: pass
    D = [d for d in dict.fromkeys(l.strip() for l in open(sys.argv[1]) if l.strip()) if d not in done]; print(len(D), flush=True)
    with ThreadPoolExecutor(int(sys.argv[3]) if len(sys.argv) > 3 else 40) as ex, open(sys.argv[2], "a") as f:
        for i, fu in enumerate(as_completed([ex.submit(one, d) for d in D]), 1):
            try: f.write(json.dumps(fu.result(), ensure_ascii=False) + "\n"); f.flush()
            except Exception as e: print("ERR", repr(e)[:100], flush=True)
            if i % 500 == 0: print(i, flush=True)
if __name__ == "__main__": main()
