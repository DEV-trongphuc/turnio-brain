/**
 * Máy chủ phòng, bản mẫu: ai đang ở đâu, chuyển lời bắt tay WebRTC, chuyển và xét cú đánh.
 * Chạy tiến trình riêng, không nối database, không biết cookie của app. Người vào phải có vé ký sẵn, dùng một lần, sống 60 giây.
 */
import crypto from 'node:crypto';
import http from 'node:http';
import { WebSocketServer } from 'ws';
import { fly } from './court/ball.js';
import { Flight, unpack, refuse } from './ball-link.mjs';
import { packPlaces } from './places.mjs';

const { SECRET = '', PORT = '4900', ORIGINS = '', ROOM_MAX = '20', ALL_MAX = '100' } = process.env;
if (SECRET.length < 32) throw new Error('SECRET phải dài ít nhất 32 ký tự');
const allowed = new Set(ORIGINS.split(',').filter(Boolean));
const TICK = 100, IDLE = 30_000, FAST = 9;

/** App ký vé: {id, name, look, room, ring: 'nha' | 'khach', exp, once} */
export const sign = (body) => { const b = Buffer.from(JSON.stringify(body)).toString('base64url'); return `${b}.${crypto.createHmac('sha256', SECRET).update(b).digest('base64url')}`; };
const used = new Map();
function ticket(raw) {
  const [b = '', mac = ''] = String(raw ?? '').split('.');
  const want = crypto.createHmac('sha256', SECRET).update(b).digest(), got = Buffer.from(mac, 'base64url');
  if (got.length !== want.length || !crypto.timingSafeEqual(got, want)) return null;
  const t = JSON.parse(Buffer.from(b, 'base64url').toString()); const now = Date.now();
  for (const [k, exp] of used) if (exp < now) used.delete(k);
  if (t.exp < now || used.has(t.once)) return null;
  used.set(t.once, t.exp);
  return t;
}

const rooms = new Map(); let all = 0;
const server = http.createServer((q, r) => { const ok = q.url === '/health'; r.writeHead(ok ? 200 : 404); r.end(ok ? JSON.stringify({ people: all, rooms: rooms.size, rssMb: Math.round(process.memoryUsage().rss / 1048576) }) : ''); });
const wss = new WebSocketServer({ noServer: true, maxPayload: 16_384, perMessageDeflate: false });
server.on('upgrade', (req, socket, head) => {
  const no = (code) => { socket.end(`HTTP/1.1 ${code} No\r\nConnection: close\r\n\r\n`); };
  if (allowed.size && !allowed.has(req.headers.origin ?? '')) return no(403);
  if (all >= Number(ALL_MAX)) return no(503);
  // Vé đi trong Sec-WebSocket-Protocol, không nằm trong địa chỉ để khỏi vào nhật ký
  let t = null; try { t = ticket(String(req.headers['sec-websocket-protocol'] ?? '').split(',')[1]?.trim()); } catch { /* vé hỏng */ }
  if (!t) return no(401);
  if ((rooms.get(`${t.ring}:${t.room}`)?.people.size ?? 0) >= Number(ROOM_MAX)) return no(503);
  wss.handleUpgrade(req, socket, head, (ws) => enter(ws, t));
});

const send = (ws, m) => { if (ws.readyState === 1 && ws.bufferedAmount < 65_536) ws.send(typeof m === 'string' || m instanceof ArrayBuffer ? m : JSON.stringify(m)); };
function enter(ws, t) {
  const key = `${t.ring}:${t.room}`; // vòng khách và vòng nhà không bao giờ chung phòng
  let room = rooms.get(key); if (!room) rooms.set(key, room = { people: new Map(), next: 1, match: null });
  for (const p of room.people.values()) if (p.id === t.id) p.ws.close(4001, 'mở ở nơi khác');
  const n = room.next = (room.next % 65_000) + 1;
  const me = { n, id: t.id, name: String(t.name).slice(0, 40), look: t.look, ws, x: 0, z: 0, yaw: 0, act: 0, moved: true, at: Date.now(), heard: Date.now(), left: 60, talk: 5 };
  room.people.set(n, me); all++;
  const card = (p) => ({ n: p.n, name: p.name, look: p.look, x: p.x, z: p.z, yaw: p.yaw, act: p.act });
  send(ws, { t: 'hi', n, now: Date.now(), people: [...room.people.values()].map(card) });
  for (const p of room.people.values()) if (p !== me) send(p.ws, { t: 'in', p: card(me) });
  ws.on('message', (raw, binary) => {
    me.heard = Date.now();
    if (--me.left < 0) return; // quá 60 gói mỗi giây thì bỏ
    if (binary) return stroke(room, me, raw);
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (m.t === 'at') {
      if (![m.x, m.z, m.yaw].every(Number.isFinite)) return;
      const s = Math.max(0.05, (me.heard - me.at) / 1000), far = Math.hypot(m.x - me.x, m.z - me.z);
      if (me.placed && far > FAST * s + 1) return send(ws, { t: 'back', x: me.x, z: me.z });
      Object.assign(me, { x: m.x, z: m.z, yaw: m.yaw, act: m.act | 0, at: me.heard, moved: true, placed: true });
    } else if (m.t === 'ping') send(ws, { t: 'pong', c: m.c, now: Date.now() });
    else if (m.t === 'say' && me.talk > 0) { me.talk--; const text = String(m.text).slice(0, 280); for (const p of room.people.values()) send(p.ws, { t: 'say', n, text }); }
    else if (m.t === 'rtc') { const to = room.people.get(m.to); if (to) send(to.ws, { t: 'rtc', from: n, data: m.data }); }
    else if (m.t === 'match' && !room.match) { const b = room.people.get(m.with); if (b && b !== me) room.match = { seats: [n, b.n], prev: null }; }
  });
  ws.on('close', () => { all--; room.people.delete(n); if (room.match?.seats.includes(n)) room.match = null; if (!room.people.size) rooms.delete(key); else for (const p of room.people.values()) send(p.ws, { t: 'out', n }); });
  ws.on('error', () => ws.terminate());
}
function stroke(room, me, raw) {
  const g = room.match, seat = g ? g.seats.indexOf(me.n) : -1; if (seat < 0) return;
  const buf = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength), s = unpack(buf);
  if (!s || s.by !== seat) return;
  if (g.prev && s.n <= g.prev.shot.n && s.n !== 1) return; // bản lặp
  const why = refuse(s.n === 1 ? null : g.prev, s, me); // mẫu: sân đặt tại gốc phòng
  if (why) return send(me.ws, { t: 'no', n: s.n, why });
  g.prev = new Flight(fly, s);
  for (const n of g.seats) if (n !== me.n) send(room.people.get(n)?.ws ?? me.ws, buf);
}
// Mười lần một giây: gom vị trí của mọi người vừa nhúc nhích thành một gói, 11 byte mỗi người
const beat = setInterval(() => {
  const now = Date.now();
  for (const room of rooms.values()) {
    const went = [];
    for (const p of room.people.values()) { p.left = Math.min(60, p.left + 6); p.talk = Math.min(5, p.talk + 0.1); if (now - p.heard > IDLE) p.ws.terminate(); if (p.moved) { went.push(p); p.moved = false; } }
    if (!went.length) continue;
    const places = packPlaces(went, now);
    for (const p of room.people.values()) send(p.ws, places);
  }
}, TICK);
export const stop = () => { clearInterval(beat); for (const ws of wss.clients) ws.terminate(); server.close(); };
export const ready = new Promise((ok) => server.listen(Number(PORT), '127.0.0.1', ok));
