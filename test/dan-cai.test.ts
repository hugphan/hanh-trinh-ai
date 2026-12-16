import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { parse } from 'yaml';
import { dam, tachBai } from '../src/dan-cai/tach-bai.js';
import { BAI, luoi, trangBai, xepMan } from '../src/dan-cai/khuon.js';

const G = 'src/content/du-an/';
const ds: any[] = readdirSync(G).filter((f) => f.endsWith('.mdx')).map((f) => {
  const [, dau, than] = readFileSync(G + f, 'utf8').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)!;
  return { id: f.replace('.mdx', ''), ...parse(dau), ...tachBai(than), than };
});
const tron = (t: string) => t.replace(/<[^>]+>|\*\*/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

describe('khung màn cố định', () => {
  it.each(ds.map((d) => [d.id, d]))('%s: mọi đoạn trong bài và mọi sự cố đều có trên trang', (_, d) => {
    const html = tron(trangBai(d, ds));
    const doan = d.than.replace(/^import .*$/gm, '').split(/\n\s*\n/).map((x: string) => x.trim()).filter((x: string) => x && !x.startsWith('<'));
    for (const x of doan) for (const dong of x.split('\n')) expect(html).toContain(tron(dong.replace(/^(##|-|\d+\.) /, '')));
    for (const s of d.su_co) for (const k of ['tieu_de', 'hien_tuong', 'nguyen_nhan', 'cach_go']) expect(html).toContain(tron(s[k]));
  });

  it('mọi cảnh được gọi trong bài đều đã vẽ', () => {
    const ma = readFileSync('src/dan-cai/canh.js', 'utf8') + readFileSync('src/dan-cai/canh-du-an.js', 'utf8');
    const co = new Set([...ma.matchAll(/K\.(\w+)/g)].map((m) => m[1]));
    for (const m of ma.matchAll(/doi\('(\w+)'/g)) { co.add(m[1]); co.add(m[1] + 'g'); }
    const goi = Object.values(BAI as any).flatMap((b: any) => [b.mo, ...b.man.flat().map((m: any) => m[0]), ...b.hong.flat()]);
    expect(goi.filter((c) => !co.has(c))).toEqual([]);
  });

  it('thêm đoạn chưa xếp màn thì đoạn đó nối sau đoạn trước, bớt đoạn thì không lỗi', () => {
    expect(xepMan([['a', 0, 1], ['b', 2]], 5, 'x')).toEqual([['a', 0, 1], ['b', 2, 3, 4]]);
    expect(xepMan([['a', 0, 1], ['b', 2]], 1, 'x')).toEqual([['a', 0]]);
    expect(xepMan(undefined, 2, 'x')).toEqual([['x', 0, 1]]);
  });

  it('giữ xuống dòng và chữ nghiêng do chế độ Sửa chữ ghi vào, không cho thẻ lạ lọt ra', () => {
    expect(dam('**Một<br />hai** và *nghiêng* {ba} &#123;')).toBe('<b>Một<br>hai</b> và <i>nghiêng</i> {ba} &#123;');
    expect(dam('a <script> b')).toBe('a &lt;script> b');
  });

  it('trang chủ chỉ có áp phích của các bài được đưa vào, mỗi hàng đủ 12 cột', () => {
    for (let n = 1; n <= ds.length; n++) {
      const html = luoi(ds.slice(0, n));
      expect(html.match(/class="phich /g)).toHaveLength(n);
      for (const man of html.split('<section').slice(1)) expect([...man.matchAll(/--cot:(\d+)/g)].reduce((t, m) => t + Number(m[1]), 0)).toBe(12);
    }
  });
});
