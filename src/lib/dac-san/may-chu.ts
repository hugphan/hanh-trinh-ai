/** Bảng điều khiển giả của bài bảng điều khiển máy chủ: máy trạng thái của một dịch vụ và đồng hồ card đồ hoạ. */

export type TrangThai = 'chay' | 'dung' | 'dang-bat' | 'dang-tat';
export type HanhDong = 'bat' | 'tat' | 'khoi-dong-lai' | 'xong';

const BANG: Partial<Record<TrangThai, Partial<Record<HanhDong, TrangThai>>>> = {
  dung: { bat: 'dang-bat' },
  chay: { tat: 'dang-tat', 'khoi-dong-lai': 'dang-tat' },
  'dang-bat': { xong: 'chay' },
  'dang-tat': { xong: 'dung' },
};

/** Cặp không có trong bảng (vd bấm Tắt khi đang bật) thì giữ nguyên, nên không bao giờ kẹt ở trạng thái lạ. */
export function buoc(t: TrangThai, h: HanhDong): TrangThai {
  return BANG[t]?.[h] ?? t;
}

/** Như trang thật: tác vụ chạy và cổng mở thì xanh, đang khởi động/tắt thì vàng, không chạy thì đỏ. */
export function mauDen(t: TrangThai): 'xanh' | 'vang' | 'do' {
  return t === 'chay' ? 'xanh' : t === 'dung' ? 'do' : 'vang';
}

/** Tải card đồ hoạ lần tiếp theo: lệch tối đa ±12 so với lần trước, kẹp 0..100. rand() trả 0..1. */
export function gpuTiepTheo(truoc: number, rand: () => number): number {
  const ke = truoc + Math.round((rand() - 0.5) * 24);
  return Math.min(100, Math.max(0, ke));
}
