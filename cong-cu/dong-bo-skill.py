#!/usr/bin/env python3
"""So bộ skill gốc với bản chép trong kho, và chép sang khi thêm --ghi.
Chạy: python cong-cu/dong-bo-skill.py <thư mục bo-skill gốc> [--ghi]

Skill đã bị sửa ngay trong kho kể từ lần chép trước thì KHÔNG đè: công cụ báo tên để đưa về gốc trước.
Ảnh và phim chỉ so tên, vì ổ chung có thể thêm dữ liệu phụ vào tệp. Ảnh gốc đổi nội dung mà
giữ nguyên tên thì xóa ảnh cũ trong kho rồi chạy lại."""
import hashlib, json, shutil, sys
from pathlib import Path

KHO = Path(__file__).resolve().parent.parent / '.agents/skills'
MOC = Path(__file__).resolve().parent / 'moc-skill.json'
HINH = {'.jpg', '.jpeg', '.png', '.webp', '.mp4'}

def lay(goc):
    ra = {}
    for p in sorted(goc.rglob('*')):
        if p.is_file() and '__pycache__' not in p.parts:
            t = p.relative_to(goc).as_posix()
            ra[t] = 'hinh' if p.suffix.lower() in HINH else hashlib.sha256(p.read_bytes().replace(b'\r\n', b'\n')).hexdigest()
    return ra

def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    goc, ghi = Path(sys.argv[1]), '--ghi' in sys.argv
    skill = [d for d in sorted(goc.iterdir()) if (d / 'SKILL.md').exists()]
    if not skill:
        sys.exit('Không thấy skill nào ở ' + str(goc))
    moc = json.loads(MOC.read_text('utf-8')) if MOC.exists() else {}
    ket = 0
    for d in skill:
        a, dich = lay(d), KHO / d.name
        b = lay(dich) if dich.exists() else {}
        if a == b:
            moc[d.name] = a
            continue
        if b and b != moc.get(d.name):
            print(f'{d.name}: ĐÃ SỬA TRONG KHO, đưa về gốc trước rồi chạy lại')
            ket = 1
            continue
        doi = sorted(t for t in a.keys() | b.keys() if a.get(t) != b.get(t))
        print(f'{d.name}: {"đã chép" if ghi else "lệch"} {len(doi)} tệp: ' + ', '.join(doi[:6]))
        if ghi:
            for t in doi:
                if t in a:
                    (dich / t).parent.mkdir(parents=True, exist_ok=True)
                    shutil.copyfile(d / t, dich / t)
                else:
                    (dich / t).unlink()
            moc[d.name] = a
        else:
            ket = 1
    for d in KHO.iterdir():
        if d.name not in {s.name for s in skill}:
            print(f'{d.name}: chỉ có trong kho, chưa có ở gốc')
    if ghi:
        MOC.write_text(json.dumps(moc, indent=1, sort_keys=True, ensure_ascii=False) + '\n', 'utf-8')
    print('Khớp.' if not ket else 'Còn chỗ lệch.')
    return ket

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    sys.exit(main())
