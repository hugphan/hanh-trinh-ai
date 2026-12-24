import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { CARD, chay, taoMay, tocDo, tran } from '../src/thu/dashboard-gia-lap.js';
import { CHUA_RO, chonKe, taoCuaSo, xepTab } from '../src/thu/hub-du-lieu.js';

describe('bản dùng thử Dashboard', () => {
  const may = () => taoMay(), tat = (m: ReturnType<typeof taoMay>, ma: string) => { m.pc.find((d: { ma: string }) => d.ma === ma)!.tt = 'tat'; return m; };
  it('mở lên: card đồ họa tràn, AI trò chuyện chậm, đúng một dịch vụ hỏng', () => {
    const m = may();
    expect(tran(m)).toBeGreaterThan(0); expect(tocDo(m)).toBeLessThan(10);
    expect([...m.pc, ...m.mac].filter((d) => d.tt === 'loi')).toHaveLength(1);
  });
  it('tắt Tạo ảnh AI thì hết tràn, AI trò chuyện nhanh lại', () => {
    const m = tat(may(), 'tao-anh');
    expect(tran(m)).toBe(0); expect(tocDo(m)).toBeGreaterThan(20);
  });
  it('tắt nhầm AI trò chuyện thì không tính là xong', () => expect(tocDo(tat(may(), 'tro-chuyen'))).toBeNull());
  it('model nào cũng nhỏ hơn card', () => { for (const d of may().pc) expect(d.vram).toBeLessThan(CARD); expect(may().pc.some(chay)).toBe(true); });
  it('không gọi mạng', () => { for (const f of readdirSync('src/thu')) expect(readFileSync(`src/thu/${f}`, 'utf8'), f).not.toMatch(/\bfetch\(|XMLHttpRequest|WebSocket|EventSource/); });
});

describe('bản dùng thử AI Window Hub', () => {
  it('ba cửa sổ Dashboard, một cửa sổ đợi cho phép, một cửa sổ chưa rõ', () => {
    const ds = taoCuaSo();
    expect(ds.filter((c) => c.duAn === 'Dashboard')).toHaveLength(3);
    expect(ds.filter((c) => c.doi)).toHaveLength(1);
    expect(ds.filter((c) => c.duAn === CHUA_RO).map((c) => c.id)).toEqual([3]);
  });
  it('tab xếp theo tên, Chưa rõ đứng cuối, ô ẩn không tính', () => {
    const ds: any[] = taoCuaSo(); ds.find((c) => c.id === 5).an = true;
    expect(xepTab(ds).map((t) => t.ten)).toEqual(['Dashboard', 'Hành trình AI', 'Thư viện sách', CHUA_RO]);
  });
  it('ẩn ô đang chọn thì sang ô kế cùng tab, tab hết ô thì sang tab đầu, hết sạch thì không chọn', () => {
    const ds: any[] = taoCuaSo(); ds.find((c) => c.id === 1).an = true;
    expect(chonKe(ds, 1, 'Dashboard')).toBe(4);
    ds.find((c) => c.id === 5).an = true; expect(chonKe(ds, 5, 'Money Lab')).toBe(4);
    ds.forEach((c) => { c.an = true; }); expect(chonKe(ds, 4, 'Dashboard')).toBeNull();
  });
});

describe('video sản phẩm', () => {
  const trang = readdirSync('src/pages/du-an').filter((f) => f.endsWith('.astro'));
  const ten = trang.flatMap((f) => [...readFileSync(`src/pages/du-an/${f}`, 'utf8').matchAll(/<VideoSanPham ten="([\w-]+)"/g)].map((m) => m[1]));
  ten.push('ai-window-hub'); // chưa có bài, video nằm ở mục Sắp kể trên trang chủ
  it('đủ sáu video', () => expect([...ten].sort()).toEqual(['ai-window-hub', 'bang-dieu-khien', 'bo-nao-thu-hai', 'money-lab', 'slide-toi-video', 'thu-vien-sach']));
  it('video không bao giờ phát câm', () => expect(readFileSync('src/components/VideoSanPham.astro', 'utf8')).not.toMatch(/muted/));
  it('trang chủ gắn video AI Window Hub', () => expect(readFileSync('src/pages/index.astro', 'utf8')).toMatch(/slug: 'ai-window-hub'.*video: true/));
  it.each(ten)('%s: đủ file, video dưới 9 MB', (t) => {
    expect(existsSync(`public/video/${t}.webp`)).toBe(true);
    expect(readFileSync(`public/video/${t}.mp4`).includes('mp4a'), 'video phải có tiếng').toBe(true);
    expect(statSync(`public/video/${t}.mp4`).size).toBeLessThan(9 * 1024 * 1024);
  });
});
