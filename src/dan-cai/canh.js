// SÂN KHẤU 3D: một bộ mảnh dùng chung. Mỗi cảnh là một hàm trả về danh sách khối theo thời gian s (giây kể từ lúc cảnh bắt đầu).
// Cảnh diễn xong thì đứng yên và ngừng vẽ, để người đọc không bị phân tâm (và máy đỡ nóng).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import THI_TRUONG from '../data/dac-san/thi-truong-vn.json';
import them from './canh-du-an.js';
const CH = THI_TRUONG.chuoi, DL = { thi_truong: { vni: CH['vn-index'].gia_tri, vang: CH['vang-sjc'].gia_tri, tk: CH['tiet-kiem-12t'].gia_tri } };
export const sach = []; // 200 cuốn mẫu, nằm trong riêng trang Thư viện sách để bài còn nháp thì danh sách không ra ngoài

const N = 420, { sin, cos, min, max, PI, floor, sqrt, pow } = Math, TAU = PI * 2, SAN = -4.2;
const kep = (x) => min(1, max(0, x)), em = (x) => { x = kep(x); return 1 - pow(1 - x, 3); }, emm = (x) => { x = kep(x); return x * x * (3 - 2 * x); };
const e = (s, tre, dai = .8) => em((s - tre) / dai);
const nay = (s, tre, dai = .7) => { const x = kep((s - tre) / dai); return x === 0 ? 0 : 1 + 2.2 * pow(x - 1, 3) + 1.2 * pow(x - 1, 2); };
const rd = (i, k = 0) => { const x = sin(i * 127.1 + k * 311.7 + 7.3) * 43758.5453; return x - floor(x); };
// bảng màu dịu: xanh lá và vàng là chính, trắng làm nền, cam CHỈ dành cho chỗ có vấn đề
const V = '#e9b949', V2 = '#f2d27c', X = '#2f6b4a', X2 = '#24543a', T = '#ffffff', C = '#dd6b4a', B = '#d5dde4', G = '#a9b3a8', XN = '#8db79a', TAT = '#b9c4ba';
// chỗ con trỏ đang chỉ, tính theo toạ độ của cảnh; nhờ vậy rê vào cột nào thì đọc được số của cột đó
export const tro = { x: 99, y: 99, co: false };
const so = (n) => Math.round(n).toLocaleString('vi-VN');

/* ---- số liệu thật dùng trong cảnh ---- */
export const tong = (nam) => (1.06 ** nam - 1) / (1.06 ** (1 / 12) - 1); // góp 1 triệu cuối mỗi tháng, lãi 6%/năm
export const dk = { gop: 3, co: 55, viec: 0, kieu: 0, bat: [1, 1, 1, 1], tim: -1 }; // những thứ người xem chỉnh được trong bài
const DINH = tong(20) * 5, cao = (tr) => tr / DINH * 8;
const namTT = Object.keys(DL.thi_truong.vni).sort();
const dua = (() => { const t = DL.thi_truong, a = [100], b = [100], c = [100]; namTT.forEach((n) => { a.push(a.at(-1) * (1 + t.vni[n] / 100)); b.push(100 * t.vang[n] / t.vang[2014]); c.push(c.at(-1) * (1 + t.tk[n] / 100)); }); return [a, b, c]; })();

/* ---- các cảnh ---- */
const K = {};
const cot = (K2, x, y0, z, n, w, h, d, c, f = () => 1) => { for (let j = 0; j < n; j++) { const k = f(j); K2(x, y0 + h * (j + .5) + (1 - k) * 5, z, w * min(1, k * 3), h * .86 * min(1, k * 3), d * min(1, k * 3), typeof c === 'function' ? c(j) : c); } };

