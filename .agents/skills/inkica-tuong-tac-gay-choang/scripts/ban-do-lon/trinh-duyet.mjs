// Mở một trang trong Chrome thật với WebGL chạy bằng phần mềm. Cần playwright. Biến môi trường:
//   CHROME   đường dẫn Chrome (bỏ trống thì dùng Chromium của playwright)
//   TRANG    tệp HTML hoặc địa chỉ cần mở
//   RA       thư mục để hình (mặc định ./hinh)
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const require = createRequire(process.env.PLAYWRIGHT ?? path.join(process.cwd(), 'package.json'));
const { chromium } = require('playwright');
export const RA = process.env.RA ?? './hinh';
export async function mo(rong, cao, { trang = process.env.TRANG, cham = rong < 640, net = 1, it = Boolean(process.env.GIAM), hash = process.env.HASH ?? '' } = {}) {
  fs.mkdirSync(RA, { recursive: true });
  const may = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const cua = await may.newContext({ viewport: { width: rong, height: cao }, deviceScaleFactor: net, hasTouch: cham, isMobile: cham, reducedMotion: it ? 'reduce' : 'no-preference' });
  const page = await cua.newPage();
  const loi = [];
  page.on('pageerror', (e) => loi.push(String(e.stack ?? e).slice(0, 600)));
  page.on('console', (m) => { if (m.type() === 'error') loi.push(m.text().slice(0, 400)); });
  await page.goto((/^https?:/.test(trang) ? trang : 'file://' + path.resolve(trang)) + hash);
  return { may, page, loi };
}
