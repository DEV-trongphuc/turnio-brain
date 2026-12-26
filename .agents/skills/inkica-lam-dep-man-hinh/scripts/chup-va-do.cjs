// Chụp một trang ở nhiều bề rộng và soi lỗi bố cục.
//   node chup-va-do.cjs <url hoặc tệp .html> <thư mục ra> [--widths=390,1280,1440] [--dark] [--reduce] [--wait=1500]
// Cần gói playwright (npm i playwright) và Chrome. Đặt CHROME=/đường/dẫn nếu Chrome nằm chỗ khác.
const fs = require('node:fs'); const path = require('node:path'); const { pathToFileURL } = require('node:url');
let chromium; for (const from of ['playwright', process.env.PLAYWRIGHT, '/opt/node22/lib/node_modules/playwright'].filter(Boolean)) { try { ({ chromium } = require(from)); break; } catch { /* thử chỗ kế tiếp */ } }
if (!chromium) { console.error('Chưa có playwright: npm i playwright, hoặc đặt PLAYWRIGHT=<đường dẫn gói>'); process.exit(2); }
const [target, out, ...rest] = process.argv.slice(2);
if (!target || !out) { console.error('Cách dùng: node chup-va-do.cjs <url|tệp> <thư mục ra> [--widths=390,1280,1440] [--dark] [--reduce] [--wait=ms]'); process.exit(2); }
const opt = Object.fromEntries(rest.map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const url = /^https?:|^file:/.test(target) ? target : pathToFileURL(path.resolve(target)).href;
const audit = fs.readFileSync(path.join(__dirname, 'audit.js'), 'utf8');
const chrome = process.env.CHROME ?? ['/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => fs.existsSync(p));
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ ...(chrome ? { executablePath: chrome } : {}), args: process.getuid?.() === 0 ? ['--no-sandbox'] : [] });
  let bad = 0;
  for (const w of String(opt.widths ?? '390,1280,1440').split(',').map(Number)) {
    const c = await b.newContext({ viewport: { width: w, height: w < 640 ? 844 : 900 }, hasTouch: w < 1024, colorScheme: opt.dark ? 'dark' : 'light', reducedMotion: opt.reduce ? 'reduce' : 'no-preference' });
    const p = await c.newPage(); const errors = []; p.on('pageerror', (e) => errors.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await p.goto(url, { waitUntil: 'load' }); if (opt.dark) await p.evaluate(() => document.documentElement.classList.add('dark'));
    await p.waitForTimeout(Number(opt.wait ?? 1500));
    const name = `${w}${opt.dark ? '-toi' : ''}`;
    await p.screenshot({ path: path.join(out, `${name}.png`), fullPage: true });
    const a = JSON.parse(await p.evaluate(audit)); fs.writeFileSync(path.join(out, `${name}.json`), JSON.stringify({ errors, ...a }, null, 1));
    if (errors.length || a.hOverflow || a.wrapN || a.rows.length) bad += 1;
    console.log(`${w}px: lỗi trang ${errors.length}, tràn ngang ${a.hOverflow ? 'CÓ' : 'không'}, nút xuống dòng ${a.wrapN}, hàng nút rớt ${a.rows.length}, chữ bị cắt ${a.clipN}, chữ dưới 12px ${a.pctUnder12}%${w < 1024 ? `, vùng chạm nhỏ ${a.tinyN}` : ''}`);
    await c.close();
  }
  await b.close(); console.log(`Ảnh và số liệu ở ${out}. Vẫn phải mở ảnh ra nhìn: máy không thấy được chỗ xấu.`); process.exitCode = bad ? 1 : 0;
})();
