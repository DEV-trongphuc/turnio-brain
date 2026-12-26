#!/usr/bin/env node
// Writes the patches the screens of the app wear: web/src/components/patch/patchUiArt.ts.
//
//   node scripts/patches/ui-art.mjs          writes both files (patchUiArt.ts, and patchUiArtMore.ts that is fetched when asked for)
//   node scripts/patches/ui-art.mjs check    says whether the file is what the drawings give
//   node scripts/patches/ui-art.mjs sheet    writes ui-patches.html beside this file: all of them, small and large
//
// build.mjs works out the pieces and the line of the edge exactly as for the map and the Trend Clock, so all three are
// one family. They are written down as plain paths (the form of trend-clock-art.ts) and drawn as SVG: a menu or a row of
// a list cannot hold a WebGL picture for every icon.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { made } from './build.mjs';
import { DRAWINGS } from './drawings.mjs';
import { UI_DRAWINGS } from './ui-drawings.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TARGET = process.env.UI_ART_TARGET ?? path.join(HERE, '../../web/src/components/patch/patchUiArt.ts');
for (const name of Object.keys(UI_DRAWINGS)) if (DRAWINGS[name]) throw new Error(`${name} is a drawing of the map already`);
// Only in this run: the file of the map's drawings stays as it is.
Object.assign(DRAWINGS, UI_DRAWINGS);

const SIGNS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!#%&()*+,-./:<=>?@[]^_{}~';
const n1 = (n) => String(Math.round(n * 10) / 10);
/** The edge as build.mjs writes it (points of a soft closed curve) as one closed path of curves. As in clock-art.mjs. */
function edgePath(text) {
  const [, x, y, steps] = /^(-?\d+),(-?\d+),(.*)$/s.exec(text);
  const points = [[Number(x), Number(y)]];
  for (let i = 0; i < steps.length; i += 2) { const last = points.at(-1); points.push([last[0] + SIGNS.indexOf(steps[i]) - 43, last[1] + SIGNS.indexOf(steps[i + 1]) - 43]); }
  const p = points.map((q) => q.map((v) => v / 3));
  const at = (i) => p[((i % p.length) + p.length) % p.length];
  const mix = (a, b, c, wa, wb, wc) => [a[0] * wa + b[0] * wb + c[0] * wc, a[1] * wa + b[1] * wb + c[1] * wc].map(n1).join(' ');
  let d = `M${mix(at(-1), at(0), at(1), 1 / 6, 4 / 6, 1 / 6)}`;
  for (let i = 0; i < p.length; i += 1) d += `C${mix(at(i), at(i + 1), at(i), 2 / 3, 1 / 3, 0)} ${mix(at(i), at(i + 1), at(i), 1 / 3, 2 / 3, 0)} ${mix(at(i), at(i + 1), at(i + 2), 1 / 6, 4 / 6, 1 / 6)}`;
  return `${d}Z`;
}
function one(name) {
  let got;
  try { got = made(name); } catch (e) { throw new Error(`${name}: ${e.message}`); }
  const [edge, ...pieces] = got.text.split('|');
  return [edgePath(edge), ...pieces.map((piece) => { const q = piece.split(';'); return [q[0], q[1].includes(',') ? 'r' : Math.round(Number(q[1])), q[6] ?? '', q[7] ?? '', q[8], q[9] ?? ''].join(';').replace(/;+$/, ''); })].join('|');
}
/** Drawings of the news map the screens wear as well: the same picture means the same thing everywhere. */
const FROM_MAP = ['rocket', 'lens', 'chart', 'globe', 'paper', 'talk', 'tag', 'trophy', 'heart'];
const NAMES = [...Object.keys(UI_DRAWINGS), ...FROM_MAP];
const only = process.env.UI_ONLY ? process.env.UI_ONLY.split(',') : null;
const ART = Object.fromEntries((only ?? NAMES).map((name) => [name, one(name)]));
/** In the first load: what the menu and the states every screen can fall into need. All others come when one is asked for. */
const FIRST = ['radar', 'dashboard', 'team', 'campaign', 'crm', 'megaphone', 'branch', 'chatbot', 'tracking', 'crowd', 'adboard', 'compass', 'plug', 'gear', 'rocket',
  'hoop_empty', 'no_match', 'offline', 'warn', 'hourglass', 'sure_3', 'sure_2', 'sure_1'];
