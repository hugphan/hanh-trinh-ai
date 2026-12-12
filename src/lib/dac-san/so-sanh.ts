/** Hàm cho món đặc sản bài "Từ slide tới video": thanh kéo trước/sau và dải số slide theo giây video. */

export function kepPhanTram(x: number, rong: number): number {
  if (rong <= 0) return 0;
  return Math.round(Math.min(100, Math.max(0, (x / rong) * 100)) * 10) / 10;
}

export function buocPhim(gt: number, phim: 'ArrowLeft' | 'ArrowRight' | 'Home' | 'End', lon: boolean): number {
  const b = lon ? 10 : 2;
  const moi = phim === 'Home' ? 0 : phim === 'End' ? 100 : phim === 'ArrowLeft' ? gt - b : gt + b;
  return Math.min(100, Math.max(0, moi));
}

/** Mốc xếp theo giây tăng dần. Trước mốc đầu thì coi như slide đầu. */
export function slideTaiGiay(moc: { giay: number; slide: number }[], t: number): number {
  let kq = moc[0]?.slide ?? 1;
  for (const m of moc) if (t >= m.giay) kq = m.slide;
  return kq;
}
