// node kiem-shader.mjs <tệp vẽ.ts> [TÊN_VERTEX] [TÊN_FRAGMENT]
// Biên dịch hai shader bằng Chrome thật. tsc và build không đọc được lỗi nằm trong chuỗi GLSL.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { mo } from './trinh-duyet.mjs';
const { build } = createRequire(path.join(process.cwd(), 'package.json'))('esbuild');
const [tep, dinh = 'VERTEX', diem = 'FRAGMENT'] = process.argv.slice(2);
const trang = path.join(os.tmpdir(), 'trong.html');
fs.writeFileSync(trang, '<!doctype html><canvas></canvas>');
const ma = await build({ stdin: { contents: `${fs.readFileSync(tep, 'utf8')}\nglobalThis.SHADERS = [${dinh}, ${diem}];`, resolveDir: path.dirname(path.resolve(tep)), loader: 'ts' }, bundle: true, write: false, format: 'iife', logLevel: 'error' });
const { page, may } = await mo(300, 200, { trang, cham: false, hash: '' });
await page.addScriptTag({ content: ma.outputFiles[0].text });
const ra = await page.evaluate(() => {
  const gl = document.querySelector('canvas').getContext('webgl2');
  const p = gl.createProgram();
  const noi = SHADERS.map((s, i) => { const h = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); return `${i ? 'FRAGMENT' : 'VERTEX'} ${gl.getShaderParameter(h, gl.COMPILE_STATUS)} ${gl.getShaderInfoLog(h)}`; });
  gl.linkProgram(p);
  return [...noi, `LINK ${gl.getProgramParameter(p, gl.LINK_STATUS)} ${gl.getProgramInfoLog(p)}`];
});
console.log(ra.join('\n'));
await may.close();
process.exit(ra.some((r) => / false/.test(r)) ? 1 : 0);
