#!/usr/bin/env python3
"""Ghi, kiểm và đóng gói bộ bàn giao. Cách dùng: xem MAU-CAP-NHAT.md cùng thư mục."""
import argparse, datetime as dt, hashlib, json, os, re, sys, time, unicodedata, urllib.request, zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
MAIN = os.path.join(ROOT, 'BAN-GIAO.md')
LOGS = os.path.join(HERE, 'nhat-ky')
LOCK = os.path.join(HERE, '.dang-ghi')
SHARED = '/mnt/project-files/'
PARTS = {'hien-trang': '01-hien-trang.md', 'van-hanh': '02-van-hanh.md', 'phong-ban': '03-phong-ban.md', 'ky-thuat': '04-ky-thuat.md', 'luat': '05-luat.md'}
NAMES = {'hien-trang': 'Hiện trạng', 'van-hanh': 'Vận hành', 'phong-ban': 'Phòng ban', 'ky-thuat': 'Kỹ thuật', 'luat': 'Luật', 'chung': 'Chung'}
HEALTH = 'https://marketing.inkica.com/health'
STAMP = re.compile(r'^\*Cập nhật: (\d\d/\d\d/\d{4} \d\d:\d\d), luồng "([^"]*)", xem lại sau (\d+) ngày\.\*$', re.M)
SECRETS = [
    ('địa chỉ IP', re.compile(r'\b(?!127\.0\.0\.1|0\.0\.0\.0)(?:\d{1,3}\.){3}\d{1,3}\b')),
    ('email', re.compile(r'[\w.+-]+@[\w-]+\.[a-z]{2,}', re.I)),
    ('khóa', re.compile(r'(?:sk|pk|ghp|gho|github_pat|xox[bp]|AKIA)[-_A-Za-z0-9]{16,}|-----BEGIN|eyJ[\w-]{20,}\.')),
    ('mật khẩu', re.compile(r'(?:password|passwd|mật khẩu|secret|token)\s*[:=]\s*\S{6,}', re.I)),
]
MAX_PART = 20_000
# Đã đọc tay: chỉ có email công khai của Inkica hoặc địa chỉ noreply, không có thông tin riêng.
PUBLIC = {'ho-so-inkica/HO-SO-SAN-PHAM-INKICA.md', 'ghep-giao-dien-moi/cum-7/DOC-TRUOC.md'}
KEEP = 30
# Thư mục của app khác: không vào gói bàn giao này.
OTHER_APPS = re.compile(r'myerp|ai-tools|extract|mockup|upscale|remove-bg|inkica-ui|loi-theu|nguon-ai')
# Lệnh kiểu cũ (marketing MỤC) vẫn chạy, tự chuyển sang phần mới.
OLD = {1: ('hien-trang', 1), 2: ('ky-thuat', 1), 3: ('ky-thuat', 2), 4: ('hien-trang', 2), 5: ('hien-trang', 3), 6: ('hien-trang', 4), 7: ('luat', 2), 8: ('ky-thuat', 4), 9: ('ky-thuat', 6)}


def now():
    return dt.datetime.now(dt.timezone.utc) + dt.timedelta(hours=7)


def read(path):
    with open(path, encoding='utf-8', newline='') as f:
        return f.read()


def write(path, text):
    # Ổ chung là ổ mạng: ghi tệp tạm rồi đổi tên để không ai đọc phải nửa tệp.
    tmp = f'{path}.{os.getpid()}.tmp'
    with open(tmp, 'w', encoding='utf-8', newline='') as f:
        f.write(text)
        f.flush()
        os.fsync(f.fileno())
    os.replace(tmp, path)


