"""Lay logo that cua tung trang. Dung: python3 -I lay-logo.py <thu-muc-ra> <danh-sach.txt>
Moi dong cua danh sach: ten-mien|Ten hien thi|https://trang-chu/ . Can curl va Pillow."""
import sys, re, json, io, subprocess, os, urllib.parse
if len(sys.argv) != 3: sys.exit(__doc__)
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
SITES = [tuple(x.strip() for x in l.split('|')) for l in open(sys.argv[2], encoding='utf8') if l.count('|') == 2]
if not all(re.fullmatch(r'[a-z0-9][a-z0-9.-]*', s[0]) and s[2].startswith('https://') for s in SITES): sys.exit('Dong sai dang: ten-mien|Ten|https://...')
UA='LogoReader/1.0'
def get(url, binary=True):
    r = subprocess.run(['curl','-sL','-m','20','-A',UA,'-w','\n%{http_code}','--',url],capture_output=True)
    body, _, code = r.stdout.rpartition(b'\n')
    return (body if code.strip()==b'200' else None)
res=[]
for sid,name,home in SITES:
    html = get(home)
    cands=[]
    if html:
        t = html.decode('utf8','ignore')
        for m in re.finditer(r'<link\b[^>]*>', t, re.I):
            tag=m.group(0)
            rel=re.search(r'rel=["\']?([^"\'>]+)',tag,re.I); href=re.search(r'href=["\']?([^"\'\s>]+)',tag,re.I)
            if not rel or not href: continue
            rl=rel.group(1).lower()
            if 'icon' not in rl: continue
            sz=re.search(r'sizes=["\']?(\d+)x',tag,re.I); s=int(sz.group(1)) if sz else 0
            h=urllib.parse.urljoin(home, href.group(1).replace('&amp;','&'))
            score = 1000 if h.split('?')[0].endswith('.svg') and 'mask' not in rl else (s or (180 if 'apple' in rl else 32))
            if 'mask' in rl: score=1
            cands.append((score,h))
    cands.sort(reverse=True)
    cands += [(0,urllib.parse.urljoin(home,'/apple-touch-icon.png')),(0,urllib.parse.urljoin(home,'/favicon.ico'))]
    got=None
    for _,h in cands[:6]:
        b=get(h)
        if not b or len(b)<100: continue
        head=b[:300].lstrip()
        if head.startswith(b'<svg') or head.startswith(b'<?xml') and b'<svg' in b[:2000]:
            if b'<script' in b.lower(): continue
            fn=f'{sid}.svg'; open(os.path.join(out,fn),'wb').write(b); got=(fn,h,'svg'); break
        try:
            from PIL import Image
            im=Image.open(io.BytesIO(b))
            if getattr(im,'n_frames',1)>1 or im.format=='ICO':
                im=Image.open(io.BytesIO(b)); 
                if im.format=='ICO': im=im.ico.getimage(max(im.ico.sizes()))
            im=im.convert('RGBA')
            if im.width<32: continue
            if im.width>256: im=im.resize((256,round(256*im.height/im.width)),Image.LANCZOS)
            fn=f'{sid}.png'; im.save(os.path.join(out,fn)); got=(fn,h,f'{im.width}px'); break
        except Exception as e:
            continue
    print(sid, got, 'home=' + ('ok' if html else 'FAIL'), flush=True)
    res.append({'id':sid,'name':name,'site':home,'file':got[0] if got else None,'from':got[1] if got else None})
json.dump(res,open(os.path.join(out,'logos.json'),'w'),indent=1,ensure_ascii=False)
