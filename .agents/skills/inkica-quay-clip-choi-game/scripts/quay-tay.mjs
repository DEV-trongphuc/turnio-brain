/**
 * Quay cảnh sếp tự chơi trên điện thoại, CÓ giao diện: nút, thanh nộ, bảng điểm, dấu ngón tay chạm. Dùng để khoe nút và
 * hiệu ứng, và để so trước sau. Chạm thật vào nút thật; hiệu ứng CSS cũng chạy theo đồng hồ bước tay nên không khựng.
 *
 *   REPO=<kho mã> node quay-tay.mjs <thư mục ra> [--giay=12] [--fps=30] [--bam] [--sau-lung] [--rong=844] [--cao=390] [--net=2.5]
 *
 * Mặc định là góc nhìn thứ nhất; --sau-lung: nhìn từ sau lưng người chơi. --net: nhân số điểm ảnh, 2.5 ra 2110x974.
 * --bam: trước khi giao bóng, bấm dồn dập mười cái để thấy nút lún và bật ra sao.
 */
import fs from 'node:fs';
import path from 'node:path';
import { open } from './serve.mjs';

const out = process.argv[2];
if (!out || out.startsWith('--')) throw new Error('Thiếu thư mục ra');
const opt = Object.fromEntries(process.argv.slice(3).map((a) => a.replace(/^--/, '').split('=')).map(([k, v]) => [k, v ?? true]));
const [w, h] = [Number(opt.rong ?? 844), Number(opt.cao ?? 390)];
const fps = Number(opt.fps ?? 30);
const GAME = 'pickleball';
const NUT = '.hq-stroke'; // nút chính của trò; đổi khi quay trò khác
fs.mkdirSync(path.join(out, 'hinh'), { recursive: true });

