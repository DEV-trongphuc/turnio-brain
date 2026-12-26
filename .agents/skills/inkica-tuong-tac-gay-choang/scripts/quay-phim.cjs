// Quay một trang thành phim mượt dù máy chậm: dừng đồng hồ của trang, tiến từng 33 ms, chụp từng khung.
//   node quay-phim.cjs <url hoặc tệp .html> <ra.mp4> [kịch-bản.cjs] [--phone] [--seconds=8] [--height=800]
// Kịch bản: module.exports = async ({ wait, images, to, press, page, phone }) => { await wait(3); await press('text=Theo shop'); await wait(2); };
// wait(giây), to(x, y, giây) đưa chuột, press(bộ chọn) tới và bấm. Không có kịch bản thì quay --seconds giây.
// images() chờ ảnh lấy từ mạng tải xong, vì đồng hồ trang đứng yên.
// Phim không chứng minh được tốc độ: tốc độ lấy từ do-khung-hinh.cjs. Cần ffmpeg.
const fs = require('node:fs'); const path = require('node:path'); const { pathToFileURL } = require('node:url'); const { spawn } = require('node:child_process');
let chromium; for (const from of ['playwright', process.env.PLAYWRIGHT, '/opt/node22/lib/node_modules/playwright'].filter(Boolean)) { try { ({ chromium } = require(from)); break; } catch { /* thử chỗ kế tiếp */ } }
if (!chromium) { console.error('Chưa có playwright: npm i playwright, hoặc đặt PLAYWRIGHT=<đường dẫn gói>'); process.exit(2); }
const args = process.argv.slice(2); const [target, out, script] = args.filter((a) => !a.startsWith('--'));
if (!target || !out) { console.error('Cách dùng: node quay-phim.cjs <url|tệp> <ra.mp4> [kịch-bản.cjs] [--phone]'); process.exit(2); }
const opt = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => { const [k, v] = a.slice(2).split('='); return [k, v ?? true]; }));
const phone = Boolean(opt.phone); const url = /^https?:|^file:/.test(target) ? target : pathToFileURL(path.resolve(target)).href;
const chrome = process.env.CHROME ?? ['/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => fs.existsSync(p));
(async () => {
  const b = await chromium.launch({ ...(chrome ? { executablePath: chrome } : {}), args: process.getuid?.() === 0 ? ['--no-sandbox'] : [] });
  const c = await b.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1280, height: Number(opt.height ?? 800) }, deviceScaleFactor: phone ? 2 : 1.5, hasTouch: phone });
  const page = await c.newPage(); page.setDefaultTimeout(8000); page.on('pageerror', (e) => console.log('LỖI TRANG', e.message));
  const start = Date.now(); await page.clock.install({ time: start }); await page.clock.pauseAt(start + 1000); // thiếu pauseAt thì đồng hồ vẫn tự chạy
  await page.goto(url);
  await page.evaluate((ph) => {
    const m = document.createElement('div'); m.id = '__mouse'; m.style.cssText = `position:fixed;z-index:2147483647;pointer-events:none;left:0;top:0;${ph ? 'width:34px;height:34px;margin:-17px;border-radius:50%;background:rgba(15,23,42,.22);border:2px solid #fff' : ''}`;
    if (!ph) m.innerHTML = '<svg width="24" height="28"><path d="M2 2v20l5-5 4 9 4-2-4-8h7z" fill="#0f172a" stroke="#fff" stroke-width="1.6"/></svg>';
    document.body.append(m); const seen = new Map();
    // Hoạt ảnh CSS không theo đồng hồ giả, phải tự đẩy. Hoạt ảnh lặp vô hạn thì cứ chạy tiếp.
    window.__step = (ms) => { for (const a of document.getAnimations()) { const end = a.effect.getComputedTiming().endTime; const t = seen.has(a) ? seen.get(a) + ms : 0; seen.set(a, t); if (t >= end) a.finish(); else { a.pause(); a.currentTime = t; } } };
  }, phone);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '30', '-i', '-', '-c:v', 'libx264', '-crf', '19', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-vf', 'crop=trunc(iw/2)*2:trunc(ih/2)*2', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const closed = new Promise((r) => ff.on('close', r)); const cdp = await c.newCDPSession(page); await page.clock.runFor(200);
  let at = phone ? [330, 500] : [1000, 500]; let n = 0;
  const frame = async () => {
    await page.clock.runFor(33);
    await page.evaluate(([x, y]) => { window.__step(33); document.getElementById('__mouse').style.transform = `translate(${x}px,${y}px)`; }, at);
    const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 90, clip: { x: 0, y: 0, ...page.viewportSize(), scale: phone ? 2 : 1.5 } });
    if (!ff.stdin.write(Buffer.from(data, 'base64'))) await new Promise((r) => ff.stdin.once('drain', r)); n += 1;
  };
  const wait = async (s) => { for (let i = 0; i < Math.round(s * 30); i += 1) await frame(); };
  const images = async () => { for (let i = 0; i < 9; i += 1) await frame(); await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 6000 }).catch(() => console.log('Ảnh tải chậm, quay tiếp')); };
  const to = async (x, y, s = 0.6) => { const [a, d] = at; const k = Math.max(1, Math.round(s * 30)); for (let i = 1; i <= k; i += 1) { const t = i / k; const e = t * t * (3 - 2 * t); at = [a + (x - a) * e, d + (y - d) * e]; await page.mouse.move(...at); await frame(); } };
  const press = async (sel) => { const r = await page.locator(sel).first().boundingBox(); if (!r) throw new Error(`Không thấy ${sel}`); await to(r.x + r.width / 2, r.y + r.height / 2); await page.mouse.down(); await page.mouse.up(); };
  if (script) await require(path.resolve(script))({ wait, images, to, press, page, phone }); else await wait(Number(opt.seconds ?? 8));
  ff.stdin.end(); const code = await closed; await b.close(); console.log(`${n} khung, ${(n / 30).toFixed(1)} giây: ${out}`); process.exitCode = code || 0;
})();
