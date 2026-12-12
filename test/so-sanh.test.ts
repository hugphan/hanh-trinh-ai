import { describe, it, expect } from 'vitest';
import { kepPhanTram, buocPhim, slideTaiGiay } from '../src/lib/dac-san/so-sanh';

describe('kepPhanTram', () => {
  it('kẹp 0..100 và làm tròn 1 chữ số', () => {
    expect(kepPhanTram(-5, 400)).toBe(0);
    expect(kepPhanTram(500, 400)).toBe(100);
    expect(kepPhanTram(100, 400)).toBe(25);
    expect(kepPhanTram(1, 3)).toBe(33.3);
  });
  it('rộng 0 không chia cho 0', () => expect(kepPhanTram(10, 0)).toBe(0));
});

describe('buocPhim', () => {
  it('mũi tên bước 2, Shift bước 10, Home/End về đầu cuối, luôn trong 0..100', () => {
    expect(buocPhim(99, 'ArrowRight', false)).toBe(100);
    expect(buocPhim(50, 'ArrowLeft', true)).toBe(40);
    expect(buocPhim(37, 'Home', false)).toBe(0);
    expect(buocPhim(37, 'End', false)).toBe(100);
    expect(buocPhim(1, 'ArrowLeft', false)).toBe(0);
  });
});

describe('slideTaiGiay', () => {
  const m = [{ giay: 0, slide: 1 }, { giay: 12, slide: 2 }, { giay: 30, slide: 3 }];
  it('trả slide đang hiện', () => {
    expect(slideTaiGiay(m, 11.9)).toBe(1);
    expect(slideTaiGiay(m, 12)).toBe(2);
    expect(slideTaiGiay(m, 99)).toBe(3);
    expect(slideTaiGiay(m, -1)).toBe(1);
  });
});
