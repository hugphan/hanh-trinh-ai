import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { tuongPhan, bienCss, cssHaiCheDo, type GiaoDien } from '../src/lib/giao-dien';

const THU_MUC = 'src/content/du-an';
const docFrontmatter = (f: string) => parse(readFileSync(join(THU_MUC, f), 'utf8').split('---')[1]);

describe('tuongPhan', () => {
  it('trắng trên đen là 21, cùng màu là 1', () => {
    expect(tuongPhan('#ffffff', '#000000')).toBeCloseTo(21, 1);
    expect(tuongPhan('#123456', '#123456')).toBeCloseTo(1, 5);
  });
  it('không phụ thuộc thứ tự và nhận mã 3 ký tự', () => {
    expect(tuongPhan('#fff', '#0b3d91')).toBeCloseTo(tuongPhan('#0b3d91', '#ffffff'), 5);
    expect(tuongPhan('#0b3d91', '#ffffff')).toBeCloseTo(10.1, 0);
  });
});

describe('bienCss', () => {
  const gd: GiaoDien = {
    nen: '#171b17', nen_noi: '#1e241f', nen_chim: '#121512', net: '#363f37', net_dam: '#4a564b',
    chu: '#e8f0e4', chu_phu: '#b4beb5', nhan: '#4ade80', chu_tren_nhan: '#0b0f0c', loi: '#f87171',
    font_than: 'ui-monospace, monospace',
  };
  it('đổi tên trường sang biến token của site', () => {
    const s = bienCss(gd);
    expect(s).toContain('--bg:#171b17');
    expect(s).toContain('--bg-raised:#1e241f');
    expect(s).toContain('--accent-ink:#0b0f0c');
    expect(s).toContain('--font-body:ui-monospace, monospace');
  });
  it('trường font không có thì không ghi đè', () => {
    expect(bienCss(gd)).not.toContain('--font-display');
  });
  it('không có giao diện thì chuỗi rỗng', () => {
    expect(bienCss(undefined)).toBe('');
  });
  it('hai chế độ: sáng ở :root, tối ở :root[data-che-do="toi"]', () => {
    const css = cssHaiCheDo({ ...gd, nen: '#ffffff' }, gd);
    expect(css.startsWith("html:root{color-scheme:light;--bg:#ffffff;")).toBe(true);
    expect(css).toContain('html:root[data-che-do="toi"]{color-scheme:dark;--bg:#171b17;');
  });
});

describe('màu riêng của từng bài', () => {
  const bai = readdirSync(THU_MUC).filter((f) => f.endsWith('.mdx'));

  it('bài nào cũng có giao_dien và ảnh bìa là ảnh chụp thật', () => {
    for (const f of bai) {
      const fm = docFrontmatter(f);
      expect(fm.giao_dien, f).toBeTruthy();
      expect(fm.anh_bia, f).toMatch(/assets\/du-an\//);
      expect(existsSync(join(THU_MUC, fm.anh_bia)), f).toBe(true);
    }
  });

  it('đủ tương phản: chữ ≥ 7, chữ phụ và màu nhấn ≥ 4.5 trên nền và khung đọc, chữ trên nút ≥ 4.5', () => {
    const loi: string[] = [];
    for (const f of bai) {
      const fm = docFrontmatter(f);
      for (const [ten, g] of [['', fm.giao_dien], [' (toi)', fm.giao_dien_toi]] as [string, GiaoDien | undefined][]) {
      if (!g) continue;
      const kiem = (tenMau: string, a: string, b: string, toiThieu: number) => {
        const r = tuongPhan(a, b);
        if (r < toiThieu) loi.push(`${f}${ten}: ${tenMau} ${r.toFixed(2)} < ${toiThieu}`);
      };
      for (const [tenNen, nen] of [['nen', g.nen], ['nen_noi', g.nen_noi], ['nen_chim', g.nen_chim]] as const) {
        kiem(`chu/${tenNen}`, g.chu, nen, 7);
        kiem(`chu_phu/${tenNen}`, g.chu_phu, nen, 4.5);
        kiem(`nhan/${tenNen}`, g.nhan, nen, 4.5);
        kiem(`loi/${tenNen}`, g.loi, nen, 4.5);
      }
      kiem('chu_tren_nhan/nhan', g.chu_tren_nhan, g.nhan, 4.5);
      }
    }
    expect(loi).toEqual([]);
  });
});
