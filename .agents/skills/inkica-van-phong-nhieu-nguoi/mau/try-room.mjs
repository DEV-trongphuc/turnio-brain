process.env.SECRET = 'x'.repeat(40); process.env.PORT = '4901'; process.env.ORIGINS = 'https://choi.example';
const { sign, ready, stop } = await import('./room-server.mjs'); await ready;
import assert from 'node:assert/strict'; import { WebSocket } from 'ws'; import { pack } from './ball-link.mjs'; import { readPlaces } from './places.mjs'; import { aim, ballAt, fly } from './court/ball.js'; import { Flight } from './ball-link.mjs';
const vé = (o = {}) => sign({ id: 'a', name: 'An', look: 1, room: 'san', ring: 'nha', exp: Date.now() + 60_000, once: Math.random().toString(36), ...o });
const vào = (t, origin = 'https://choi.example') => new Promise((ok) => { const w = new WebSocket('ws://127.0.0.1:4901', ['inkica', t], { origin }); w.binaryType = 'arraybuffer'; w.got = []; w.on('message', (d, bin) => w.got.push(bin ? d : JSON.parse(d))); w.on('open', () => ok(w)); w.on('error', (e) => ok(String(e.message))); });
const chờ = (ms) => new Promise((r) => setTimeout(r, ms)); const có = (w, f) => w.got.find((m) => !(m instanceof ArrayBuffer) && f(m));
let xong = 0; const thử = async (tên, f) => { await f(); xong++; console.log('đạt', tên); };
await thử('vé sai, vé cũ, vé dùng lại, trang lạ đều bị chặn', async () => {
  assert.match(await vào('abc.def'), /401/); assert.match(await vào(vé({ exp: Date.now() - 1 })), /401/); assert.match(await vào(vé(), 'https://la.example'), /403/);
  const t = vé({ room: 'thu' }); const w = await vào(t); assert.equal(typeof w, 'object'); assert.match(await vào(t), /401/); w.close(); });
const a = await vào(vé({ id: 'a' })), b = await vào(vé({ id: 'b', name: 'Bình' })), k = await vào(vé({ id: 'k', ring: 'khach' })); await chờ(80);
const [na, nb] = [có(a, (m) => m.t === 'hi').n, có(b, (m) => m.t === 'hi').n];
await thử('hai người cùng vòng thấy nhau, khách không thấy nhà', async () => { assert.ok(có(a, (m) => m.t === 'in' && m.p.name === 'Bình')); assert.equal(có(k, (m) => m.t === 'hi').people.length, 1); });
await thử('đi thì người kia nhận, nhảy cóc thì bị kéo về', async () => { a.send(JSON.stringify({ t: 'at', x: 0, z: 6.5, yaw: 0 })); b.send(JSON.stringify({ t: 'at', x: 0, z: -6.5, yaw: 3 })); await chờ(150); const seen = b.got.filter((m) => m instanceof ArrayBuffer).flatMap((m) => readPlaces(m).people).findLast((p) => p.n === na); assert.deepEqual([seen.x, seen.z, seen.yaw], [0, 6.5, 0]); a.send(JSON.stringify({ t: 'at', x: 90, z: 6.5, yaw: 0 })); await chờ(60); assert.ok(có(a, (m) => m.t === 'back')); });
await thử('lời bắt tay chỉ tới đúng người; chữ dài bị cắt; nói dồn bị chặn', async () => { a.send(JSON.stringify({ t: 'rtc', to: nb, data: { sdp: 1 } })); for (let i = 0; i < 20; i++) a.send(JSON.stringify({ t: 'say', text: 'x'.repeat(999) })); await chờ(80); assert.equal(có(b, (m) => m.t === 'rtc').from, na); const s = b.got.filter((m) => m.t === 'say'); assert.ok(s.length <= 6); assert.equal(s[0].text.length, 280); assert.ok(!có(k, (m) => m.t === 'say' || m.t === 'rtc')); });
await thử('cú đánh thật tới đối thủ, cú gian bị bác', async () => {
  a.send(JSON.stringify({ t: 'match', with: nb })); await chờ(30); const from = ballAt(0.3, 0.8, 6.2); const s = aim(from, -1, -5, 0.3); const ball = { ...from, vx: s.vx, vy: s.vy, vz: s.vz, wx: s.wx, wz: s.wz }; const t = Date.now();
  a.send(pack({ by: 0, n: 1, t, ball })); await chờ(40); assert.ok(b.got.some((m) => m instanceof ArrayBuffer && m.byteLength === 52));
  const f = new Flight(fly, { by: 0, n: 1, t, ball }); b.send(pack({ by: 1, n: 2, t: t + 900, ball: { ...ball, z: -6, vz: 99 } })); await chờ(40); assert.equal(có(b, (m) => m.t === 'no').why, 'quá nhanh'); assert.ok(f.at.length); });
console.log(`${xong}/5 đạt`); for (const w of [a, b, k]) w.close(); await chờ(50); stop();
