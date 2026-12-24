// Chuyển động trang Về Hùng bản AI Automation. Không dùng thư viện.
// Một WebGL dùng chung uốn ảnh đã tách nền: đầu nhìn theo chuột, mắt liếc và chớp, tối đa bốn vùng lắc. Phần còn lại vẽ thêm bằng canvas.
// Mỗi cảnh kể một chuyện nhỏ rồi lặp lại; bấm hoặc chạm vào cảnh để xem lại ngay. Toạ độ tính theo ảnh trong assets/nhan-vat/ve-hung.
// Máy bật giảm chuyển động, không có WebGL, thì giữ nguyên bản tĩnh.
(() => {
const $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
const kep = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), em = (x) => { x = kep(x); return x * x * (3 - 2 * x); }, ra = (x) => 1 - (1 - kep(x)) ** 3;
const nay = (x) => { x = kep(x); return 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2; }; // tới nơi, quá đà chút rồi về
const doan = (s, a, b, vao = 0.3, het = 0.3) => Math.min(em((s - a) / vao), em((b - s) / het)); // hiện từ giây a tới giây b
const TAU = Math.PI * 2;

/* ---------- Đường đi ---------- */
function duong(ds) { // đường cong mượt qua các điểm, trả hàm lấy vị trí theo tỉ lệ quãng đường
  const p = []; for (let i = 0; i < ds.length - 1; i++) { const [a, b, c, d] = [ds[Math.max(0, i - 1)], ds[i], ds[i + 1], ds[Math.min(ds.length - 1, i + 2)]]; for (let k = 0; k < 12; k++) { const t = k / 12; p.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); } }
  p.push(ds.at(-1)); const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  return (x) => { const d = kep(x) * L.at(-1); let i = 1; while (i < L.length - 1 && L[i] < d) i++; const k = (d - L[i - 1]) / (L[i] - L[i - 1] || 1); return [0, 1].map((j) => p[i - 1][j] + (p[i][j] - p[i - 1][j]) * k); };
}
const ONG = { // ống trắng ở mô hình quy trình
  giay: duong([[592, 246], [598, 262], [622, 277], [670, 279], [725, 279], [752, 292], [764, 316], [763, 348], [752, 366], [736, 374]]),
  thu: duong([[928, 246], [920, 264], [895, 277], [850, 279], [800, 279], [775, 292], [765, 316], [763, 348], [752, 366], [736, 374]]),
  nguoi: duong([[820, 424], [736, 424]]),
  ra: duong([[638, 546], [650, 566], [680, 576], [725, 577], [752, 590], [766, 616], [766, 690], [758, 710], [735, 716], [711, 716]]),
};
const DAY = { // dây từ tủ máy chủ
  man: duong([[634, 262], [648, 288], [690, 303], [725, 325], [745, 370], [752, 470], [757, 560], [775, 615], [815, 648], [870, 656], [925, 637], [970, 590], [995, 515], [1010, 430], [1030, 367], [1070, 326], [1130, 314], [1175, 306], [1191, 288]]),
  khoa: duong([[634, 358], [652, 386], [700, 401], [728, 438], [740, 520], [750, 600], [775, 650], [820, 679], [880, 685], [950, 669], [1010, 622], [1045, 560], [1075, 512], [1120, 487], [1160, 480]]),
  mang: duong([[634, 452], [654, 478], [700, 492], [725, 530], [735, 600], [755, 660], [800, 706], [860, 727], [930, 725], [1000, 708], [1060, 688], [1110, 683], [1160, 696], [1190, 713]]),
};

/* ---------- Món vẽ thêm ---------- */
const bi = (c, [x, y], r, mau, a = 1) => { if (a <= 0) return; c.save(); c.globalAlpha = a; const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(0.35, mau); g.addColorStop(1, mau); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.restore(); };
const sang = (c, x, y, r, mau, a) => { if (a <= 0) return; c.save(); c.globalAlpha = a; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, mau); g.addColorStop(1, mau + '00'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.restore(); };
const tia = (c, x, y, r1, r2, k, mau, n = 8, day = 6) => { if (k <= 0 || k >= 1) return; c.save(); c.strokeStyle = mau; c.lineWidth = day; c.lineCap = 'round'; c.globalAlpha = 1 - em((k - 0.5) * 2); const a = r1 + (r2 - r1) * ra(k), b = r1 + (r2 - r1) * ra(k * 1.6); for (let i = 0; i < n; i++) { const g = i / n * TAU + 0.2; c.beginPath(); c.moveTo(x + Math.cos(g) * a, y + Math.sin(g) * a); c.lineTo(x + Math.cos(g) * b, y + Math.sin(g) * b); c.stroke(); } c.restore(); };
const bong = (c, x, y, k, duoi, ve) => { if (k <= 0) return; c.save(); c.translate(x + duoi * 46, y + 62); c.scale(k, k); c.translate(-duoi * 46, -62); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-68, -44, 136, 88, 40); c.fill(); c.beginPath(); c.moveTo(duoi * 14, 36); c.lineTo(duoi * 48, 66); c.lineTo(duoi * 46, 24); c.fill(); ve(); c.restore(); };
const o = (c, x, y, w, h) => { const m = c.getTransform(), X = Math.round(x * m.a + m.e), Y = Math.round(y * m.d + m.f); return [(X - m.e) / m.a, (Y - m.f) / m.d, (Math.round((x + w) * m.a + m.e) - X) / m.a, (Math.round((y + h) * m.d + m.f) - Y) / m.d]; }; // khớp mép vào điểm ảnh, khỏi hở vệt
// đổi một mảnh ảnh sang trạng thái "đã xong"
const doiManh = (c, m, [x, y, w, h], k) => { if (k <= 0 || !m) return; const v = o(c, x + 2, y + 2, w - 4, h - 4); c.save(); c.beginPath(); c.rect(...v); c.clip(); c.globalAlpha = k; c.globalCompositeOperation = 'destination-out'; c.fillRect(...v); c.globalCompositeOperation = 'lighter'; c.drawImage(m, x, y, w, h); c.restore(); };
const chep = (c, g, x, y, w, h, bo, dat) => { c.save(); dat(); c.beginPath(); c.roundRect(x, y, w, h, bo); c.clip(); c.drawImage(g.hinh, 0, 0); c.restore(); }; // vẽ lại một phần ảnh gốc ở chỗ khác

