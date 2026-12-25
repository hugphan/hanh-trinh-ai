import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { DUONG_RIENG, TRANG_RIENG } from '../src/nhan-vat/trang-rieng.js';

describe('trang theo hướng nhân vật', () => {
  it.each(TRANG_RIENG)('%s có file trang riêng', (p) => expect(existsSync(`src/pages/du-an/${p}.astro`)).toBe(true));

  it('mọi cảnh gọi trong trang Money Lab đều có trong mã chuyển động', () => {
    const trang = readFileSync('src/pages/du-an/money-lab.astro', 'utf8'), ma = readFileSync('src/nhan-vat/canh.js', 'utf8');
    const goi = [...trang.matchAll(/data-canh="(\w+)"/g)].map((m) => m[1]);
    expect(goi).toHaveLength(6);
    for (const c of goi) expect(ma).toMatch(new RegExp(`^  ${c}: \\{`, 'm'));
  });

  it('trang Bộ não thứ 2: cảnh nào cũng có mã, mã trỏ đúng chỗ, đồ thị không có dây trỏ vào khoảng không', () => {
    const trang = readFileSync('src/pages/du-an/bo-nao-thu-hai.astro', 'utf8'), canh = readFileSync('src/nhan-vat/canh.js', 'utf8'), ma = readFileSync('src/nhan-vat/bo-nao.js', 'utf8');
    const goi = [...trang.matchAll(/data-canh="(\w+)"/g)].map((m) => m[1]);
    expect(goi).toEqual(['ngoi', 'soi']);
    for (const c of goi) expect(canh).toMatch(new RegExp(`^  ${c}: \\{`, 'm'));
    for (const id of ['dt-dau', 'do-thi', 'doc', 'noi', 'bao', 'lai']) { expect(trang).toContain(`id="${id}"`); expect(ma).toContain(id); }
    for (const [, id] of trang.matchAll(/href="#([\w-]+)"/g)) expect(trang).toContain(`id="${id}"`);
    const { nut, canh: day } = JSON.parse(readFileSync('src/data/dac-san/do-thi-nao.json', 'utf8')), co = new Set(nut.map((n: { id: string }) => n.id));
    for (const c of day) { expect(co).toContain(c.a); expect(co).toContain(c.b); }
  });

  it('trang chủ nằm ngoài khung Đan cài, dự án nào cũng có đồ vật 3D', () => {
    expect(DUONG_RIENG).toContain('/');
    const trang = readFileSync('src/pages/index.astro', 'utf8'), ma = readFileSync('src/nhan-vat/trang-chu.js', 'utf8');
    const slug = [...trang.matchAll(/slug: '([\w-]+)'/g)].map((m) => m[1]);
    expect(slug).toHaveLength(6);
    for (const s of slug) expect(ma).toContain(`'${s}': `);
  });

  it('trang Về Hùng nằm ngoài khung Đan cài, tám cảnh đều có trong mã chuyển động, mốc và nút không trỏ vào khoảng không', () => {
    expect(DUONG_RIENG).toContain('/ve-hung/');
    const trang = readFileSync('src/pages/ve-hung.astro', 'utf8'), ma = readFileSync('src/nhan-vat/ve-hung.js', 'utf8');
    const goi = [...trang.matchAll(/data-canh="([\w-]+)"/g)].map((m) => m[1]);
    expect(goi).toHaveLength(8);
    for (const c of goi) expect(ma).toMatch(new RegExp(`^  '?${c}'?: \\{`, 'm'));
    for (const [, moc] of trang.matchAll(/href="#([\w-]+)"/g)) expect(trang).toContain(`id="${moc}"`);
    expect(trang).not.toMatch(/\.html"|\.\.\/hinh\//); // không sót đường dẫn của bản xem thử
  });

  it('trang Dashboard: bốn cảnh có mã chuyển động, mã trỏ đúng chỗ, không sót đường dẫn của bản xem thử', () => {
    const trang = readFileSync('src/pages/du-an/bang-dieu-khien.astro', 'utf8'), ma = readFileSync('src/nhan-vat/dashboard.js', 'utf8');
    const goi = [...trang.matchAll(/data-canh="([\w-]+)"/g)].map((m) => m[1]);
    expect(goi).toHaveLength(4);
    for (const c of goi) expect(ma).toContain(`'${c}': {`);
    for (const [, id] of ma.matchAll(/\$\('#([\w-]+)/g)) expect(trang).toContain(`id="${id}"`);
    expect(trang + ma).not.toMatch(/\.html"|\.\.\/hinh\//);
  });

  it('trang Từ slide tới video: bốn cảnh có mã chuyển động, mã trỏ đúng chỗ, không dùng slide thật của khách', () => {
    const trang = readFileSync('src/pages/du-an/slide-toi-video.astro', 'utf8'), ma = readFileSync('src/nhan-vat/slide-video.js', 'utf8');
    const goi = [...trang.matchAll(/data-canh="([\w-]+)"/g)].map((m) => m[1]);
    expect(goi).toEqual(['sv-mo', 'sv-tay', 'sv-xong', 'sv-duyet']);
    for (const c of goi) expect(ma).toContain(`'${c}': {`);
    for (const [, id] of ma.matchAll(/\$\('#([\w-]+)/g)) expect(trang).toContain(`id="${id}"`);
    for (const [, id] of trang.matchAll(/href="#([\w-]+)"/g)) expect(trang).toContain(`id="${id}"`);
    expect(trang + ma).not.toMatch(/\.html"|\.\.\/hinh\/|(co|goc)-\d+\.webp/);
    expect(ma).not.toMatch(/\)\s*(\/\*[^*]*\*\/\s*)?\n\(\(\) =>/); // thiếu chấm phẩy trước (() => thì cả trang mất chuyển động
  });

  it('trang AI Window Hub: năm cảnh có mã chuyển động, mã trỏ đúng chỗ, không sót đường dẫn của bản xem thử', () => {
    const trang = readFileSync('src/pages/du-an/ai-window-hub.astro', 'utf8'), ma = readFileSync('src/nhan-vat/window-hub.js', 'utf8');
    const goi = [...trang.matchAll(/data-canh="([\w-]+)"/g)].map((m) => m[1]);
    expect(goi).toEqual(['wh-mo', 'wh-cho', 'wh-robot', 'wh-tim', 'wh-nhin']);
    for (const c of goi) expect(ma).toContain(`'${c}': {`);
    for (const [, id] of ma.matchAll(/\$\('#([\w-]+)/g)) expect(trang).toContain(`id="${id}"`);
    expect(trang + ma).not.toMatch(/\.html"|\.\.\/hinh\//);
    expect(ma).not.toMatch(/[^;}\s]\s*\n\(\(\) =>/); // thiếu chấm phẩy trước (() => thì cả trang mất chuyển động
  });

  it.each(TRANG_RIENG)('%s: video đứng trước màn đầu, cuối bài dùng CuoiBai, có ảnh chia sẻ', (p) => {
    const trang = readFileSync(`src/pages/du-an/${p}.astro`, 'utf8');
    expect(trang.indexOf(`<VideoSanPham ten="${p}"`)).toBeGreaterThan(0);
    expect(trang.indexOf('<VideoSanPham')).toBeLessThan(trang.indexOf('<section class="dau'));
    expect(trang).toContain(`<CuoiBai slug="${p}" />`);
    expect(trang).toContain(`chiaSe="${p}"`);
    expect(existsSync(`public/chia-se/${p}.jpg`)).toBe(true);
  });

  it('vòng "Câu chuyện tiếp theo" có đủ mọi bài', () => {
    const ma = readFileSync('src/components/CuoiBai.astro', 'utf8');
    expect([...ma.matchAll(/\{ slug: '([\w-]+)'/g)].map((m) => m[1]).sort()).toEqual([...TRANG_RIENG].sort());
  });

  it('không còn ảnh slide thật của khách trong repo', () =>
    expect(readdirSync('src/assets/du-an/slide-toi-video').sort()).toEqual(['mau-sau.webp', 'mau-truoc.webp']));
});