const MORE = path.join(path.dirname(TARGET), 'patchUiArtMore.ts');
const HEAD = '/* Written by scripts/patches/ui-art.mjs from scripts/patches/ui-drawings.mjs. A change belongs there. */\n\n';
const rows = (names) => names.map((name) => `  ${name}: '${ART[name]}',`).join('\n');
function files() {
  const names = Object.keys(ART);
  const [first, more] = [names.filter((n) => FIRST.includes(n)), names.filter((n) => !FIRST.includes(n))];
  return [
    [TARGET, `${HEAD}/** For each patch: the line in the middle of its edge, then its pieces from the bottom up as colour;thread;wide;grow;path;within. Thread: degrees, or r when it runs out from a middle. */\nexport const UI_ART: Readonly<Record<string, string>> = {\n${rows(first)}\n};\n\n/** Every patch PatchIcon can show, those of patchUiArtMore.ts included. */\nexport type UiPatchName =\n${names.map((n) => `  | '${n}'`).join('\n')};\n`],
    [MORE, `${HEAD}/** The patches that are not in the first load: written as in patchUiArt.ts, fetched by PatchIcon. */\nexport const UI_ART_MORE: Readonly<Record<string, string>> = {\n${rows(more)}\n};\n`],
  ];
}

// ---- The sheet: the same drawing rules as PatchIcon.tsx, written out as plain SVG ----
const [LOW, SPAN, EDGE, CLOTH] = [-17, 134, 6.4, '#fffaf0'];
const lay = (angle) => (angle === 'r' ? 'pt-r' : `pt-${(Math.round(Number(angle) / 15) * 15) % 180}`);
const SHARED = `${Array.from({ length: 12 }, (_, i) => `<pattern id="pt-${i * 15}" width="2.4" height="2.4" patternUnits="userSpaceOnUse" patternTransform="rotate(${i * 15})"><rect width="2.4" height="1.1" fill="#fff" fill-opacity=".26"/><rect y="1.7" width="2.4" height=".6" fill="#000" fill-opacity=".14"/></pattern>`).join('')}`
  + '<radialGradient id="pt-r" r="7%" spreadMethod="repeat"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".1"/></radialGradient>'
  + '<pattern id="pt-w" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 .6H3M.6 0V3" stroke="#a8905f" stroke-width=".4" stroke-opacity=".3"/></pattern>'
  + '<filter id="pt-up" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="1"/><feOffset dy="1.3" result="s"/><feFlood flood-color="#2a1c00" flood-opacity=".42"/><feComposite in2="s" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
