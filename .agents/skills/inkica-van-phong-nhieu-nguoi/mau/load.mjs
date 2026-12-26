import { spawn } from 'node:child_process'; import { WebSocket } from 'ws'; import crypto from 'node:crypto'; import fs from 'node:fs';
const SECRET = 'y'.repeat(40), sign = (b) => { const s = Buffer.from(JSON.stringify(b)).toString('base64url'); return `${s}.${crypto.createHmac('sha256', SECRET).update(s).digest('base64url')}`; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const srv = spawn('node', ['--max-old-space-size=64', '--max-semi-space-size=2', 'room-server.mjs'], { env: { ...process.env, SECRET, PORT: '4902', ROOM_MAX: '20', ALL_MAX: '200' }, stdio: 'inherit' }); await wait(600);
const stat = () => { const s = fs.readFileSync(`/proc/${srv.pid}/stat`, 'utf8').split(' '); return { cpu: (+s[13] + +s[14]) / 100, rss: Math.round(+fs.readFileSync(`/proc/${srv.pid}/status`, 'utf8').match(/VmRSS:\s+(\d+)/)[1] / 1024) }; };
console.log('0 người:', stat().rss, 'MB'); let people = 0, bytes = 0; const all = [];
for (const target of [20, 60, 100]) {
  while (people < target) { const i = people++; const w = new WebSocket('ws://127.0.0.1:4902', ['inkica', sign({ id: 'p' + i, name: 'N' + i, look: 1, room: 'r' + Math.floor(i / 20), ring: 'nha', exp: Date.now() + 6e4, once: 'o' + i })]); let a = 0; w.on('message', (d) => { bytes += d.length; }); w.on('open', () => all.push(setInterval(() => { a += .05; w.send(JSON.stringify({ t: 'at', x: +(Math.cos(a) * 3).toFixed(2), z: +(Math.sin(a) * 3).toFixed(2), yaw: +a.toFixed(2), act: 1 })); }, 100))); }
  await wait(2500); const s = stat(); bytes = 0; await wait(8000); const e = stat();
  console.log(`${target} người đi liên tục, phòng 20: ${e.rss} MB, CPU ${((e.cpu - s.cpu) / 8 * 100).toFixed(1)}% một nhân, mỗi người nhận ${(bytes / 8 / target / 1024).toFixed(1)} KB/giây`);
}
srv.kill(); process.exit(0);
