/**
 * Quay một pha chơi hay trong văn phòng 3D như một trận trên truyền hình: tự chọn pha hay, nhiều góc máy, quay chậm cú
 * quyết định, cận mặt người thắng, tiếng khớp từng cú. Không ghi màn hình: đồng hồ của trang được bước tay, nên máy
 * chậm vẫn ra đủ hình mỗi giây, không giật, không có đoạn trắng.
 *
 *   REPO=<kho mã> node quay-tran.mjs <thư mục ra> [--doc] [--rong=1920] [--fps=30] [--nguoi=designer,mkt_growth] [--hat=1] [--nhap]
 *
 * --doc: khổ dọc 9:16 cho điện thoại. --nhap: hình nhỏ, 10 hình mỗi giây, xem nhanh trước khi quay thật.
 */
import fs from 'node:fs';
import path from 'node:path';
import { open } from './serve.mjs';

const out = process.argv[2];
if (!out || out.startsWith('--')) throw new Error('Thiếu thư mục ra');
const opt = Object.fromEntries(process.argv.slice(3).map((a) => a.replace(/^--/, '').split('=')).map(([k, v]) => [k, v ?? true]));
const tall = Boolean(opt.doc);
const long = Number(opt.rong ?? (opt.nhap ? 640 : 1920));
const [W, H] = tall ? [Math.round((long * 9) / 32) * 2, long] : [long, Math.round((long * 9) / 32) * 2];
const fps = Number(opt.fps ?? (opt.nhap ? 10 : 30));
const GAME = 'pickleball';
const [A, B] = String(opt.nguoi ?? 'mkt_growth,designer').split(',');
/** Mỗi bước của trò chơi luôn bằng nhau. Quay chậm là bớt bước mỗi hình, không phải bước ngắn đi: nhờ vậy pha đã chọn ra đúng y */
const STEP = 1000 / 120;

fs.mkdirSync(path.join(out, 'hinh'), { recursive: true });
const o = await open({ w: W, h: H, seed: Number(opt.hat ?? 1) });
const P = (f, a) => o.p.evaluate(f, a);

// Máy quay gốc của app phải nhìn thấy cả hai người: ai ngoài khung của nó thì app không vẽ, dù máy quay phim thấy
// 1. Vào sân: chờ sân có thật, chờ thêm cho người và đồ tải xong. Phần này không quay
await P(() => { hqLab.boss(true); hqLab.near(true); hqLab.walk([18.4, 1.64, -51], -2.55); });
await o.p.waitForFunction((g) => hqLab.there('grand-solid') && hqLab.games.gameOf(g), GAME, { timeout: 180000, polling: 300 });
await o.p.waitForTimeout(6000);
await P(() => {
  const root = hqLab.three();
  root.setFrameloop('never');
  window.__t = performance.now() + 200;
  const d0 = Date.now() - window.__t;
  performance.now = () => window.__t;
  Date.now = () => Math.floor(window.__t + d0);
  window.sim = (n, ms) => { const r = hqLab.three(); for (let i = 0; i < n; i++) { window.__t += ms; r.internal.priority = 1; r.advance(window.__t / 1000, true); } };
  hqLab.work([]);
});
await P(([a, b]) => { hqLab.put(a, 25, -46); hqLab.put(b, 25, -34); }, [A, B]);
// Ghé sát từng người để bản mặt nét của họ tải sẵn
for (const z of [-46, -34]) {
  await P((z) => hqLab.walk([25, 1.64, z + 1.8], 0), z);
  for (let i = 0; i < 14; i++) { await P((s) => sim(6, s), STEP); await o.p.waitForTimeout(250); }
  console.log('bản nét', await P(() => hqLab.nearNow()));
}
await P(() => hqLab.walk([18.4, 1.64, -51], -2.55));
for (let i = 0; i < 12; i++) { await P((s) => sim(4, s), STEP); await o.p.waitForTimeout(120); }
if (!(await P(([g, a, b]) => hqLab.games.playAmong(g, [a, b]), [GAME, A, B]))) throw new Error('Hai người này đang bận, chọn người khác bằng --nguoi');
for (let i = 0; i < 80; i++) {
  if (await P(([g, s]) => { sim(30, s); const m = hqLab.games.match.getState().among[g]; return m?.phase === 'playing' && hqLab.games.gameOf(g).rally.stage === 'ready'; }, [GAME, STEP])) break;
  if (i % 6 === 0) await o.p.waitForTimeout(100);
  if (i === 79) throw new Error('Chờ mãi không vào trận');
}

