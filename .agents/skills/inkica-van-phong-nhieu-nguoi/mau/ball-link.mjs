/**
 * Bóng qua mạng cho trò đánh qua lưới. Không cần thư viện, không đụng Three.js.
 * Chỉ gói "cú đánh" đi qua mạng; hai máy tự tính cùng một đường bay.
 * Trễ được giấu ở đầu quãng bay: ở máy người vừa đánh bóng đi chậm hơn một chút, ở máy người đỡ bóng đi nhanh hơn một chút,
 * nên mỗi màn đều thấy bóng ở vợt lúc người đó đánh.
 */
export const STEP = 1 / 240;
const KEYS = ['x', 'y', 'z', 'vx', 'vy', 'vz', 'wx', 'wz'];

/** Gói cú đánh: 52 byte. `t` là giờ chung (mili giây từ đầu trận). */
export function pack(s) {
  const v = new DataView(new ArrayBuffer(52));
  v.setUint8(0, 1); v.setUint8(1, s.by); v.setUint16(2, s.n); v.setFloat64(4, s.t);
  KEYS.forEach((k, i) => v.setFloat32(12 + i * 4, s.ball[k]));
  v.setUint8(44, s.kind ?? 0); v.setUint8(45, Math.round((s.power ?? 0) * 255));
  return v.buffer;
}
export function unpack(buf) {
  const v = new DataView(buf);
  if (v.byteLength !== 52 || v.getUint8(0) !== 1) return null;
  const ball = Object.fromEntries(KEYS.map((k, i) => [k, v.getFloat32(12 + i * 4)]));
  if (!Object.values(ball).every(Number.isFinite)) return null;
  return { by: v.getUint8(1), n: v.getUint16(2), t: v.getFloat64(4), ball, kind: v.getUint8(44), power: v.getUint8(45) / 255 };
}

/** Người đánh cũng phải bay từ số đã làm tròn trong gói, không thì hai máy lệch nhau. */
export const sameForBoth = (s) => unpack(pack(s));

/** Đường bay tính sẵn từ một cú đánh: hỏi vị trí ở bất kỳ giây nào sau khi chạm vợt. */
export class Flight {
  constructor(fly, shot, most = 3.5) {
    this.shot = shot; this.at = []; this.touches = [];
    const b = { ...shot.ball };
    for (let i = 0; i <= most / STEP; i++) {
      this.at.push([b.x, b.y, b.z]);
      const what = fly(b, STEP);
      if (what) this.touches.push({ t: (i + 1) * STEP, what, x: b.x, z: b.z });
    }
  }
  where(t) {
    const f = Math.min(this.at.length - 1.001, Math.max(0, t / STEP)); const i = Math.floor(f); const k = f - i;
    const [a, b] = [this.at[i], this.at[i + 1]];
    return a.map((v, j) => v + (b[j] - v) * k);
  }
}

/** Giấu trễ xong trong ngần này giây đầu của quãng bay. Cú khó nhất đo được còn khoảng 0,4 giây, nên đừng dài hơn. */
export const HIDE = 0.4;
const ramp = (t) => { const k = Math.min(1, Math.max(0, t / HIDE)); return k * k * (3 - 2 * k); };
/**
 * Bóng đang ở giây thứ mấy của đường bay, trên màn một người. `t`: giờ chung trừ giờ chạm vợt, giây. `L`: trễ một chiều.
 * Người đánh: bóng tụt dần lại sau L giây, nên lúc tin đánh trả tới (T + L) thì bóng trên màn vừa đúng ở vợt đối thủ.
 * Người đỡ: tin tới lúc t = L, bóng bắt đầu ở vợt đối thủ rồi đuổi kịp giờ thật, nên tới tay đúng lúc.
 * Không cần biết trước bao giờ đối thủ đánh trả.
 */
export const ballTime = (t, L, mine) => Math.max(0, mine ? t - L * ramp(t) : t - L * (1 - ramp(t - L)));

/** Đồng hồ chung: hỏi vài lần, lấy lần khứ hồi ngắn nhất. */
export function offsetOf(samples) {
  const best = samples.reduce((a, b) => (b.back - b.sent < a.back - a.sent ? b : a));
  return best.server - (best.sent + best.back) / 2;
}

/** Trọng tài của máy chủ: nhận cú đánh nếu bóng thật sự ở đó, người đó với tới, và lực trong giới hạn. */
export function refuse(prev, shot, player, { reach = 2.6, near = 0.6, fastest = 26, early = 0.08 } = {}) {
  const { ball: b } = shot;
  if (Math.hypot(b.vx, b.vy, b.vz) > fastest) return 'quá nhanh';
  if (Math.hypot(b.x - player.x, b.z - player.z) > reach) return 'với không tới';
  if (!prev) return null;
  if (shot.n !== prev.shot.n + 1 || shot.by % 2 === prev.shot.by % 2) return 'sai lượt';
  const t = (shot.t - prev.shot.t) / 1000;
  if (t < early) return 'quá sớm';
  if (prev.touches.filter((q) => q.what === 'ground' && q.t < t - 0.02).length > 1) return 'bóng đã nảy hai lần';
  const at = prev.where(t);
  return Math.hypot(at[0] - b.x, at[1] - b.y, at[2] - b.z) > near ? 'bóng không ở đó' : null;
}
