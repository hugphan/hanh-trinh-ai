// Tạo ảnh chia sẻ 1200x630 cho từng trang vào public/chia-se/. Chạy lại khi đổi ảnh bìa video: node scripts/anh-chia-se.mjs
// Bài dự án lấy ảnh bìa video; trang chủ và Về Hùng lấy cảnh nhân vật đặt trên màu nền của trang.
import { mkdirSync, readdirSync } from 'node:fs';
import sharp from 'sharp';
mkdirSync('public/chia-se', { recursive: true });
const luu = (anh, ten) => anh.flatten({ background: '#1b2150' }).jpeg({ quality: 86 }).toFile(`public/chia-se/${ten}.jpg`);
for (const f of readdirSync('public/video').filter((f) => f.endsWith('.webp')))
  await luu(sharp(`public/video/${f}`).resize(1200, 630, { fit: 'cover', position: 'bottom' }), f.slice(0, -5));
const dat = async (lop, nen) => sharp(await sharp({ create: { width: 1200, height: 630, channels: 3, background: nen } }).composite(lop).png().toBuffer());
const nho = (anh) => sharp(anh).resize(1120, 590, { fit: 'inside' }).toBuffer();
await luu(await dat([{ input: await nho('src/assets/nhan-vat/ve-hung/a-mo-dau.webp') }], '#7bcbfd'), 've-hung');
// Trang chủ: màn hình trong ảnh gốc là phông xanh, dán ảnh Money Lab đè lên đúng chỗ đó
const goc = 'src/assets/nhan-vat/trang-chu/nhan-vat.jpg';
const { data: d, info: { width: w, height: h } } = await sharp(goc).removeAlpha().raw().toBuffer({ resolveWithObject: true });
let x0 = w, y0 = h, x1 = 0, y1 = 0;
for (let i = 0; i < d.length; i += 3) if (d[i + 1] > 200 && d[i] < 70 && d[i + 2] < 70) {
  const x = (i / 3) % w, y = Math.floor(i / 3 / w);
  x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
}
const man = await sharp('src/assets/nhan-vat/money-lab/ml-lab.jpg').resize(x1 - x0 + 1, y1 - y0 + 1, { fit: 'cover', position: 'top' }).toBuffer();
const canh = await sharp(goc).composite([{ input: man, left: x0, top: y0 }]).png().toBuffer();
await luu(await dat([{ input: await sharp(canh).resize(1200, 630, { fit: 'contain', background: '#fdc01b' }).toBuffer() }], '#fdc01b'), 'trang-chu');
