// Đo thời gian mỗi khung hình của một trang đang chuyển động.
//   node do-khung-hinh.cjs <url hoặc tệp .html> [--delay=1500] [--frames=130]
// In trung vị / p95 (mili giây) ở máy tính, và ở cỡ điện thoại với CPU chậm 4 lần. Dưới 16,7 là 60 hình mỗi giây.
// Chạy một mình, đừng chạy cùng việc nặng khác. Chrome không có card đồ họa cho số xấu hơn máy thật; CPU chậm giả lập không giả lập được GPU yếu.
const fs = require('node:fs'); const path = require('node:path'); const { pathToFileURL } = require('node:url');
let chromium; for (const from of ['playwright', process.env.PLAYWRIGHT, '/opt/node22/lib/node_modules/playwright'].filter(Boolean)) { try { ({ chromium } = require(from)); break; } catch { /* thử chỗ kế tiếp */ } }
if (!chromium) { console.error('Chưa có playwright: npm i playwright, hoặc đặt PLAYWRIGHT=<đường dẫn gói>'); process.exit(2); }
const [target, ...rest] = process.argv.slice(2); if (!target) { console.error('Thiếu địa chỉ trang'); process.exit(2); }
const opt = Object.fromEntries(rest.map((a) => a.replace(/^--/, '').split('=')));
const url = /^https?:|^file:/.test(target) ? target : pathToFileURL(path.resolve(target)).href;
const chrome = process.env.CHROME ?? ['/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => fs.existsSync(p));
(async () => {
  const b = await chromium.launch({ ...(chrome ? { executablePath: chrome } : {}), args: process.getuid?.() === 0 ? ['--no-sandbox'] : [] });
  for (const [w, slow] of [[1280, 1], [390, 4]]) {
    const c = await b.newContext({ viewport: { width: w, height: 850 } }); const p = await c.newPage(); p.on('pageerror', (e) => console.log('LỖI TRANG', e.message));
    await (await c.newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: slow });
    await p.goto(url); await p.waitForTimeout(Number(opt.delay ?? 1500));
    const [mid, p95] = await p.evaluate(async (want) => { const f = []; let last = performance.now(); await new Promise((done) => { const t = (n) => { f.push(n - last); last = n; f.length < want ? requestAnimationFrame(t) : done(); }; requestAnimationFrame(t); }); f.splice(0, 2); f.sort((x, y) => x - y); return [f[f.length >> 1], f[Math.floor(f.length * 0.95)]]; }, Number(opt.frames ?? 130));
    console.log(`${w}px, CPU chậm ${slow} lần: trung vị ${mid.toFixed(1)} ms, p95 ${p95.toFixed(1)} ms`); await c.close();
  }
  await b.close();
})();
