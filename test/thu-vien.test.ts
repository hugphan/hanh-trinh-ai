import { describe, it, expect } from 'vitest';
import { boDau, timSach, type Sach } from '../src/lib/dac-san/thu-vien';
import duLieu from '../src/data/dac-san/thu-vien.json';

const ds: Sach[] = [
  { t: 'Không gia đình', a: 'Hector Malot', g: 'vh', n: 'Pháp', s: 'Cậu bé Rémi.' },
  { t: 'Trăm Năm Cô Đơn', a: 'Gabriel García Márquez', g: 'vh', n: 'Colombia', s: 'Dòng họ Buendía.' },
  { t: 'Đời ngắn đừng ngủ dài', a: 'Robin Sharma', g: 'sh', n: 'Canada', s: 'Những lời khuyên ngắn.' },
  { t: 'Cô đơn trên mạng', a: 'Janusz Wiśniewski', g: 'vh', n: 'Ba Lan', s: 'Chuyện tình qua thư.' },
];

describe('boDau', () => {
  it('bỏ dấu và đ, về chữ thường', () => {
    expect(boDau('Trăm Năm Cô Đơn')).toBe('tram nam co don');
    expect(boDau('ĐỜI NGẮN')).toBe('doi ngan');
  });
});

describe('timSach', () => {
  it('gõ không dấu vẫn ra, tên khớp ở đầu xếp trước', () => {
    const kq = timSach(ds, 'co don');
    expect(kq.map((x) => x.t)).toEqual(['Cô đơn trên mạng', 'Trăm Năm Cô Đơn']);
  });
  it('tìm theo đầu tên', () => expect(timSach(ds, 'tram nam')[0].t).toBe('Trăm Năm Cô Đơn'));
  it('tìm theo tác giả, không phân biệt hoa thường và dấu', () => expect(timSach(ds, 'GARCIA')[0].t).toBe('Trăm Năm Cô Đơn'));
  it('chuỗi rỗng hoặc toàn dấu cách trả toiDa cuốn đầu', () => {
    expect(timSach(ds, '   ', 2)).toHaveLength(2);
    expect(timSach(duLieu as Sach[], '')).toHaveLength(20);
  });
  it('không thấy thì trả mảng rỗng', () => expect(timSach(ds, 'zzzz')).toEqual([]));
  it('nhiều từ: mọi từ đều phải có', () => expect(timSach(ds, 'doi dai').map((x) => x.t)).toEqual(['Đời ngắn đừng ngủ dài']));
});

describe('dữ liệu mẫu', () => {
  it('200 cuốn, đủ trường, tóm tắt ≤ 230 ký tự, không có đường dẫn file', () => {
    const d = duLieu as Sach[];
    expect(d).toHaveLength(200);
    for (const x of d) {
      expect(x.t && x.a && x.g && x.s).toBeTruthy();
      expect(x.s.length).toBeLessThanOrEqual(230);
      expect(JSON.stringify(x)).not.toMatch(/\.(pdf|epub|mobi|azw3)\b/i);
    }
  });
});
