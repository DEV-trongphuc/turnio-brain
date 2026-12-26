#!/usr/bin/env python3
"""Gop ket qua kiem (r*.jsonl) va do hoat dong (a*.jsonl) thanh nguon-shop.csv / .json (khoa la ten mien), cham diem va xep uu tien.
Dung: export_shops.py <thu muc ra> <tep .jsonl ...>   (tep ten bat dau bang 'a' la tep hoat dong)"""
import sys, json, csv, html, re, os, collections
from datetime import date
PARKED = {"atom.com","linktr.ee","facebook.com","instagram.com","hugedomains.com","dan.com","sedo.com","afternic.com","godaddy.com","bento123.id","technicorum.com","amazecommerce.com","cardfactory.co.uk","menkind.co.uk","photobox.fr","bodis.com","parkingcrew.net","squadhelp.com","dropcatch.com","creativebug.com","cameo.com","shutterfly.com","oesd.com"}
COLS = ["name","domain","country","language","niche","platform","read_method","products_estimate","bestseller_sort","logo_url","status","terms_note","checked_at_utc","batch",
        "priority","suggested_read_minutes","niche_fit","niche_share","niche_from_products","activity_score","activity_state","trust_flags","newest_product_date","new_products_30d","new_products_90d","sampled_products","in_stock_ratio","distinct_vendors",
        "has_contact_page","has_refund_policy","domain_registered","domain_age_years","activity_checked_at_utc","activity_note","site_title","sample_product","note"]
TODAY = date.today()
def low(v):
    return 0 if str(v).startswith("<=") else num(v)
def num(v):
    m = re.search(r"\d+", str(v)); return int(m.group()) if m else 0
def age_days(s):
    try: return (TODAY - date.fromisoformat(s[:10])).days
    except Exception: return None
