import { getImage } from 'astro:assets';
import { layDuAn } from '../lib/lay-du-an';
import { dam, tachBai } from './tach-bai.js';

const ANH = import.meta.glob<{ default: ImageMetadata }>('../assets/du-an/**/*.{webp,png,jpg}', { eager: true });

/** Các bài đang hiện (bản công khai đã bỏ bài nháp), chữ lấy nguyên văn từ file MDX. */
export async function layBai() {
  return Promise.all((await layDuAn()).map(async ({ id, data, body }) => {
    const { chuong, hong_sau } = tachBai(body ?? '');
    for (const c of chuong) for (const d of c.doan as any[]) {
      if (!d.tep) continue;
      const goc = ANH[d.tep.replace('../../', '../')]?.default;
      if (!goc) throw new Error(`Bài ${id}: không thấy ảnh ${d.tep}`);
      const anh = await getImage({ src: goc, width: Math.min(goc.width, 1400), format: 'webp' });
      Object.assign(d, { src: anh.src, w: anh.attributes.width, h: anh.attributes.height });
    }
    const su_co = data.su_co.map((s) => ({ ...s, tieu_de: dam(s.tieu_de), hien_tuong: dam(s.hien_tuong), nguyen_nhan: dam(s.nguyen_nhan), cach_go: dam(s.cach_go) }));
    return { ...data, id, ten: data.ten.replace(/,$/, ''), su_co, chuong, hong_sau };
  }));
}
