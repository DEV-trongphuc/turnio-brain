/** Ghép hình thành phim mp4 có tiếng khớp từng cú. node dung-phim.mjs <thư mục quay> <tệp ra.mp4> */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const [dir, file] = process.argv.slice(2);
const { fps, frames, sounds } = JSON.parse(fs.readFileSync(path.join(dir, 'canh.json'), 'utf8'));
const RATE = 48000;
const long = frames / fps;
const wave = new Float64Array(Math.ceil((long + 0.5) * RATE));
/** Tiếng tự tạo, không dùng bản ghi của ai: vài nốt tắt nhanh, thêm một chút hơi */
const ring = (at, tones, much, slow) => {
  const from = Math.round(at * RATE);
  for (let i = 0; i < RATE * 0.35 / slow && from + i < wave.length; i++) {
    const t = i / RATE;
    let v = 0;
    for (const [hz, a, tail] of tones) v += Math.sin(2 * Math.PI * hz * slow * t) * a * Math.exp((-t * slow) / tail);
    wave[from + i] += v * much * Math.min(1, t * 2500);
  }
};
const MADE = {
  paddle: [[1180, 0.6, 0.022], [1890, 0.25, 0.012], [610, 0.45, 0.03]],
  ground: [[420, 0.5, 0.03], [760, 0.2, 0.014]],
  net: [[180, 0.4, 0.06]],
};
for (const s of sounds) ring(s.at, MADE[s.what] ?? MADE.ground, 0.25 + 0.5 * Math.min(1, s.loud), s.slow < 1 ? 0.55 : 1);
let n = 7;
let low = 0;
for (let i = 0; i < wave.length; i++) { n = (n * 16807) % 2147483647; low += ((n / 1073741823.5 - 1) - low) * 0.02; wave[i] += low * 0.03; }
const pcm = Buffer.alloc(wave.length * 2);
wave.forEach((v, i) => pcm.writeInt16LE(Math.round(Math.tanh(v) * 30000), i * 2));
const head = Buffer.alloc(44);
head.write('RIFF', 0); head.writeUInt32LE(36 + pcm.length, 4); head.write('WAVEfmt ', 8); head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(1, 22);
head.writeUInt32LE(RATE, 24); head.writeUInt32LE(RATE * 2, 28); head.writeUInt16LE(2, 32); head.writeUInt16LE(16, 34); head.write('data', 36); head.writeUInt32LE(pcm.length, 40);
const wav = path.join(dir, 'tieng.wav');
fs.writeFileSync(wav, Buffer.concat([head, pcm]));
execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-y', '-framerate', String(fps), '-i', path.join(dir, 'hinh', '%05d.jpg'), '-i', wav, '-t', String(long), '-vf', 'crop=trunc(iw/2)*2:trunc(ih/2)*2,scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', file], { stdio: 'inherit' });
console.log(file, `${long.toFixed(1)} giây`, `${(fs.statSync(file).size / 1e6).toFixed(1)} MB`);
