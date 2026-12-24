// Máy giả lập cho bản dùng thử Dashboard: hai máy, vài dịch vụ, trả lời đúng dạng dữ liệu mà giao diện thật chờ. Không gọi mạng.
import { chuoiViec } from './nhiem-vu.js';

const GIO = 3600, luc = () => Date.now() / 1000, lac = (v, d) => v + (Math.sin(luc() * 1.7 + v) + Math.sin(luc() * 0.6 + d * 9)) * d / 2;
const moc = luc();
// vram: MB cần trên card; tai: % card; cpu: %; ram: MB
const dv = (ma, ten, mo_ta, so, them = {}) => ({ ma, ten, mo_ta, tt: 'chay', cap: 'chinh', tu: moc - (so.gio ?? 30) * GIO, vram: 0, tai: 0, cpu: 0.4, ram: 200, log: [], ...so, ...them });
export function taoMay() {
  return {
    pc: [
      dv('tro-chuyen', 'AI trò chuyện', 'Model ngôn ngữ chạy ngay trên máy', { vram: 9300, tai: 38, cpu: 6, ram: 5200, gio: 52 }),
      dv('tao-anh', 'Tạo ảnh AI', 'Vẽ ảnh từ mô tả bằng chữ', { vram: 6900, tai: 0, cpu: 0.6, ram: 9800, gio: 19 }),
      dv('tao-video', 'Tạo video AI', 'Tạo video ngắn từ ảnh hoặc chữ', { vram: 8200, tai: 88, cpu: 9, ram: 14200 }, { tt: 'tat' }),
      dv('thu-vien', 'Thư viện sách', 'Tìm và đọc sách trên web', { cpu: 0.8, ram: 310, gio: 96 }, { tt: 'loi', loi: 'Không phản hồi, dừng cách đây 14 phút' }),
      dv('chep-loi', 'Chép lời thành chữ', 'Nghe video bài giảng rồi chép lại', { vram: 0, cpu: 1.1, ram: 640, gio: 41 }),
      dv('sao-luu', 'Sao lưu hằng đêm', 'Chép dữ liệu sang ổ thứ hai', { ram: 60 }, { cap: 'ngam' }),
      dv('canh-ram', 'Canh bộ nhớ', 'Ghi lại app nào chiếm nhiều khi RAM sắp đầy', { ram: 45 }, { cap: 'ngam' }),
    ],
    mac: [
      dv('xem-thu', 'Bản xem thử web', 'Chạy thử trang web trước khi đăng', { cpu: 3, ram: 900, gio: 74 }),
      dv('cua-so', 'Gom cửa sổ AI', 'Xếp các cửa sổ AI theo dự án', { cpu: 1.4, ram: 260, gio: 8 }),
      dv('dong-bo', 'Đồng bộ ghi chú', 'Đẩy ghi chú sang PC mỗi 10 phút', { ram: 80 }, { cap: 'ngam' }),
    ],
  };
}
export const CARD = 16384, MAN_HINH = 980;
export const chay = (d) => d.tt === 'chay';
// Phần cần quá sức chứa của card thì tràn sang RAM, AI trò chuyện chậm hẳn
export const tran = (m) => Math.max(0, MAN_HINH + m.pc.filter(chay).reduce((a, d) => a + d.vram, 0) - (CARD - 260));
export function tocDo(m) { const d = m.pc[0]; if (!chay(d)) return null; const t = tran(m); return t ? Math.max(1.5, 8 - t / 400) : m.pc.some((x) => x.ma === 'tao-video' && chay(x)) ? 22 : 41; }

let may = taoMay();
const tim = (ma) => [...may.pc, ...may.mac].find((d) => d.ma === ma);
const gio = (s = 0) => new Date(Date.now() - s * 1000).toLocaleTimeString('vi-VN');
const GOC = { ram: { pc: 9.4, mac: 9.2 }, tong: { pc: 64, mac: 24 } };
const ram = (k) => Math.min(GOC.tong[k] * 0.985, GOC.ram[k] + may[k].filter(chay).reduce((a, d) => a + d.ram, 0) / 1024 + (k === 'pc' ? tran(may) / 1024 : 0));
const cpu = (k) => Math.min(99, Math.max(2, lac(k === 'pc' ? 7 : 11, 3) + may[k].filter(chay).reduce((a, d) => a + d.cpu, 0)));