const XOAN = ['#8db79a', '#dd8a78', '#9b8cc9', '#8fa6d6', '#86bfca', '#ffffff', '#dcae6a'];
K.nha = (s, k, n, t) => { for (let i = 0; i < 210; i++) { const u = i / 210, a = u * TAU * 2.6 + t * .22, r = 1.7 + u * 2.1, v = nay(s, u * 1.2); k(cos(a) * r, SAN + .3 + u * 8, sin(a) * r, 1.5 * v, .2, .62 * v, i % 30 === 15 ? '#e9b949' : XOAN[floor(u * 7)], 0, -a, 0); } };
K.nha.mai = true;
const BAC = [1, 1, 2, 2, 3, 4, 5, 7, 9, 12, 15];
K.mo = (s, k, n) => { BAC.forEach((c, x) => { for (let z = 0; z < 2; z++) cot(k, -4.6 + x * .92, SAN, .5 - z, c, .82, .55, .88, (j) => j === c - 1 ? T : (j + x) % 4 === 0 ? V2 : V, (j) => nay(s, x * .07 + j * .05)); }); };
K.luong = (s, k, n) => { for (let x = 0; x < 4; x++) for (let z = 0; z < 2; z++) cot(k, -3.6 + x * 2.4, SAN, .8 - z * 1.7, 2 + x * 2, 1.9, .5, 1.3, (j) => (j + x + z) % 3 ? V : X, (j) => nay(s, (x * 4 + j + z) * .09)); n(3.6, 1.4, .8, 'Đồng lương tháng này'); };
K.roi = (s, k) => { for (let i = 0; i < 96; i++) { const r = .6 + sqrt(rd(i, 1)) * 4.4, a = rd(i, 2) * TAU, d = 1 - e(s, 0, 3) * .12; k(cos(a) * r * d, sin(a) * r * .82 * d + .1, (rd(i, 3) - .5) * 5, .5 + rd(i, 4) * 1.1, .24, .4 + rd(i, 5) * .6, [T, XN, X, T, V][i % 5], rd(i, 6) * 3 + e(s, 0, 3) * .5, rd(i, 7) * 3, rd(i, 8) * 3 + e(s, 0, 3) * .6); } };
const bacThang = (s, k, them) => { for (let x = 0; x < 13; x++) cot(k, -4.8 + x * .8, SAN, 0, x + 1, .72, .53, 1.5, x < 10 ? (j) => j === x ? V : X : T, (j) => nay(s, x * .1 + j * .015)); if (them) for (let x = 0; x < 8; x++) { const v = nay(s, .5 + x * .16); k(-4.4 + x * .8, SAN + .62 * (x + 1) + 2.2 + (1 - v) * 3, -2.2, .66 * v, .66 * v, .66 * v, XN, 0, .5, 0); } };
K.lotrinh = (s, k, n) => { bacThang(s, k); n(-4.8, SAN + 1.1, .8, 'Bài 01: Lãi kép'); n(2.4, SAN + 5.9, .8, 'Bài 10: Quỹ dự phòng', 't'); n(4.8, SAN + 7.5, .8, 'Bài 13: Tự do tài chính', 't'); };
K.den10 = (s, k, n) => { bacThang(s, k); n(2.4, SAN + 5.9, .8, '10 bài đã xong', 't'); n(4, SAN + 2, .8, 'còn 3 bài'); };
K.them = (s, k, n) => { bacThang(s, k, true); n(-2.6, 1.9, -2.2, '8 bài chứng khoán'); };
const LOP = [['Đoạn hướng dẫn', T], ['Công cụ minh họa', V], ['Câu hỏi trắc nghiệm', XN], ['Bài học mới', X]];
K.lop = (s, k, n) => LOP.forEach(([ten, c], l) => { const y = SAN + .9 + l * 1.9; for (let i = 0; i < 24; i++) { const v = nay(s, l * .55 + (i % 6 + floor(i / 6)) * .04); k(-3.4 + (i % 6) * 1.36, y + (1 - v) * 4, -1.9 + floor(i / 6) * 1.26, 1.28 * min(1, v), .5, 1.18 * min(1, v), c); } n(3.6, y, 2.1, ten); });
const namTro = () => { const y = Math.round((tro.x + 4.85) / .51) + 1; return tro.co && y >= 1 && y <= 20 && tro.y > SAN - .6 ? y : 0; };
const cotLai = (s, k, muon) => { const g = dk.gop, nt = namTro(); for (let y = 1; y <= 20; y++) { const x = -4.85 + (y - 1) * .51, p = muon ? 1 : e(s, .1 + y * .07, .7), n2 = muon ? max(0, y - 5) : y, goc = cao(12 * n2 * g) * p, lai = cao(tong(n2) * g) * p - goc, hut = muon ? (cao(tong(y) * g) - cao(tong(n2) * g)) : 0, bay = muon ? e(s, .5 + y * .03, 1) : 0;
  if (goc > .01) k(x, SAN + goc / 2, 0, .44, goc, y === nt ? 2.1 : 1.5, y === nt ? X2 : X); if (lai > .01) k(x, SAN + goc + lai / 2, 0, .44, lai, y === nt ? 2.1 : 1.5, y === nt ? '#f7a928' : V); if (hut) k(x, SAN + goc + lai + hut / 2 + bay * .3, 0, .4, max(.05, hut * .97), 1.1 - bay * .7, C); } };
