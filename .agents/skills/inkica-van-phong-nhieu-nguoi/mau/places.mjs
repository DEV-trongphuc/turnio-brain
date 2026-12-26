/** Vị trí mọi người trong một gói: 9 byte đầu, rồi 11 byte mỗi người. Chính xác 1 cm, trong khoảng 300 m quanh gốc. */
const cm = (v) => Math.round(Math.max(-300, Math.min(300, v)) * 100) + 32_768;
export function packPlaces(people, now) {
  const v = new DataView(new ArrayBuffer(9 + people.length * 11)); v.setUint8(0, 2); v.setFloat64(1, now);
  people.forEach((p, i) => {
    const o = 9 + i * 11;
    v.setUint16(o, p.n); v.setUint16(o + 2, cm(p.x)); v.setUint16(o + 4, cm(p.z));
    v.setInt16(o + 6, Math.round(Math.atan2(Math.sin(p.yaw), Math.cos(p.yaw)) * 10_000)); v.setUint8(o + 8, p.act); v.setUint16(o + 9, Math.min(65_535, now - p.at));
  });
  return v.buffer;
}
export function readPlaces(buf) {
  const v = new DataView(buf); if (v.getUint8(0) !== 2) return null;
  const at = v.getFloat64(1);
  return { at, people: Array.from({ length: (v.byteLength - 9) / 11 }, (_, i) => { const o = 9 + i * 11; return { n: v.getUint16(o), x: (v.getUint16(o + 2) - 32_768) / 100, z: (v.getUint16(o + 4) - 32_768) / 100, yaw: v.getInt16(o + 6) / 10_000, act: v.getUint8(o + 8), at: at - v.getUint16(o + 9) }; }) };
}
/** Vẽ người khác trễ 200 ms rồi nối giữa hai lần nhận, nên bước chân đều dù gói tới không đều. */
export function smoothAt(history, now, behind = 200) {
  const t = now - behind; let a = history[0]; if (!a) return null;
  for (const b of history) { if (b.at > t) { const k = a === b ? 0 : (t - a.at) / (b.at - a.at); const turn = Math.atan2(Math.sin(b.yaw - a.yaw), Math.cos(b.yaw - a.yaw)); return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, yaw: a.yaw + turn * k, act: b.act }; } a = b; }
  return a;
}