/* ---------- Các cảnh ----------
   dau: tâm x, y, bán kính x, y; co: gốc cổ; mat: từng mắt [x, y, độ nghiêng, nửa rộng, nửa cao], hai mắt đầu liếc theo chuột
   vung(t, s): tối đa bốn vùng [tâm x, y, bán kính x, y, gốc x, y, góc, dời x, dời y]; nhin(s): ép hướng nhìn; bam: giây nhảy tới khi bấm */
// tách bánh răng trắng ra khỏi khối đỏ để quay riêng; nen là miếng đỏ mép mờ che bánh răng cũ
function tachRang(hinh) {
  const [rang, nen] = [0, 1].map(() => { const v = document.createElement('canvas'); v.width = v.height = 140; const x = v.getContext('2d', { willReadFrequently: true }); x.drawImage(hinh, -526, -311); return v; });
  const x = rang.getContext('2d'), d = x.getImageData(0, 0, 140, 140), a = d.data; for (let i = 0; i < a.length; i += 4) { const X = (i / 4) % 140 - 70, Y = (i / 560 | 0) - 70; a[i + 3] = Math.hypot(X, Y) > 57 ? 0 : 255 * em((Math.min(a[i + 1], a[i + 2]) - 135) / 55); } x.putImageData(d, 0, 0);
  const y = nen.getContext('2d'), n = y.getImageData(0, 0, 140, 140), b = n.data, lay = (g) => { const p = ((Math.round(70 + Math.sin(g) * 62) * 140) + Math.round(70 + Math.cos(g) * 62)) * 4; return [b[p], b[p + 1], b[p + 2]]; }, M = Array.from({ length: 72 }, (_, i) => lay(i / 72 * TAU));
  for (let i = 0; i < b.length; i += 4) { const X = (i / 4) % 140 - 70, Y = (i / 560 | 0) - 70, k = Math.hypot(X, Y); let t = [0, 0, 0], tong = 0; M.forEach((m, j) => { const w = 1 / (20 + (Math.cos(j / 72 * TAU) * 62 - X) ** 2 + (Math.sin(j / 72 * TAU) * 62 - Y) ** 2); tong += w; m.forEach((v, q) => (t[q] += v * w)); }); t.forEach((v, q) => (b[i + q] = v / tong)); b[i + 3] = 255 * (1 - em((k - 60) / 4)); } y.putImageData(n, 0, 0);
  return { rang, nen };
}
const KD = { // khung mảnh "đã xong"
  a: [470, 435, 272, 168], d3: [1190, 505, 187, 175], g: [510, 350, 335, 198],
};
const CANH = {
  'mo-dau': { co: [135, 215], dau: [120, 105, 95, 120], mat: [[126, 138.5, -0.2, 13, 5], [179, 127, -0.2, 11, 5]], nhe: 0.45, vong: 10.5, bam: 4,
    vung: (t, s) => { const go = doan(s, 3.9, 4.6, 0.25, 0.3); return [[400, 395, 100, 75, 330, 375, Math.sin(t * 1.4) * 0.012, go * 7, 0], [588, 716, 165, 160, 588, 716, 0, 0, -Math.abs(Math.sin(kep((s - 6.1) / 0.5) * Math.PI)) * 13 - Math.abs(Math.sin(kep((s - 7.7) / 0.5) * Math.PI)) * 9]]; },
    ve(c, s, g, t) {
      const hut = em((s - 4.25) / 0.75) * (1 - em((s - 9.3) / 0.7)), k = hut > 0 ? 1 : 0;
      if (k) { doiManh(c, g.manh[0], KD.a, 1); if (hut < 1) { c.save(); c.beginPath(); c.rect(470, 447, 272, 170); c.clip(); const co = 1 - hut * 0.25; c.translate(600, 447 - hut * 172); c.scale(co, 1); c.translate(-600, -447); c.drawImage(g.manh[1], KD.a[0], KD.a[1], KD.a[2], KD.a[3]); c.restore(); } }
      // bánh răng: kẹt thì giật giật, thông thì quay
      const q = s < 4.6 || s > 9.6 ? Math.sin(t * 26) * 0.035 * (Math.sin(t * 2.1) > 0.1 ? 1 : 0) : (ra((s - 4.6) / 5) * 9);
      const rg = (g.rang ??= tachRang(g.hinh)); c.drawImage(rg.nen, 526, 311); c.save(); c.translate(596, 381); c.shadowColor = 'rgba(120,20,20,.35)'; c.shadowBlur = 5; c.shadowOffsetY = 4; c.rotate(q); c.drawImage(rg.rang, -70, -70); c.restore();
      const chay = (d, luc, giay, mau) => { const x = (s - luc) / giay; if (x > 0 && x < 1) bi(c, d(x), 9.5, mau, Math.min(em(x * 12), em((1 - x) * 12))); };
      for (const [d, l, gi, m] of [[ONG.giay, 0.2, 1.3, '#ffb800'], [ONG.thu, 0.9, 1.3, '#2340d9'], [ONG.nguoi, 1.9, 0.8, '#7a4be0'], [ONG.giay, 2.3, 1.3, '#ffb800'], [ONG.giay, 5, 1.1, '#ffb800'], [ONG.thu, 5.6, 1.1, '#2340d9'], [ONG.nguoi, 6.5, 0.7, '#7a4be0'], [ONG.giay, 7, 1.1, '#ffb800']]) chay(d, l, gi, m);
      for (const l of [5.0, 5.7, 6.6, 7.4, 8]) chay(ONG.ra, l, 1.15, '#17a673');
      // giấy kẹt chưa thông thì mỗi hạt tới là khối đỏ lóe nhẹ
      for (const l of [1.5, 2.2, 2.7, 3.6]) { const x = (s - l) / 0.5; if (x > 0 && x < 1) sang(c, 735, l === 2.7 ? 424 : 374, 46, '#ffffff', (1 - x) * 0.7); }
      tia(c, 588, 716, 128, 168, (s - 6.15) / 0.7, '#fff', 12, 7);
    } },
  'he-thong': { co: [300, 285], dau: [345, 125, 118, 150], mat: [[355, 180, 0.02, 16, 9], [410, 183, 0.02, 14, 9]], vong: 9, bam: 0.3,
    nhin: (s) => (s > 2.2 && s < 6.6 ? [0.9, s < 3.6 ? -0.2 : s < 5 ? 0.5 : 0.8] : [0.35, 0.5]),
    vung: (t, s) => [[505, 560, 95, 90, 400, 560, 0, doan(s, 0.2, 1.2, 0.35, 0.5) * 9, 0], [1272, 475, 160, 165, 1272, 575, Math.sin(kep((s - 4.4) / 0.9) * TAU * 1.5) * 0.06 * (1 - kep((s - 4.4) / 0.9)), 0, 0]],
    ve(c, s, g, t) {
      // đèn tủ máy: hàng dưới cùng sáng khi cắm dây, rồi các hàng nháy
      [218, 313, 408, 503].forEach((y, i) => [605, 621, 636].forEach((x, j) => { const nh = Math.sin(t * (5 + i * 1.7) + j * 2.1 + i) > 0.35 ? 0.75 : 0; sang(c, x, y, 13, '#c8ff9a', i === 3 ? Math.max(nh, doan(s, 0.55, 1.4, 0.1, 0.4)) : nh); }));
      const day = (d, luc, giay, mau) => { for (let i = 0; i < 3; i++) { const x = (s - luc - i * 0.16) / giay; if (x > 0 && x < 1) { sang(c, ...d(x), 40 - i * 6, '#ffffff', 0.8); bi(c, d(x), 12 - i * 2, mau, Math.min(em(x * 14), em((1 - x) * 14))); } } };
      day(DAY.man, 1, 1.6, '#fff1a8'); day(DAY.khoa, 2.6, 1.6, '#ffd0ca'); day(DAY.mang, 4.2, 1.5, '#c9ffe9');
      // màn hình hiện biểu đồ khi tín hiệu tới
      const k = Math.min(em((s - 2.6) / 0.9), em((8.8 - s) / 0.4)); if (k > 0) { c.save(); c.beginPath(); c.rect(1114, 72, 300, 183); c.clip(); c.globalAlpha = em(k * 3); c.fillStyle = '#ffffff14'; for (let i = 1; i < 4; i++) c.fillRect(1134, 72 + i * 45, 260, 2);
        [0.35, 0.55, 0.42, 0.7, 0.6, 0.9].forEach((h, i) => { const v = nay(k * 1.9 - i * 0.16) * h * 130 * (1 + Math.sin(t * 2 + i * 1.3) * 0.05); if (v > 0) { c.fillStyle = i === 5 ? '#ffc533' : '#7f9bff'; c.beginPath(); c.roundRect(1142 + i * 42, 236 - v, 28, v, 6); c.fill(); } }); c.restore(); }
      tia(c, 1272, 475, 108, 140, (s - 4.3) / 0.8, '#fff', 12, 7);
      for (let i = 0; i < 3; i++) { const v = doan(s, 5.75 + i * 0.2, 8.6, 0.25, 0.3); if (v > 0) { c.save(); c.globalAlpha = v * (0.6 + 0.4 * Math.sin(t * 4 - i)); c.strokeStyle = '#fff'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.arc(1318, 684, 28 + i * 25, -Math.PI * 0.72, -Math.PI * 0.28); c.stroke(); c.restore(); } }
      [1292, 1317, 1343].forEach((x, i) => sang(c, x, 736, 14, '#c8ff9a', s > 5.7 && Math.sin(t * 9 + i * 2) > 0 ? 0.9 : 0));
    } },
  'lap-lai': { co: [265, 285], dau: [245, 120, 110, 145], mat: [[232.5, 176, -0.08, 15, 7], [297, 158, -0.22, 14, 7.5]], nhe: 0.4, vong: 10, bam: 3.6,
    dap: (s) => [0.5, 1.5, 2.7].reduce((n, l, i) => { const x = (s - l) / (0.55 + i * 0.12); return n + (x > 0 && x < 1 ? Math.sin(x * Math.PI) ** 1.5 : 0); }, 0),
    nhin: (s) => (s < 3.9 ? [0.5, 0.7] : s < 8.8 ? [0.9, -0.7] : [0.2, 0.2]),
    vung(t, s) { const d = this.dap(s); return [[590, 330, 125, 175, 450, 300, 0, 0, d * 40 + Math.sin(t * 1.5) * 1.5]]; },
    ve(c, s, g, t) {
      const d = this.dap(s) * 40 + Math.sin(t * 1.5) * 1.5;
      c.save(); c.beginPath(); const v = o(c, 440, 434, 320, 110); c.rect(...v); c.clip(); c.clearRect(...v); c.drawImage(g.hinh, 0, 0); c.restore(); // mặt bàn không bị kéo theo tay
      if (d > 8) { c.save(); c.globalAlpha = d / 40 * 0.25; c.fillStyle = '#1b2150'; c.beginPath(); c.ellipse(588, 466, 40, 11, 0, 0, TAU); c.fill(); c.restore(); }
      chep(c, g, 555, 386, 62, 35, 13, () => c.translate(0, d));
      for (const l of [0.78, 1.8, 3.05]) { const x = (s - l) / 0.6; if (x > 0 && x < 1) { c.save(); c.globalAlpha = 1 - x; c.strokeStyle = '#2340d9'; c.lineWidth = 5; c.beginPath(); c.ellipse(586, 468, 38 + x * 46, 13 + x * 16, 0, 0, TAU); c.stroke(); c.restore(); } }
      const k = s < 8.9 ? nay((s - 4) / 0.55) * (s > 4 ? 1 : 0) : 1 - em((s - 8.9) / 0.35); if (k > 0 && g.manh[0]) { const y = 95 + Math.sin(t * 2) * 5; sang(c, 465, y - 20, 150 * k, '#fff3a0', 0.75 + Math.sin(t * 3) * 0.1); c.save(); c.translate(465, y + 70); c.scale(k, k); c.rotate(Math.sin(t * 1.8) * 0.05); c.drawImage(g.manh[0], -55, -168, 110, 168); c.restore(); tia(c, 465, y - 25, 86, 122, ((s - 4.3) / 1.1) % 1.6, '#fff', 10, 7); }
    } },
  hoi: { co: [260, 255], dau: [262, 105, 108, 140], mat: [[293, 146, -0.1, 12, 7.5], [339.5, 133, -0.15, 10, 7.5], [962, 133, 0.12, 9, 9.5], [1009, 142, 0.12, 12, 9]], vong: 8, bam: 0,
    nhin: (s) => (s > 4.6 && s < 6.8 ? [0.1, 1] : [0.8, 0]),
    vung: (t, s) => { const n = s < 4.4 ? 1 : 0.25, v = s > 4.5 && s < 7 ? em((s - 4.5) * 3) * em((7 - s) * 3) : 0.12; return [[765, 262, 115, 95, 850, 320, Math.sin(t * 3.4) * 0.09 * n, 0, Math.sin(t * 2.3) * 5 * n], [235, 440, 85, 80, 180, 470, 0, Math.sin(t * 13) * 5 * v, Math.sin(t * 19) * 2.5 * v], [1030, 135, 150, 165, 1015, 260, Math.sin(t * 1.9) * 0.03 * (0.4 + n), 0, 0]]; },
    ve(c, s) {
      bong(c, 455, 62, nay((s - 0.3) / 0.4) * (s > 0.3 ? 1 : 0) * em((2.4 - s) * 5), -1, () => { c.font = '700 62px Lexend, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#2340d9'; c.fillText('?', 0, 4); });
      bong(c, 815, 78, nay((s - 1.6) / 0.4) * (s > 1.6 ? 1 : 0) * em((5 - s) * 5), 1, () => [-32, 0, 32].forEach((x, i) => { c.fillStyle = '#e8503f'; c.beginPath(); c.arc(x, Math.min(0, Math.sin(s * 7 - i * 0.9)) * 12 + 4, 10, 0, TAU); c.fill(); }));
    } },
  chia: { co: [510, 235], dau: [525, 100, 98, 140], mat: [[478, 135.5, 0.14, 12, 5.5], [533, 146, 0.14, 13, 5.5]], vong: 7.6, bam: 0,
    nhin: (s) => { const i = Math.floor((s - 0.5) / 2.2); return s < 0.5 || i > 2 ? [-0.6, 0.4] : [[-1, 0.8], [0, 1], [1, 0.8]][i]; },
    nem: (s, i) => (s - 0.7 - i * 2.2) / 0.75, khay: [[204, 565], [512, 565], [822, 565]],
    vung(t, s) { const v = [[375, 215, 110, 125, 345, 320, Math.sin(t * 1.8) * 0.04 + this.khay.reduce((n, _, i) => n + doan(this.nem(s, i), -0.35, 0.35, 0.3, 0.3), 0) * -0.16, 0, 0]];
      this.khay.forEach(([x, y], i) => { const k = kep((this.nem(s, i) - 0.95) / 0.7); v.push([x, y - 32, 200, 80, x, 610, 0, 0, -Math.abs(Math.sin(k * TAU)) * 17 * (1 - k)]); }); return v; },
    ve(c, s, g) {
      c.save(); c.beginPath(); const v = o(c, 66, 612, 895, 45); c.rect(...v); c.clip(); c.clearRect(...v); c.drawImage(g.hinh, 0, 0); c.restore(); // thành khay phía trước đứng yên
      this.khay.forEach(([x, y], i) => { const k = this.nem(s, i), n = g.nhan[i];
        if (k > 0 && k < 1) { const px = 402 + (x - 402) * k, py = 200 + (y - 25 - 200) * k - Math.sin(k * Math.PI) * 130, z = 1.15 - k * 0.25; c.save(); c.translate(px, py); c.rotate(k * 5 * (x < 402 ? -1 : 1)); c.scale(z, z); c.shadowColor = '#1b215033'; c.shadowBlur = 12; const gr = c.createLinearGradient(-20, -22, 20, 22); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#ddd8d6'); c.fillStyle = gr; c.beginPath(); c.roundRect(-22, -22, 44, 44, 11); c.fill(); c.restore(); }
        if (n) { const h = kep((k - 0.95) / 0.8), len = Math.sin(h * Math.PI); n.style.transform = `translateY(${(-len * 5).toFixed(1)}px) scale(${(1 + len * 0.2).toFixed(3)})`; } });
    } },
  chinh: { co: [300, 320], dau: [330, 145, 122, 170], mat: [[327, 214, 0, 15, 6], [394, 211, -0.05, 12, 6]], nhe: 0.7, vong: 9, bam: 0.6,
    nhin: (s) => (s > 3.2 && s < 6.4 ? [0.9, 0.3] : [0.6, 0.8]),
    vung: (t, s) => { const v = doan(s, 0.7, 3, 0.3, 0.3), lech = s < 3 || s > 8.7; return [[640, 625, 190, 120, 708, 605, Math.sin((s - 0.7) * 6.5) * 0.12 * v, 0, 0], [1275, 590, 118, 118, 1295, 660, lech ? Math.sin(t * 5) * 0.03 + v * Math.sin(t * 21) * 0.02 : 0, 0, 0], [865, 345, 85, 60, 865, 380, 0, 0, Math.abs(Math.sin(kep((s - 3) / 0.5) * Math.PI)) * 9]]; },
    ve(c, s, g, t) {
      doiManh(c, g.manh[0], KD.d3, em((s - 3.05) / 0.25) * (1 - em((s - 8.4) / 0.3)));
      sang(c, 865, 342, 95, '#d9ffe9', doan(s, 3, 5, 0.2, 1) * 0.9); tia(c, 1262, 575, 95, 140, (s - 3.15) / 0.8, '#fff', 11, 7);
      for (let i = 0; i < 3; i++) { const k = ((t * 0.55 + i / 3) % 1), a = doan(s, 0.7, 3, 0.3, 0.5); if (a > 0) sang(c, 795 + i * 26, 372 - k * 90, 16 + k * 22, '#ffffff', Math.sin(k * Math.PI) * 0.8 * a); }
    } },
  xay: { co: [330, 325], dau: [355, 145, 125, 172], mat: [[331, 204.5, 0.1, 16, 6.5], [407, 216, 0.05, 15, 6.5]], nhe: 0.8, vong: 7, bam: 3,
    nhin: (s) => (s > 3 && s < 5.6 ? [1, 0.8] : [-0.1, 0.8]),
    vung: (t, s) => { const n = s < 3 || s > 5.8 ? 1 : 0, h = kep((s - 3.2) / 1.1); return [[290, 458, 125, 95, 200, 480, Math.sin(t * 5) * 0.03 * n, 0, (Math.max(0, Math.sin(t * 5)) * 13) * n], [782, 750, 205, 190, 782, 852, Math.sin(h * TAU * 2) * 0.05 * (1 - h), 0, -Math.abs(Math.sin(h * TAU)) * 26 * (1 - h)], [755, 532, 105, 125, 757, 615, Math.sin(t * 2.2) * 0.035, 0, 0], [955, 542, 105, 125, 955, 632, Math.sin(t * 1.9 + 2) * 0.04, 0, 0]]; },
    ve(c, s, g, t) { const len = doan(s, 3, 6.2, 0.4, 0.8); sang(c, 782, 690, 130 + len * 30, '#fffbd0', 0.3 + 0.12 * Math.sin(t * 2.4) + len * 0.2); tia(c, 782, 680, 105, 155, (s - 3.3) / 0.9, '#fff', 12, 7); } },
  moi: { co: [262, 262], dau: [265, 110, 110, 148], mat: [[241, 145, 0.04, 15, 5.5], [307, 148, 0.02, 14, 5.5]], vong: 10, bam: 3.4,
    vung: (t, s) => { const v = s < 2.6 || s > 7 ? 1 : 0.3, r = doan(s, 2.6, 3.9, 0.5, 0.1); return [[600, 292, 130, 82, 520, 325, Math.sin(t * 2.6) * 0.07 * v, 0, 0], [680, 440, 172, 118, 680, 520, Math.sin(t * 24) * 0.022 * r, 0, 0], [1180, 500, 300, 420, 1100, 860, Math.sin(kep((s - 5.4) / 1.2) * TAU) * 0.012, 0, 0]]; },
    ve(c, s, g, t) {
      doiManh(c, g.manh[0], KD.g, em((s - 3.7) / 0.35) * (1 - em((s - 9.4) / 0.4)));
      tia(c, 678, 470, 120, 172, (s - 3.75) / 0.9, '#fff', 14, 7);
      for (const x of [494, 855]) for (let i = 0; i < 2; i++) { const k = (t * 0.32 + i / 2 + x / 700) % 1; c.save(); c.globalAlpha = Math.sin(k * Math.PI) * 0.5; c.strokeStyle = '#fff'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); for (let j = 0; j <= 10; j++) { const y = 422 - k * 46 - j * 4.2, X = x - 10 + i * 20 + Math.sin(j * 0.45 + t * 2) * 5; j ? c.lineTo(X, y) : c.moveTo(X, y); } c.stroke(); c.restore(); }
    } },
};