K.lai = (s, k, n) => { cotLai(s, k); const g = dk.gop, y = namTro(); if (y) { n(-4.85 + (y - 1) * .51, SAN + cao(tong(y) * g) + .35, .8, `Hết năm ${y}: ${so(tong(y) * g)} triệu, lãi ${so((tong(y) - 12 * y) * g)} triệu`, 't'); return; } n(4.8, SAN + cao(tong(20) * g) + .35, .7, `Sau 20 năm: ${so(tong(20) * g)} triệu`, 't'); n(3.6, SAN + cao(12 * 17 * g) * .45, .8, `Tiền mình góp: ${so(240 * g)} triệu`); n(-4.4, SAN + .5, .8, 'Năm đầu', 't'); };
K.muon = (s, k, n) => { cotLai(s, k, true); const g = dk.gop, h = cao(tong(20) * g), y = namTro(); if (y) { const m = tong(max(0, y - 5)); n(-4.85 + (y - 1) * .51, SAN + cao(tong(y) * g) + .7, .8, `Hết năm ${y}: có ${so(m * g)} triệu, hụt ${so((tong(y) - m) * g)} triệu`, 't c'); return; } n(4.8, SAN + h + .7, .4, `Hụt ${so((tong(20) - tong(15)) * g)} triệu`, 't c'); n(3.4, SAN + cao(tong(13) * g) * .5, .8, `Bắt đầu muộn: ${so(tong(15) * g)} triệu`); n(-3.8, SAN + .9, .8, '5 năm chưa góp gì', 't'); };
const SAU = ['Lý thuyết', 'Ví dụ thực tế', 'Ghi chú', 'Công cụ thực hành', 'Câu hỏi ôn tập', 'Tiến độ'];
const sau = (chon) => (s, k, n) => SAU.forEach((ten, l) => { const y = 3.3 - l * 1.36, c = l === chon, d = e(s, 0, .7), day = c ? d : 0; for (let i = 0; i < 12; i++) k(-3.7 + (i % 6) * 1.34 + day * .9, y, -.6 + floor(i / 6) * 1.2 + day * 1.4, 1.28, .62, 1.12, c ? V : [X, X2, X, X2, X, X2][l]); if (c || chon < 0) n(day * .9 - .3, y, 1.2 + day * 1.4, `${l + 1}. ${ten}`); });
K.sau = sau(-1); for (let i = 0; i < 6; i++) K['sau' + (i + 1)] = sau(i);
const DONG = [[0, 2, 3], [1, 3, 2], [1, 1, 4, 1], [2, 4], [2, 2, 2], [1, 2], [0, 0], [0, 3, 2], [1, 1, 5], [1, 4, 1], [0, 2]];
K.code = (s, k, n) => { let q = 0; DONG.forEach(([lui, ...cs], l) => { let x = -4.4 + lui * .8; cs.forEach((w, j) => { if (!w) return; const p = e(s, q++ * .11, .35), W = w * .95; k(x + W * p / 2, 3.6 - l * .74, 0, max(.001, W * p - .12), .48 * min(1, p * 4), .5, [V, T, X, XN, T][(l + j * 2) % 5]); x += W + .1; }); }); n(1.8, -2.35, .4, 'Cái này là gì? Sao lại cần nó?'); };
K.mang = (s, k, n) => { const v = e(s, 0, 1.4); for (let i = 0; i < 260; i++) { const y = 1 - (i + .5) / 130, r = sqrt(1 - y * y), a = i * 2.39996 + (1 - v) * 1.5, l = rd(floor(i / 5), 4) > .52; k(cos(a) * r * 3.7, y * 3.7, sin(a) * r * 3.7, .42, .42, .16, l ? X : T, 0, PI / 2 - a, 0); } [[.6, .5], [2.2, -.3], [1.3, .85]].forEach(([a, y], i) => { const r = sqrt(1 - y * y), p = nay(s, .9 + i * .3); k(cos(a) * r * 4, y * 4, sin(a) * r * 4, .8 * p, .8 * p, .8 * p, V, 0, .4, .4); }); n(2.6, 2.6, 2, 'Ngồi ở đâu cũng mở được'); };
K.mau = (s, k, n) => { for (let i = 0; i < 13; i++) { const dau = i === 0, x = dau ? -3.4 : -.6 + ((i - 1) % 3) * 2.1, y = dau ? -.2 : 3 - floor((i - 1) / 3) * 2, v = dau ? 1 : emm((s - .6 - i * .12) / .7), w = dau ? 2.4 : 1.6; for (let j = 0; j < 4; j++) { const X0 = -3.4 + (x + 3.4) * v, Y0 = -.2 + (y + .2) * v, q = dau ? 1 : v * .98; k(X0, Y0 + (1.5 - j) * (dau ? .72 : .4), dau ? .6 : -.4, w * q, (dau ? .64 : .34) * q, .8 * q, j === 0 ? (dau ? V : V2) : dau ? X : T); } } n(-3.4, 1.9, .8, 'Bài lãi kép làm mẫu', 't'); };
const BA = [['Vàng', -3.5], ['Chứng chỉ quỹ', 0], ['Cổ phiếu', 3.5]];
const taiSan = (ngu, gia) => (s, k, n) => { const h = gia ? 1 + e(s, 1.2, 1) * .16 : 1, m = ngu ? e(s, 0, 1.2) : 0, L = (c) => ngu ? G : c, de = 1 - m * .5;
  let q = 0; for (let h2 = 0; h2 < 5; h2++) for (let i = 0; i < 5 - h2; i++) for (let z = 0; z < 2; z++) k(BA[0][1] - (4 - h2) * .29 + i * .58, SAN + (h2 + .5) * .62 * de * h, .5 - z, .52, .54 * de * h, .92, L(q++ % 4 ? V : V2));
  for (let j = 0; j < 14; j++) k(0, SAN + (j + .5) * .34 * de * h, 0, 2.3, .27 * de * h, 1.7, L(j % 3 ? T : X), 0, (rd(j, 2) - .5) * (ngu ? .5 : .12), 0);
  [1.6, 2.5, 2, 3.3, 4.3].forEach((c, i) => { const H = c * de * h, x = BA[2][1] - 1.1 + i * .55; k(x, SAN + H / 2 + .3, 0, .42, H, .9, L(i === 2 ? XN : X)); k(x, SAN + H / 2 + .3, 0, .1, H + .9, .1, L(i === 2 ? XN : X)); });
  if (gia) for (let i = 0; i < 27; i++) { const p = kep((s - i * .07) / 1.3), x = BA[i % 3][1], g2 = emm(p); if (p < 1) k(x + (1 - g2) * (2 + rd(i) * 2), 1 + (1 - g2) * 4.5, (1 - g2) * 3, .34, .34, .34, V2, p * 4, p * 3, 0); }
  BA.forEach(([ten, x], i) => n(x, SAN + (ngu ? 2.4 : [3.9, 5.5, 5.9][i]), .8, ngu ? 'Giá hôm qua' : gia && i === 1 ? '20.000 lên 20.500 đ' : ten, i === 2 ? 't' : '')); };