class Turn:
    """Mỗi lúc một người ghi. Khóa bị bỏ quên quá hai phút thì gỡ."""
    def __enter__(self):
        end = time.time() + 60
        while True:
            try:
                os.mkdir(LOCK)
                return self
            except FileExistsError:
                try:
                    if time.time() - os.path.getmtime(LOCK) > 120:
                        os.rmdir(LOCK)
                        continue
                except OSError:
                    continue
                if time.time() > end:
                    sys.exit('Có luồng khác đang ghi quá một phút. Thử lại sau.')
                time.sleep(0.5)

    def __exit__(self, *_):
        try:
            os.rmdir(LOCK)
        except OSError:
            pass


def leaks(text):
    return [f'{name}: {m.group(0)[:12]}…' for name, rx in SECRETS for m in rx.finditer(text)]


def refuse_leaks(*texts):
    found = [x for t in texts if t for x in leaks(t)]
    if found:
        sys.exit('KHÔNG GHI, có thứ không được ghi vào đây: ' + '; '.join(found))


def section(text, number):
    heads = [(m.start(), int(m.group(1))) for m in re.finditer(r'^## (\d)\. ', text, re.M)]
    for i, (at, n) in enumerate(heads):
        if n == number:
            return at, heads[i + 1][0] if i + 1 < len(heads) else len(text)
    sys.exit(f'Không có mục {number}.')


def restamp(body, who):
    if len(STAMP.findall(body)) != 1:
        sys.exit('Mục này thiếu dòng "Cập nhật". Xem các mục khác rồi thêm lại.')
    return STAMP.sub(lambda m: f'*Cập nhật: {now():%d/%m/%Y %H:%M}, luồng "{who}", xem lại sau {m.group(3)} ngày.*', body)


def change(part, number, who, how):
    path = os.path.join(HERE, PARTS[part])
    text = read(path)
    a, b = section(text, number)
    body = restamp(how(text[a:b]), who)
    new = text[:a] + body + text[b:]
    if len(new.encode()) > MAX_PART:
        sys.exit(f'Tệp sẽ quá {MAX_PART} byte. Chuyển chi tiết sang DOC-TRUOC.md của bạn rồi chỉ để đường dẫn.')
    write(path, new)


def slug(s):
    s = unicodedata.normalize('NFD', s.replace('đ', 'd').replace('Đ', 'D')).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')[:40] or 'luong'


def log(part, who, line):
    os.makedirs(LOGS, exist_ok=True)
    base = os.path.join(LOGS, f'{now():%Y%m%d-%H%M%S%f}-{slug(who)}')
    path, n = base + '.md', 1
    while os.path.exists(path):
        n += 1
        path = f'{base}-{n}.md'
    write(path, f'{now():%d/%m %H:%M} | {NAMES[part]} | {who} | {" ".join(line.split())}\n')


def relog():
    names = sorted((f for f in os.listdir(LOGS) if f.endswith('.md')), reverse=True)[:KEEP]
    rows = ['| Lúc | Phần | Ai | Đổi gì |', '|---|---|---|---|']
    for f in names:
        cells = read(os.path.join(LOGS, f)).strip().split(' | ', 3)
        rows.append('| ' + ' | '.join(c.replace('|', '/') for c in cells) + ' |')
    text = read(MAIN)
    a, b = '<!-- NHAT-KY:BAT-DAU -->', '<!-- NHAT-KY:HET -->'
    if text.count(a) != 1 or text.count(b) != 1:
        sys.exit('BAN-GIAO.md mất dấu mốc nhật ký.')
    head, rest = text.split(a)
    write(MAIN, head + a + '\n' + '\n'.join(rows) + '\n' + b + rest.split(b)[1])


def files():
    return [MAIN] + [os.path.join(HERE, f) for f in [*PARTS.values(), 'MAU-CAP-NHAT.md']]


def live(url):
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'ban-giao-check/1.0'}), timeout=15) as r:
            return json.load(r).get('gitSha')
    except Exception as e:  # mạng bị chặn thì nói là chưa hỏi được, không coi là đạt
        return e


