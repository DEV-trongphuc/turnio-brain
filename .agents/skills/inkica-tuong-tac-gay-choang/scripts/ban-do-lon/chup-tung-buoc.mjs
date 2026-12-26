// node chup-tung-buoc.mjs <tên hình> <rộng> <cao> <bước> <bước> ...
// Bước: bam=<chữ trên nút>  nhan=<aria-label>  cho=<ms>  chup=<đuôi tên>  re=<x,y>  giu=<x,y>  cuon=<px>  do=<biểu thức JS>
// x, y tính theo tỉ lệ 0..1 của phần tử KHUNG (bộ chọn CSS, mặc định canvas).
import { mo, RA } from './trinh-duyet.mjs';
const [ten, rong, cao, ...buoc] = process.argv.slice(2);
const { page, loi } = await mo(Number(rong), Number(cao), { net: Number(process.env.NET ?? 1) });
setTimeout(() => { console.log(ten, 'hết giờ', JSON.stringify(loi)); process.exit(1); }, 85_000);
const KHUNG = process.env.KHUNG ?? 'canvas';
await page.waitForSelector(KHUNG, { timeout: 30_000 });
await page.waitForTimeout(Number(process.env.DOI ?? 2500));
const diem = async (at) => { const b = await page.locator(KHUNG).first().boundingBox(); const [x, y] = at.split(',').map(Number); return [b.x + b.width * x, b.y + b.height * y]; };
let so = 0;
for (const b of buoc) {
  const [viec, ...con] = b.split('=');
  const v = con.join('=');
  if (viec === 'bam') await page.getByText(v, { exact: true }).first().click({ timeout: 8000 });
  else if (viec === 'nhan') await page.getByLabel(v, { exact: true }).first().click({ timeout: 8000 });
  else if (viec === 'cho') await page.waitForTimeout(Number(v));
  else if (viec === 'chup') { so += 1; await page.screenshot({ path: `${RA}/${ten}${v || so}.jpg`, type: 'jpeg', quality: 88 }); }
  else if (viec === 're') { const [x, y] = await diem(v); await page.mouse.move(x, y, { steps: 5 }); }
  else if (viec === 'giu') { const [x, y] = await diem(v); const cdp = await page.context().newCDPSession(page); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); }
  else if (viec === 'cuon') await page.evaluate((y) => window.scrollTo(0, y), Number(v));
  else if (viec === 'do') console.log(ten, JSON.stringify(await page.evaluate(v)));
  else throw new Error(`không có bước "${viec}"`);
}
console.log(ten, 'lỗi trong trang:', JSON.stringify(loi));
process.exit(0);