K.taisan = taiSan(); K.ngu = taiSan(true); K.gia = taiSan(false, true);
K.quen = (s, k, n) => { for (let b = 0; b < 8; b++) { const do2 = b < 5 ? e(s, .4 + b * .25, 1.1) * (1 - b * .16) : 0, x = -4.4 + b * 1.25; for (let j = 0; j < 6; j++) { const i = b * 6 + j, cao2 = SAN + (j + .5) * .8, bay = j > b ? do2 : do2 * .12; k(x + (rd(i, 1) - .5) * 2.4 * bay, cao2 + (SAN + .25 + rd(i, 4) * .4 - cao2) * bay, (rd(i, 2) - .2) * 3.4 * bay, 1.05, .7, 1.5, b < 5 && j > b ? (do2 > .3 ? G : X) : b === 7 ? V : X, rd(i, 5) * 1.4 * bay, rd(i, 6) * 2 * bay, rd(i, 7) * 1.2 * bay); } } n(-3.6, -1.6, 1, 'Mấy bài đầu quên kha khá'); n(4.3, SAN + 5.3, .8, 'Bài đang học', 't'); };
K.on = (s, k, n) => { for (let b = 0; b < 5; b++) { const x = -4 + b * 2, v = e(s, .2 + b * .45, .9); cot(k, x, SAN, 0, 5, 1.5, .8, 1.6, b === 4 ? T : X); if (b) { const x0 = x - 2 + 2 * v; k(x0, SAN + 4.45 + sin(v * PI) * 1.8, 0, 1.5, .72, 1.6, V, 0, 0, -v * TAU); } } n(2, SAN + 5.4, .8, 'Câu hỏi của bài trước', 't'); n(4, SAN + 2, .9, 'Bài mới'); };
const bac = (doi) => (s, k, n) => { cot(k, -2.6, SAN, 0, 10, 2.3, .68, 1.7, B); n(-2.6, SAN + 7.4, .8, 'Giá mua: 1 lượng', 't'); for (let j = 0; j < (doi ? 10 : 1); j++) { const v = j ? nay(s, .2 + j * .13) : 1; k(2.6, SAN + (j + .5) * .68 + (1 - v) * 4, 0, 2.3 * min(1, v), .58, 1.7, j ? V : C); } n(2.6, SAN + (doi ? 7.4 : 1.3), .8, doi ? '1 chỉ nhân 10' : 'Giá trên mạng: 1 chỉ', 't'); };
K.bac = bac(); K.bac2 = bac(true);
const may = (noi) => (s, k, n) => { [-2.9, 2.9].forEach((x, m) => { k(x, -2.9, .9, 4, .22, 2.4, B); k(x, -1.2, -.4, 4, 3, .2, B, -.12); k(x, -1.2, -.26, 3.6, 2.6, .12, X, -.12); for (let j = 0; j < 4; j++) { const coi = !m || noi, v = noi ? e(s, .5 + j * .12 + m * .3, .6) : m ? 0 : e(s, j * .2, .5), w = [2.8, 2.2, 3, 1.5][j]; if (coi && v > 0) k(x - 1.5 + w * v / 2, -.35 - j * .55, -.06 + j * .065, w * v, .28, .12, V, -.12); } }); if (noi) { const v = nay(s, 0); k(0, 2.6, 0, 3.6 * v, 1.2, 1.4, V); k(-.6, 3.4, 0, 1.6 * v, .9, 1.3, V2); for (let i = 0; i < 10; i++) { const g = i % 2 ? 1 : -1, u = (floor(i / 2) + .5) / 5; k(g * (.8 + u * 2), 1.8 - u * 1.6, 0, .2, .2, .2, T); } n(0, 2.6, .9, 'Đăng nhập'); } n(-2.9, -3.5, 2, 'Máy ở nhà'); n(2.9, -3.5, 2, noi ? 'Máy ở công ty' : 'Máy ở công ty: trống trơn'); };
K.may = may(); K.may2 = may(true);
K.doi = (s, k, n) => { for (let i = 0; i < 40; i++) { const a = PI / 2 - i / 40 * TAU, l = s * 11 > i; k(cos(a) * 3.5, sin(a) * 3.5, 0, 1.1, .3, .8, l ? V : TAT, 0, 0, a); } n(0, 0, .4, `${min(40, floor(s * 11))} giây`, 'to'); };
K.doi2 = (s, k, n) => { for (let i = 0; i < 40; i++) { const a = PI / 2 - i / 40 * TAU, go = i % 5 === 0, v = nay(s, i * .012); k(cos(a) * (go ? 3.9 : 3.5), sin(a) * (go ? 3.9 : 3.5), 0, (go ? 1.7 : 1) * v, .3, go ? 1.2 : .8, go ? C : XN, 0, 0, a); } n(0, 0, .4, 'Cứ 5 phút lại có người vào', ''); };
K.gio = (s, k, n) => { for (let i = 0; i < 120; i++) { const l = s * 42 > i; k(-4.4 + (i % 12) * .8, 3.5 - floor(i / 12) * .78, l ? -.5 : 0, .7, .68, l ? .16 : .8, l ? TAT : V); } n(0, 0, .6, s * 42 >= 120 ? 'Hết giờ miễn phí' : 'Giờ miễn phí trong tháng'); };
K.gio2 = (s, k, n) => { for (let i = 0; i < 120; i++) { const v = nay(s, i * .006); k(-4.4 + (i % 12) * .8, 3.5 - floor(i / 12) * .78, 0, .7, .68, .8 * max(.2, v), v > .5 ? X : TAT); } n(0, 0, .6, 'Không tính theo giờ nữa'); };
K.dua = (s, k, n) => { const M = [XN, V, T], TEN = ['VN-Index', 'Vàng', 'Tiết kiệm'], mx = max(...dua.flat()); const it = Math.round((tro.x + 4.5) / .86), ct = tro.co && it >= 0 && it < dua[0].length ? it : -1; dua.forEach((d, r) => { d.forEach((v, i) => { const p = e(s, i * .22, .6), h = v / mx * 7.6 * p; k(-4.5 + i * .86, SAN + h / 2, 1.5 - [1, 2, 0][r] * 1.5, .62, max(.02, h), 1.1, i === ct ? [X2, '#f7a928', B][r] : [X, V, T][r]); }); if (ct >= 0) { n(-4.5 + ct * .86, SAN + d[ct] / mx * 7.6 + .35, 1.5 - [1, 2, 0][r] * 1.5, `${TEN[r]}: ${so(d[ct])} tr`, 't'); return; } n(4.1, SAN + d.at(-1) / mx * 7.6 + .35, 1.5 - [1, 2, 0][r] * 1.5, `${TEN[r]}: ${so(d.at(-1))} tr`, 't'); }); n(ct >= 0 ? -4.5 + ct * .86 : -4.5, ct >= 0 ? SAN + .5 : SAN + 2.1, 1.5, ct > 0 ? `Cuối ${namTT[ct - 1]}` : 'Đầu 2015: 100 tr', 't'); };
K.no = (s, k, n) => { const tra = 8 - floor(e(s, .2, 1.4) * 5); cot(k, -2.7, SAN, 0, tra, 2.5, .7, 1.8, X2); const v = kep((s - 1.6) / .5), y = 5 - v * v * (5 - SAN - 1.5); k(2.6, y, 0, 3, 3, 2.2, C, 0, 0, (1 - v) * .5); n(-2.7, SAN + tra * .7 + .4, .9, 'Nợ thẻ, dư đồng nào trả hết', 't'); if (v > .5) n(2.6, y, 1.2, 'Việc cần tiền ngay'); };
K.thu = (s, k, n) => [2, 4, 6, 8].forEach((th, i) => { const x = -3.9 + i * 2.6, v = nay(s, .2 + i * .4), khac = th === 4; cot(k, x, SAN, 0, 3 + (i % 2), 2, .7, 1.8, T); const y = SAN + (3 + (i % 2)) * .7; k(x, y + .75 + (1 - v) * 4, 0, 1.4 * min(1, v), 1.4 * min(1, v), 1.4 * min(1, v), khac ? C : X, 0, .5, 0); n(x, y + 1.9 + (i % 2) * .5, 0, khac ? 'Để dành một ít' : 'Trả nợ trước', 't'); n(x, SAN + .8, .95, `Tháng ${th}`); });
K.lai.so = K.muon.so = K.dua.so = true; // cảnh có số liệu: rê vào thì hiện số, các cột không né
K.dua.dai = 4.2; K.gio.dai = 4; K.doi.dai = 4.4;
them(K, { e, nay, emm, rd, dk, tro, SAN, sach });
K.trong = () => {}; // nhường chỗ cho áp phích, không vẽ gì phía sau