def check():
    bad = notes = 0
    for path in files():
        text, name = read(path), os.path.basename(path)
        for m in STAMP.finditer(text):
            age = now().replace(tzinfo=None) - dt.datetime.strptime(m.group(1), '%d/%m/%Y %H:%M')
            if age > dt.timedelta(days=int(m.group(3))):
                head = re.findall(r'^## (.+)$', text[:m.start()], re.M)[-1]
                print(f'CŨ      {name}, mục {head}: ghi lúc {m.group(1)}')
                bad += 1
        heads = len(re.findall(r'^## \d\. ', text, re.M))
        if name in PARTS.values() and len(STAMP.findall(text)) != heads:
            print(f'THIẾU   {name}: {heads} mục mà có {len(STAMP.findall(text))} dòng "Cập nhật"')
            bad += 1
        seen = {p.rstrip('.,;:') for p in re.findall(re.escape(SHARED) + r'[^\s`"\')|<>…]+', text)}
        seen |= {os.path.join(os.path.dirname(path), p) for p in re.findall(r'\]\((?!https?:|#)([^)]+)\)', text)}
        for p in sorted(seen):
            real = p.replace(SHARED, ROOT + '/', 1) if p.startswith(SHARED) else p
            if not os.path.exists(real):
                print(f'HỎNG    {name}: không có {p}')
                bad += 1
        for x in leaks(text):
            print(f'LỘ      {name}: {x}')
            bad += 1
        waiting = text.count('hưa kiểm') if name in PARTS.values() else 0
        if waiting:
            print(f'NHẮC    {name}: {waiting} chỗ ghi "chưa kiểm"')
            notes += 1
    text = read(os.path.join(HERE, PARTS['hien-trang']))
    a, b = section(text, 1)
    sha = live(HEALTH)
    if not isinstance(sha, str):
        print(f'NHẮC    chưa hỏi được {HEALTH}: {sha}')
        notes += 1
    elif f'Bản đang chạy: `{sha[:8]}`' not in text[a:b]:
        print(f'LỆCH    trang đang chạy {sha}, mục 1 của {PARTS["hien-trang"]} chưa ghi bản này')
        bad += 1
    else:
        print(f'KHỚP    trang đang chạy {sha}')
    print(f'\n{"ĐẠT" if not bad else str(bad) + " chỗ phải sửa"}, {notes} chỗ nhắc.')
    return bad


def pack():
    out = os.path.join(HERE, 'ban-giao-day-du.zip')
    want = set()
    for path in files() + [os.path.join(HERE, 'cap-nhat.py')]:
        want.add(os.path.relpath(path, ROOT))
    for base in ('ban-giao/nhat-ky', 'ky-nang/ghi-chep'):
        want |= {f'{base}/{f}' for f in os.listdir(os.path.join(ROOT, base)) if f.endswith('.md')}
    want.add('ky-nang/bo-skill-inkica.zip')
    # Mọi tài liệu .md mà bộ bàn giao trỏ tới, và DOC-TRUOC.md của từng tính năng (sâu tối đa hai thư mục).
    for path in files():
        for p in re.findall(re.escape(SHARED) + r'([^\s`"\')|<>…]+\.(?:md|sh|txt))', read(path)):
            want.add(p)
    for top in sorted(os.listdir(ROOT)):
        d = os.path.join(ROOT, top)
        if not os.path.isdir(d) or top == 'uploads' or OTHER_APPS.match(top):
            continue
        for sub in [''] + [s for s in sorted(os.listdir(d)) if os.path.isdir(os.path.join(d, s))]:
            p = os.path.join(top, sub, 'DOC-TRUOC.md') if sub else os.path.join(top, 'DOC-TRUOC.md')
            if os.path.exists(os.path.join(ROOT, p)):
                want.add(p)
    kept, skipped = 0, []
    tmp = out + '.tmp'
    with zipfile.ZipFile(tmp, 'w', zipfile.ZIP_DEFLATED) as z:
        for p in sorted(want):
            real = os.path.join(ROOT, p)
            if not os.path.isfile(real):
                skipped.append(f'{p} (không có)')
                continue
            if p.endswith(('.md', '.sh', '.txt')) and p not in PUBLIC:
                found = leaks(open(real, encoding='utf-8', errors='replace').read())
                if found:
                    skipped.append(f'{p} ({found[0]})')
                    continue
            z.write(real, 'ban-giao-inkica/' + p)
            kept += 1
    os.replace(tmp, out)
    print(f'Đã gom {kept} tệp vào {out} ({os.path.getsize(out) // 1024} KB).')
    for s in skipped:
        print('BỎ RA  ', s)


