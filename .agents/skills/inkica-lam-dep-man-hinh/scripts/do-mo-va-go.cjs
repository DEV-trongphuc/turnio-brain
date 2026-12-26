#!/usr/bin/env node
// Đo thời gian mở một cửa sổ và thời gian vẽ sau từng phím gõ ở ô tìm.
// Dùng: node do-mo-va-go.cjs <url> [--mo="chữ trên nút"] [--go="chữ tìm"] [--width=1440] [--anh=ra.png]
let pw; try { pw = require(process.env.PLAYWRIGHT || 'playwright'); } catch { console.error('Cần gói playwright, hoặc đặt biến PLAYWRIGHT tới chỗ cài.'); process.exit(2); }
const [url, ...rest] = process.argv.slice(2);
if (!url) { console.error('Thiếu url'); process.exit(2); }
const o = Object.fromEntries(rest.map((a) => { const i = a.indexOf('='); return i < 0 ? [a.slice(2), ''] : [a.slice(2, i), a.slice(i + 1)]; }));
(async () => {
  const b = await pw.chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  try {
    const p = await b.newPage({ viewport: { width: Number(o.width || 1440), height: 900 } });
    const loi = []; p.on('pageerror', (e) => loi.push(String(e).slice(0, 200)));
    await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(800);
    const kq = {};
    if (o.mo) {
      kq.mo_ms = await p.evaluate(async (t) => {
        const el = [...document.querySelectorAll('button,[role=button],a')].find((e) => e.textContent.trim().startsWith(t));
        if (!el) return null;
        const s = performance.now(); el.click();
        await new Promise((r) => requestAnimationFrame(() => setTimeout(r)));
        return Math.round(performance.now() - s);
      }, o.mo);
      if (kq.mo_ms === null) throw new Error('Không thấy nút: ' + o.mo);
      await p.waitForTimeout(500);
    }
    if (o.go) {
      kq.go_ms = await p.evaluate(async (text) => {
        const el = [...document.querySelectorAll('input[type=search],input[type=text],input:not([type])')].filter((e) => e.offsetParent).pop();
        if (!el) return null;
        const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; const ra = [];
        for (let i = 1; i <= text.length; i++) {
          const s = performance.now(); set.call(el, text.slice(0, i)); el.dispatchEvent(new Event('input', { bubbles: true }));
          await new Promise((r) => requestAnimationFrame(() => setTimeout(r))); ra.push(Math.round(performance.now() - s));
        }
        return ra;
      }, o.go);
      if (kq.go_ms === null) throw new Error('Không thấy ô tìm');
      await p.waitForTimeout(400);
    }
    kq.tran_ngang_px = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (o.anh) await p.screenshot({ path: o.anh });
    kq.loi_trang = loi; console.log(JSON.stringify(kq));
  } finally { await b.close(); }
})().catch((e) => { console.error(e.message); process.exit(1); });
