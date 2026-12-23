import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { TRANG_RIENG } from '../src/nhan-vat/trang-rieng.js';

describe('trang theo hướng nhân vật', () => {
  it.each(TRANG_RIENG)('%s có file trang riêng', (p) => expect(existsSync(`src/pages/du-an/${p}.astro`)).toBe(true));

  it('mọi cảnh gọi trong trang Money Lab đều có trong mã chuyển động', () => {
    const trang = readFileSync('src/pages/du-an/money-lab.astro', 'utf8'), ma = readFileSync('src/nhan-vat/money-lab.js', 'utf8');
    const goi = [...trang.matchAll(/data-canh="(\w+)"/g)].map((m) => m[1]);
    expect(goi).toHaveLength(6);
    for (const c of goi) expect(ma).toMatch(new RegExp(`^  ${c}: \\{`, 'm'));
  });
});