// 2. Chọn pha hay: chơi thử vài trăm pha trên một bản sao của ván, lấy pha có nhiều cú và kết bằng cú đẹp
const plan = await P(([g, s]) => {
  const q = hqLab.games.gameOf(g).rally;
  const dice = (n) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
  q.score = [6, 7];
  let best = null;
  for (let k = 1; k <= 2500; k++) {
    const c = Object.create(Object.getPrototypeOf(q));
    const { dice: _, ...rest } = q;
    Object.assign(c, structuredClone(rest));
    c.dice = dice(k * 104729);
    const hits = [];
    let n = c.strokes;
    let t = 0;
    let low = Infinity;
    for (; t < 22 && c.stage !== 'dead'; t += s / 1000) {
      c.step(s / 1000);
      if (c.strokes !== n) { n = c.strokes; hits.push({ t, by: c.last, y: c.ball.y, v: Math.hypot(c.ball.vx ?? 0, c.ball.vy ?? 0, c.ball.vz ?? 0) }); }
      low = Math.min(low, c.ball.y);
    }
    if (c.stage !== 'dead' || hits.length < 4 || hits.length > 9) continue;
    const last = hits.at(-1);
    const won = c.call?.won;
    // Cú cuối là cú ăn điểm, đánh mạnh, từ trên cao; cả pha khoảng 6 tới 10 giây
    const worth = (won === last.by % 2 ? 6 : 0) + Math.min(6, last.v / 3) + Math.min(5, Math.max(0, last.y - 0.8) * 5) + Math.min(hits.length, 7) * 0.7 - Math.abs(t - 8) * 0.4;
    if (!best || worth > best.worth) best = { worth, k, hits, end: t, won, feat: c.feat?.what, why: c.call?.why };
  }
  if (best) q.dice = dice(best.k * 104729);
  return best;
}, [GAME, STEP]);
if (!plan) throw new Error('Không có pha nào đáng quay');
console.log('pha đã chọn', JSON.stringify(plan));
fs.writeFileSync(path.join(out, 'pha.json'), JSON.stringify(plan, null, 1));

// 3. Dàn cảnh. Mỗi cảnh: từ lúc nào của trận, góc nào, nhìn ai, nhanh chậm ra sao
const last = plan.hits.at(-1);
const near = 1;
const shots = [];
const cut = (from, to, how) => { if (to > from + 0.01) shots.push({ from, to, slow: 1, ...how }); };
const t1 = plan.hits[0].t;
cut(Math.max(0, t1 - 1.5), t1 + 0.35, { cam: 'mo', who: plan.hits[0].by });
// Giữa pha: đổi góc sau cú đánh, không đổi khi bóng đang chạm vợt, không cảnh nào ngắn hơn 1,3 giây
let at = t1 + 0.35;
const views = ['vai', 'luoi', 'can'];
let v = 0;
for (const h of plan.hits.slice(1, -1)) {
  if (h.t + 0.18 - at < 1.3 || last.t - 0.75 - (h.t + 0.18) < 0.6) continue;
  cut(at, h.t + 0.18, { cam: views[v % 3], who: v++ % 3 === 1 ? 1 - near : near });
  at = h.t + 0.18;
}
cut(at, last.t - 0.75, { cam: views[v % 3], who: v % 3 === 1 ? 1 - near : near });
cut(last.t - 0.75, last.t - 0.16, { cam: 'don', who: last.by });
cut(last.t - 0.16, last.t + 0.2, { cam: 'don', who: last.by, slow: 0.25, same: true });
cut(last.t + 0.2, plan.end + 0.25, { cam: 'bay', who: last.by });
cut(plan.end + 0.25, plan.end + 2.3, { cam: 'mung', who: plan.won });