function dichVu(k) {
  return may[k].map((d) => ({
    ma: d.ma, ten: d.ten, mo_ta: d.mo_ta, cap: d.cap, co_log: true, task: d.tt === 'tat' ? 'tat' : 'dang-chay', can_chay: d.tt !== 'tat', tat_tay: d.tt === 'tat',
    den: { chay: 'xanh', 'khoi-dong': 'vang', loi: 'do', tat: 'do' }[d.tt], loi: d.tt === 'loi' ? d.loi : '',
    chay_tu: chay(d) ? d.tu : 0, ram_mb: chay(d) ? Math.round(d.ram * (1 + Math.sin(luc() / 9) * 0.01)) : 0, gpu: chay(d) && k === 'pc' ? { vram_mb: d.vram, tai: d.tai && Math.round(lac(d.tai, 4)) } : {},
  }));
}
function top(k) {
  const ds = may[k].filter(chay), sap = (t) => ds.map((d) => ({ ten: d.ten, so: d.ma === 'xem-thu' && d.ram > 5000 ? 14 : 1, cpu: d.cpu, ram_mb: d.ram })).sort((a, b) => b[t] - a[t]).slice(0, 4);
  const kq = { cpu: sap('cpu'), ram: sap('ram_mb') };
  if (k === 'mac') kq.gpu = [{ ten: 'Màn hình', so: 1, gpu: 6 }];
  return kq;
}
function song() {
  const can = [{ ma: 'man-hinh', ten: 'Màn hình', chi_tiet: '', mb: MAN_HINH }, ...may.pc.filter((d) => chay(d) && d.vram).map((d) => ({ ma: d.ma, ten: d.ten, chi_tiet: d.tai ? 'Đang làm việc' : 'Đang nghỉ nhưng vẫn giữ chỗ', mb: d.vram }))];
  const t = tran(may), tong = can.reduce((a, d) => a + d.mb, 0), dung = Math.round(tong - t), noi = tim('tro-chuyen');
  const ds = can.map((d) => ({ ...d, mb: Math.round(d.mb - (d.ma === noi.ma ? t : 0)), tran_mb: d.ma === noi.ma ? Math.round(t) : 0 })).sort((a, b) => b.mb - a.mb);
  const tai = Math.min(99, Math.round(lac(3, 2) + may.pc.filter(chay).reduce((a, d) => a + d.tai, 0))), v = tocDo(may), nho = (k) => +ram(k).toFixed(1);
  return {
    may: { cpu: cpu('pc'), ram_dung_gb: nho('pc'), ram_tong_gb: 64, ram_pt: ram('pc') / 64 * 100, o: [{ ten: 'C', trong_gb: 212, tong_gb: 930 }, { ten: 'D', trong_gb: 1480, tong_gb: 3726 }], bat_may_tu: moc - 101 * GIO,
      gpu: { ten: 'NVIDIA GeForce RTX 4060 Ti', vram_dung: dung, vram_tong: CARD, nhiet: Math.round(41 + tai * 0.32), tai, dien: 32 + tai * 1.25 } },
    vram: { ds, card: { tran_mb: t } }, khoa: null, top: top('pc'), mac_loi: null,
    toc_do: v == null ? [] : [{ ten: 'AI trò chuyện', trang_thai: 'dang-viet', toc_do: lac(v, v * 0.06), so_token: Math.round((luc() * v) % 1800) + 40, trung_binh: v }],
    mac: { may: { cpu_ten: '10 nhân', cpu: cpu('mac'), ram_dung_gb: nho('mac'), ram_tong_gb: 24, ram_pt: ram('mac') / 24 * 100, gpu: { nho_gb: 1.2, tai: 6 }, o: [{ ten: '', trong_gb: 141, tong_gb: 460 }], bat_may_tu: moc - 74 * GIO }, top: top('mac') },
  };
}
function nhatKy(d) {
  const thuong = [`${gio(5400)}  Khởi động xong`, `${gio(3100)}  Kiểm tra định kỳ: ổn`, `${gio(1500)}  Kiểm tra định kỳ: ổn`];
  if (d.tt === 'loi') return [...thuong, `${gio(870)}  LỖI: hết bộ nhớ đệm, không mở được trang`, `${gio(868)}  LỖI: thử lại 3 lần không được`, `${gio(866)}  Dịch vụ đã dừng. Cần khởi động lại.`];
  if (d.ma === 'xem-thu' && d.ram > 5000) return [...thuong, `${gio(900)}  Cảnh báo: 13 tiến trình cũ chưa đóng`, `${gio(300)}  Cảnh báo: đang giữ ${(d.ram / 1024).toFixed(1)} GB bộ nhớ`];
  if (d.ma === 'tao-anh' && chay(d) && d.vram > 1000) return [...thuong, `${gio(1240)}  Xong ảnh cuối, hàng đợi trống`, `${gio(1238)}  Vẫn giữ model trên card đồ họa`];
  if (d.tt === 'tat') return [...thuong, `${gio(600)}  Đã tắt theo yêu cầu`];
  return [...thuong, ...d.log];
}

