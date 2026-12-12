import { describe, it, expect } from 'vitest';
import { buoc, gpuTiepTheo, mauDen, type TrangThai, type HanhDong } from '../src/lib/dac-san/may-chu';

const TT: TrangThai[] = ['chay', 'dung', 'dang-bat', 'dang-tat'];
const HD: HanhDong[] = ['bat', 'tat', 'khoi-dong-lai', 'xong'];

describe('buoc', () => {
  it('bảng chuyển trạng thái', () => {
    expect(buoc('dung', 'bat')).toBe('dang-bat');
    expect(buoc('chay', 'tat')).toBe('dang-tat');
    expect(buoc('chay', 'khoi-dong-lai')).toBe('dang-tat');
    expect(buoc('dang-bat', 'xong')).toBe('chay');
    expect(buoc('dang-tat', 'xong')).toBe('dung');
  });
  it('cặp không hợp lệ giữ nguyên, kết quả luôn là trạng thái hợp lệ', () => {
    expect(buoc('dang-bat', 'tat')).toBe('dang-bat');
    expect(buoc('dung', 'tat')).toBe('dung');
    for (const t of TT) for (const h of HD) expect(TT).toContain(buoc(t, h));
  });
  it('màu đèn khớp trang thật: chạy xanh, đang đổi vàng, dừng đỏ', () => {
    expect(mauDen('chay')).toBe('xanh');
    expect(mauDen('dang-bat')).toBe('vang');
    expect(mauDen('dang-tat')).toBe('vang');
    expect(mauDen('dung')).toBe('do');
  });
});

describe('gpuTiepTheo', () => {
  it('kẹp trong 0..100', () => {
    expect(gpuTiepTheo(99, () => 1)).toBeLessThanOrEqual(100);
    expect(gpuTiepTheo(1, () => 0)).toBeGreaterThanOrEqual(0);
  });
  it('dao động quanh giá trị trước, tối đa ±12', () => {
    expect(Math.abs(gpuTiepTheo(50, () => 1) - 50)).toBeLessThanOrEqual(12);
    expect(gpuTiepTheo(50, () => 0.5)).toBe(50);
  });
});