/** `fine`: with the lines of the thread and the shade below each piece. Below 28 px neither can be seen, and both cost time. */
function body(name, edge, id, fine) {
  const [line, ...pieces] = ART[name].split('|');
  const sewn = pieces.map((piece, i) => {
    const [colour, angle, wide, grow, d, within] = piece.split(';');
    const c = `#${colour}`;
    const hatch = `url(#${lay(angle)})`;
    const at = `${id}s${i}`;
    // The shape stands there once and is laid twice: in its colour, and with the lines of its thread.
    const both = wide ? `<defs><path id="${at}" d="${d}" fill="none" stroke-width="${wide}"/></defs><use href="#${at}" stroke="${c}"/>${fine ? `<use href="#${at}" stroke="${hatch}"/>` : ''}`
      : `<defs><path id="${at}" d="${d}"${grow ? ` stroke-width="${Number(grow) * 2}" stroke-linejoin="round"` : ''}/></defs><use href="#${at}" fill="${c}"${grow ? ` stroke="${c}"` : ''}/>${fine ? `<use href="#${at}" fill="${hatch}"/>` : ''}`;
    return within ? `<clipPath id="${id}c${i}"><path d="${within}"/></clipPath><g clip-path="url(#${id}c${i})">${both}</g>` : both;
  }).join('');
  return `<defs><path id="${id}e" d="${line}" stroke-width="${fine ? EDGE : EDGE + 1.6}" stroke-linejoin="round"/></defs><use href="#${id}e" fill="${CLOTH}" stroke="${edge}"/>${fine ? `<use href="#${id}e" fill="url(#pt-w)" stroke="#fff" stroke-opacity=".34" stroke-dasharray="1 1.25"/>` : ''}<g${fine ? ' filter="url(#pt-up)"' : ''}>${sewn}</g>`;
}
let made_n = 0;
const svg = (name, size, edge = '#1E40FF') => { made_n += 1; return `<svg width="${size}" height="${size}" viewBox="${LOW} ${LOW} ${SPAN} ${SPAN}">${body(name, edge, `q${made_n}`, size >= 28)}</svg>`; };
function sheet() {
  const groups = [];
  let now = null;
  const src = fs.readFileSync(path.join(HERE, 'ui-drawings.mjs'), 'utf8');
  for (const row of src.slice(src.indexOf('export const UI_DRAWINGS')).split('\n')) {
    const head = /^\s*\/\/ ---- (.*) ----/.exec(row);
    if (head) { now = { title: head[1].split(' | ').at(-1), names: [] }; groups.push(now); }
    const name = /^ {2}([a-z0-9_]+): \[/.exec(row);
    if (name && now && ART[name[1]]) now.names.push(name[1]);
  }
  const fig = (name) => `<figure><div class="big">${svg(name, 92)}</div><div class="row">${svg(name, 40)}${svg(name, 24)}${svg(name, 20)}${svg(name, 16)}</div><figcaption>${name}</figcaption></figure>`;
  return `<!doctype html><meta charset="utf-8"><title>UI patches</title><style>
body{margin:0;padding:28px 32px;background:linear-gradient(160deg,#eef3ff,#f7f1e6);font:14px/1.3 system-ui,sans-serif;color:#1b2440;width:${process.env.SHEET_W ?? 1500}px;box-sizing:border-box}
h1{font-size:22px;margin:0 0 4px}p{margin:0 0 14px;color:#4a5578}h2{font-size:16px;margin:22px 0 10px;color:#1E40FF}
.grid{display:flex;flex-wrap:wrap;gap:10px}figure{margin:0;width:132px;padding:10px 6px 8px;border-radius:14px;background:#fff;box-shadow:0 1px 2px rgba(30,64,255,.08),0 6px 18px rgba(30,64,255,.07);text-align:center}
.big{height:94px}.row{display:flex;justify-content:center;align-items:center;gap:7px;height:42px}figcaption{font-size:12.5px;color:#4a5578}svg{display:block;margin:auto}
</style><svg width="0" height="0" style="position:absolute"><defs>${SHARED}</defs></svg>
<h1>${process.env.SHEET_TITLE ?? 'Miếng thêu cho giao diện INKICA agent marketing'}</h1><p>Mỗi miếng ở cỡ 92, 40, 24, 20 và 16 px. Cùng bộ dựng với miếng thêu trên bản đồ tin và Đồng hồ trend.</p>
${groups.filter((g) => g.names.length).map((g) => `<h2>${g.title}</h2><div class="grid">${g.names.map(fig).join('')}</div>`).join('')}`;
}

const what = process.argv[2] ?? 'write';
if (what === 'sheet') {
  const out = process.env.SHEET_OUT ?? path.join(HERE, 'ui-patches.html');
  fs.writeFileSync(out, sheet());
  console.log(out);
} else {
  const all = files();
  if (what === 'check') {
    const same = all.every(([at, text]) => fs.existsSync(at) && fs.readFileSync(at, 'utf8').replaceAll('\r\n', '\n') === text);
    console.log(same ? 'PASS  the drawings and patchUiArt.ts agree' : 'FAIL  patchUiArt.ts is not what the drawings give: node scripts/patches/ui-art.mjs');
    process.exit(same ? 0 : 1);
  }
  fs.mkdirSync(path.dirname(TARGET), { recursive: true });
  for (const [at, text] of all) { fs.writeFileSync(at, text); console.log(`${path.basename(at)}  ${(text.length / 1024).toFixed(1)} KB`); }
  console.log(`${Object.keys(ART).length} patches`);
}
