// Lấy cú đánh thật từ Rally của app, cho đi qua mạng giả có trễ, rung, mất gói; xem hai màn có nhảy bóng không.
import { Rally } from './court/rally.js';
import { fly } from './court/ball.js';
import { Flight, pack, unpack, sameForBoth, ballTime, HIDE, refuse } from './ball-link.mjs';
const seed = (a) => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// 1. thu cú đánh
const legs = []; let refused = {}, judged = 0;
for (let m = 0; m < 12; m++) {
  const r = new Rally(seed(m + 5)); r.gather(2, false); r.skills = [0.75, 0.75]; r.reset(m % 2); r.players.forEach((p, i) => Object.assign(p, r.place(i)));
  let was = 0, t = 0, prev = null;
  while (!r.over && t < 3600) { r.step(1 / 240); t += 1 / 240;
    if (r.strokes !== was) { was = r.strokes; if (!r.strokes) { prev = null; continue; }
      const s = sameForBoth({ by: r.last, n: r.strokes, t: t * 1000, ball: { ...r.ball } });
      judged++; const no = refuse(prev, s, r.players[r.last]); if (no) refused[no] = (refused[no] ?? 0) + 1;
      const f = new Flight(fly, s); if (prev) legs.push({ T: (s.t - prev.shot.t) / 1000, prev, next: s }); prev = f; }
    if (r.stage === 'dead') prev = null; }
}
console.log('cú đánh nối nhau:', legs.length, '| trọng tài xét', judged, 'bác nhầm', JSON.stringify(refused));
// 2. gian lận phải bị bác
const g = legs.find((l) => l.T > 1); const cheat = (d) => refuse(g.prev, { ...g.next, ...d, ball: { ...g.next.ball, ...(d.ball ?? {}) } }, { x: g.next.ball.x, z: g.next.ball.z });
console.log('gian lận:', cheat({ ball: { vz: 60 } }), '|', cheat({ t: g.prev.shot.t + 20 }), '|', cheat({ t: g.next.t - 400 }), '|', refuse(g.prev, g.next, { x: 9, z: 9 }));
// 3. hai màn khi có mạng
const dice = seed(99);
const netAt = (one, jitter, loss) => { let d = one + dice() * jitter; if (dice() < loss) d += Math.max(0.03, one * 0.5); return d; }; // gửi lặp 3 lần, mất gói thì tới ở bản lặp kế
const q = (s, p) => s[Math.min(s.length - 1, Math.floor(p * s.length))];
for (const [name, one, jit, loss] of [['nối thẳng, wifi trong nước', .02, .01, .01], ['chuyển qua Singapore', .055, .015, .01], ['nối thẳng, 4G xấu', .08, .05, .05], ['Singapore + 4G xấu', .12, .06, .05], ['chuyển qua máy chủ Mỹ', .27, .03, .01]]) {
  const jump = [], naive = [], rate = [], tight = [], late = [];
  for (const { T, prev, next } of legs) {
    const L = netAt(one, jit, loss), est = one + jit / 2, back = netAt(one, jit, loss);
    // người đỡ: lúc đánh (giờ thật T) bóng trên màn còn trễ bao nhiêu
    const mineLag = T - ballTime(T, L, false); late.push(mineLag * 1000);
    let top = 0; for (let u = L; u < T; u += .01) top = Math.max(top, (ballTime(u + .01, L, false) - ballTime(u, L, false)) / .01); rate.push(top); tight.push(T - L);
    // người đánh: chỉ biết trễ ước lượng; tin đánh trả tới ở T + back
    const p = prev.where(ballTime(T + back, est, true));
    jump.push(Math.hypot(p[0] - next.ball.x, p[1] - next.ball.y, p[2] - next.ball.z));
    const w = prev.where(T + back); naive.push(Math.hypot(w[0] - next.ball.x, w[1] - next.ball.y, w[2] - next.ball.z));
  }
  for (const a of [jump, naive, rate, tight, late]) a.sort((x, y) => x - y);
  console.log(`${name}: bóng nhảy giữa/p95 ${(100 * q(jump, .5)).toFixed(0)}/${(100 * q(jump, .95)).toFixed(0)} cm (không giấu trễ: ${(100 * q(naive, .5)).toFixed(0)}/${(100 * q(naive, .95)).toFixed(0)}) | lúc đuổi nhanh nhất x${q(rate, .5).toFixed(2)} | lúc đỡ bóng còn trễ p95 ${q(late, .95).toFixed(0)} ms | cú khó nhất p5 còn ${q(tight, .05).toFixed(2)}s`);
}
// 4. hai máy có tính khác nhau vì làm tròn không
let worst = 0; for (const { next } of legs) { const a = new Flight(fly, next, 1.5), b = new Flight(fly, unpack(pack(next)), 1.5); const [p, r] = [a.where(1.4), b.where(1.4)]; worst = Math.max(worst, Math.hypot(p[0] - r[0], p[1] - r[1], p[2] - r[2])); }
console.log('hai máy cùng gói, lệch lớn nhất sau 1,4 giây:', worst, 'm');
let far = [0, 0]; for (const { next } of legs) { const o = { ...next, ball: { ...next.ball, vx: next.ball.vx * (1 + 1e-13), vz: next.ball.vz * (1 - 1e-13) } }; const [p, r] = [new Flight(fly, next, 1.5).where(1.4), new Flight(fly, o, 1.5).where(1.4)]; const d = Math.hypot(p[0] - r[0], p[1] - r[1], p[2] - r[2]); if (d > .01) far[0]++; far[1] = Math.max(far[1], d); }
console.log('nếu phép tính hai máy lệch 1e-13:', far[0], 'cú lệch quá 1 cm, lớn nhất', far[1].toExponential(1), 'm trên', legs.length);
const T0 = process.hrtime.bigint(); for (const { next } of legs.slice(0, 200)) new Flight(fly, next); console.log('tính sẵn một đường bay:', (Number(process.hrtime.bigint() - T0) / 200 / 1e6).toFixed(2), 'ms');

// 5. xoay sân 180 độ có giữ nguyên đường bay không (để ai cũng thấy mình ở đầu gần)
const xoay = (b) => ({ x: -b.x, y: b.y, z: -b.z, vx: -b.vx, vy: b.vy, vz: -b.vz, wx: -b.wx, wy: 0, wz: -b.wz }); let same = 0, off = 0;
for (const { next } of legs) { const p = new Flight(fly, next, 3).at, r = new Flight(fly, { ...next, ball: xoay(next.ball) }, 3).at; const d = Math.max(...p.map((u, i) => Math.hypot(u[0] + r[i][0], u[1] - r[i][1], u[2] + r[i][2]))); if (d < 1e-6) same++; else off++; }
console.log(`xoay sân: ${same} đường bay trùng, ${off} lệch (bóng chạm ghế, tường: hai đầu sân không giống nhau)`);
