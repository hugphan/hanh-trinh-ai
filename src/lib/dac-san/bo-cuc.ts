/** Mô phỏng Grid/Focus của bài Cửa sổ AI. Khung tính theo phần trăm vùng chứa. */
export interface Khung { x: number; y: number; w: number; h: number }

const COT_TRAI = 28;

export function boCuc(cheDo: 'grid' | 'focus', n: number, chon: number): Khung[] {
  if (n <= 0) return [];
  const c = Math.min(Math.max(0, Math.round(chon)), n - 1);
  if (cheDo === 'focus') {
    if (n === 1) return [{ x: 0, y: 0, w: 100, h: 100 }];
    const h = 100 / (n - 1);
    let hang = 0;
    return Array.from({ length: n }, (_, i) =>
      i === c ? { x: COT_TRAI, y: 0, w: 100 - COT_TRAI, h: 100 } : { x: 0, y: h * hang++, w: COT_TRAI, h },
    );
  }
  // Grid: lưới gần vuông, không cột trái. Hàng cuối thiếu ô thì các ô dãn ra lấp đầy.
  const cot = Math.ceil(Math.sqrt(n));
  const soHang = Math.ceil(n / cot);
  const h = 100 / soHang;
  return Array.from({ length: n }, (_, i) => {
    const r = Math.floor(i / cot);
    const trongHang = r === soHang - 1 ? n - cot * r : cot;
    const w = 100 / trongHang;
    return { x: w * (i - cot * r), y: h * r, w, h };
  });
}
