"""Đo một hoặc nhiều tệp thêu (DST, PES, JEF, EXP...). Cần: pip install pyembroidery
Dùng:
  python kiem_tep_theu.py tep.dst --dich 99.06 [--khung 130x180] [--dung-sai 0.1]
  python kiem_tep_theu.py cu.dst moi.dst            (đo cạnh nhau, không chấm cỡ)
Mã thoát: 0 đạt hoặc chỉ đo, 1 sai cỡ / quá khung / đầu tệp DST lệch, 2 không đọc được tệp.
pyembroidery dùng đơn vị 0,1 mm. Chỉ mũi STITCH được tính vào cỡ, không tính bước nhảy."""
import argparse, math, re, sys
import pyembroidery as pe


def do(path):
    p = pe.read(path)
    if p is None:
        raise ValueError("không nhận ra định dạng")
    kim, dai, truoc = [], [], None
    for x, y, c in p.stitches:
        c &= pe.COMMAND_MASK
        if c == pe.STITCH:
            if truoc is not None:
                dai.append(math.hypot(x - truoc[0], y - truoc[1]) / 10)
            kim.append((x, y))
        if c in (pe.STITCH, pe.JUMP):
            truoc = (x, y)
    if not kim:
        raise ValueError("tệp không có mũi nào")
    xs, ys = [k[0] for k in kim], [k[1] for k in kim]
    n = len(dai) or 1
    kq = {
        "rong_mm": round((max(xs) - min(xs)) / 10, 2),
        "cao_mm": round((max(ys) - min(ys)) / 10, 2),
        "so_mui": len(kim),
        "mui_duoi_0_5mm_%": round(100 * sum(d < 0.5 for d in dai) / n, 1),
        "mui_duoi_1mm_%": round(100 * sum(d < 1 for d in dai) / n, 1),
        "mui_tb_mm": round(sum(dai) / n, 2),
        "mui_dai_nhat_mm": round(max(dai, default=0), 1),
        "cat_chi": p.count_stitch_commands(pe.TRIM),
        "doi_mau": p.count_stitch_commands(pe.COLOR_CHANGE),
    }
    kq["canh_dai_mm"] = max(kq["rong_mm"], kq["cao_mm"])
    if path.lower().endswith(".dst"):
        with open(path, "rb") as f:
            dau = f.read(512).decode("latin1")
        f = {k: int(v) for k, v in re.findall(r"([+-][XY]):\s*(\d+)", dau)}
        if len(f) == 4:
            kq["dau_tep_rong_mm"] = (f["+X"] + f["-X"]) / 10
            kq["dau_tep_cao_mm"] = (f["+Y"] + f["-Y"]) / 10
    return kq


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("tep", nargs="+")
    a.add_argument("--dich", type=float, help="cạnh dài mong muốn, mm")
    a.add_argument("--khung", help="vùng thêu của khung, mm, ví dụ 130x180")
    a.add_argument("--dung-sai", type=float, default=0.1)
    o = a.parse_args()
    khung = [float(v) for v in o.khung.lower().split("x")] if o.khung else None
    ma = 0
    for t in o.tep:
        print("==", t)
        try:
            k = do(t)
        except Exception as e:
            print("LỖI:", e)
            ma = 2
            continue
        loi = []
        if o.dich is not None:
            k["lech_mm"] = round(k["canh_dai_mm"] - o.dich, 2)
            if abs(k["lech_mm"]) > o.dung_sai + 1e-9:
                loi.append("sai cỡ")
        if khung:
            w, h = k["rong_mm"], k["cao_mm"]
            if not (w <= khung[0] and h <= khung[1]):
                loi.append("quá khung" + (" (xoay 90 độ thì vừa)" if h <= khung[0] and w <= khung[1] else ""))
        if "dau_tep_rong_mm" in k and (abs(k["dau_tep_rong_mm"] - k["rong_mm"]) > 0.1 + 1e-9
                                       or abs(k["dau_tep_cao_mm"] - k["cao_mm"]) > 0.1 + 1e-9):
            loi.append("đầu tệp DST lệch với mũi thật")
        for ten, v in k.items():
            print(f"  {ten} = {v}")
        if o.dich is not None or khung or loi:
            print("  KẾT QUẢ:", "KHÔNG ĐẠT: " + ", ".join(loi) if loi else "ĐẠT")
        if loi:
            ma = max(ma, 1)
    return ma


if __name__ == "__main__":
    sys.exit(main())
