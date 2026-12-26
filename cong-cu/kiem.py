#!/usr/bin/env python3
"""Kiểm kho trước khi đẩy: khóa lọt, đường dẫn hỏng, skill thiếu phần đầu, tệp quá dài.
Chạy: python cong-cu/kiem.py        Thoát 0 là sạch."""
import re, sys
from pathlib import Path
from urllib.parse import unquote

GOC = Path(__file__).resolve().parent.parent
CHU = {'.md', '.py', '.js', '.mjs', '.cjs', '.ts', '.tsx', '.json', '.html', '.sh', '.txt', '.css', '.yml', '.yaml', '.env', ''}
KHOA = [
    ('khóa', re.compile(r'(?:\bsk-|\bpk_|ghp_|gho_|ghs_|github_pat_|xox[abp]-|AKIA|ASIA)[-_A-Za-z0-9]{12,}|AIza[-_A-Za-z0-9]{30,}|-----BEGIN [A-Z ]*PRIVATE|eyJ[\w-]{20,}\.[\w-]{10,}')),
    ('mật khẩu', re.compile(r'(?:password|passwd|mật khẩu|secret|api_?key|token)["\']?\s*[:=]\s*["\'][^"\'\s]{8,}["\']', re.I)),
    ('địa chỉ máy', re.compile(r'(?<![\d.])(?!127\.|0\.0\.0\.0|10\.|192\.168\.|255\.)(?:\d{1,3}\.){3}\d{1,3}(?![\d.])')),
    ('email', re.compile(r'[\w.+-]+@(?!(?:[\w-]+\.)*(?:example|test|vidu)\b)[\w-]+\.(?:com|vn|net|org|io)\b', re.I)),
    ('số điện thoại', re.compile(r'(?<!\d)(?:\+84|0)(?:3|5|7|8|9)\d{8}(?!\d)')),
]
DAN = re.compile(r'\]\(([^)\s]+)\)')

def main():
    loi = []
    for p in sorted(GOC.rglob('*')):
        r = p.relative_to(GOC)
        if '.git' in r.parts or not p.is_file() or r.parts[:2] == ('.claude', 'skills'):
            continue
        if p.stat().st_size > 50_000_000:
            loi.append(f'{r}: trên 50 MB, GitHub sẽ cảnh báo')
        if p.suffix.lower() not in CHU:
            continue
        chu = p.read_text('utf-8', 'replace')
        for so, dong in enumerate(chu.splitlines(), 1):
            for ten, mau in KHOA:
                if mau.search(dong) and 're.compile' not in dong:
                    loi.append(f'{r}:{so}: có vẻ là {ten}')
        if p.suffix == '.md':
            for d in DAN.findall(chu):
                if '://' in d or d.startswith(('#', 'mailto:')):
                    continue
                if not (p.parent / unquote(d.split('#')[0])).exists():
                    loi.append(f'{r}: đường dẫn hỏng {d}')
    if (GOC / 'AGENTS.md').stat().st_size > 8192:
        loi.append('AGENTS.md: trên 8 KB, rút bớt sang nao/')
    for p in (GOC / 'nao').glob('*.md'):
        if p.stat().st_size > 10240:
            loi.append(f'nao/{p.name}: trên 10 KB, tách bớt')
    for d in sorted((GOC / '.agents/skills').iterdir()):
        dau = (d / 'SKILL.md').read_text('utf-8').split('---') if (d / 'SKILL.md').exists() else []
        if len(dau) < 3 or f'name: {d.name}' not in dau[1] or 'description: "' not in dau[1]:
            loi.append(f'skill {d.name}: phần đầu SKILL.md sai hoặc thiếu')
    print('\n'.join(loi) if loi else 'Sạch.')
    return 1 if loi else 0

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    sys.exit(main())