const ngu = (ms) => new Promise((r) => setTimeout(r, ms)), dat = { r: { ok: true, status: 200 } };
/** Thay cho lệnh gọi máy chủ trong giao diện thật. */
export async function traLoi(u, gui) {
  const [, , nhom, ma, viec] = u.split('?')[0].split('/');
  if (gui) {
    const d = tim(ma), k = nhom === 'mac' ? 'mac' : 'pc';
    await ngu(500);
    if (viec === 'tat') { d.tt = 'tat'; return { ...dat, j: {} }; }
    d.tt = 'khoi-dong';
    setTimeout(() => {
      if (d.tt !== 'khoi-dong') return;
      const moi = taoMay()[k].find((x) => x.ma === ma);
      Object.assign(d, { tt: 'chay', loi: '', tu: luc(), ram: moi.ram, log: [`${gio()}  Khởi động lại xong, đang chạy bình thường`] });
      if (ma === 'tao-anh') Object.assign(d, { vram: 420, ram: 2100 }); // vừa mở lại thì chưa nạp model
      khiVe();
    }, 2200);
    return { ...dat, j: {} };
  }
  if (viec === 'log') return { ...dat, j: { co: true, dong: nhatKy(tim(ma)) } };
  if (nhom === 'dich-vu') return { ...dat, j: dichVu('pc') };
  if (nhom === 'mac') return { ...dat, j: { dich_vu: dichVu('mac') } };
  if (nhom === 'song') return { ...dat, j: song() };
  return { ...dat, j: { ds: [], du: true } };
}

/* ---------- Việc gợi ý ---------- */
const KHEN = 'Xử lý xong. Muốn thử thêm thì bấm Xong rồi gây sự cố khác.';
const HONG = [
  () => { const ds = [...may.pc, ...may.mac].filter((d) => chay(d) && d.cap !== 'ngam' && d.ma !== 'tro-chuyen'), d = ds[Math.floor(Math.random() * ds.length)] ?? tim('thu-vien'); Object.assign(d, { tt: 'loi', loi: 'Không phản hồi, vừa dừng' }); return { de: `${d.ten} vừa dừng. Bạn cho nó chạy lại nhé.`, goi: 'Tìm dòng màu đỏ rồi bấm Khởi động lại.', xong: () => chay(d), khen: KHEN }; },
  () => { tim('tro-chuyen').tt = 'chay'; Object.assign(tim('tao-video'), { tt: 'chay', tu: luc() }); return { de: 'AI trò chuyện lại chậm hẳn. Có ai đó vừa giành card đồ họa.', goi: 'Tạo video AI vừa bật và chiếm 8 GB. Tắt nó để nhường chỗ.', xong: () => (tocDo(may) ?? 0) > 20, khen: KHEN }; },
  () => { Object.assign(tim('xem-thu'), { tt: 'chay', ram: 12600 }); return { de: 'Bộ nhớ của laptop lại sắp đầy. Tìm thủ phạm nhé.', goi: 'Xem vòng RAM của Laptop, rồi khởi động lại dịch vụ chiếm nhiều nhất.', xong: () => tim('xem-thu').ram < 5000 || tim('xem-thu').tt === 'tat', khen: KHEN }; },
];
let viec;
/** Giao diện gọi mỗi khi vẽ lại, để xét việc gợi ý đã xong chưa. */
export const khiVe = () => viec?.xem();
if (typeof document !== 'undefined') {
  const hep = matchMedia('(max-width:759px)').matches;
  viec = chuoiViec([
    { de: 'Có một dịch vụ đang báo đỏ. Tìm nó và cho chạy lại.', goi: `Dòng Thư viện sách. ${hep ? 'Chạm vào dòng đó, xem Log nếu muốn biết vì sao, rồi bấm Khởi động lại.' : 'Bấm biểu tượng tờ giấy để xem vì sao hỏng, rồi bấm mũi tên vòng để khởi động lại.'}`, xong: () => chay(tim('thu-vien')), khen: 'Thư viện sách chạy lại rồi. Mình hay làm việc này trên điện thoại lúc ở ngoài.' },
    { de: 'AI trò chuyện viết chậm rì vì card đồ họa hết chỗ. Tìm xem ai đang giữ chỗ mà không làm gì, rồi tắt nó đi.', goi: `Nhìn vòng tròn VRAM${hep ? ' (bấm Chi tiết hai máy)' : ''}: Tạo ảnh AI đang nghỉ nhưng vẫn giữ 6,7 GB. Tắt nó trong danh sách dịch vụ.`, xong: () => (tocDo(may) ?? 0) > 20, khen: 'AI trò chuyện nhanh lại ngay, vì card đồ họa đã có chỗ trống.' },
    { vao: () => HONG[2](), de: `Bộ nhớ laptop sắp đầy. ${hep ? 'Mở Chi tiết hai máy, chạm vào' : 'Rê chuột vào'} vòng RAM của Laptop xem ai chiếm nhiều nhất, rồi khởi động lại nó.`, goi: 'Bản xem thử web để sót 13 tiến trình cũ. Tìm nó trong nhóm Laptop và khởi động lại.', xong: () => tim('xem-thu').ram < 5000 && tim('xem-thu').tt !== 'khoi-dong', khen: 'Laptop nhẹ hẳn. Vậy là bạn đã đi hết một vòng mình vẫn làm mỗi ngày.' },
  ], { loi: 'Cứ bấm thử tùy thích, hoặc để mình gây thêm một sự cố.', nut: 'Gây sự cố', them: () => HONG[Math.floor(Math.random() * HONG.length)]() });
}
