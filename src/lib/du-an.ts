import type { z } from 'astro/zod';
import type { CHU_DE, TRANG_THAI, suCoSchema } from './schema';

export type TrangThai = (typeof TRANG_THAI)[number];
export type ChuDe = (typeof CHU_DE)[number];
export type SuCo = z.infer<typeof suCoSchema>;

/** Hình dạng tối thiểu của một bài dự án mà các hàm dưới cần (khớp CollectionEntry<'du-an'>). */
export interface DuAn {
  id: string;
  data: {
    ten: string;
    so_hieu?: string;
    mo_ta: string;
    trang_thai: TrangThai;
    chu_de: ChuDe[];
    bat_dau: string;
    xong?: string;
    con_so: { gia_tri: string; nhan: string }[];
    anh_bia?: any;
    cong_cu: string[];
    su_co: SuCo[];
    noi_bat_trang_chu?: boolean;
    thu_tu: number;
    nhap: boolean;
  };
}

export function locCongKhai<T extends DuAn>(ds: T[], prod: boolean): T[] {
  return prod ? ds.filter((d) => !d.data.nhap) : ds;
}

export function sapXep<T extends DuAn>(ds: T[]): T[] {
  return [...ds].sort(
    (a, b) => a.data.thu_tu - b.data.thu_tu || b.data.bat_dau.localeCompare(a.data.bat_dau),
  );
}

export function coThatBai(d: DuAn): boolean {
  return d.data.su_co.length > 0;
}

export function demSuCo(ds: DuAn[]): number {
  return ds.reduce((tong, d) => tong + d.data.su_co.length, 0);
}

export function suCoNoiBat<T extends DuAn>(ds: T[], n = 3): { duAn: T; suCo: SuCo }[] {
  return sapXep(ds)
    .flatMap((duAn) => duAn.data.su_co.filter((s) => s.noi_bat).map((suCo) => ({ duAn, suCo })))
    .slice(0, n);
}

export function soThangHoc(ds: DuAn[], homNay: Date): number {
  if (ds.length === 0) return 1;
  const som = ds.map((d) => d.data.bat_dau).sort()[0];
  const [nam, thang] = som.split('-').map(Number);
  const so = (homNay.getFullYear() - nam) * 12 + (homNay.getMonth() + 1 - thang) + 1;
  return Math.max(1, so);
}

const NHAN: Record<TrangThai, string> = {
  'dang-lam': 'Đang làm',
  xong: 'Xong',
  'dang-dung': 'Đang dùng',
  'tam-dung': 'Tạm dừng',
  'bo-do': 'Bỏ dở',
};

export function nhanTrangThai(t: TrangThai): string {
  return NHAN[t];
}

/** "2026-11" → "11/2026" */
export function thangVN(t: string): string {
  const [nam, thang] = t.split('-');
  return `${thang}/${nam}`;
}