/* ---- máy vẽ ---- */
export function taoCanh(canvas, lopNhan) {
  const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); r.toneMapping = THREE.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 1, 80), g = new THREE.Group(); scene.add(g); cam.position.set(0, 3.2, 26); cam.lookAt(0, 0, 0);
  const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .62;
  const d = new THREE.DirectionalLight('#fff', 2.1); d.position.set(-5, 11, 10); d.castShadow = true; d.shadow.mapSize.set(1536, 1536); Object.assign(d.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, far: 40 }); d.shadow.bias = -.0006; d.shadow.normalBias = .03; d.shadow.radius = 5; scene.add(d);
  const geo = new RoundedBoxGeometry(2, 2, 2, 2, 1), aS = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3); aS.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aS', aS);
  const va = (sh) => { sh.vertexShader = 'attribute vec3 aS;\n' + sh.vertexShader.replace('#include <begin_vertex>', 'vec3 hh=aS*.5; float rr=min(.07,min(hh.x,min(hh.y,hh.z))); vec3 transformed=sign(position)*(hh-rr)+normalize(position)*rr;'); };
  const mat = new THREE.MeshPhysicalMaterial({ roughness: .48, clearcoat: .3, clearcoatRoughness: .35 }); mat.onBeforeCompile = va;
  const bong = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); bong.onBeforeCompile = va;
  const me = new THREE.InstancedMesh(geo, mat, N); me.customDepthMaterial = bong; me.castShadow = me.receiveShadow = true; me.frustumCulled = false;
  const trang = new THREE.Color(1, 1, 1); for (let i = 0; i < N; i++) me.setColorAt(i, trang); g.add(me);
  const san = new THREE.Mesh(new THREE.PlaneGeometry(40, 16), new THREE.ShadowMaterial({ opacity: .2 })); san.rotation.x = -PI / 2; san.position.y = SAN; san.receiveShadow = true; g.add(san);

  const f32 = (n) => new Float32Array(n), cur = { p: f32(N * 3), q: f32(N * 4), s: f32(N * 3), c: f32(N * 3) }; for (let i = 0; i < N; i++) cur.q[i * 4 + 3] = 1;
  const tu = structuredClone(cur), mauC = {}, mau = (h) => mauC[h] ||= new THREE.Color(h), eu = new THREE.Euler(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), vp = new THREE.Vector3(), mot = new THREE.Vector3(1, 1, 1), ma = new THREE.Matrix4(), tam = new THREE.Color();
  let W = 1, H = 1, the = '', T0 = -99, t = 0, cu = 0, giam = false, ban = true, mx = 0, px = 0, xoay = 0, vXoay = 0, dangKeo = false, rung = 0, xong = false;
  const day = f32(N * 3), van = f32(N * 3), ndc = new THREE.Vector2(9, 9), tia = new THREE.Raycaster(), ngh = new THREE.Matrix4(), tam2 = new THREE.Vector3(), san2 = { trong: false, x: 0, y: 0 };
  const vt = { x: .75, y: .5, k: 1, ry: -.3 }, vtDang = { ...vt }, nhanEl = [];
  function coLai() { W = canvas.clientWidth; H = canvas.clientHeight; r.setPixelRatio(min(devicePixelRatio, W < 800 ? 1.75 : 1.5)); r.setSize(W, H, false); cam.aspect = W / H; ban = true; }
  new ResizeObserver(coLai).observe(canvas); coLai();
  addEventListener('pointermove', (ev) => { if (ev.pointerType === 'mouse') mx = ev.clientX / innerWidth * 2 - 1; }, { passive: true });
  const DOI = .85, TRE = .12; // các mảnh đi gần như cùng lúc, theo đường gần thẳng để không rối mắt

  function ve(ms) {
    const dt = min(.05, (ms - cu) / 1000 || 0); cu = ms; t += dt; const f = K[the]; if (!f || document.hidden) return;
    const qua = giam ? 99 : t - T0, s = xong ? 99 : max(0, qua - .5), yen = qua > (f.dai || 3.6) + 1.2 && !(f.mai && !giam);
    let dong = 0; const em1 = giam ? 1 : 1 - Math.exp(-dt * 9); for (const k in vt) { const em1 = giam ? 1 : 1 - Math.exp(-dt * 5.5), l = vt[k] - vtDang[k]; if (Math.abs(l) > .0004) { vtDang[k] += l * em1; dong = 1; } }
    if (!giam && Math.abs(mx - px) > .004) { px += (mx - px) * em1 * .4; dong = 1; }
    if (!dangKeo && Math.abs(vXoay) > .0005) { xoay += vXoay; vXoay *= Math.exp(-dt * 4); dong = 1; }
    const co0 = tro.co, x0 = tro.x; tro.co = false;
    if (san2.trong) { // đưa con trỏ về toạ độ của cảnh
      tia.setFromCamera(ndc.set(san2.x / W * 2 - 1, 1 - san2.y / H * 2), cam); ngh.copy(g.matrixWorld).invert(); const R0 = tia.ray.applyMatrix4(ngh), tt = (.75 - R0.origin.z) / R0.direction.z; tro.x = R0.origin.x + R0.direction.x * tt; tro.y = R0.origin.y + R0.direction.y * tt; tro.co = Math.abs(tro.x) < 5.6 && Math.abs(tro.y) < 5;
    }
    if (co0 !== tro.co || (tro.co && Math.abs(x0 - tro.x) > .01)) dong = 1;
    if (yen && !dong && !ban && rung < .004) return; ban = false;
    const hep = W < 860, dv = H / (52 * Math.tan(PI / 12)), k = (hep ? min(W * .9 / dv / 10.8, H * .8 / dv / 8.8) : min(W * .44 / dv / 10.8, H * .74 / dv / 8.8)) * vtDang.k;
    g.scale.setScalar(k); g.rotation.y = vtDang.ry + px * .1 + xoay; cam.setViewOffset(W, H, (.5 - vtDang.x) * W, (.5 - vtDang.y) * H, W, H); cam.updateProjectionMatrix();
    let i = 0; const nhan = [], pha = (j) => giam ? 1 : emm((qua - rd(j, 9) * TRE) / DOI);
    const dat = (x, y, z, sx, sy, sz, c, rx = 0, ry = 0, rz = 0) => {
      if (i >= N) return; const a = i * 3, b = i * 4, p = pha(i), cung = sin(p * PI) * (p < 1 ? 1 : 0), L = (u, v) => u + (v - u) * p, m = mau(c);
      q1.setFromEuler(eu.set(rx, ry, rz));
      cur.p[a] = L(tu.p[a], x) + cung * (rd(i, 11) - .5) * .25; cur.p[a + 1] = L(tu.p[a + 1], y) + cung * rd(i, 12) * .3; cur.p[a + 2] = L(tu.p[a + 2], z) + cung * (rd(i, 13) - .4) * .4;
      cur.s[a] = L(tu.s[a], max(0, sx)); cur.s[a + 1] = L(tu.s[a + 1], max(0, sy)); cur.s[a + 2] = L(tu.s[a + 2], max(0, sz));
      cur.c[a] = L(tu.c[a], m.r); cur.c[a + 1] = L(tu.c[a + 1], m.g); cur.c[a + 2] = L(tu.c[a + 2], m.b); q0.fromArray(tu.q, b).slerp(q1, p).toArray(cur.q, b); i++;
    };
    f(s, dat, (x, y, z, chu, kieu = '') => nhan.push([x, y, z, chu, kieu]), giam ? 3 : t); const dung = i;
    while (i < N) { const a = i * 3, p = pha(i); cur.p.set([tu.p[a], tu.p[a + 1], tu.p[a + 2]], a); for (let j = 0; j < 3; j++) { cur.s[a + j] = tu.s[a + j] * (1 - p); cur.c[a + j] = tu.c[a + j]; } i++; }
    // mảnh né con trỏ rồi bật về chỗ cũ như có lò xo
    rung = 0; const ne = tro.co && !giam && !f.so && !dangKeo, h = min(dt, .033);
    for (i = 0; i < N; i++) { const a = i * 3; if (ne) { const dx = cur.p[a] - tro.x, dy = cur.p[a + 1] - tro.y, kc = sqrt(dx * dx + dy * dy); if (kc < 1.9) { const l = (1 - kc / 1.9) * 95 * h, n2 = kc || 1; van[a] += dx / n2 * l; van[a + 1] += dy / n2 * l; van[a + 2] += l * .9; } }
      for (let j = a; j < a + 3; j++) { van[j] += (-70 * day[j] - 9 * van[j]) * h; day[j] += van[j] * h; if (giam) day[j] = van[j] = 0; rung = max(rung, Math.abs(day[j]) + Math.abs(van[j]) * .05); } }
    for (i = 0; i < N; i++) { const a = i * 3, hien = min(cur.s[a], cur.s[a + 1], cur.s[a + 2]) > .002; ma.compose(vp.fromArray(cur.p, a).add(tam2.fromArray(day, a)), q0.fromArray(cur.q, i * 4), mot); me.setMatrixAt(i, ma); aS.setXYZ(i, hien ? cur.s[a] : 0, hien ? cur.s[a + 1] : 0, hien ? cur.s[a + 2] : 0); me.setColorAt(i, tam.setRGB(cur.c[a], cur.c[a + 1], cur.c[a + 2])); }
    me.instanceMatrix.needsUpdate = aS.needsUpdate = me.instanceColor.needsUpdate = true; r.render(scene, cam);
    // nhãn chữ: chiếu điểm 3D ra màn hình, kẹp trong khung
    while (nhanEl.length < nhan.length) { const el = document.createElement('span'); lopNhan.append(el); nhanEl.push(el); }
    const daDat = []; nhanEl.forEach((el, j) => {
      const n = nhan[j]; if (!n) { el.className = ''; return; } if (el.textContent !== n[3]) el.textContent = n[3];
      vp.set(n[0], n[1], n[2]).applyMatrix4(g.matrixWorld).project(cam); const w = el.offsetWidth / 2, hh = el.offsetHeight, [tr, ph] = api.khung(W); let X0 = (vp.x + 1) / 2 * W, Y0 = (1 - vp.y) / 2 * H - (n[4].includes('t') && !n[4].includes('to') ? hh / 2 : 0);
      X0 = max(tr + w, min(ph - w, X0)); Y0 = max(hep ? 58 : 84, min(H - (hep ? 14 : 70), Y0)); for (const [x2, y2, w2] of daDat) if (Math.abs(x2 - X0) < w + w2 + 4 && Math.abs(y2 - Y0) < hh + 4) Y0 = y2 + (Y0 < y2 ? -1 : 1) * (hh + 5); daDat.push([X0, Y0, w]);
      el.style.transform = `translate(${X0 - w}px,${Y0 - hh / 2}px)`; el.className = 'hien ' + (n[4].includes('c') ? 'cam ' : '') + (n[4] === 'to' ? 'to' : ''); if (qua < .9 || Math.abs(vt.x - vtDang.x) > .04) el.className = n[4] === 'to' ? 'to' : '';
    });
    api.diem = qua < .9 ? null : daDat;
  }
  const api = {
    diem: null, khung: (w) => [8, w - 8],
    sang(ten, lai) { if ((ten === the && !lai) || !K[ten]) return; xong = !!lai; for (const k in cur) tu[k].set(cur[k]); the = ten; T0 = t; ban = true; vt.k = K[ten].so && W >= 860 ? .84 : 1; xoay = Math.atan2(sin(xoay), cos(xoay)); api.veChinh(); },
    lamLai() { if (the) api.sang(the, true); }, // người xem vừa chỉnh gì đó: khối đi thẳng tới thế mới, không diễn lại từ đầu
    veChinh() { vXoay = 0; const x0 = xoay, t0 = performance.now(); const b = (n) => { if (dangKeo) return; const p = emm((n - t0) / 700); xoay = x0 * (1 - p); ban = true; if (p < 1) requestAnimationFrame(b); }; if (x0) requestAnimationFrame(b); },
    tro(x, y, trong) { san2.x = x; san2.y = y; san2.trong = trong; },
    keo(dx) { dangKeo = true; vXoay = dx * .006; xoay += vXoay; ban = true; }, tha() { dangKeo = false; },
    // bấm vào thì tung các mảnh ra từ chỗ bấm
    tung() { if (giam) return; for (let i = 0; i < N; i++) { const a = i * 3, dx = cur.p[a] - tro.x, dy = cur.p[a + 1] - tro.y, kc = sqrt(dx * dx + dy * dy) + .6, l = 52 / (1 + kc * .5); van[a] += dx / kc * l; van[a + 1] += dy / kc * l + 4; van[a + 2] += (rd(i, 14) * 1.2 - .2) * l; } ban = true; rung = 1; },
    tuDau() { tu.s.fill(0); cur.s.fill(0); the = ''; },
    vt(v, ngay) { Object.assign(vt, v); if (ngay) Object.assign(vtDang, vt); }, veLai() { ban = true; }, giam(v) { giam = v; ban = true; }, get the() { return the; }, get xDang() { return vtDang.x; }, get coSo() { return !!K[the]?.so; }, dong: ve,
  };
  r.setAnimationLoop((ms) => { ve(ms); api.sau?.(); }); return api;
}
