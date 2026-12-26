import http from 'node:http'; import fs from 'node:fs'; import assert from 'node:assert/strict';
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? 'playwright');
const srv = http.createServer((q, r) => { const js = q.url === '/voice.mjs'; r.writeHead(200, { 'content-type': js ? 'text/javascript' : 'text/html' }); r.end(js ? fs.readFileSync(new URL('./voice.mjs', import.meta.url)) : '<button>mic</button>'); }).listen(4910);
const br = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required', '--disable-features=WebRtcHideLocalIpsWithMdns'] });
const cx = await br.newContext(); await cx.grantPermissions(['microphone'], { origin: 'http://localhost:4910' });
const người = await Promise.all([1, 2, 3].map(async (me) => { const p = await cx.newPage(); p.on('console', (m) => m.type() === 'warning' && console.log('  ', m.text())); p.on('pageerror', (e) => console.log('lỗi trang', me, e.message)); await p.goto('http://localhost:4910/');
  await p.evaluate(async (me) => { const { Circle } = await import('/voice.mjs'); const bc = new BroadcastChannel('s'); window.balls = [];
    const c = window.c = new Circle({ me, signal: (to, data) => bc.postMessage(JSON.stringify({ to, from: me, data })), onBall: (id, b) => balls.push([id, b.byteLength]) });
    bc.onmessage = (e) => { const m = JSON.parse(e.data); if (m.to === me) c.hear(m.from, m.data); };
    window.loud = async (id) => { const { meter } = c.peers.get(id) ?? {}; if (!meter) return -1; let top = 0; const b = new Float32Array(meter.fftSize); for (let i = 0; i < 40; i++) { meter.getFloatTimeDomainData(b); for (const v of b) top = Math.max(top, Math.abs(v)); await new Promise((r) => setTimeout(r, 40)); } return top; }; }, me); return p; }));
let n = 0; const thử = async (tên, f) => { await f(); n++; console.log('đạt', tên); }; const chờ = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  await Promise.all(người.map((p, i) => p.evaluate((ids) => ids.forEach((id) => c.meet(id)), [1, 2, 3].filter((x) => x !== i + 1)))); for (const p of người) await p.waitForFunction(() => [...c.peers.values()].every((q) => q.pc.connectionState === 'connected'), null, { timeout: 8000 }).catch(() => {});
  await thử('ba người nối nhau, cùng bắt tay một lúc không kẹt', async () => { for (const p of người) assert.deepEqual(await p.evaluate(() => [...c.peers.values()].map((q) => q.pc.connectionState)), ['connected', 'connected']); });
  await thử('mic tắt sẵn: chưa ai xin quyền, không có tiếng', async () => { for (const p of người) assert.equal(await p.evaluate(() => c.mic), null); assert.ok(await người[1].evaluate(() => loud(1)) < 0.001); });
  await người[0].evaluate(() => c.openMic()); await chờ(1200);
  await thử('người 1 mở mic: 2 và 3 nghe, 1 không nghe ai', async () => { const [b, d, a] = await Promise.all([người[1].evaluate(() => loud(1)), người[2].evaluate(() => loud(1)), người[0].evaluate(() => loud(2))]); console.log('   mức', b.toFixed(3), d.toFixed(3), a.toFixed(3)); assert.ok(b > 0.01 && d > 0.01 && a < 0.001); });
  await người[2].evaluate(() => c.openMic()); await chờ(1000);
  await thử('người 3 mở mic: chiều kia cũng nghe', async () => assert.ok(await người[0].evaluate(() => loud(3)) > 0.01));
  await thử('xa 12 m thì im, tắt tiếng một người thì im', async () => { const g = await người[1].evaluate(async () => { c.place(1, 1); await new Promise((r) => setTimeout(r, 500)); const near = c.peers.get(1).gain.gain.value; c.place(1, 13); await new Promise((r) => setTimeout(r, 900)); const far = c.peers.get(1).gain.gain.value; c.silence(3); return [near, far, c.peers.get(3).gain.gain.value]; }); assert.ok(g[0] > 0.95 && g[1] < 0.01 && g[2] === 0); });
  await người[0].evaluate(() => c.closeMic(true)); await chờ(700);
  await thử('trả mic: hết tiếng', async () => assert.ok(await người[1].evaluate(() => loud(1)) < 0.001));
  await thử('gói cú đánh đi thẳng', async () => { await người[0].evaluate(() => c.strike(2, new ArrayBuffer(52))); await chờ(1500); const b = await người[1].evaluate(() => balls); console.log('   ', b.length, 'bản, kênh', await người[0].evaluate(() => c.peers.get(2).ball.readyState)); assert.ok(b.length >= 1 && b.every((x) => x[0] === 1 && x[1] === 52)); console.log('   đường nối', JSON.stringify(await người[0].evaluate(() => c.route(2)))); });
} catch (e) { console.log('TRƯỢT', e.message); process.exitCode = 1; }
console.log(`${n}/7 đạt`); await br.close(); srv.close();