def main():
    out = sys.argv[1]; rows = {}; act = {}; rel = {}; clone = collections.defaultdict(set)
    for fn in sys.argv[2:]:
        if os.path.basename(fn).startswith("a"):
            for l in open(fn, encoding="utf-8"):
                a = json.loads(l); act[a["domain"].removeprefix("www.")] = a
    for fn in sys.argv[2:]:
        if os.path.basename(fn)[:3] in ("rel", "p6_", "p6w", "p6x"):
            for l in open(fn, encoding="utf-8"):
                try: x = json.loads(l)
                except Exception: continue
                x["domain"] = x["domain"].removeprefix("www.")
                if x["domain"] not in rel or x["rel_n"] > rel[x["domain"]]["rel_n"]: rel[x["domain"]] = x
    for d, x in rel.items():
        t = [z.lower() for z in x.get("samples", []) if len(z) > 12]
        if len(t) == 3: clone["|".join(sorted(t))].add(d)
    twin = {d: sorted(v - {d}) for v in clone.values() if len(v) > 1 for d in v}
    for fn in sys.argv[2:]:
        if os.path.basename(fn).startswith("a") or os.path.basename(fn)[:3] in ("rel", "p6_", "p6w", "p6x"): continue
        for l in open(fn, encoding="utf-8"):
            r = json.loads(l)
            d = r["domain"].lower().removeprefix("www."); f = r.get("final_host") or d
            r["site_title"] = html.unescape(r.get("site_title","")); r["sample_product"] = html.unescape(re.sub(r"\\u([0-9a-fA-F]{4})", lambda m: chr(int(m.group(1), 16)), r.get("sample_product","")))
            r["name"] = html.unescape(r.get("name","")) or r["site_title"] or d
            r["note"] = r.get("note","").strip()
            if r["platform"] == "magento" and str(r["batch"]) == "1": r["platform"] = "custom/unknown"
            if f != d and not f.endswith("." + d) and not d.endswith("." + f):
                if f in PARKED or any(f.endswith("." + p) for p in PARKED):
                    r.update(status="dead", read_method="none", products_estimate="", logo_url="", bestseller_sort="unknown", note=f"ten mien da chuyen sang trang khac ({f}), khong con la shop nay"); r["domain"] = d
                else:
                    r["note"] = (f"ten mien cu {d} chuyen huong sang day. " + r["note"]).strip(); r["domain"] = f
            else: r["domain"] = d
            if r.get("bestseller_sort","").startswith("yes: /collections/all"):
                r["bestseller_sort"] = "co: /collections/all?sort_by=best-selling (HTML). Luu y: robots.txt mac dinh cua Shopify ghi Disallow sort_by"
            a = act.get(f) or act.get(d) or {}
            for k, v in a.items():
                if k != "domain": r[k] = v
            feed = r["status"] == "ok" and r["read_method"] in ("shopify_products_json","woocommerce_store_api","haravan_products_json","sapo_products_json")
            n = num(r["products_estimate"]); flags = []; score = ""; state = ""
            if feed and a:
                nd = age_days(a.get("newest_product_date","")); s = 0
                if nd is not None:
                    s += 40 if nd <= 30 else 25 if nd <= 90 else 10 if nd <= 365 else 0
                    state = "hoat dong deu" if nd <= 30 else "co hang moi trong 90 ngay" if nd <= 90 else "cham" if nd <= 365 else "bo hoang (hon 1 nam khong ra hang)"
                n30 = a.get("new_products_30d")
                if n30 != "" and n30 is not None: s += 20 if n30 >= 10 else 10 if n30 >= 1 else 0
                ratio = a.get("in_stock_ratio")
                if ratio != "" and ratio is not None:
                    s += 20 if ratio >= 0.7 else 10 if ratio >= 0.4 else 0
                    if ratio < 0.5: flags.append("duoi 50% hang con ban")
                s += 10 if n >= 100 else 0
                if a.get("has_refund_policy") == "yes": s += 5
                elif a.get("has_refund_policy") == "no": flags.append("khong thay chinh sach doi tra")
                if a.get("has_contact_page") == "yes": s += 5
                elif a.get("has_contact_page") == "no": flags.append("khong thay trang lien he")
                da = age_days(a.get("domain_registered",""))
                if da is not None:
                    r["domain_age_years"] = round(da / 365.25, 1)
                    if da < 180: flags.append("ten mien duoi 6 thang")
                    if da < 365 and n >= 10000: flags.append("can xem lai: ten mien duoi 1 nam ma kho hang tren 10.000 (dau hieu chep hang loat)")
                if a.get("sampled_products") in ("", 0, None) and "Store API" not in a.get("activity_note",""):
                    state = state or "khong do duoc"
                if n == 0 and not r["sample_product"]: state = "bo hoang (khong co san pham)"; s = 0
                if nd is None and r["read_method"] in ("woocommerce_store_api","sapo_products_json"): state = "khong ro ngay ra hang"
                score = min(s, 100)
            x = rel.get(f) or rel.get(d) or {}; hand = str(r["batch"]) in ("1", "2"); fit = ""
            if feed and x.get("rel_n"):
                sh = x["rel_share"]; r["niche_share"] = sh; r["niche_from_products"] = ";".join(k for k, v in sorted(x["rel_hits"].items(), key=lambda z: -z[1]) if v >= max(2, 0.1 * x["rel_n"]))
                fit = "dung nganh" if sh >= 0.5 else "gan nganh" if sh >= 0.25 or hand else "lech nganh"
            elif feed: fit = "chua do"
            if fit == "lech nganh":
                hh = x.get("rel_hits", {})
                if any(hh.get(k, 0) >= 0.1 * x["rel_n"] for k in ("personalized-gift", "embroidery-design", "embroidered-apparel")): fit = "gan nganh"
                elif re.search("embroid|stickerei|theu", d): fit = "gan nganh"; r["note"] = (r["note"] + " xep gan nganh theo ten mien, ten san pham it nhac toi theu").strip()
            r["niche_fit"] = fit
            if twin.get(f): flags.append("3 san pham moi nhat trung voi " + ", ".join(twin[f][:3]))
            r["activity_score"] = score; r["activity_state"] = state; r["trust_flags"] = "; ".join(flags)
            if r["status"] != "ok": p = 9
            elif not feed: p = 5
            elif state.startswith("bo hoang"): p = 8
            elif any(z.startswith("can xem lai") or z.startswith("ten mien duoi 6") for z in flags): p = 7
            elif fit == "lech nganh": p = 6
            elif fit == "chua do" or score == "": p = 4
            elif score >= 70 and fit == "dung nganh": p = 1
            elif score >= 70: p = 2
            elif score >= 40: p = 3
            else: p = 4
            r["priority"] = p
            n30 = r.get("new_products_30d", "")
            r["suggested_read_minutes"] = "" if p > 3 else 60 if n30 != "" and n30 >= 100 else 360 if n30 != "" and n30 >= 10 else 1440 if n30 != "" and n30 >= 1 else 4320
            k = r["domain"]
            if k not in rows or rows[k]["priority"] > p: rows[k] = r
    # Nhom shop trung hang: giu mot shop (diem cao, ten mien lau nam nhat), cac ban con lai xuong muc 7
    seen = set()
    for d in list(twin):
        grp = [x for x in [d] + twin[d] if x in rows and rows[x]["priority"] <= 4]
        if len(grp) < 2 or d in seen: continue
        seen.update(grp)
        keep = min(grp, key=lambda x: (rows[x]["priority"], rows[x].get("domain_registered") or "9999", len(x), x))
        for x in grp:
            if x != keep:
                rows[x]["priority"] = 7; rows[x]["suggested_read_minutes"] = ""; rows[x]["note"] = (rows[x]["note"] + f" trung hang voi {keep}, chi doc {keep}").strip()
    R = sorted(rows.values(), key=lambda r: (r["priority"], -(r["activity_score"] or 0), -num(r["products_estimate"]), r["domain"]))
    with open(out + "/nguon-shop.csv", "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, COLS, extrasaction="ignore"); w.writeheader(); w.writerows(R)
    json.dump({r["domain"]: {c: r.get(c, "") for c in COLS} for r in R}, open(out + "/nguon-shop.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(len(R), collections.Counter(r["status"] for r in R), sorted(collections.Counter(r["priority"] for r in R).items()))
    F = [r for r in R if r["priority"] <= 4]
    print("doc duoc & khong bo hoang:", len(F), "san pham >=", sum(low(r["products_estimate"]) for r in F))
    print(collections.Counter(r["activity_state"] for r in R if r["priority"] <= 8).most_common())
    print(collections.Counter(r["country"] for r in F).most_common(15))
    json.dump({"tong": len(R), "p": dict(collections.Counter(str(r["priority"]) for r in R)), "sp": sum(low(r["products_estimate"]) for r in F)}, open("summary.json","w"))
if __name__ == "__main__": main()
