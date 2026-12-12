import { describe, it, expect } from 'vitest';
import { boCuc, type Khung } from '../src/lib/dac-san/bo-cuc';

const trong = (k: Khung) => k.x >= 0 && k.y >= 0 && k.x + k.w <= 100.0001 && k.y + k.h <= 100.0001;
const chong = (a: Khung, b: Khung) => a.x < b.x + b.w - 1e-6 && b.x < a.x + a.w - 1e-6 && a.y < b.y + b.h - 1e-6 && b.y < a.y + a.h - 1e-6;

describe('boCuc', () => {
  it('grid 4 cửa sổ: 4 ô 50×50', () => {
    const k = boCuc('grid', 4, 0);
    expect(k).toHaveLength(4);
    for (const o of k) { expect(o.w).toBe(50); expect(o.h).toBe(50); }
  });
  it('grid 3 cửa sổ: nằm trong khung, không chồng nhau', () => {
    const k = boCuc('grid', 3, 0);
    expect(k.every(trong)).toBe(true);
    for (let i = 0; i < k.length; i++) for (let j = i + 1; j < k.length; j++) expect(chong(k[i], k[j])).toBe(false);
  });
  it('focus: ô được chọn chiếm 72% bên phải, các ô còn lại xếp dọc ở cột trái 28%', () => {
    const k = boCuc('focus', 4, 2);
    expect(k[2]).toEqual({ x: 28, y: 0, w: 72, h: 100 });
    const trai = k.filter((_, i) => i !== 2);
    expect(trai.every((o) => o.x === 0 && o.w === 28)).toBe(true);
    expect(trai.every(trong)).toBe(true);
  });
  it('focus 1 cửa sổ: chiếm toàn bộ', () => expect(boCuc('focus', 1, 0)).toEqual([{ x: 0, y: 0, w: 100, h: 100 }]));
  it('0 cửa sổ: rỗng', () => expect(boCuc('grid', 0, 0)).toEqual([]));
  it('chọn ngoài khoảng thì kẹp', () => expect(boCuc('focus', 3, 9)[2].w).toBe(72));
});
