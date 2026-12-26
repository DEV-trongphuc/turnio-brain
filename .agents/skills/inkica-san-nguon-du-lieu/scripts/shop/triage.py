#!/usr/bin/env python3
"""Loc nhanh: MOT yeu cau /products.json?limit=5 moi ten mien, cham diem theo tu khoa nganh. Dung: triage.py <domains.txt> <out.jsonl>"""
import sys, re, json, requests
from concurrent.futures import ThreadPoolExecutor, as_completed
UA = "Mozilla/5.0 (compatible; ShopReader/1.0)"  # ten chung, khong gia trinh duyet
N = {
 "personalized-gift": r"personali[sz]ed|custom (?:name|photo|text|gift|portrait)|engrav|name necklace|add your|your (?:name|photo|text)",
 "embroidery-design": r"machine embroidery|embroidery (?:design|file|font|pattern)|applique design|\bpes\b|\bdst\b|digitiz|in the hoop",
 "embroidered-apparel": r"embroider|monogram",
 "tee": r"t-shirt|tshirt|\btee\b|\btees\b|graphic (?:tee|hoodie|sweatshirt)|unisex (?:hoodie|sweatshirt|crewneck)|bella canvas|gildan|comfort colors",
 "pet": r"\bdog\b|\bcat\b|\bpet\b|\bpaw\b|puppy|kitten",
 "decor": r"canvas|poster|wall art|doormat|ornament|metal sign|neon sign|art print|blanket|pillow",
 "drinkware": r"\bmug\b|tumbler|\bcup\b",
 "sticker-patch": r"sticker|decal|\bpatch\b|enamel pin",
 "craft-file": r"\bsvg\b|sublimation|\bdtf\b|cut file|clipart|digital download",
 "holiday": r"christmas|halloween|valentine|easter|thanksgiving|mother's day|father's day",
 "sports": r"football|baseball|basketball|soccer|hockey|golf|pickleball|fishing|hunting",
 "family": r"\bmom\b|\bdad\b|grandma|grandpa|\bmama\b|\bpapa\b|family",
 "phone-case": r"phone case|iphone case",
}
NC = {k: re.compile(v, re.I) for k, v in N.items()}
CORE = ("personalized-gift","embroidery-design","embroidered-apparel","tee","decor","drinkware","sticker-patch","craft-file","phone-case")
def one(d):
    try:
        r = requests.get(f"https://{d}/products.json?limit=5", headers={"User-Agent": UA, "Accept": "application/json"}, timeout=(8, 12), stream=True)
        b = r.raw.read(400_000, decode_content=True).decode("utf-8", "replace"); r.close()
    except Exception as e:
        return {"domain": d, "code": 0}
    o = {"domain": d, "code": r.status_code}
    if r.status_code != 200 or '"products"' not in b[:200]: return o
    try: P = json.loads(b)["products"]
    except Exception: P = []
    o["n"] = len(P); hits = {}
    for p in P:
        tags = p.get("tags") or []
        if isinstance(tags, list): tags = " ".join(tags)
        t = " ".join([p.get("title") or "", p.get("product_type") or "", tags[:300]])
        for k, rx in NC.items():
            if rx.search(t): hits[k] = hits.get(k, 0) + 1
    o["hits"] = hits; o["sample"] = (P[0].get("title") or "")[:100] if P else ""
    o["core"] = sum(v for k, v in hits.items() if k in CORE)
    return o
def main():
    done = set()
    try:
        for l in open(sys.argv[2]): done.add(json.loads(l)["domain"])
    except FileNotFoundError: pass
    D = [l.strip().lower() for l in open(sys.argv[1]) if l.strip() and l.strip().lower() not in done]
    D = list(dict.fromkeys(D)); print(len(D), flush=True)
    with ThreadPoolExecutor(24) as ex, open(sys.argv[2], "a") as f:
        for i, fu in enumerate(as_completed([ex.submit(one, d) for d in D]), 1):
            f.write(json.dumps(fu.result(), ensure_ascii=False) + "\n")
            if i % 500 == 0: f.flush(); print(i, flush=True)
if __name__ == "__main__": main()