BLOCK = re.compile(r'^### (\d{4}-\d\d-\d\d \d\d:\d\d) \| ([\w-]+) \| (\d) \| (.+?)\s*$', re.M)
MERGED = os.path.join(HERE, 'da-gop.txt')


def merge(path, all_done=False):
    """Gộp các khối agent trên máy đã ghi. Khối đã gộp nhớ bằng dấu băm, chạy lại không gộp hai lần."""
    text = read(path).replace('\r\n', '\n').lstrip('\ufeff')
    text = text.split('\n## Các khối\n', 1)[-1]
    done = set(read(MERGED).split()) if os.path.exists(MERGED) else set()
    marks, left = list(BLOCK.finditer(text)), 0
    strange = [h for h in re.findall(r'^### .*$', text, re.M) if not BLOCK.match(h)]
    for h in strange:
        print('SAI MẪU ', h)
    for i, m in enumerate(marks):
        raw = text[m.start():marks[i + 1].start() if i + 1 < len(marks) else len(text)]
        raw = raw[:4] + raw[4:].split('\n### ', 1)[0].strip()  # tiêu đề sai mẫu ngay sau không được làm đổi dấu băm
        key = hashlib.sha256(raw.encode()).hexdigest()[:16]
        if key in done:
            continue
        if all_done:  # khối vướng đã ghi tay xong
            done.add(key)
            write(MERGED, '\n'.join(sorted(done)) + '\n')
            print('ĐÁNH DẤU XONG', m.group(0))
            continue
        when, part, number, who = m.groups()
        if part == 'marketing' and int(number) in OLD:
            part, number = OLD[int(number)]
        field = {k: v.strip() for k, v in re.findall(r'^(Cũ|Mới|Nhật ký): ?(.*?)(?=^(?:Cũ|Mới|Nhật ký):|\Z)', raw, re.M | re.S)}
        new, old, note = field.get('Mới', ''), field.get('Cũ', ''), field.get('Nhật ký', '')
        who = who.replace('"', "'")
        try:
            if part not in NAMES or not (new or note):
                sys.exit('sai tên phần hoặc khối trống')
            refuse_leaks(raw)
            if part != 'chung' and int(number):
                if old:
                    def how(body):
                        if body.count(old) != 1:
                            sys.exit(f'đoạn cũ có {body.count(old)} chỗ trong mục {number}')
                        return body.replace(old, new)
                elif new:
                    def how(body):
                        return body.rstrip('\n') + '\n- ' + new.removeprefix('- ') + '\n\n'
                else:
                    def how(body):
                        return body
                change(part, int(number), who, how)
            log(part, who, f'({when}, ghi trên máy) {note or new}')
        except SystemExit as e:
            print(f'CHƯA GỘP {m.group(0)}: {e}')
            left += 1
            continue
        done.add(key)
        write(MERGED, '\n'.join(sorted(done)) + '\n')
        print('ĐÃ GỘP  ', m.group(0))
    relog()
    return left + len(strange)


