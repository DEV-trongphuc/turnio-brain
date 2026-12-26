/**
 * Chấm một clip trước khi gửi: đoạn trắng, đoạn đen, đứng hình, giật, hình quá nhỏ, quá dài. Ra thêm một tấm gom 24 hình để tự nhìn.
 *   node soi-phim.mjs <clip> [tấm gom.jpg]      Thoát mã 1 khi trượt: trượt thì quay lại, đừng gửi.
 */
import { spawnSync } from 'node:child_process';

const [file, sheet = file.replace(/\.\w+$/, '') + '-gom.jpg'] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
/** --mot-goc: clip quay tay chơi trên điện thoại, có giao diện, nên không đòi đổi góc máy */
const oneView = process.argv.includes('--mot-goc');
const run = (cmd, args) => { const r = spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 1 << 28 }); if (r.error) throw r.error; return r.stdout + r.stderr; };
const ff = (vf) => run('ffmpeg', ['-nostdin', '-hide_banner', '-i', file, '-an', '-vf', vf, '-f', 'null', '-']);
const packets = run('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'packet=pts_time', '-of', 'csv=p=0', file]).split(/\s+/).map((x) => parseFloat(x)).filter(Number.isFinite).sort((a, b) => a - b);
const [w, h] = run('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', file]).trim().split(',').map(Number);
const long = packets.at(-1) - packets[0] + 1 / 30;
const fps = packets.length / long;
const sum = (text, re) => [...text.matchAll(re)].reduce((a, m) => a + Number(m[1]), 0);

// Độ sáng mười lần mỗi giây: trắng trên 215, tối dưới 40 (trang đang tải của app sáng 31 và 235)
const light = [...ff("fps=10,signalstats,metadata=print").matchAll(/YAVG=([\d.]+)/g)].map((m) => Number(m[1]));
const white = light.filter((y) => y > 215).length / 10;
const dark = light.filter((y) => y < 40).length / 10;
const still = sum(ff('freezedetect=n=0.001:d=0.4'), /freeze_duration: ([\d.]+)/g);
const kept = Number([...ff('mpdecimate=hi=192:lo=64:frac=0.02').matchAll(/frame=\s*(\d+)/g)].at(-1)?.[1] ?? 0);
const fresh = kept / long;
const cuts = [...ff("select='gt(scene,0.25)',showinfo").matchAll(/pts_time:([\d.]+)/g)].length;

const says = [
  ['Khổ hình', `${w}x${h}`, Math.min(w, h) >= 720],
  ['Dài', `${long.toFixed(1)} giây`, long >= 5 && long <= 60],
  ['Đoạn trắng', `${white.toFixed(1)} giây`, white === 0],
  ['Đoạn tối đen', `${dark.toFixed(1)} giây`, dark < 0.3],
  ['Đứng hình', `${still.toFixed(1)} giây`, still < 0.5],
  ['Hình mới mỗi giây', `${fresh.toFixed(0)} trên ${fps.toFixed(0)}`, fresh >= 24],
  ['Đổi góc máy', `khoảng ${cuts} lần`, oneView || cuts >= 3],
];
for (const [what, much, ok] of says) console.log(`${ok ? 'ĐẠT  ' : 'TRƯỢT'} ${what}: ${much}`);
run('ffmpeg', ['-nostdin', '-v', 'error', '-y', '-i', file, '-vf', `fps=${(24 / long).toFixed(4)},scale=${w > h ? 420 : 240}:-2,tile=6x4`, '-frames:v', '1', sheet]);
console.log(`Tấm gom: ${sheet}. Mở ra nhìn: người có đủ to không, có thấy bóng và cú đánh không, có cảnh nào không ai làm gì không.`);
process.exit(says.every((s) => s[2]) ? 0 : 1);