const o = await open({ w, h, phone: true, dpr: Number(opt.net ?? 2.5), eyes: !opt['sau-lung'] });
const P = (f, a) => o.p.evaluate(f, a);
const touch = await o.p.context().newCDPSession(o.p);
await P(() => { hqLab.boss(true); hqLab.near(true); hqLab.walk([25.2, 1.64, -33], 0); });
await o.p.waitForFunction((g) => hqLab.there('grand-solid') && hqLab.games.gameOf(g), GAME, { timeout: 180000, polling: 300 });
await o.p.waitForTimeout(6000);
await P(() => {
  const root = hqLab.three();
  root.setFrameloop('never');
  hqLab.work([]);
  window.__t = performance.now() + 200;
  const d0 = Date.now() - window.__t;
  performance.now = () => window.__t;
  Date.now = () => Math.floor(window.__t + d0);
  // Trên điện thoại app có bộ giữ nhịp riêng (PhonePacer) tự bước cảnh bằng giờ của nó. Để nó chạy cùng giờ phim thì thời
  // gian nhảy lùi, máy quay quay tít rồi trang treo. Bỏ nó ra; các vòng khác (vòng vẽ nút) chờ giờ của phim
  window.__raf = window.requestAnimationFrame.bind(window);
  let wait = [];
  let ids = 1e6;
  window.requestAnimationFrame = (f) => { if (/\badvance\(/.test(String(f))) return 0; wait.push([++ids, f]); return ids; };
  window.cancelAnimationFrame = (i) => { wait = wait.filter(([k]) => k !== i); };
  window.beats = () => { const l = wait; wait = []; for (const [, f] of l) f(window.__t); };
  window.sim = (n, ms, draw) => { const r = hqLab.three(); for (let i = 0; i < n; i++) { window.__t += ms; r.internal.priority = draw && i === n - 1 ? 0 : 1; r.advance(window.__t / 1000, true); } };
});
const MS = 1000 / 120;
await P(() => new Promise((go) => __raf(() => __raf(go))));
await P(([g, ms]) => { sim(10, ms); hqLab.put('designer', 25, -46); hqLab.games.call(g, 'designer'); }, [GAME, MS]);
// Đang khởi động với robot thì chưa quay: chờ người được gọi tới nơi, ván thật bắt đầu
for (let i = 0; i < 400; i++) { await P((ms) => sim(30, ms), MS); await o.p.waitForTimeout(100); if (await P(() => { const m = hqLab.games.match.getState().match; return m?.phase === 'playing' && !m.warm; })) break; if (i === 399) throw new Error('Chờ mãi không vào trận'); }
await P(() => {
  // Vào trận rồi, từ đây đồng hồ hẹn giờ và hiệu ứng CSS đi cùng đồng hồ của phim
  const due = [];
  let id = 1e6;
  const [set, clear] = [window.setTimeout, window.clearTimeout];
  window.setTimeout = (f, ms = 0, ...a) => { if (ms < 30 || typeof f !== 'function') return set(f, ms, ...a); due.push({ id: ++id, at: window.__t + ms, f: () => f(...a) }); return id; };
  window.clearTimeout = (i) => { const k = due.findIndex((d) => d.id === i); if (k >= 0) due.splice(k, 1); else clear(i); };
  const seen = new WeakMap();
  window.tick = async (steps, ms, draw) => {
    sim(steps, ms, draw);
    beats();
    for (const d of due.filter((x) => x.at <= window.__t)) { due.splice(due.indexOf(d), 1); d.f(); }
    await new Promise((go) => { set(go, 250); __raf(() => __raf(go)); });
    for (const a of document.getAnimations()) { if (!seen.has(a)) { seen.set(a, window.__t); a.pause(); } a.currentTime = window.__t - seen.get(a); }
  };
  const dot = document.createElement('div');
  dot.style.cssText = 'position:fixed;left:0;top:0;width:46px;height:46px;margin:-23px;border-radius:50%;background:rgba(255,255,255,.34);box-shadow:0 0 0 2px rgba(255,255,255,.85);z-index:99999;pointer-events:none;opacity:0';
  document.body.append(dot);
  window.dot = (x, y, on) => { dot.style.transform = `translate(${x}px,${y}px) scale(${on ? 0.86 : 1})`; dot.style.opacity = on ? 1 : 0; };
});
console.log('đã vào trận');
await P((g) => { hqLab.games.gameOf(g).rally.score = [6, 7]; }, GAME);
for (let i = 0; i < 40 && !(await o.p.$(NUT)); i++) await P((ms) => tick(6, ms), MS);

let n = 0;
let held = false;
let heard = await P((g) => hqLab.games.gameOf(g).rally.heard.n, GAME);
const sounds = [];
const spot = async () => { const b = await (await o.p.$(NUT))?.boundingBox(); return b && { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
let at = await spot();
const finger = async (on) => {
  if (on === held) return;
  held = on;
  if (on) at = (await spot()) ?? at;
  await touch.send('Input.dispatchTouchEvent', { type: on ? 'touchStart' : 'touchEnd', touchPoints: on ? [at] : [] });
  await P(([x, y, d]) => dot(x, y, d), [at.x, at.y, on]);
};
const each = Math.round(1000 / fps / MS);
const frame = async () => {
  await P(([k, ms]) => tick(k, ms, true), [each, MS]);
  const now = await P((g) => { const q = hqLab.games.gameOf(g).rally; return { heard: { ...q.heard }, stage: q.stage, may: q.mayServe, soon: q.soon, last: q.last, over: !!q.over }; }, GAME);
  if (now.heard.n !== heard) { heard = now.heard.n; sounds.push({ at: n / fps, what: now.heard.what, loud: now.heard.loud, slow: 1 }); }
  await o.p.screenshot({ path: path.join(out, 'hinh', `${String(n++).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92 });
  return now;
};
let now = await frame();
if (opt.bam) for (let i = 0; i < 10; i++) { await finger(true); await frame(); await frame(); await finger(false); await frame(); await frame(); now = await frame(); }
let since = 0;
for (const end = n + Number(opt.giay ?? 12) * fps; n < end && !now.over; ) {
  // Giao bóng: giữ nửa giây rồi thả. Trả bóng: chạm khi bóng còn 0,75 giây, thả khi còn 0,27
  if (now.stage === 'ready' && now.may) { since++; await finger(since > 8 && since < 8 + fps * 0.5); }
  else { since = 0; await finger(now.stage === 'live' && now.soon < 0.75 && now.soon > 0.27); }
  now = await frame();
}
fs.writeFileSync(path.join(out, 'canh.json'), JSON.stringify({ fps, w, h, frames: n, shots: [], sounds }, null, 1));
console.log(`${n} hình, lỗi trang: ${o.errs.length}`, o.errs[0] ?? '');
await o.close();
