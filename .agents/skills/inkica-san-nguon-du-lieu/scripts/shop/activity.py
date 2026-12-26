#!/usr/bin/env python3
"""Do dau hieu hoat dong va uy tin cho shop da doc duoc bang may. Moi dau hieu ghi rieng de kiem lai; thieu thi de trong.
Shopify: /products.json?limit=250 (1 yeu cau), /policies/refund-policy, trang lien he (toi da 3 duong dan), RDAP tuoi ten mien.
Dung: activity.py <domains.tsv: domain\tplatform> <out.jsonl> [threads]"""
import sys, re, json, time, requests, threading
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
UA = "Mozilla/5.0 (compatible; ShopReader/1.0)"  # ten chung, khong gia trinh duyet
H = {"User-Agent": UA, "Accept": "application/json,text/html,*/*;q=0.8"}
NOW = datetime.now(timezone.utc)
rdap_lock = threading.Lock(); rdap_last = [0.0]
def get(u, maxb=200_000, to=(8, 25)):
    time.sleep(0.6)
    try:
        r = requests.get(u, headers=H, timeout=to, stream=True, allow_redirects=True)
        b = r.raw.read(maxb, decode_content=True); r.close()
        return r.status_code, r.url, b.decode("utf-8", "replace")
    except Exception:
        return 0, u, ""
def rdap(d):
    parts = d.split(".")
    reg = ".".join(parts[-3:]) if len(parts) >= 3 and parts[-2] in ("co", "com", "org", "net") and len(parts[-1]) == 2 else ".".join(parts[-2:])
    tld = reg.split(".")[-1]
    url = f"https://rdap.verisign.com/{tld}/v1/domain/{reg}" if tld in ("com", "net") else f"https://rdap.org/domain/{reg}"
    with rdap_lock:
        w = 0.35 - (time.time() - rdap_last[0])
        if w > 0: time.sleep(w)
        rdap_last[0] = time.time()
    try:
        r = requests.get(url, headers={"User-Agent": UA, "Accept": "application/rdap+json"}, timeout=(8, 15))
        if r.status_code != 200: return ""
        for e in r.json().get("events", []):
            if e.get("eventAction") == "registration": return e.get("eventDate", "")[:10]
    except Exception: pass
    return ""
def days(s):
    try: return (NOW - datetime.fromisoformat(s.replace("Z", "+00:00"))).days
    except Exception: return None
def one(d, plat):
    o = dict(domain=d, activity_checked_at_utc=NOW.isoformat(timespec="seconds"), sampled_products="", newest_product_date="", newest_update_date="",
             new_products_30d="", new_products_90d="", in_stock_ratio="", distinct_vendors="", has_contact_page="", has_refund_policy="", domain_registered="", activity_note="")
    base = f"https://{d}"
    if plat == "shopify":
        st, _, b = get(base + "/products.json?limit=250", 12_000_000, (8, 40))
        if st != 200: o["activity_note"] = f"products.json tra {st}"; 
        else:
            try: P = json.loads(b)["products"]
            except Exception: P = None; o["activity_note"] = "products.json qua lon hoac hong, khong doc het"
            if P:
                pub = [days(p.get("published_at") or p.get("created_at") or "") for p in P]; pub = [x for x in pub if x is not None]
                upd = [days(p.get("updated_at") or "") for p in P]; upd = [x for x in upd if x is not None]
                o["sampled_products"] = len(P)
                if pub:
                    newest = max(P, key=lambda p: p.get("published_at") or ""); o["newest_product_date"] = (newest.get("published_at") or "")[:10]
                    o["new_products_30d"] = sum(1 for x in pub if x <= 30); o["new_products_90d"] = sum(1 for x in pub if x <= 90)
                if upd: o["newest_update_date"] = max((p.get("updated_at") or "") for p in P)[:10]
                av = [any(v.get("available") for v in (p.get("variants") or [])) for p in P]
                o["in_stock_ratio"] = round(sum(av) / len(av), 2)
                o["distinct_vendors"] = len({p.get("vendor") for p in P})
            elif P == []: o["activity_note"] = "products.json rong"
        st, fu, b = get(base + "/policies/refund-policy", 3000)
        o["has_refund_policy"] = "yes" if st == 200 and "/policies/refund-policy" in fu else ("no" if st in (200, 404) else "")
        c = ""
        for p in ("/policies/contact-information", "/pages/contact", "/pages/contact-us"):
            st, fu, b = get(base + p, 3000)
            if st == 200 and p in fu: c = "yes"; break
            if st not in (200, 404): c = ""; break
            c = "no"
        o["has_contact_page"] = c
    else:
        st, _, b = get(base + "/wp-json/wc/store/v1/products?per_page=100&orderby=date&order=desc", 8_000_000, (8, 40))
        try:
            P = json.loads(b) if st == 200 else None
            if P:
                o["sampled_products"] = len(P); o["in_stock_ratio"] = round(sum(1 for p in P if p.get("is_in_stock")) / len(P), 2)
                o["activity_note"] = "Store API khong tra ngay dang san pham"
        except Exception: o["activity_note"] = "Store API khong doc duoc"
        st, _, b = get(base + "/wp-json/wp/v2/product?per_page=100&orderby=date&order=desc&_fields=date", 300_000)
        try:
            W = [days(x["date"] + "+00:00") for x in json.loads(b)] if st == 200 else []
            W = [x for x in W if x is not None]
            if W:
                o["newest_product_date"] = json.loads(b)[0]["date"][:10]; o["new_products_30d"] = sum(x <= 30 for x in W); o["new_products_90d"] = sum(x <= 90 for x in W)
                o["activity_note"] = "Store API, ngay dang lay tu wp/v2/product"
        except Exception: pass
        for key, paths in (("has_refund_policy", ("/refund_returns/", "/refund-policy/", "/returns/", "/chinh-sach-doi-tra/")), ("has_contact_page", ("/contact/", "/contact-us/", "/lien-he/"))):
            v = "no"
            for p in paths:
                st, fu, _ = get(base + p, 3000)
                if st == 200: v = "yes"; break
                if st not in (200, 404): v = ""; break
            o[key] = v
    o["domain_registered"] = rdap(d)
    return o
def main():
    done = set()
    try:
        for l in open(sys.argv[2]): done.add(json.loads(l)["domain"])
    except FileNotFoundError: pass
    D = [l.strip().split("\t") for l in open(sys.argv[1]) if l.strip()]
    D = [x for x in D if x[0] not in done]; print(len(D), flush=True)
    with ThreadPoolExecutor(int(sys.argv[3]) if len(sys.argv) > 3 else 16) as ex, open(sys.argv[2], "a") as f:
        for i, fu in enumerate(as_completed([ex.submit(one, *x) for x in D]), 1):
            try: f.write(json.dumps(fu.result(), ensure_ascii=False) + "\n"); f.flush()
            except Exception as e: print("ERR", e, flush=True)
            if i % 50 == 0: print(i, flush=True)
if __name__ == "__main__": main()
