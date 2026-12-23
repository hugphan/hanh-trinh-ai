import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { DUONG_RIENG, TRANG_RIENG } from '../src/nhan-vat/trang-rieng.js';

describe('trang theo hướng nhân vật', () => {
  it.each(TRANG_RIENG)('%s có file trang riêng', (p) => expect(existsSync(`src/pages/du-an/${p}.astro`)).toBe(true));

  it('mọi cảnh gọi trong trang Money Lab đều có trong mã chuyển động', () => {
    const trang = readFileSync('src/pages/du-an/money-lab.astro', 'utf8'), ma = readFileSync('src/nhan-vat/money-lab.js', 'utf8');
    const goi = [...trang.matchAll(/data-canh="(\w+)"/g)].map((m) => m[1]);
    expect(goi).toHaveLength(6);
    for (const c of goi) expect(ma).toMatch(new RegExp(`^  ${c}: \\{`, 'm'));
  });

  it('trang chủ nằm ngoài khung Đan cài, dự án nào cũng có đồ vật 3D', () => {
    expect(DUONG_RIENG).toContain('/');
    const trang = readFileSync('src/pages/index.astro', 'utf8'), ma = readFileSync('src/nhan-vat/trang-chu.js', 'utf8');
    const slug = [...trang.matchAll(/slug: '([\w-]+)'/g)].map((m) => m[1]);
    expect(slug).toHaveLength(6);
    for (const s of slug) expect(ma).toContain(`'${s}': `);
  });

  it('trang Về Hùng nằm ngoài khung Đan cài, bốn cảnh đều có trong mã chuyển động', () => {
    expect(DUONG_RIENG).toContain('/ve-hung/');
    const trang = readFileSync('src/pages/ve-hung.astro', 'utf8'), ma = readFileSync('src/nhan-vat/ve-hung.js', 'utf8');
    const goi = [...trang.matchAll(/data-canh="([\w-]+)"/g)].map((m) => m[1]);
    expect(goi).toHaveLength(4);
    for (const c of goi) expect(ma).toMatch(new RegExp(`^  '?${c}'?: \\{`, 'm'));
    for (const [, moc] of ma.matchAll(/'#([a-z-]+)'\]/g)) expect(trang).toContain(`id="${moc}"`); // đồ vật bấm tới đúng đoạn
  });
});
