import { describe, it, expect } from 'vitest';
import { urlNhung } from '../src/scripts/khung-xem';

describe('urlNhung', () => {
  it('thêm embed=1 và theme theo chế độ', () => {
    expect(urlNhung('https://money-lab.onrender.com/lab.html', 'sang')).toBe('https://money-lab.onrender.com/lab.html?embed=1&theme=light');
    expect(urlNhung('https://money-lab.onrender.com/lab.html', 'toi')).toBe('https://money-lab.onrender.com/lab.html?embed=1&theme=dark');
  });
  it('giữ tham số sẵn có, ghi đè theme cũ', () => {
    expect(urlNhung('https://a.b/x?y=1&theme=dark', 'sang')).toBe('https://a.b/x?y=1&theme=light&embed=1');
  });
});
