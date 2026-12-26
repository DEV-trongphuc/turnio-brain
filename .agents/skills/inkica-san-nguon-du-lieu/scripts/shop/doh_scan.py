#!/usr/bin/env python3
"""Tim shop Shopify trong bang xep hang ten mien cong khai qua dich vu DNS cong khai (dns.google). Dia chi 23.227.38.x la cua Shopify.
Khong gui yeu cau nao toi shop. Dung: doh_scan.py <domains.txt> <out.txt> <phan i> <tong phan> <qps moi phan>. Chay lai duoc. Tu dung khi loi qua 20% hoac bi 429."""
import sys, os, time, threading, requests
from concurrent.futures import ThreadPoolExecutor
S, O, I, N, Q = sys.argv[1], f"{sys.argv[2]}.{sys.argv[3]}", int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
D = [l.strip() for l in open(S)][I::N]; pos = int(open(O + ".pos").read()) if os.path.exists(O + ".pos") else 0
L = threading.local(); st = dict(n=0, err=0, lim=0, hit=0); lk = threading.Lock(); out = open(O, "a")
def q(d):
    if not hasattr(L, "s"): L.s = requests.Session()
    try:
        r = L.s.get("https://dns.google/resolve", params={"name": d, "type": "A"}, timeout=8); c = r.status_code
        hit = c == 200 and '"23.227.38.' in r.text
    except Exception: c, hit = 0, False
    with lk:
        st["n"] += 1; st["err"] += c != 200; st["lim"] += c == 429
        if hit: st["hit"] += 1; out.write(d + "\n")
with ThreadPoolExecutor(24) as ex:
    B = Q * 10
    for k in range(pos, len(D), B):
        t = time.time(); st["n"] = st["err"] = 0; list(ex.map(q, D[k:k + B])); out.flush(); open(O + ".pos", "w").write(str(k + B))
        print(k + B, len(D), st, round(time.time() - t, 1), flush=True)
        if st["lim"] or st["err"] > .2 * B: print("dung", flush=True); break
        time.sleep(max(0, 10 - (time.time() - t)))
