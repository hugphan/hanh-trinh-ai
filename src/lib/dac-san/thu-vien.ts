/** Ô tìm sách của bài Thư viện sách: tìm trên 200 cuốn mẫu, gõ không dấu vẫn ra. */

/** Một cuốn sách mẫu. Khoá ngắn để file JSON nhẹ: t tên, a tác giả, g nhóm, n nước, s tóm tắt. */
export interface Sach { t: string; a: string; g: string; n: string; s: string }

export const NHOM: Record<string, string> = {
  vh: 'Văn học', ls: 'Lịch sử, văn hoá, khoa học', sh: 'Phát triển bản thân', ts: 'Tiểu sử, hồi ký',
  kd: 'Kinh doanh', th: 'Triết học, tôn giáo', gd: 'Gia đình, sức khoẻ', tn: 'Thiếu nhi',
  nn: 'Ngoại ngữ', tr: 'Truyện', cn: 'Công nghệ', tc: 'Tạp chí',
};

export function boDau(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase();
}

export function timSach(ds: Sach[], q: string, toiDa = 20): Sach[] {
  const cau = boDau(q).trim().replace(/\s+/g, ' ');
  if (!cau) return ds.slice(0, toiDa);
  const tu = cau.split(' ');
  const diem = (x: Sach): number => {
    const ten = boDau(x.t);
    const tg = boDau(x.a);
    if (ten.startsWith(cau)) return 0;
    if (ten.includes(cau)) return 1;
    if (tu.every((w) => ten.includes(w))) return 2;
    if (tg.includes(cau)) return 3;
    if (tu.every((w) => ten.includes(w) || tg.includes(w))) return 4;
    return -1;
  };
  return ds
    .map((x, i) => ({ x, i, d: diem(x) }))
    .filter((k) => k.d >= 0)
    .sort((p, q2) => p.d - q2.d || p.i - q2.i)
    .slice(0, toiDa)
    .map((k) => k.x);
}