await P(({ g, ids }) => {
  const T = hqLab.THREE;
  const cam = new T.PerspectiveCamera(40, innerWidth / innerHeight, 0.08, 400);
  const tall = innerHeight > innerWidth;
  const eye = new T.Vector3();
  const to = new T.Vector3();
  const [wantEye, wantTo] = [new T.Vector3(), new T.Vector3()];
  let was = '';
  /** Máy quay của từng cảnh. dir là hướng người đó nhìn qua lưới; máy luôn đứng về phía x nhỏ: hai người không đổi bên, và ghế trọng tài ở phía kia không che */
  const place = {
    mo: (me, foe, ball, k, d) => { wantEye.set(me.x - 3.4 + k * 0.9, 2.5 - k * 0.5, me.z - d * (3.3 - k * 0.6)); wantTo.set(tall ? me.x * 0.9 + foe.x * 0.1 : (me.x * 2 + foe.x) / 3, 1.05, me.z + d * (tall ? 1.6 : 3.2)); return 46; },
    vai: (me, foe, ball) => { const d = Math.sign(foe.z - me.z); wantEye.set(me.x - 1.15, 1.95, me.z - d * 2.9); wantTo.set(me.x * 0.35 + foe.x * 0.35 + ball.x * 0.3, 1.0, me.z + d * 5); return 42; },
    // Đứng cạnh cột lưới, giữ một người, để bóng tự bay ra vào khung. Lia qua lại theo bóng thì chỉ thấy lưới
    luoi: (me, foe, ball, k, d, mid) => { wantEye.set(mid.x - 4.6, 1.3, mid.z + (me.z - mid.z) * 0.1); wantTo.set(me.x - (tall ? 0 : 0.4), 1.0, me.z * 0.86 + mid.z * 0.14); return 36; },
    can: (me, foe, ball) => { const d = Math.sign(foe.z - me.z); wantEye.set(me.x - 1.9, 1.3, me.z + d * 3.1); wantTo.set(me.x, 1.08, me.z); return 40; },
    don: (me, foe, ball, k) => { const d = Math.sign(foe.z - me.z); wantEye.set(me.x - 1.55, 0.95, me.z + d * (2.7 - k * 0.35)); wantTo.set(me.x, 1.18, me.z); return 42; },
    bay: (me, foe, ball) => { const d = Math.sign(foe.z - me.z); wantEye.set(me.x - 1.5, 2.1, me.z - d * 2.6); wantTo.set(ball.x * 0.6 + foe.x * 0.4, 0.8, foe.z * 0.6 + ball.z * 0.4); return 40; },
    mung: (me, foe, ball, k) => { const d = Math.sign(foe.z - me.z); wantEye.set(me.x - 0.75, 1.5, me.z + d * (2.5 - k * 0.45)); wantTo.set(me.x, 1.28, me.z); return 36; },
  };
  window.stand = ({ cam: name, who }) => {
    const [me, foe] = [hqLab.runtime[ids[who]], hqLab.runtime[ids[1 - who]]];
    const q = hqLab.games.gameOf(g).rally;
    const off = { x: me.x - q.players[who].x, z: me.z - q.players[who].z };
    const ball = { x: q.ball.x + off.x, y: q.ball.y, z: q.ball.z + off.z };
    place[name](me, foe, ball, 0, Math.sign(foe.z - me.z), off);
    // Lùi một mét sau máy phim, để thân sếp không lọt vào hình
    const [dx, dz] = [wantTo.x - wantEye.x, wantTo.z - wantEye.z];
    const l = Math.hypot(dx, dz);
    hqLab.walk([wantEye.x - dx / l, 1.64, wantEye.z - dz / l], Math.atan2(-dx, -dz));
  };
  window.film = ({ cam: name, who, k, dt }) => {
    const q = hqLab.games.gameOf(g).rally;
    const [me, foe] = [hqLab.runtime[ids[who]], hqLab.runtime[ids[1 - who]]];
    const off = { x: me.x - q.players[who].x, z: me.z - q.players[who].z };
    const ball = { x: q.ball.x + off.x, y: q.ball.y, z: q.ball.z + off.z };
    const fov = place[name](me, foe, ball, k, Math.sign(foe.z - me.z), off);
    const fresh = was !== name + who;
    was = name + who;
    // Máy có quán tính: bám người, không rung theo từng bước chân
    const ease = fresh ? 1 : 1 - Math.exp(-dt * 5);
    eye.lerp(wantEye, ease);
    to.lerp(wantTo, ease);
    cam.fov = tall ? fov * 1.35 : fov;
    cam.updateProjectionMatrix();
    cam.position.copy(eye);
    cam.lookAt(to);
    cam.updateMatrixWorld();
    const { gl, scene } = hqLab.three();
    gl.render(scene, cam);
    // Người chính chiếm bao nhiêu chiều cao khung: dưới 0,2 là quá nhỏ
    const [a, b] = [new T.Vector3(me.x, 0, me.z).project(cam), new T.Vector3(me.x, 1.72, me.z).project(cam)];
    return { jpg: gl.domElement.toDataURL('image/jpeg', 0.93), tall: Math.abs(b.y - a.y) / 2, heard: { ...q.heard }, strokes: q.strokes, stage: q.stage };
  };
}, { g: GAME, ids: [A, B] });

