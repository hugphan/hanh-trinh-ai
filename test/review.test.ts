import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const THU_MUC = 'src/content/du-an';

describe('sửa sau review kế hoạch 1', () => {
  it('bài có su_co thì thân bài phải đặt <HongODau /> (không thì menu và link "hỏng" trỏ vào chỗ không có)', () => {
    const thieu = readdirSync(THU_MUC)
      .filter((f) => f.endsWith('.mdx'))
      .filter((f) => {
        const nd = readFileSync(join(THU_MUC, f), 'utf8');
        const coSuCo = /\nsu_co:\s*\n\s+- tieu_de:/.test(nd);
        return coSuCo && !nd.includes('<HongODau');
      });
    expect(thieu).toEqual([]);
  });

  it('nút âm thanh có tên đọc được khi chữ bị ẩn trên điện thoại', () => {
    const nd = readFileSync('src/components/SoundToggle.astro', 'utf8');
    expect(nd).toMatch(/<button[^>]*aria-label="Âm thanh"/);
  });
});

describe('sửa sau review kế hoạch 2', () => {
  it('tắt JS thì mọi panel của món có tab đều hiện (không kẹt ở panel đầu)', () => {
    const css = readFileSync('src/styles/base.css', 'utf8');
    expect(css).toMatch(/\.no-js \[role=['"]?tabpanel['"]?\]\[hidden\]\s*\{[^}]*display:\s*block/);
    expect(css).toMatch(/\.no-js \[role=['"]?tablist['"]?\]\s*\{[^}]*display:\s*none/);
  });
});