/* ---------- Shader ---------- */
const FRAG = `precision highp float;varying vec2 v;uniform sampler2D anh;uniform vec2 KT,co,nhin,mat;uniform vec4 dau,M[4],V[4];uniform vec2 G[4];uniform vec3 L[4];uniform float C[4];uniform float chop,tho,nhe;
vec4 lay(vec2 p){vec2 q=p/KT;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return vec4(0.);return texture2D(anh,q);}
vec2 lac(vec2 p,vec4 o,vec2 g,vec3 l){float m=1.-smoothstep(.55,1.,length((p-o.xy)/o.zw));float a=-l.x*m;vec2 q=p-g-l.yz*m;return g+vec2(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a));}
void mi(inout vec4 c,vec2 p,vec4 e,float cao){if(e.w<1.||chop<.01)return;vec2 q=p-e.xy;q.y-=q.x*e.z;float u=q.x/(e.w*1.2);if(abs(u)>1.)return;float k=1.-u*u,tr=-(cao+1.5)*k,d=(cao-.5)*k,b=mix(tr,d,chop);
float t=smoothstep(0.,1.,q.y-tr+.5)*(1.-smoothstep(b-.5,b+.5,q.y));vec3 da=lay(vec2(p.x,e.y+cao+6.+q.x*e.z)).rgb;c.rgb=mix(c.rgb,da*.97,t);c.rgb=mix(c.rgb,vec3(.13,.08,.07),(1.-smoothstep(.6,1.6,abs(q.y-b)))*smoothstep(.1,.5,chop)*smoothstep(0.,.3,k)*.9);}
void main(){vec2 p=v*KT;for(int i=0;i<4;i++)if(V[i].z>0.)p=lac(p,V[i],G[i],L[i]);
p.y+=tho*2.5*(1.-smoothstep(.3,1.,length((p-vec2(co.x,co.y+100.))/vec2(200.,190.))));
float m=(1.-smoothstep(.95,1.5,length((p-dau.xy)/dau.zw)))*(1.-smoothstep(co.y-25.,co.y+45.,p.y));
float a=-nhin.x*.045*m*nhe;vec2 q=p-co;p=co+vec2(q.x*cos(a)+q.y*sin(a),-q.x*sin(a)+q.y*cos(a));
vec2 r=(p-dau.xy)/dau.zw;p-=nhin*vec2(15.,9.)*nhe*(.25*m+max(0.,1.-dot(r,r))*m);
vec2 s=p;for(int i=0;i<2;i++){vec2 d=(p-M[i].xy)/vec2(M[i].w*.75,C[i]);s-=mat*vec2(3.4,1.1)*exp(-dot(d,d));}
vec4 c=lay(s);for(int i=0;i<4;i++)mi(c,p,M[i],C[i]);gl_FragColor=c;}`;

