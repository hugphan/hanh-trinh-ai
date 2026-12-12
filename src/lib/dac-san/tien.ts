/**
 * Ba công cụ của bài Money Lab, chép từ hàm gốc đã có test ở backend Money Lab:
 * - laiKep  ← backend/tools/compound_interest.py: compound_interest (gộp lãi theo năm, góp cuối mỗi năm)
 * - sucMua  ← backend/tools/inflation.py: purchasing_power
 * - soSanhLop ← backend/tools/asset_classes.py: so_sanh_lop_tai_san (+ analyze_returns ở risk_return.py)
 * Tiền là số nguyên đồng, làm tròn từng năm bằng lamTronPython để ra đúng từng đồng như bản gốc.
 */

/** round() của Python: nửa thì về số chẵn gần nhất. */
export function lamTronPython(x: number): number {
  const f = Math.floor(x);
  const du = x - f;
  if (du > 0.5) return f + 1;
  if (du < 0.5) return f;
  return f % 2 === 0 ? f : f + 1;
}

export function laiKep(goc: number, gopNam: number, laiNamPhanTram: number, soNam: number) {
  const r = laiNamPhanTram / 100;
  const soDu = [goc];
  for (let n = 1; n <= soNam; n++) soDu.push(lamTronPython(soDu[n - 1] * (1 + r) + gopNam));
  const cuoi = soDu[soDu.length - 1];
  const daGop = goc + gopNam * soNam;
  return { soDu, cuoi, daGop, tienLai: cuoi - daGop };
}

export function sucMua(soTien: number, lamPhatPhanTram: number, soNam: number) {
  const i = lamPhatPhanTram / 100;
  const giaTri = [soTien];
  for (let t = 1; t <= soNam; t++) giaTri.push(lamTronPython(soTien / (1 + i) ** t));
  const cuoi = giaTri[giaTri.length - 1];
  const matPhanTram = soTien ? Number((((soTien - cuoi) / soTien) * 100).toFixed(2)) : 0;
  return { giaTri, cuoi, matPhanTram };
}

interface Chuoi { ten: string; don_vi: string; gia_tri: Record<string, number> }
interface DuLieu { chuoi: Record<string, Chuoi> }
const MA_LAM_PHAT = 'cpi';

function loiNhuanNam(c: Chuoi, tu: number, den: number): number[] {
  const g = c.gia_tri;
  const laGia = c.don_vi !== 'phan_tram_nam';
  for (let n = laGia ? tu - 1 : tu; n <= den; n++) if (!(String(n) in g)) throw new Error(`${c.ten} thiếu năm ${n}`);
  const kq: number[] = [];
  for (let n = tu; n <= den; n++) {
    kq.push(laGia ? Number(((g[String(n)] / g[String(n - 1)] - 1) * 100).toFixed(2)) : g[String(n)]);
  }
  return kq;
}

/** Khoảng năm mà mọi chuỗi đều có số liệu. */
export function khoangNam(d: DuLieu): [number, number] {
  const dau: number[] = [];
  const cuoi: number[] = [];
  for (const c of Object.values(d.chuoi)) {
    const nam = Object.keys(c.gia_tri).map(Number).sort((a, b) => a - b);
    dau.push(c.don_vi !== 'phan_tram_nam' ? nam[0] + 1 : nam[0]);
    cuoi.push(nam[nam.length - 1]);
  }
  return [Math.max(...dau), Math.min(...cuoi)];
}

export interface KetQuaLop { ma: string; ten: string; duong: number[]; cuoi: number; cuoiSucMua: number }

/** Bỏ soTien vào cuối năm (tu - 1), tới cuối năm den còn bao nhiêu, cả danh nghĩa lẫn theo sức mua. */
export function soSanhLop(d: DuLieu, soTien: number, tu: number, den: number, maLop: string[]): KetQuaLop[] {
  const [min, max] = khoangNam(d);
  if (soTien <= 0) throw new Error('Số tiền phải lớn hơn 0');
  if (tu < min || den > max) throw new Error(`Chỉ có số liệu từ ${min} đến ${max}`);
  if (den - tu + 1 < 2) throw new Error('Khoảng so sánh phải ít nhất 2 năm');
  const cpi = loiNhuanNam(d.chuoi[MA_LAM_PHAT], tu, den);
  const chiSoGia = [1];
  for (const r of cpi) chiSoGia.push(chiSoGia[chiSoGia.length - 1] * (1 + r / 100));
  const giaCuoi = chiSoGia[chiSoGia.length - 1];
  return maLop.map((ma) => {
    const c = d.chuoi[ma];
    if (!c || ma === MA_LAM_PHAT) throw new Error(`Không có lớp tài sản ${ma}`);
    const duong = [soTien];
    for (const r of loiNhuanNam(c, tu, den)) duong.push(lamTronPython(duong[duong.length - 1] * (1 + r / 100)));
    const cuoi = duong[duong.length - 1];
    return { ma, ten: c.ten, duong, cuoi, cuoiSucMua: lamTronPython(cuoi / giaCuoi) };
  });
}

const TRAN = 1_000_000_000_000; // 1.000 tỷ

/**
 * Đọc số kiểu người Việt gõ: "10.000.000", "10.000.000đ", "10tr", "1.5tr", "2,5 tỷ", "500k", "6,5", "6.5".
 * Dấu chấm theo sau đúng 3 chữ số là nhóm nghìn, còn lại là dấu thập phân. KHÔNG làm tròn (ô tiền tự làm tròn).
 * Vô lý (âm, chữ, quá trần) thì null.
 */
export function docSo(s: string): number | null {
  const t = s.normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' ').replace(/\s*(đ|vnđ|vnd|đồng|dong)$/, '');
  const m = t.match(/^(\d{1,3}(?:\.\d{3})+|\d+(?:[.,]\d+)?)\s*(k|nghìn|ngàn|tr|triệu|trieu|tỷ|ty)?$/);
  if (!m) return null;
  const so = Number(/^\d{1,3}(\.\d{3})+$/.test(m[1]) ? m[1].replace(/\./g, '') : m[1].replace(',', '.'));
  const nhan: Record<string, number> = { k: 1e3, nghìn: 1e3, ngàn: 1e3, tr: 1e6, triệu: 1e6, trieu: 1e6, tỷ: 1e9, ty: 1e9 };
  const kq = so * (m[2] ? nhan[m[2]] : 1);
  return Number.isFinite(kq) && kq >= 0 && kq <= TRAN ? kq : null;
}
