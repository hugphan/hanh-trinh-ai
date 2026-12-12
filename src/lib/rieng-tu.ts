/**
 * Cổng lọc riêng tư: tìm các chuỗi không được lên trang công khai.
 * Test `test/rieng-tu.test.ts` quét toàn bộ nội dung, có chuỗi lọt vào là `npm test` đỏ.
 */
import { existsSync, readFileSync } from 'node:fs';

export interface KetQuaRiengTu { mau: string; dong: number }

const MAU: { ten: string; re: RegExp }[] = [
  { ten: 'IP Tailscale', re: /\b100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d{1,3}\.\d{1,3}\b/ },
  { ten: 'tên máy tailnet', re: /\.ts\.net\b/i },
  { ten: 'đường dẫn ổ đĩa', re: /\b[A-Za-z]:[\\/]/ },
  { ten: 'đường dẫn máy Mac', re: /\/(?:Users|Volumes)\// },
  { ten: 'số điện thoại', re: /(?<![\d.,:])(?:\(?\+84\)?[\s.\-]?|0(?=\d))(?:\d[\s.\-]?){8,9}\d(?![\d.,:])/ },
  { ten: 'tổng đài', re: /\b1[89]00[\s.\-]?\d{3,4}(?:[\s.\-]?\d{2,3})?\b/ },
  { ten: 'chuỗi kết nối có mật khẩu', re: /\b\w+:\/\/[^\s:\/@]+:[^\s@\/]+@/ },
  { ten: 'khoá API', re: /\b(?:sk-[A-Za-z0-9_-]{16,}|AIza[0-9A-Za-z_-]{20,}|ghp_[A-Za-z0-9]{20,}|GOCSPX-[A-Za-z0-9_-]{8,}|AKIA[0-9A-Z]{16}|xox[abp]-[A-Za-z0-9-]+)/ },
];

export function timRiengTu(noiDung: string, tenCam: string[] = []): KetQuaRiengTu[] {
  const kq: KetQuaRiengTu[] = [];
  noiDung.split('\n').forEach((dong, i) => {
    for (const m of MAU) if (m.re.test(dong)) kq.push({ mau: m.ten, dong: i + 1 });
    const thuong = dong.toLowerCase();
    for (const ten of tenCam) if (ten && thuong.includes(ten.toLowerCase())) kq.push({ mau: `tên cấm "${ten}"`, dong: i + 1 });
  });
  return kq;
}

/** Đọc danh sách tên cấm (file gitignored, mỗi dòng một tên, # là chú thích). Thiếu file thì trả []. */
export function docDanhSachCam(duongDan: string): string[] {
  if (!existsSync(duongDan)) return [];
  return readFileSync(duongDan, 'utf8').split('\n').map((s) => s.trim()).filter((s) => s && !s.startsWith('#'));
}