const LE = 60; // canvas nở thêm mỗi phía (đơn vị ảnh) để món vẽ thêm không bị cắt
const tai = (src) => new Promise((ok, sai) => { const i = new Image(); i.onload = () => ok(i); i.onerror = sai; i.src = src; });
function nhanVat() {
  const man = document.createElement('canvas'), gl = man.getContext('webgl', { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true }); if (!gl) return;
  const bien = (l, s) => { const x = gl.createShader(l); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const ct = gl.createProgram(); gl.attachShader(ct, bien(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0.,1.);}')); gl.attachShader(ct, bien(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(ct); gl.useProgram(ct);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); const ap = gl.getAttribLocation(ct, 'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const vt = {}, u = (n, ...a) => gl['uniform' + a.length + 'f']((vt[n] ??= gl.getUniformLocation(ct, n)), ...a);
  const chuot = { x: 0, y: 0, luc: -99 }; let gio = 0, dung = false;
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') { chuot.x = e.clientX; chuot.y = e.clientY; chuot.luc = gio; } }, { passive: true });
  const ds = $$('[data-canh]').filter((el) => CANH[el.dataset.canh]).map((el) => { const g = Object.assign(Object.create(CANH[el.dataset.canh]), { el, anh: $('img', el), nhan: $$('.nhan', el), manh: [], cv: document.createElement('canvas'), s: 0, t: Math.random() * 9, nx: 0, ny: 0, mx: 0, my: 0, chopLuc: 1 + Math.random() * 3, hien: false }); g.cx = g.cv.getContext('2d'); g.cv.setAttribute('aria-hidden', 'true'); return g; });
  const nap = async (g) => { if (g.nap) return; g.nap = true; const manh = (g.el.dataset.manh ?? '').split(' ').filter(Boolean);
    try { [g.hinh, ...g.manh] = await Promise.all([tai(g.anh.src), ...manh.map(tai)]); g.W = g.hinh.naturalWidth; g.H = g.hinh.naturalHeight;
      g.tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, g.tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, g.hinh); } catch { return; }
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    g.cv.style.cssText = `left:${-LE / g.W * 100}%;top:${-LE / g.H * 100}%;width:${(1 + 2 * LE / g.W) * 100}%;height:${(1 + 2 * LE / g.H) * 100}%`;
    g.san = true; g.s = 0; buoc(g, 0.001); g.anh.after(g.cv); g.el.classList.add('song'); };
  const gan = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && nap(ds.find((g) => g.el === e.target))), { rootMargin: '600px' });
  const thay = new IntersectionObserver((es) => es.forEach((e) => { const g = ds.find((x) => x.el === e.target); if (e.isIntersecting && !g.hien) g.s = 0; g.hien = e.isIntersecting; }), { threshold: 0.2 });
  ds.forEach((g) => { gan.observe(g.el); thay.observe(g.el); g.el.addEventListener('click', () => (g.s = g.bam)); });
  function buoc(g, dt) {
    const w = Math.min(g.W, Math.round(g.anh.clientWidth * Math.min(devicePixelRatio, 2))), h = Math.round(w * g.H / g.W); if (!w) return; const z = w / g.W, cw = Math.round(w + 2 * LE * z), ch0 = Math.round(h + 2 * LE * z);
    if (g.cv.width !== cw || g.cv.height !== ch0) { g.cv.width = cw; g.cv.height = ch0; } if (man.width !== w || man.height !== h) { man.width = w; man.height = h; }
    g.t += dt; g.s += dt; if (g.s > g.vong) g.s = 0;
    const r = g.anh.getBoundingClientRect(), theo = gio - chuot.luc < 2.5, ep = g.nhin?.(g.s) ?? [Math.sin(g.t * 0.7) * 0.25, 0], k = (n) => 1 - Math.exp(-n * dt);
    const lx = theo ? kep((chuot.x - r.left - g.dau[0] / g.W * r.width) / (innerWidth * 0.4), -1, 1) : ep[0], ly = theo ? kep((chuot.y - r.top - g.dau[1] / g.H * r.height) / (innerHeight * 0.5), -1, 1) : ep[1];
    g.nx += (lx - g.nx) * k(5); g.ny += (ly - g.ny) * k(5); g.mx += (lx - g.mx) * k(14); g.my += (ly - g.my) * k(14);
    const c = g.t - g.chopLuc; let ch = c < 0 ? 0 : c < 0.07 ? c / 0.07 : c < 0.11 ? 1 : c < 0.23 ? 1 - (c - 0.11) / 0.12 : 0; if (c > 0.23) g.chopLuc = g.t + 2.2 + Math.random() * 3; if (g.epChop !== undefined) ch = g.epChop;
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindTexture(gl.TEXTURE_2D, g.tx);
    u('KT', g.W, g.H); u('dau', ...g.dau); u('co', ...g.co); u('nhin', g.nx, g.ny); u('mat', g.mx, g.my); u('chop', ch); u('tho', Math.sin(g.t * 1.7) * 0.5 + 0.5); u('nhe', g.nhe ?? 1);
    const V = g.vung(g.t, g.s); for (let i = 0; i < 4; i++) { const a = V[i] ?? [0, 0, 0, 0, 0, 0, 0, 0, 0], m = g.mat[i] ?? [0, 0, 0, 0, 1]; u(`V[${i}]`, ...a.slice(0, 4)); u(`G[${i}]`, a[4], a[5]); u(`L[${i}]`, a[6], a[7], a[8]); u(`M[${i}]`, ...m.slice(0, 3), m[3] || 0.001); u(`C[${i}]`, m[4]); }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    g.cx.setTransform(1, 0, 0, 1, 0, 0); g.cx.clearRect(0, 0, cw, ch0); g.cx.setTransform(z, 0, 0, z, LE * z, LE * z); g.cx.drawImage(man, 0, 0, g.W, g.H); g.ve(g.cx, g.s, g, g.t);
  }
  let truoc = performance.now();
  (function lap(n) { const dt = kep((n - truoc) / 1000, 0, 0.05); truoc = n; if (!dung) { gio += dt; for (const g of ds) if (g.san && g.hien) buoc(g, dt); } requestAnimationFrame(lap); })(truoc);
  // Chỉ dùng khi chụp kiểm tra trên máy: đặt một cảnh vào đúng giây cần xem
  if (import.meta.env.DEV) window.__vh = { ten: Object.keys(CANH), async xem(ten, s, x, y, chop) { dung = true; const g = ds.find((d) => d.el.dataset.canh === ten); await nap(g); for (let i = 0; i < 100 && !g.san; i++) await new Promise((r) => setTimeout(r, 50)); const n = x === undefined ? g.nhin?.(s) ?? [0, 0] : [x, y]; Object.assign(g, { nx: n[0], ny: n[1], mx: n[0], my: n[1], s, epChop: chop, t: 3 + s }); chuot.luc = -99; buoc(g, 0); return g.san; } };
}

