/**
 * Màu riêng của từng dự án: lấy từ CSS thật của app, ghi đè token của site trên trang bài đó.
 * Hùng muốn mỗi bài mang hình ảnh và màu sắc của chính dự án (2026-12-08).
 */
export interface GiaoDien {
  nen: string;
  nen_noi: string;
  nen_chim: string;
  net: string;
  net_dam: string;
  chu: string;
  chu_phu: string;
  nhan: string;
  chu_tren_nhan: string;
  loi: string;
  font_tieu_de?: string;
  font_than?: string;
  font_mono?: string;
  /** 'none' để tiêu đề giữ chữ thường như app gốc (mặc định viết hoa) */
  kieu_tieu_de?: string;
  /** độ đậm tiêu đề, mặc định 800 */
  do_dam_tieu_de?: string;
}

const BIEN: Record<keyof GiaoDien, string> = {
  nen: '--bg',
  nen_noi: '--bg-raised',
  nen_chim: '--bg-sunk',
  net: '--line',
  net_dam: '--line-strong',
  chu: '--ink',
  chu_phu: '--ink-dim',
  nhan: '--accent',
  chu_tren_nhan: '--accent-ink',
  loi: '--loi',
  font_tieu_de: '--font-display',
  font_than: '--font-body',
  font_mono: '--font-mono',
  kieu_tieu_de: '--tieu-de-hoa',
  do_dam_tieu_de: '--tieu-de-dam',
};

/** Chuỗi style gán lên <html>, vd "--bg:#171b17;--ink:#e8f0e4". */
export function bienCss(gd: GiaoDien | undefined): string {
  if (!gd) return '';
  return (Object.keys(BIEN) as (keyof GiaoDien)[])
    .filter((k) => gd[k])
    .map((k) => `${BIEN[k]}:${gd[k]}`)
    .join(';');
}

function doSang(hex: string): number {
  let h = hex.replace('#', '');
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Tỉ lệ tương phản WCAG giữa hai màu hex. */
export function tuongPhan(a: string, b: string): number {
  const [s, t] = [doSang(a), doSang(b)].sort((x, y) => y - x);
  return (s + 0.05) / (t + 0.05);
}

/**
 * Bài có cả bảng sáng và tối: trả CSS cho thẻ <style>, sáng là mặc định,
 * `:root[data-che-do="toi"]` dùng bảng tối (`html:root` để thắng token `:root` nạp sau). Không ghi lên style của <html> vì style inline thắng mọi luật CSS.
 */
export function cssHaiCheDo(sang: GiaoDien, toi: GiaoDien): string {
  const khoi = (gd: GiaoDien) => bienCss(gd).replace(/;/g, ';\n');
  return `html:root{color-scheme:light;${khoi(sang)}}\nhtml:root[data-che-do="toi"]{color-scheme:dark;${khoi(toi)}}`;
}
