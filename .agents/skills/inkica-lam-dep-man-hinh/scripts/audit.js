(() => {
  const W = window, D = document, vw = W.innerWidth, vh = W.innerHeight;
  const cs = e => W.getComputedStyle(e);
  const vis = e => { if (e.checkVisibility && !e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})) return false; const r = e.getBoundingClientRect(); return r.width >= 1 && r.height >= 1; };
  const sel = e => { let s = e.tagName.toLowerCase(); if (e.id) s += '#' + e.id; const c = (typeof e.className === 'string' ? e.className : (e.className && e.className.baseVal) || '').trim().split(/\s+/).filter(Boolean).slice(0,3).join('.'); if (c) s += '.' + c; return s.slice(0,70); };
  const tx = e => (e.innerText || e.textContent || '').replace(/\s+/g,' ').trim();
  const uniq = (a, k, n) => { const m = new Map(); for (const x of a) { const key = k(x); if (!m.has(key)) m.set(key, x); } return [...m.values()].slice(0, n); };
  const lineCount = node => { const r = D.createRange(); r.selectNodeContents(node); const rc = [...r.getClientRects()].filter(x => x.width > 1 && x.height > 1).sort((a,b) => a.top - b.top); let n = 0, bottom = -1e9; for (const x of rc) { if (x.top >= bottom - 2) { n++; bottom = x.bottom; } else bottom = Math.max(bottom, x.bottom); } return n; };
  // 1) co chu
  const hist = {}; let total = 0; const small = [];
  const tw = D.createTreeWalker(D.body, NodeFilter.SHOW_TEXT); let n;
  while ((n = tw.nextNode())) { const t = n.nodeValue.replace(/\s+/g,' ').trim(); if (!t) continue; const p = n.parentElement; if (!p || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|OPTION)$/.test(p.tagName) || !vis(p)) continue; const fs = Math.round(parseFloat(cs(p).fontSize)*10)/10; hist[fs] = (hist[fs]||0) + t.length; total += t.length; if (fs < 12) small.push({fs, t: t.slice(0,40), el: sel(p)}); }
  const fonts = Object.entries(hist).map(([k,v]) => [+k, v, Math.round(v*1000/total)/10]).sort((a,b) => a[0]-b[0]);
  const pctUnder = lim => Math.round(fonts.filter(f => f[0] < lim).reduce((s,f) => s+f[1], 0)*1000/Math.max(total,1))/10;
  // 2) nut, tab xuong dong
  const btnSel = 'button,[role=button],[role=tab],[role=menuitem],[role=option],a,summary,label,[class*=btn],[class*=Btn],[class*=chip],[class*=Chip],[class*=pill],[class*=Pill],[class*=tab],[class*=Tab],[class*=badge],[class*=Badge],[class*=tag]';
  const wrap = [];
  for (const b of D.querySelectorAll(btnSel)) { if (!vis(b)) continue; const t = tx(b); if (!t || t.length > 48) continue; const w = D.createTreeWalker(b, NodeFilter.SHOW_TEXT); let m, mx = 1; while ((m = w.nextNode())) { if (m.nodeValue.trim().length > 1) mx = Math.max(mx, lineCount(m)); } if (mx > 1) { const r = b.getBoundingClientRect(); wrap.push({t: t.slice(0,48), lines: mx, w: Math.round(r.width), el: sel(b)}); } }
  // 3) chu bi cat, tran
  const clip = [], spill = [];
  for (const e of D.body.querySelectorAll('*')) { if (!e.firstChild || e.children.length > 3) continue; const own = [...e.childNodes].some(c => c.nodeType === 3 && c.nodeValue.trim().length > 1); if (!own || !vis(e)) continue; const s = cs(e); if (s.display === 'inline') continue; const ox = e.scrollWidth - e.clientWidth, oy = e.scrollHeight - e.clientHeight; if (ox > 1) { if (/hidden|clip/.test(s.overflowX)) clip.push({t: tx(e).slice(0,50), cut: ox, ell: s.textOverflow === 'ellipsis', el: sel(e)}); else if (s.overflowX === 'visible') spill.push({t: tx(e).slice(0,50), over: ox, el: sel(e)}); } else if (oy > 3 && /hidden|clip/.test(s.overflowY)) clip.push({t: tx(e).slice(0,50), cutY: oy, clamp: s.webkitLineClamp, el: sel(e)}); }
  // 4) tran ngang trang, vung cuon ngang
  const de = D.documentElement, docW = Math.max(de.scrollWidth, D.body.scrollWidth), off = [], hscroll = [];
  for (const e of D.body.querySelectorAll('*')) { if (!vis(e)) continue; const r = e.getBoundingClientRect(); const s = cs(e); if (/(auto|scroll)/.test(s.overflowX) && e.scrollWidth > e.clientWidth + 2) hscroll.push({el: sel(e), sw: e.scrollWidth, cw: e.clientWidth, t: tx(e).slice(0,30)}); if (r.right > vw + 1 || r.left < -1) { let a = e.parentElement, clipped = false; while (a && a !== D.body) { if (cs(a).overflowX !== 'visible') { clipped = true; break; } a = a.parentElement; } if (!clipped && s.position !== 'fixed') off.push({el: sel(e), l: Math.round(r.left), r: Math.round(r.right), t: tx(e).slice(0,30)}); } }
  // 5) hang nut, tab bi xuong nhieu hang
  const rows = [];
  for (const c of D.body.querySelectorAll('*')) { const k = [...c.children].filter(vis); if (k.length < 3) continue; const s = cs(c); if (!/flex|grid/.test(s.display)) continue; const bl = k.filter(x => x.matches(btnSel) && tx(x).length <= 40 && x.getBoundingClientRect().height < 80); if (bl.length < 3 || bl.length < k.length * 0.6) continue; const tops = new Set(bl.map(x => Math.round(x.getBoundingClientRect().top/8))); if (tops.size > 1 && s.flexDirection !== 'column') rows.push({el: sel(c), n: bl.length, rows: tops.size, items: bl.slice(0,8).map(x => tx(x).slice(0,16))}); }
  // 6) chon mot trong nhieu khong dung dropdown
  const radios = D.querySelectorAll('input[type=radio]').length, selects = D.querySelectorAll('select,[role=combobox],[role=listbox]').length;
  const seg = []; for (const g of D.querySelectorAll('[role=radiogroup],[role=tablist],[class*=segment],[class*=Segment],[class*=toggle-group]')) { if (!vis(g)) continue; const k = [...g.querySelectorAll('button,[role=radio],[role=tab],label')].filter(vis); if (k.length >= 2) seg.push({el: sel(g), n: k.length, items: k.slice(0,10).map(x => tx(x).slice(0,14))}); }
  // 7) vung cham nho (dien thoai)
  const tiny = []; for (const b of D.querySelectorAll('button,[role=button],a[href],input,select,[role=tab]')) { if (!vis(b)) continue; const r = b.getBoundingClientRect(); if (r.width < 36 || r.height < 36) tiny.push({t: (tx(b) || b.getAttribute('aria-label') || b.title || '').slice(0,24), w: Math.round(r.width), h: Math.round(r.height), el: sel(b)}); }
  // 8) nen toi
  const lum = c => { const m = c.match(/[\d.]+/g); if (!m) return null; const [r,g,b,a=1] = m.map(Number); if (a < 0.5) return null; return (0.2126*r + 0.7152*g + 0.0722*b)/255; };
  const dark = []; for (const e of D.body.querySelectorAll('*')) { const r = e.getBoundingClientRect(); if (r.width*r.height < vw*vh*0.08 || !vis(e)) continue; const s = cs(e); const l = lum(s.backgroundColor); if (l !== null && l < 0.25) dark.push({el: sel(e), bg: s.backgroundColor, area: Math.round(r.width*r.height*100/(vw*vh))}); }
  const bodyBg = cs(D.body).backgroundColor + ' | ' + cs(D.body).backgroundImage.slice(0,80);
  return JSON.stringify({ url: location.pathname + location.search + location.hash, title: D.title, vw, vh, dpr: W.devicePixelRatio, docW, docH: de.scrollHeight, hOverflow: docW > vw + 1, vis: D.visibilityState,
    fonts, pctUnder12: pctUnder(12), pctUnder14: pctUnder(14), smallN: small.length, small: uniq(small, x => x.t, 14),
    wrapN: wrap.length, wrap: uniq(wrap, x => x.t, 14), clipN: clip.length, clip: uniq(clip, x => x.t, 12), spillN: spill.length, spill: uniq(spill, x => x.t, 8),
    offN: off.length, off: off.slice(0,8), hscroll: hscroll.slice(0,8), rows: rows.slice(0,8), radios, selects, seg: seg.slice(0,8), tinyN: tiny.length, tiny: uniq(tiny, x => x.t + x.w, 12), dark: dark.slice(0,6), bodyBg,
    dom: D.querySelectorAll('*').length, canvas: D.querySelectorAll('canvas').length, imgs: D.images.length, anims: D.getAnimations ? D.getAnimations().length : -1 });
})()
