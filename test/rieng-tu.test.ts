import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { timRiengTu, docDanhSachCam } from '../src/lib/rieng-tu';

describe('timRiengTu', () => {
  it('bắt IP dải Tailscale', () => expect(timRiengTu('mở 100.101.102.103:8095')).toHaveLength(1));
  it('bắt tên máy trong tailnet', () => expect(timRiengTu('vào may.tail0000.ts.net nhé')).toHaveLength(1));
  it('bắt đường dẫn ổ đĩa Windows', () => expect(timRiengTu('chép vào D:\\AI\\x')).toHaveLength(1));
  it('bắt đường dẫn máy Mac', () => expect(timRiengTu('ở /Users/ai/Desktop')).toHaveLength(1));
  it('bắt số điện thoại', () => {
    expect(timRiengTu('gọi 0912 345 678')).toHaveLength(1);
    expect(timRiengTu('gọi +84912345678')).toHaveLength(1);
  });
  it('bắt chuỗi giống khoá API', () => expect(timRiengTu('key sk-abcdefghijklmnop1234')).toHaveLength(1));
  it('không bắt nhầm số thường', () => {
    expect(timRiengTu('năm 2026, 3.114 cuốn, 17 giây xuống 0,1 giây')).toEqual([]);
    expect(timRiengTu('phiên bản 10.0.1, bản v0.4.1, 119 bài kiểm tra')).toEqual([]);
  });
  it('bắt tên trong danh sách cấm, không phân biệt hoa thường', () => {
    expect(timRiengTu('Trường ABC Xyz', ['abc xyz'])).toHaveLength(1);
  });
  it('trả số dòng đúng', () => expect(timRiengTu('a\nb\n100.64.0.1')[0].dong).toBe(3));
});

function quet(thuMuc: string): string[] {
  return readdirSync(thuMuc).flatMap((f) => {
    const p = join(thuMuc, f);
    if (statSync(p).isDirectory()) return quet(p);
    return /\.(mdx?|json|ts|js|css|astro)$/.test(f) ? [p] : [];
  });
}

describe('nội dung công khai sạch thông tin riêng tư', () => {
  it('nội dung, dữ liệu, thành phần, trang và khung màn không chứa chuỗi riêng tư', () => {
    const cam = docDanhSachCam('rieng-tu.cam.txt');
    const loi = ['src/content', 'src/data', 'src/components', 'src/pages', 'src/dan-cai', 'src/nhan-vat', 'src/layouts', 'src/thu'].flatMap((d) =>
      quet(d).flatMap((f) =>
        timRiengTu(readFileSync(f, 'utf8'), cam).map((k) => `${f}:${k.dong} ${k.mau}`),
      ),
    );
    expect(loi).toEqual([]);
  });
});

describe('timRiengTu sau review', () => {
  it('bắt thêm các dạng số điện thoại', () => {
    for (const s of ['0912-345-678', '(+84) 912 345 678', '024 3826 1234', '1900 1234']) expect(timRiengTu(s), s).toHaveLength(1);
  });
  it('bắt ổ đĩa chữ thường, gạch xuôi, /Volumes/', () => {
    for (const s of ['d:\\ai', 'D:/AI/x', 'ở /Volumes/MayKhac/a']) expect(timRiengTu(s), s).toHaveLength(1);
  });
  it('bắt chuỗi kết nối có mật khẩu và các loại khoá khác', () => {
    for (const s of ['postgresql://u:matkhau@host/db', 'GOCSPX-abcdefgh12345', 'AKIAABCDEFGHIJKLMNOP', 'xoxb-1234-abcd'])
      expect(timRiengTu(s), s).toHaveLength(1);
  });
  it('không bắt nhầm ngày giờ hay số thập phân', () => {
    for (const s of ['08.12.2026 10:30', '0.012345678', 'https://hugphan.github.io/portfolio/']) expect(timRiengTu(s), s).toEqual([]);
  });
});
