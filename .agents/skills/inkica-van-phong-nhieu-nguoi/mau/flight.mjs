// Thời gian từ lúc vợt này chạm tới lúc vợt kia chạm, đo bằng chính luật và đường bay của app.
import { Rally } from './court/rally.js';
import { recordOf } from './court/tally.js';
const seed = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const q = (s, p) => s[Math.min(s.length - 1, Math.floor(p * s.length))];
for (const many of [2, 4]) for (const skill of [0.3, 0.6, 0.9]) {
  const all = [], volley = [], bounced = []; let matches = 0, secs = 0;
  for (let m = 0; m < 40; m++) {
    const r = new Rally(seed(m * 7919 + many * 31 + skill * 1000)); r.gather(many, false);
    r.skills = r.skills.map(() => skill); r.reset(m % 2); r.players.forEach((p, i) => Object.assign(p, r.place(i)));
    let was = 0, t = 0, at = 0, b = 0; const dt = 1 / 240;
    while (!r.over && t < 5400) { const wasB = r.bounces; r.step(dt); t += dt;
      if (r.strokes !== was) { if (r.strokes > 1 && r.strokes === was + 1) { const f = t - at; all.push(f); (wasB === 0 ? volley : bounced).push(f); } was = r.strokes; at = t; } }
    if (r.over) matches++; secs += t;
  }
  const line = (n, s) => { s.sort((a, b) => a - b); return `${n} n=${s.length} p5=${q(s, .05).toFixed(2)} p25=${q(s, .25).toFixed(2)} giữa=${q(s, .5).toFixed(2)} p95=${q(s, .95).toFixed(2)}`; };
  console.log(`${many / 2}v${many / 2} tay ${skill}, ${matches} trận, ${(secs / matches / 60).toFixed(1)} phút/trận`);
  for (const [n, s] of [['mọi cú', all], ['bắt trên không', volley], ['sau khi nảy', bounced]]) if (s.length) console.log('  ' + line(n, s));
  console.log('  % cú còn >=0.5s để nhìn bóng theo trễ một chiều: ' + [0, 25, 50, 75, 100, 150].map((L) => `${L}ms:${(100 * all.filter((f) => f - L / 1000 >= .5).length / all.length).toFixed(0)}%`).join(' '));
  console.log('  % cú phải tăng tốc >25% (T/(T-L)):              ' + [25, 50, 75, 100, 150].map((L) => `${L}ms:${(100 * all.filter((f) => f / (f - L / 1000) > 1.25 || f <= L / 1000).length / all.length).toFixed(0)}%`).join(' '));
}