def copy_for_pc(out):
    """Một tệp duy nhất cho máy: tệp chính và các phần nối liền nhau."""
    head = (f'> **BẢN CHÉP cho agent làm trên máy này, chép lúc {now():%d/%m/%Y %H:%M}.** Vào là đọc, xong việc là ghi.\n'
            '> Ghi vào `BAN-GIAO-GHI-O-DAY.md` cùng thư mục, KHÔNG sửa tệp này. Đọc cả các khối trong tệp đó: khối nào mới hơn giờ chép ở trên thì tin khối đó.\n'
            '> Đường dẫn `/mnt/project-files/...` không có trên máy: tài liệu đó nằm trong `BAN-GIAO-TAI-LIEU.zip` cùng thư mục (tài liệu chữ); bản vá và gói mã thì hỏi chủ dự án lấy từ Thư viện của dự án Claude.\n\n')
    body = read(MAIN)
    for part, f in PARTS.items():
        body += f'\n\n---\n\n<!-- phần: {part} -->\n' + read(os.path.join(HERE, f))
    write(out, head + body)
    print('Đã chép ra', out)


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    sub = ap.add_subparsers(dest='cmd', required=True)
    for name in ('sua', 'them', 'dung', 'ghi'):
        p = sub.add_parser(name)
        p.add_argument('phan', choices=list(NAMES) if name == 'ghi' else list(PARTS))
        if name != 'ghi':
            p.add_argument('muc', type=int, choices=range(1, 10))
        p.add_argument('--luong', required=True)
        p.add_argument('--nhat-ky', dest='nk', required=name in ('ghi', 'sua', 'them'))
        for opt in {'sua': ('cu', 'moi'), 'them': ('dong',)}.get(name, ()):
            p.add_argument(f'--{opt}')
            p.add_argument(f'--{opt}-tep')
    sub.add_parser('kiem')
    sub.add_parser('goi')
    g = sub.add_parser('gop')
    g.add_argument('tep')
    g.add_argument('--da-ghi-tay', action='store_true')
    sub.add_parser('chep').add_argument('ra')
    argv = sys.argv[1:]
    if len(argv) > 2 and argv[1] == 'marketing':
        if argv[0] == 'ghi':
            argv[1] = 'chung'
        elif argv[2].isdigit() and int(argv[2]) in OLD:
            argv[1], argv[2] = (str(x) for x in OLD[int(argv[2])])
            print(f'Bộ bàn giao đã chia lại: ghi vào phần {argv[1]}, mục {argv[2]}.')
    a = ap.parse_args(argv)
    if a.cmd == 'kiem':
        sys.exit(1 if check() else 0)
    if a.cmd == 'goi':
        with Turn():
            pack()
        return

    if a.cmd == 'gop':
        with Turn():
            sys.exit(1 if merge(a.tep, a.da_ghi_tay) else 0)
    if a.cmd == 'chep':
        return copy_for_pc(a.ra)

    def given(opt):
        f = getattr(a, opt + '_tep')
        v = read(f).rstrip('\n') if f else getattr(a, opt)
        if v is None:
            sys.exit(f'Thiếu --{opt} hoặc --{opt}-tep.')
        return v

    if '"' in a.luong:
        sys.exit('Tên luồng không được có dấu ngoặc kép.')
    if a.cmd == 'sua':
        old, new = given('cu'), given('moi')
        refuse_leaks(new, a.nk)

        def how(body):
            if not old or body.count(old) != 1:
                sys.exit(f'KHÔNG GHI: đoạn cũ xuất hiện {body.count(old) if old else 0} lần trong mục {a.muc}, phải đúng 1. Đọc lại mục đó.')
            if not new and f'\n{old}\n' in body:  # xóa cả dòng thì không để lại dòng trống
                return body.replace(f'\n{old}\n', '\n')
            return re.sub(r'\n- *(?=\n)', '', body.replace(old, new))
    elif a.cmd == 'them':
        line = given('dong')
        refuse_leaks(line, a.nk)

        def how(body):
            return body.rstrip('\n') + '\n- ' + line.removeprefix('- ') + '\n\n'
    else:
        refuse_leaks(a.nk)

        def how(body):
            return body
    with Turn():
        if a.cmd != 'ghi':
            change(a.phan, a.muc, a.luong, how)
        if a.nk:
            log(a.phan, a.luong, a.nk)
            relog()
    print('Đã ghi.')


if __name__ == '__main__':
    main()