/* ---------- Hình trong trang ---------- */
const khiThay = (el, f, nguong = 0.4) => { if (!el) return; const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); f(); } }, { threshold: nguong }); o.observe(el); };
const chay = (giay, f) => { const d = performance.now(); (function l(n) { const k = kep((n - d) / giay / 1000); f(k); if (k < 1) requestAnimationFrame(l); })(d); };
const BAT = 'cubic-bezier(.2,1.4,.4,1)', EM = 'cubic-bezier(.2,.8,.2,1)';
function ongBuoc() { // ống nối chạy tới đâu, khối số bật lên tới đó
  const doc = matchMedia('(max-width:800px)').matches, bat = (e, tre) => e.animate([{ scale: 0, rotate: '-25deg' }, { scale: 1, rotate: '0deg' }], { duration: 480, delay: tre, fill: 'backwards', easing: BAT });
  const ong = (li, tre, giay) => li.animate([{ clipPath: doc ? 'inset(0 0 100% 0)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: giay, delay: tre, fill: 'backwards', easing: 'linear', pseudoElement: '::before' });
  const li = $$('.buoc li'); if (doc) li.forEach((l) => khiThay(l, () => { bat($('.o', l), 0); ong(l, 250, 900); }, 0.3)); else khiThay($('.buoc'), () => li.forEach((l, i) => { bat($('.o', l), i * 700); ong(l, i ? 350 + (i - 1) * 700 : 0, i === 1 ? 700 : 350); }), 0.5);
  khiThay($('.chot'), () => { bat($('.chot .o'), 150); const v = $('.chot path'); v.style.strokeDasharray = 40; v.animate([{ strokeDashoffset: 40 }, { strokeDashoffset: 0 }], { duration: 450, delay: 500, fill: 'backwards', easing: EM }); }, 0.6);
}
function manHinh() { // màn hình trồi lên khi cuộn tới, bốn màn có chuyện riêng
  $$('.luoi li').forEach((l, i) => khiThay($('.tam', l), () => { $('.man', l).animate([{ transform: 'translateY(70%)' }, { transform: 'none' }], { duration: 750, delay: innerWidth > 800 ? (i % 3) * 110 : 0, fill: 'backwards', easing: EM }); }, 0.3));
  khiThay($('.bd'), () => { const v = $$('.vong i').map((e) => [e, $('b', e), parseInt(e.style.getPropertyValue('--v'))]); chay(1.5, (k) => v.forEach(([e, b, n]) => { const x = Math.round(ra(k) * n); e.style.setProperty('--v', x + '%'); b.textContent = x + '%'; }));
    const loi = $('.bd em:last-child', $('.bd').lastElementChild), dat = (s, m) => { loi.textContent = s; loi.style.setProperty('--c', m); loi.animate([{ scale: 1.25 }, { scale: 1 }], { duration: 350, easing: BAT }); }; let i = 0; setInterval(() => { const [s, m] = [['Đang khởi động', '#ffde83'], ['Hoạt động', '#87e7dc'], ['Hoạt động', '#87e7dc'], ['Gặp lỗi', '#ff928b']][i++ % 4]; if (loi.textContent !== s) dat(s, m); }, 1900); });
  khiThay($('.dv'), () => { const tl = $('.dv .tl'), kim = document.createElement('b'); kim.className = 'kim'; tl.append(kim); kim.animate([{ left: '6%' }, { left: '94%' }], { duration: 6000, iterations: Infinity, easing: 'linear' });
    // kim chạy tới khúc nào thì slide đổi sang trang đó; khúc vàng là đoạn cần kiểm tra nên nháy
    const d = $$('.tl div:first-child i', tl.parentElement), tong = 9.4, moc = [0, 3 / tong, 5 / tong, 6.4 / tong].map((x) => x * 6000), sl = $$('.dv .sl i');
    const RONG = [['62%', '100%', '84%', '92%'], ['48%', '76%', '96%', '58%'], ['70%', '90%', '64%', '80%'], ['55%', '96%', '88%', '46%']]; const batDau = performance.now(); let cu = -1;
    sl.forEach((e) => (e.style.transition = 'width .35s ' + EM)); setInterval(() => { const x = (performance.now() - batDau) % 6000, i = moc.findLastIndex((m) => x >= m); if (i === cu) return; cu = i; sl.forEach((e, j) => (e.style.width = RONG[i][j])); d[i]?.animate([{ filter: 'brightness(1.5)', transform: 'scaleY(1.35)' }, { filter: 'none', transform: 'none' }], { duration: i === 2 ? 900 : 450, easing: EM }); }, 80); });
}
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) for (const f of [nhanVat, ongBuoc, manHinh]) try { f(); } catch (e) { console.warn('Bỏ qua một chuyển động:', e); }
})();
