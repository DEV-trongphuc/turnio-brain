/** Mở trang thử 3D (web/lab) trên máy này, không cần máy chủ thật. Dùng: const {p, close} = await open({w, h, phone, dpr}) */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';

const repo = path.resolve(process.env.REPO ?? '.');
const web = path.join(repo, 'web');
const need = createRequire(path.resolve(process.env.PLAYWRIGHT ?? path.join(repo, 'app/test/integration'), 'x.js'));
let chromium;
try { ({ chromium } = need('playwright-core')); } catch { ({ chromium } = need('playwright')); }
const KIND = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.wasm': 'application/wasm' };
const SAID = { '/api/auth/me': { authenticated: true, user: { id: 'f', email: 'f@example.test', displayName: 'Sếp', role: 'admin' } }, '/api/overview': { status: 'ok', gitSha: 'fixture', counts: {}, settings: {}, recentRuns: [], postgres: { ok: true }, redis: { ok: true } } };

export async function open({ w = 1280, h = 720, phone = false, dpr = 1, seed = 1, eyes = null } = {}) {
  if (!fs.existsSync(path.join(web, 'lab/dist/lab/hq.html'))) throw new Error('Chưa dựng trang thử: vào web, chạy  npx vite build --config vite.lab.config.ts');
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (url === '/api/office/events/stream') { res.writeHead(200, { 'content-type': 'text/event-stream' }); res.write('event: snapshot\ndata: {"items":[]}\n\n'); return; }
    if (url.startsWith('/api/')) { res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(SAID[url] ?? { items: [] })); return; }
    const f = [path.join(web, 'lab/dist'), path.join(web, 'public')].map((d) => path.join(d, path.normalize(url === '/' ? 'lab/hq.html' : url))).find((x) => fs.existsSync(x) && fs.statSync(x).isFile());
    if (!f) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'content-type': KIND[path.extname(f)] ?? 'application/octet-stream' }).end(fs.readFileSync(f));
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  // Máy có card hình thì dùng card; SOFT=1 cho máy mây không có card (chậm hơn nhiều, hình như nhau)
  const gl = process.env.SOFT ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] : ['--ignore-gpu-blocklist', '--enable-gpu'];
  const b = await chromium.launch({ channel: process.env.CHANNEL ?? 'chrome', args: [...gl, '--hide-scrollbars'] });
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: phone, hasTouch: phone, locale: 'vi-VN' });
  // Gieo sẵn số ngẫu nhiên: quay lại lần hai ra đúng ván đó
  await c.addInitScript((s) => { let n = s; Math.random = () => { n = (n * 16807) % 2147483647; return n / 2147483647; }; window.__reseed = (k) => { n = k; }; }, seed * 7919);
  // Góc nhìn trong ván của sếp: 'eyes' là góc nhìn thứ nhất, 'behind' là sau lưng
  if (eyes !== null) await c.addInitScript((v) => { try { localStorage.setItem('hq.game.view', v); } catch { /* trang chưa có gốc */ } }, eyes ? 'eyes' : 'behind');
  const p = await c.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(`http://127.0.0.1:${server.address().port}/${process.env.Q ?? "?grand=1&objects=1"}`, { waitUntil: 'commit' });
  await p.waitForFunction(() => window.hqLab?.ready(), null, { timeout: 240000, polling: 300 });
  return { p, errs, close: async () => { await b.close(); server.close(); } };
}
