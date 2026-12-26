#!/usr/bin/env python3
"""Cài bộ não vào máy này, để mở dự án nào agent cũng biết phong cách.
Chạy: python cong-cu/cai-dat.py          xem sẽ làm gì
      python cong-cu/cai-dat.py --lam    làm thật (chạy lại được, có sao lưu .truoc-bo-nao)

- Chép skill vào ~/.claude/skills (Claude Code) và ~/.agents/skills (Antigravity, Codex).
- Thêm một khối có đánh dấu vào tệp hướng dẫn chung của từng agent. Phần khác trong tệp giữ nguyên."""
import re, shutil, sys
from pathlib import Path

GOC = Path(__file__).resolve().parent.parent
NHA = Path.home()
DAU, CUOI = '<!-- BO-NAO:BAT-DAU -->', '<!-- BO-NAO:HET -->'
TEP = [NHA / '.claude/CLAUDE.md', NHA / '.gemini/AGENTS.md', NHA / '.codex/AGENTS.md']

def main():
    lam = '--lam' in sys.argv
    print('Làm thật.' if lam else 'Mới xem thử, thêm --lam để làm thật.')
    for noi in (NHA / '.claude/skills', NHA / '.agents/skills'):
        for d in sorted((GOC / '.agents/skills').iterdir()):
            dich = noi / d.name
            print(('thay ' if dich.exists() else 'thêm ') + str(dich))
            if lam:
                noi.mkdir(parents=True, exist_ok=True)
                shutil.copytree(d, dich, dirs_exist_ok=True)
    khoi = (f'{DAU}\nBộ não chung nằm ở `{GOC.as_posix()}`. Mọi đường dẫn trong khối này tính từ đó. '
            f'Kéo bản mới nhất (`git pull`) khi bắt đầu phiên.\n\n{(GOC / "AGENTS.md").read_text("utf-8")}\n{CUOI}')
    for t in TEP:
        cu = t.read_text('utf-8') if t.exists() else ''
        sach = re.sub(re.escape(DAU) + r'.*?' + re.escape(CUOI) + r'\n*', '', cu, flags=re.S)
        print(('sửa ' if cu else 'tạo ') + str(t))
        if lam:
            t.parent.mkdir(parents=True, exist_ok=True)
            luu = t.with_name(t.name + '.truoc-bo-nao')
            if cu and not luu.exists():
                luu.write_text(cu, 'utf-8')
            t.write_text(khoi + '\n' + ('\n' + sach.lstrip() if sach.strip() else ''), 'utf-8')

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main()