// 4. Quay
let step = 0;
let n = 0;
let heard = await P((g) => hqLab.games.gameOf(g).rally.heard.n, GAME);
const sounds = [];
const sizes = {};
const started = Date.now();
const run = async (to) => { const k = Math.max(0, Math.round((to * 1000) / STEP) - step); if (k) await P(([c, s]) => sim(c, s), [k, STEP]); step += k; };
for (const s of shots) {
  // Cảnh đầu: máy của app cần tới chỗ trước nửa giây, không thì hình đầu thiếu người
  if (s === shots[0]) { await run(Math.max(0, s.from - 0.5)); await P((a) => stand(a), { cam: s.cam, who: s.who }); }
  await run(s.from);
  // Máy gốc của app theo tới chỗ máy phim: gần thì app mới thay bản nét, và ai nằm sau lưng nó thì không được vẽ
  await P((a) => stand(a), { cam: s.cam, who: s.who });
  const each = Math.max(1, Math.round((1000 / fps / STEP) * s.slow));
  const frames = Math.round(((s.to - s.from) * 1000) / STEP / each);
  for (let i = 0; i < frames; i++) {
    const r = await P(([c, st, a]) => { sim(c, st); return film(a); }, [each, STEP, { cam: s.cam, who: s.who, k: s.same ? 1 : i / frames, dt: s.slow < 1 ? 0 : 1 / fps }]);
    step += each;
    if (r.heard.n !== heard) { heard = r.heard.n; sounds.push({ at: n / fps, what: r.heard.what, loud: r.heard.loud, slow: s.slow }); }
    (sizes[s.cam] ??= []).push(r.tall);
    fs.writeFileSync(path.join(out, 'hinh', `${String(n++).padStart(5, '0')}.jpg`), Buffer.from(r.jpg.split(',')[1], 'base64'));
  }
  s.frames = frames;
}
fs.writeFileSync(path.join(out, 'canh.json'), JSON.stringify({ fps, w: W, h: H, frames: n, shots, sounds }, null, 1));
for (const [k, l] of Object.entries(sizes)) console.log(`cảnh ${k}: người chính cao ${Math.round((100 * l.reduce((a, b) => a + b, 0)) / l.length)}% khung`);
console.log(`${n} hình, ${(n / fps).toFixed(1)} giây phim, quay mất ${Math.round((Date.now() - started) / 1000)} giây, lỗi trang: ${o.errs.length}`);
await o.close();
