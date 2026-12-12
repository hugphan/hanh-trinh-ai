import { describe, it, expect } from 'vitest';
import { laiKep, sucMua, soSanhLop, khoangNam, docSo, lamTronPython } from '../src/lib/dac-san/tien';
import duLieu from '../src/data/dac-san/thi-truong-vn.json';

// Các số kỳ vọng lấy bằng cách chạy hàm gốc của Money Lab (backend/tools/*.py) ngày 2026-12-08.
describe('laiKep (khớp backend/tools/compound_interest.py)', () => {
  it('100 triệu, 10%, 2 năm = 121 triệu', () => {
    const k = laiKep(100_000_000, 0, 10, 2);
    expect(k.cuoi).toBe(121_000_000);
    expect(k.tienLai).toBe(21_000_000);
    expect(k.soDu).toEqual([100_000_000, 110_000_000, 121_000_000]);
  });
  it('lãi 0%: chỉ cộng tiền góp cuối năm', () => expect(laiKep(1_000_000, 500_000, 0, 3).cuoi).toBe(2_500_000));
  it('đối chiếu backend: 10 triệu, góp 12 triệu/năm, 8%, 10 năm', () => {
    const k = laiKep(10_000_000, 12_000_000, 8, 10);
    expect(k.cuoi).toBe(195_428_000);
    expect(k.daGop).toBe(130_000_000);
  });
});

describe('sucMua (khớp backend/tools/inflation.py)', () => {
  it('100 triệu, 4%, 2 năm', () => {
    const k = sucMua(100_000_000, 4, 2);
    expect(k.giaTri).toEqual([100_000_000, 96_153_846, 92_455_621]);
    expect(k.matPhanTram).toBe(7.54);
  });
  it('đối chiếu backend: 100 triệu, 4%, 10 năm', () => expect(sucMua(100_000_000, 4, 10).cuoi).toBe(67_556_417));
});

describe('soSanhLop (khớp backend/tools/asset_classes.py)', () => {
  it('khoảng năm có đủ mọi chuỗi', () => expect(khoangNam(duLieu)).toEqual([2015, 2025]));
  it('đối chiếu backend: 100 triệu từ 2015 tới 2025', () => {
    const k = soSanhLop(duLieu, 100_000_000, 2015, 2025, ['vn-index', 'vang-sjc', 'tiet-kiem-12t', 'trai-phieu-vff', 'quy-etf-vn30']);
    expect(k.map((l) => [l.ma, l.cuoi, l.cuoiSucMua])).toEqual([
      ['vn-index', 327_044_951, 239_685_634],
      ['vang-sjc', 432_066_098, 316_653_831],
      ['tiet-kiem-12t', 189_785_605, 139_090_614],
      ['trai-phieu-vff', 223_940_319, 164_122_018],
      ['quy-etf-vn30', 383_925_333, 281_372_291],
    ]);
  });
  it('đối chiếu backend: 50 triệu từ 2020 tới 2024', () => {
    const k = soSanhLop(duLieu, 50_000_000, 2020, 2024, ['vn-index', 'vang-sjc']);
    expect(k.map((l) => l.cuoi)).toEqual([65_915_598, 97_273_499]);
  });
  it('khoảng dưới 2 năm hoặc ngoài dữ liệu thì báo lỗi', () => {
    expect(() => soSanhLop(duLieu, 1, 2025, 2025, ['vn-index'])).toThrow();
    expect(() => soSanhLop(duLieu, 1, 2010, 2020, ['vn-index'])).toThrow();
  });
});

describe('docSo', () => {
  it('đọc kiểu Việt Nam', () => {
    expect(docSo('10.000.000')).toBe(10_000_000);
    expect(docSo('10tr')).toBe(10_000_000);
    expect(docSo('2,5 tỷ')).toBe(2_500_000_000);
    expect(docSo(' 500 ')).toBe(500);
  });
  it('vô lý thì null', () => {
    for (const s of ['', '-5', 'abc', '1e12', '2000 tỷ', 'NaN']) expect(docSo(s)).toBeNull();
  });
});

describe('lamTronPython', () => {
  it('làm tròn nửa về số chẵn như round() của Python', () => {
    expect(lamTronPython(2.5)).toBe(2);
    expect(lamTronPython(3.5)).toBe(4);
    expect(lamTronPython(2.6)).toBe(3);
  });
});

describe('docSo sau review (giữ số thập phân, nhiều kiểu gõ)', () => {
  it('giữ số lẻ cho phần trăm', () => {
    expect(docSo('6,5')).toBe(6.5);
    expect(docSo('6.5')).toBe(6.5);
    expect(docSo('4,25')).toBe(4.25);
  });
  it('dấu chấm nhóm nghìn vẫn là nghìn', () => {
    expect(docSo('10.000.000')).toBe(10_000_000);
    expect(docSo('1.500')).toBe(1500);
  });
  it('bỏ đuôi đ / vnd, nhận chữ đã tách dấu', () => {
    expect(docSo('10.000.000đ')).toBe(10_000_000);
    expect(docSo('500k vnd')).toBe(500_000);
    expect(docSo('1.5tr')).toBe(1_500_000);
    expect(docSo('2 triệu'.normalize('NFD'))).toBe(2_000_000);
  });
});
