// Trang Từ slide tới video: nội dung minh họa trong trang và chuyển động. Không dùng thư viện.
// Bộ máy WebGL uốn ảnh cùng gốc với dashboard.js, thêm `xep` (cảnh tự xếp lớp) và `sua` (sửa ảnh trước khi uốn). Toạ độ tính theo ảnh trong assets/nhan-vat/slide-video.
// Máy bật giảm chuyển động hoặc không có WebGL thì giữ nguyên bản tĩnh.
import giangVien from '../assets/nhan-vat/slide-video/giang-vien.webp?url';
import hDay from '../assets/nhan-vat/slide-video/h-day.webp?url';
import hBuoc from '../assets/nhan-vat/slide-video/h-buoc.webp?url';
import hTot from '../assets/nhan-vat/slide-video/h-tot.webp?url';

/* ---------- Nội dung minh họa trong trang ---------- */
const $=s=>document.querySelector(s),HINH=(k)=>`<svg class="hinh" style="${k}" viewBox="0 0 130 100" preserveAspectRatio="none"><use href="#hinh"/></svg>`
// Bốn kiểu hỏng, tấm nào cũng được công cụ báo xong
const HONG=[['Chữ lệch khỏi khung','<h3>Khái niệm</h3><p style="border:.7cqw solid #0c6b40;width:52cqw;height:22cqw;padding:3cqw;white-space:nowrap">Đọc kỹ phần định nghĩa trước<br>Ghi lại những từ khóa chính<br>So sánh với bài hôm trước<br>Tự lấy thêm một ví dụ khác</p>'],
['Hình ảnh bị kéo méo','<h3>Hình minh họa</h3>'+HINH('width:88cqw;height:17cqw;left:6cqw;bottom:12cqw')],
['Hình đè lên chữ','<h3>Ví dụ</h3><ul><li>Đọc kỹ đề bài</li><li>Tìm dữ kiện đã cho</li><li>Áp dụng công thức</li></ul>'+HINH('width:42cqw;left:24cqw;top:13cqw')],
['Các đoạn văn chồng lên nhau','<h3>Tóm tắt</h3><p>Bài học gồm phần lý thuyết và phần bài tập áp dụng.</p><p style="margin:-10.5cqw 0 0 2cqw">Ôn lại công thức trước khi làm bài tập ở cuối chương.</p><p style="margin:-10cqw 0 0 1cqw">Chuẩn bị câu hỏi cho buổi học tiếp theo của lớp.</p>']]
$('#loi4').innerHTML=HONG.map(([t,h])=>`<figure><div class="sl" aria-hidden="true"><div>${h}</div></div><div class="xong"><svg viewBox="0 0 20 20" aria-hidden="true"><use href="#tick"/></svg>Hoàn thành, 0 lỗi</div><figcaption>${t}</figcaption></figure>`).join('')
// Lời giảng khớp với slide
const KHOP=[['00:12','Bài học hôm nay gồm hai phần, <mark>lý thuyết</mark> và <mark>bài tập</mark>.','Nội dung bài học',['<mark>Lý thuyết</mark>','<mark>Bài tập</mark>']],
['08:47','Ở phần lý thuyết, các em cần nắm được <mark>khái niệm</mark> và <mark>công thức</mark>.','Phần 1: Lý thuyết',['<mark>Khái niệm</mark>','<mark>Công thức</mark>']],
['41:33','Giờ mình sang bài tập. Các em <mark>đọc kỹ đề</mark> rồi <mark>áp dụng công thức</mark>.','Phần 2: Bài tập',['<mark>Đọc kỹ đề</mark>','<mark>Áp dụng công thức</mark>']]]
$('#loi-giang').innerHTML=KHOP.map(k=>`<li><button><time>${k[0]}</time><span>${k[1]}</span></button></li>`).join('')
const cau=[...document.querySelectorAll('#loi-giang button')],mo=i=>{cau.forEach((b,k)=>b.setAttribute('aria-pressed',k==i));$('#man-khop').innerHTML=`<div class="sl"><div class="co"><h3>${KHOP[i][2]}</h3><ul>${KHOP[i][3].map(x=>`<li>${x}</li>`).join('')}</ul></div><img class="gv" src="${giangVien}" alt=""></div>`}
cau.forEach((b,i)=>b.onclick=()=>mo(i));mo(1)
// Timeline: [độ dài, màu]
const SL=[[5,'xanh'],[8,'xanh'],[6,'vang'],[9,'xanh'],[4,'hg'],[7,'xanh'],[8,'xanh'],[5,'vang'],[6,'xanh'],[4,'hg'],[9,'xanh'],[7,'xanh']]
$('#lop-sl').innerHTML=SL.map(([w,c],i)=>`<div class="${c}" style="--w:${w}">${w>4?'Slide ':''}${i+1}</div>`).join('')
$('#lop-gv').innerHTML=[[21,''],[3,'cam'],[24,''],[4,'cam'],[26,'']].map(([w,c])=>`<div class="${c}" style="--w:${w}"></div>`).join('')
let s='';for(let x=2;x<600;x+=4){const a=3+15*Math.abs(Math.sin(x*.31)*Math.sin(x*.047+1)*Math.cos(x*.013));s+=`M${x} ${22-a}V${22+a}`}$('#song').setAttribute('d',s)
const mau=[...document.querySelectorAll('.chu4 button')];mau.forEach(b=>b.onclick=()=>{const bat=b.getAttribute('aria-pressed')!='true';mau.forEach(x=>x.setAttribute('aria-pressed',x==b&&bat));bat?$('#tl').dataset.xem=b.dataset.m:delete $('#tl').dataset.xem});

/* ---------- Chuyển động ---------- */
(() => {
const $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
const kep = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), em = (x) => { x = kep(x); return x * x * (3 - 2 * x); }, ra = (x) => 1 - (1 - kep(x)) ** 3;
const nay = (x) => { x = kep(x); return 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2; }; // tới nơi, quá đà chút rồi về
const doan = (s, a, b, vao = 0.3, het = 0.3) => Math.min(em((s - a) / vao), em((b - s) / het)); // hiện từ giây a tới giây b
const TAU = Math.PI * 2;

/* ---------- Món vẽ thêm ---------- */
const sang = (c, x, y, r, mau, a) => { if (a <= 0) return; c.save(); c.globalAlpha = a; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, mau); g.addColorStop(1, mau + '00'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.restore(); };
const tia = (c, x, y, r1, r2, k, mau, n = 8, day = 6) => { if (k <= 0 || k >= 1) return; c.save(); c.strokeStyle = mau; c.lineWidth = day; c.lineCap = 'round'; c.globalAlpha = 1 - em((k - 0.5) * 2); const a = r1 + (r2 - r1) * ra(k), b = r1 + (r2 - r1) * ra(k * 1.6); for (let i = 0; i < n; i++) { const g = i / n * TAU + 0.2; c.beginPath(); c.moveTo(x + Math.cos(g) * a, y + Math.sin(g) * a); c.lineTo(x + Math.cos(g) * b, y + Math.sin(g) * b); c.stroke(); } c.restore(); };
const bong = (c, x, y, k, duoi, ve) => { if (k <= 0) return; c.save(); c.translate(x + duoi * 46, y + 62); c.scale(k, k); c.translate(-duoi * 46, -62); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-68, -44, 136, 88, 40); c.fill(); c.beginPath(); c.moveTo(duoi * 14, 36); c.lineTo(duoi * 48, 66); c.lineTo(duoi * 46, 24); c.fill(); ve(); c.restore(); };
const tich = (c, x, y, z, mau, day, k = 1) => { if (k <= 0) return; c.save(); c.strokeStyle = mau; c.lineWidth = day; c.lineCap = c.lineJoin = 'round'; c.setLineDash([z * 3.4 * k, 999]); c.beginPath(); c.moveTo(x - z, y); c.lineTo(x - z * 0.3, y + z * 0.7); c.lineTo(x + z, y - z * 0.7); c.stroke(); c.restore(); };
const khoi = (c, x, y, w, h, bo, mau) => { if (w <= 0 || h <= 0) return; c.fillStyle = mau; c.beginPath(); c.roundRect(x, y, w, h, Math.min(bo, w / 2, h / 2)); c.fill(); };

/* ---------- Các cảnh ----------
   dau: tâm x, y, bán kính x, y; co: gốc cổ; mat: từng mắt [x, y, độ nghiêng, nửa rộng, nửa cao], hai mắt đầu liếc theo chuột
   vung(t, s): tối đa bốn vùng [tâm x, y, bán kính x, y, gốc x, y, góc, dời x, dời y]; nhin(s): ép hướng nhìn; bam: giây nhảy tới khi bấm
   xep: tự xếp các phần của ảnh thay vì vẽ nguyên tấm */
const cong = ([a, b], [x, y], cao, k) => [a + (x - a) * k, b + (y - b) * k - Math.sin(k * Math.PI) * cao]; // bay vòng cung
const CHAM = 0.9, XONG = 2.4, TOT = 2.75, DI = 4.4, DOI = 4.95; // giây Hùng bắt đầu đẩy, đẩy xong, giơ ngón cái, đi ra, giảng viên được dời vào chỗ
// Một nhịp đẩy: [giây sau khi chạm, tay còn cách chỗ dừng, dáng]. Quãng đường khớp với chân trụ lùi dần trong ảnh nên bàn chân không trượt
const DAY = [[0, 755, 2], [0.3, 540, 3], [0.52, 432, 0], [0.72, 365, 1], [0.92, 262, 2], [1.18, 92, 3], [1.46, 0, 0]];
const doDay = (t) => { if (t <= 0) return DAY[0][1]; for (let i = 1; i < DAY.length; i++) if (t < DAY[i][0]) { const [a, b] = [DAY[i - 1], DAY[i]], h = b[0] - a[0], k = (t - a[0]) / h, doc = (n) => (n < 1 || n > DAY.length - 2 ? 0 : (DAY[n + 1][1] - DAY[n - 1][1]) / (DAY[n + 1][0] - DAY[n - 1][0]) * h); return (1 + 2 * k) * (1 - k) ** 2 * a[1] + k * (1 - k) ** 2 * doc(i - 1) + k * k * (3 - 2 * k) * b[1] + k * k * (k - 1) * doc(i); } return 0; };
const dangDay = (t) => { let i = 0; while (i < DAY.length - 1 && t > (DAY[i][0] + DAY[i + 1][0]) / 2) i++; return DAY[i][2]; };
const dangBuoc = (d) => { const n = Math.floor(d / 377), p = d - n * 377; return ((((n % 2) + 2) % 2) * 4 + [21, 107, 221, 324, 999].findIndex((m) => p < m)) % 8; }; // tám dáng, đổi theo quãng đường đã đi; một bước dài 377
const DANG = { day: [0, 417, 496, 5, 1.42], buoc: [1, 421, 686, 221, 1.2], tot: [2, 423, 964, 207, 0.87] }; // dải ô từ tach-nen-buoc.mjs: [thứ tự trong manh, rộng, cao, điểm neo, phóng]
const dang = (c, g, ten, o, x, sx = 1, sy = 1, nga = 0) => { const [m, w, h, neo, z] = DANG[ten], y = 890; // vẽ một dáng, neo ở x, chân chạm đất ở y
  c.save(); c.translate(x + (ten === 'day' ? 265 : 0), y); c.scale(1, 0.07); sang(c, 0, 0, ten === 'day' ? 330 : 210, '#1b2150', 0.28); c.restore();
  c.save(); c.translate(x, y); c.rotate(nga); c.scale(sx * z, sy * z); c.drawImage(g.manh[m], o * w, 0, w, h, -neo, 4 - h, w, h); c.restore(); };
const O = [90, 130, 80, 120, 100, 100]; // bề rộng sáu tấm slide trên timeline
const xepO = (() => { let x = 585; return O.map((w) => { const r = [x, w]; x += w + 6; return r; }); })();
const giay = (c, x, y, w, h, goc, mau, k = 1) => { c.save(); c.translate(x, y); c.rotate(goc); khoi(c, -w / 2, -h / 2, w, h, 5, '#fff'); if (k > 0) { c.globalAlpha *= k; khoi(c, -w * 0.4, -h * 0.34, w * 0.42, h * 0.14, 3, mau); for (let i = 0; i < 3; i++) khoi(c, -w * 0.4, -h * 0.08 + i * h * 0.17, w * [0.78, 0.7, 0.5][i], h * 0.08, 2, '#c9cde6'); } c.restore(); };
const THE = [[493, 558], [712, 558], [726, 612], [474, 612]], KHAY = [258, 520], CHONG = [1048, 498], BAN = [600, 585];
const theGiay = (c, [x, y], z, dau, k) => { c.save(); c.translate(x, y); c.scale(z, z); c.translate(-BAN[0], -BAN[1]); c.fillStyle = '#fff'; c.strokeStyle = '#fff'; c.lineWidth = 6; c.lineJoin = 'round'; c.beginPath(); THE.forEach((p) => c.lineTo(...p)); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = '#1b215018'; c.lineWidth = 1.5; c.stroke();
  if (dau) { c.translate(586, 586); c.scale(1, 0.55); c.globalAlpha = k; const m = dau === 'dat' ? '#17a673' : '#e5484d'; c.strokeStyle = m; c.lineWidth = 7; c.beginPath(); c.arc(0, 0, 38, 0, TAU); c.stroke(); if (dau === 'dat') tich(c, 0, 0, 18, m, 9); else { c.lineCap = 'round'; c.lineWidth = 9; c.beginPath(); c.moveTo(-13, -13); c.lineTo(13, 13); c.moveTo(13, -13); c.lineTo(-13, 13); c.stroke(); } } c.restore(); };
const CANH = {
  // giảng viên đứng đè lên chữ; Hùng đẩy khung chữ lùi một nhịp là hết che, giơ ngón cái rồi đi ra, giảng viên được dời vào giữa phần ba bên phải. Chạy một lần, bấm để xem lại
  'sv-mo': { manh: [hDay, hBuoc, hTot], co: [1268, 235], dau: [1266, 165, 80, 95], mat: [[1241, 170, 0, 11, 7.5], [1285, 171, 0, 13, 8]], nhe: 0.45, vong: 1e9, bam: 0,
    nhin: (s) => (s < CHAM + 0.4 ? [-0.2, 0] : s < DI + 0.3 ? [-0.8, 0.1] : s < DI + 1.1 ? [0.9, 0] : [-0.3 + 0.5 * Math.sin(s * 0.5), 0]),
    vung: (t) => [[1034, 312, 115, 85, 1162, 360, Math.sin(t * 2.1) * 0.09 + Math.sin(t * 3.7) * 0.04, 0, 0], [1264, 218, 30, 22, 1264, 218, 0, 0, Math.max(0, Math.sin(t * 9) * Math.sin(t * 2.3)) * 3], [1260, 385, 85, 55, 1362, 400, Math.sin(t * 2.6 + 1) * 0.07, 0, 0]],
    xep(c, man, s, g) {
      const x = doDay(s - CHAM), quay = 0.12, dx = 222 * (1 - em((s - DOI) / 0.75)); // dx: giảng viên lúc đầu đứng sát mép phải
      if (s >= CHAM && s < TOT) dang(c, g, 'day', dangDay(s - CHAM), 837 + x);
      else if (s >= TOT && s < DI) dang(c, g, 'tot', 0, 1016, 1 - 0.5 * em((s - DI + quay) / quay), 0.9 + 0.1 * nay((s - TOT) / 0.4));
      else if (s >= DI && s < DI + 1.6) { const d = (s - DI) * 620; dang(c, g, 'buoc', dangBuoc(d + 160), 1016 + d, -(0.5 + 0.5 * em((s - DI) / quay))); }
      c.drawImage(man, dx, 0, g.W, g.H); // giảng viên luôn đứng trước Hùng, để không trông như Hùng đẩy vào người
      const k = doan(s, DOI - 0.25, DOI + 1.15, 0.2, 0.3);
      if (k > 0) { c.save(); c.globalAlpha = k; c.strokeStyle = '#8b93c4'; c.fillStyle = '#fff'; c.lineWidth = 3.3; c.strokeRect(958 + dx, 62, 456, 838); for (const a of [958, 1414]) for (const b of [62, 900]) { c.beginPath(); c.arc(a + dx, b, 9, 0, TAU); c.fill(); c.stroke(); } c.restore(); } // khung chọn, giống khung chữ
      g.chu ??= $('.chu', g.el); g.chu.style.right = `${100 - (837 + x) / g.W * 100}%`; // mép khung chữ đi theo tay Hùng
      const y = s > DI + 1.8 ? Math.floor((s - DI - 1.8) / 2) % 2 : -1; if (y !== g.y) { g.y = y; $$('li', g.chu).forEach((l, i) => l.classList.toggle('noi', i === y)); }
    },
    ve(c, s) { tia(c, 896, 272, 62, 98, (s - TOT - 0.3) / 0.7, '#ffc52e', 10, 7); } },
  // từng tờ slide phải tự tay kéo từ chồng vào timeline
  'sv-tay': { co: [350, 300], dau: [385, 150, 120, 150], mat: [[363, 177, 0.08, 17, 5], [434, 183, 0, 16, 5]], nhe: 0.22, vong: 11.4, bam: 0,
    nhin: (s) => { const p = s % 1.5; return s > 9.2 ? [0.1, 1] : p < 0.5 ? [1, 0.7] : [0.9, 0]; },
    vung: (t, s) => { const p = kep((s % 1.5) / 0.9), k = s < 9 ? Math.sin(p * Math.PI) : 0; return [[345, 468, 95, 46, 345, 468, 0, -6 * k, 1.5 * Math.sin(t * 9) * k], [1240, 610, 170, 300, 1240, 940, Math.sin(t * 1.4) * 0.007, 0, 0]]; },
    ve(c, s, g, t) {
      const n = Math.floor(s / 1.5), p = s % 1.5, mo = 1 - em((s - 10.7) / 0.6), MAU = ['#0c6b40', '#2340d9', '#d6402f'];
      c.save(); c.beginPath(); c.rect(565, 47, 690, 353); c.clip();
      const i0 = Math.min(5, p > 0.95 ? n : n - 1); c.globalAlpha = mo; if (i0 >= 0) giay(c, 910, 134, 250, 141, 0, MAU[i0 % 3]); else khoi(c, 785, 64, 250, 141, 5, '#1d2a66');
      c.globalAlpha = 1; for (const [x, w] of [[585, 215], [806, 180], [992, 238]]) khoi(c, x, 232, w, 58, 6, '#7f8df0');
      c.save(); c.setLineDash([9, 8]); c.strokeStyle = '#7f8df0'; c.lineWidth = 2.5; for (const [x, w] of xepO) { c.beginPath(); c.roundRect(x + 1, 305, w - 2, 72, 6); c.stroke(); } c.restore();
      c.globalAlpha = mo; xepO.forEach(([x, w], i) => { if (i < n || (i === n && p > 0.95)) giay(c, x + w / 2, 341, w, 72, 0, MAU[i % 3], 1); }); c.globalAlpha = 1;
      const [x, w] = xepO[Math.min(5, n)]; khoi(c, x - 2, 218, 4, 172, 2, '#ff5a4d'); c.restore();
      if (n < 6 && p < 0.95) { const k = em(p / 0.95), [a, b] = cong([1248, 478], [x + w / 2, 341], 150, k); c.save(); c.shadowColor = '#1b215055'; c.shadowBlur = 16; c.shadowOffsetY = 7; giay(c, a, b, 150 + (w - 150) * k, 92 - 20 * k, (1 - k) * -0.1 + Math.sin(k * Math.PI) * -0.25, MAU[n % 3]); c.restore(); }
      if (n < 6 && p > 0.95) { c.save(); c.globalAlpha = 1 - em((p - 0.95) / 0.45); c.strokeStyle = '#ffe08a'; c.lineWidth = 6; c.beginPath(); c.roundRect(x - 2, 303, w + 4, 76, 8); c.stroke(); c.restore(); }
      for (let i = 0; i < 3; i++) { const k = (t * 0.3 + i / 3) % 1; sang(c, 592 + Math.sin(k * 5 + i * 2) * 10, 420 - k * 60, 9 + k * 14, '#ffffff', Math.sin(k * Math.PI) * 0.5); }
    } },
  // slide nào ra cũng hỏng, robot vẫn giơ ngón cái
  'sv-xong': { co: [195, 205], dau: [170, 100, 85, 105], mat: [[177, 137, -0.25, 15, 8], [220, 117, -0.3, 13, 9]], nhe: 0.35, vong: 14, bam: 0,
    nhin: (s) => { const p = s % 3.5; return p < 1.9 ? [0.9, 0.35 + 0.25 * Math.sin(s * 2.2)] : p < 2.9 ? [1, 0.9] : [0.4, 0]; },
    vung(t, s) { const p = s % 3.5, gai = doan(p, 1.6, 3.2, 0.3, 0.3), n = doan(p, 0.9, 2.1, 0.15, 0.4); return [[85, 85, 70, 95, 40, 200, Math.sin(t * 13) * 0.035 * gai, 0, 0], [1300, 470, 125, 120, 1285, 560, Math.sin(t * 2.2) * 0.03 + Math.sin(p * 11) * 0.05 * n, 0, 0], [1182, 525, 52, 75, 1225, 585, 0, 0, -Math.abs(Math.sin((p - 0.9) * 7)) * 15 * n]]; },
    ve(c, s, g) {
      const p = s % 3.5, i = Math.floor(s / 3.5) % 4; if (i !== g.i) { g.bang ??= $('.bang>div', g.el); if (g.i !== undefined || i) { g.bang.innerHTML = HONG[i][1]; g.bang.animate([{ opacity: 0, transform: 'translateY(-4%)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'ease-out' }); } g.i = i; }
      const k = p > 0.9 ? nay((p - 0.9) / 0.4) * em((3.4 - p) * 6) : 0; bong(c, 1238, 292, k, 1, () => tich(c, 0, 0, 23, '#17a673', 11, ra((p - 1.05) / 0.35)));
      tia(c, 1238, 292, 88, 114, (p - 1) / 0.7, '#fff', 12, 6);
    } },
  // robot đưa slide, Hùng đóng dấu: tấm đạt sang chồng bên phải, tấm chưa đạt trả lại
  'sv-duyet': { co: [668, 240], dau: [675, 110, 95, 115], mat: [[633, 157, 0.1, 13, 5], [691, 161, -0.05, 14, 5]], nhe: 0.55, vong: 9.6, bam: 0,
    nhin: (s) => { const p = s % 4.8, trai = s >= 4.8; return p < 1.4 ? [-0.35, 0.5] : p < 2.2 ? (trai ? [-0.9, 0.2] : [1, 0.3]) : p < 3.3 ? [-0.9, 0.3] : [-0.4, 0.6]; },
    sua(h) { // ảnh đưa vào phần uốn: bỏ con dấu và mặt bàn, kéo dài thân áo xuống, để tay nhấc lên không lôi bàn theo
      const v = document.createElement('canvas'); v.width = h.naturalWidth; v.height = h.naturalHeight; const c = v.getContext('2d'); c.drawImage(h, 0, 0);
      c.drawImage(h, 636, 490, 30, 36, 550, 490, 72, 36); c.clearRect(400, 525, 340, 270); c.drawImage(v, 536, 518, 204, 6, 536, 524, 204, 100); return v;
    },
    nhac(s) { const p = s % 4.8; return 62 * (em((p - 0.55) / 0.35) - kep((p - 3.72) / 0.13) ** 2); },
    vung(t, s) { const p = s % 4.8, buon = s >= 4.8 ? doan(p, 1.9, 3.1) : 0; return [[570, 470, 170, 215, 570, 470, 0, 0, -this.nhac(s)], [115, 440, 135, 135, 130, 545, Math.sin(t * 1.9) * 0.025 - buon * 0.06, 0, buon * 6]]; },
    xep(c, man, s, g) {
      const n = this.nhac(s), p = s % 4.8, dat = s < 4.8, goc = (x, y, w, h) => c.drawImage(g.hinh, x, y, w, h, x, y, w, h);
      c.drawImage(man, 0, 0, g.W, g.H);
      const m0 = c.getTransform(), kh = (x) => (Math.round(x * m0.a + m0.e) - m0.e) / m0.a, kv = (y) => (Math.round(y * m0.d + m0.f) - m0.f) / m0.d, [x0, x1, y0, y1] = [kh(400), kh(880), kv(526), kv(988)]; // khớp mép vào điểm ảnh, khỏi hở vệt
      c.clearRect(x0, y0, x1 - x0, y1 - y0); goc(x0, y0, x1 - x0, y1 - y0);
      c.save(); c.beginPath(); c.moveTo(505, 526); c.lineTo(665, 526); c.lineTo(740, 550); c.lineTo(740, 622); c.lineTo(462, 622); c.lineTo(462, 550); c.closePath(); c.clip(); c.drawImage(g.hinh, 885, 526, 40, 98, 460, 526, 282, 98); c.restore(); // trải lại mặt bàn dưới tấm slide
      const dau = p > 0.5 && p < 3.2 ? (dat ? 'dat' : 'sua') : null, k = em((p - 1.45) / 0.8), m = em((p - 2.5) / 0.85);
      if (p < 1.45) theGiay(c, BAN, 1, dau, 1); else if (k < 1) theGiay(c, cong(BAN, dat ? CHONG : KHAY, 120, k), 1 - k * (dat ? 0.12 : 0.36), dau, 1);
      if (p > 2.5) theGiay(c, cong(KHAY, BAN, 110, m), 0.64 + 0.36 * m, null, 0);
      c.save(); c.beginPath(); c.roundRect(517, 536 - n, 135, 52, 9); c.moveTo(556, 486 - n); c.lineTo(615, 486 - n); c.lineTo(605, 510 - n); c.lineTo(607, 540 - n); c.lineTo(560, 540 - n); c.lineTo(564, 510 - n); c.closePath(); c.clip(); c.drawImage(g.hinh, 0, -n); c.restore();
    },
    ve(c, s) { const p = s % 4.8; tia(c, 585, 562, 95, 135, (p - 3.85) / 0.5, '#fff', 14, 6); if (s < 4.8) tia(c, 1048, 480, 125, 155, (p - 2.2) / 0.6, '#fff', 12, 6); } },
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
  const nap = async (g) => { if (g.nap) return; g.nap = true;
    try { [g.hinh, ...g.manh] = await Promise.all([tai(g.anh.src), ...(CANH[g.el.dataset.canh].manh ?? []).map((m) => tai(m))]); g.W = g.hinh.naturalWidth; g.H = g.hinh.naturalHeight;
      g.tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, g.tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, g.sua ? g.sua(g.hinh) : g.hinh); } catch { return; }
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    g.cv.style.cssText = `left:${-LE / g.W * 100}%;top:${-LE / g.H * 100}%;width:${(1 + 2 * LE / g.W) * 100}%;height:${(1 + 2 * LE / g.H) * 100}%`;
    g.san = true; g.s = 0; buoc(g, 0.001); g.anh.after(g.cv); g.el.classList.add('song'); };
  const gan = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && nap(ds.find((g) => g.el === e.target))), { rootMargin: '600px' });
  const thay = new IntersectionObserver((es) => es.forEach((e) => { const g = ds.find((x) => x.el === e.target); if (e.isIntersecting && !g.hien) g.s = 0; g.hien = e.isIntersecting; }), { threshold: 0.2 });
  const dau = ds[0]; dau.el.style.opacity = 0; const hienDau = () => (dau.el.style.opacity = ''); setTimeout(hienDau, 2500); nap(dau).finally(hienDau); // giấu bản tĩnh lúc chờ, khỏi thấy bảng giật từ chỗ cuối về chỗ đầu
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
    g.cx.setTransform(1, 0, 0, 1, 0, 0); g.cx.clearRect(0, 0, cw, ch0); g.cx.setTransform(z, 0, 0, z, LE * z, LE * z); g.xep ? g.xep(g.cx, man, g.s, g) : g.cx.drawImage(man, 0, 0, g.W, g.H); g.ve(g.cx, g.s, g, g.t);
  }
  let truoc = performance.now();
  (function lap(n) { const dt = kep((n - truoc) / 1000, 0, 0.05); truoc = n; if (!dung) { gio += dt; for (const g of ds) if (g.san && g.hien) buoc(g, dt); } requestAnimationFrame(lap); })(truoc);
  // Chỉ dùng khi chụp kiểm tra trên máy: đặt một cảnh vào đúng giây cần xem
  if (import.meta.env.DEV) window.__vh = { ten: Object.keys(CANH), async xem(ten, s, x, y, chop) { dung = true; const g = ds.find((d) => d.el.dataset.canh === ten); await nap(g); for (let i = 0; i < 100 && !g.san; i++) await new Promise((r) => setTimeout(r, 50)); const n = x === undefined ? g.nhin?.(s) ?? [0, 0] : [x, y]; Object.assign(g, { nx: n[0], ny: n[1], mx: n[0], my: n[1], s, epChop: chop, t: 3 + s }); chuot.luc = -99; buoc(g, 0); return g.san; } };
}

/* ---------- Slide, lời giảng và timeline trong trang ---------- */
const khiThay = (el, f, nguong = 0.4) => { if (!el) return; const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); f(); } }, { threshold: nguong }); o.observe(el); };
const chay = (giay, f) => { const d = performance.now(); (function l(n) { const k = kep((n - d) / giay / 1000); f(k); if (k < 1) requestAnimationFrame(l); })(d); };
const theoMan = (el, giay, f) => { let h = false; new IntersectionObserver(([e]) => (h = e.isIntersecting)).observe(el); setInterval(() => h && !document.hidden && f(), giay * 1000); }; // chỉ chạy khi đang nhìn thấy
const NHAN = 'cubic-bezier(.2,1.4,.4,1)', BAT = [{ opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1 }];
const lanLuot = (khung, ds, cach, kieu = BAT, nguong) => { ds.forEach((e) => (e.style.opacity = 0)); khiThay(khung, () => ds.forEach((e, i) => { e.animate(kieu, { duration: 420, delay: i * cach, easing: NHAN, fill: 'backwards' }); e.style.opacity = ''; }), nguong); };
function dongChu() { // slide đầy màn hình tự dồn chữ sang trái; bấm để xem lại
  const h = $$('.doi figure')[1], co = $('.co', h), gv = $('.gv', h), lam = () => { co.animate([{ right: '0%' }, { right: '0%', offset: 0.3 }, { right: '45%' }], { duration: 1900, easing: 'ease-in-out' }); gv.animate([{ transform: 'translateX(125%)' }, { transform: 'translateX(125%)', offset: 0.62 }, { transform: 'none' }], { duration: 2500, easing: 'ease-out' }); };
  khiThay(h, lam, 0.6); h.addEventListener('click', lam); h.style.cursor = 'pointer';
}
function tuLat() { // lời giảng tự chạy từng câu, người đọc bấm thì dừng
  const k = $('.khop'); let i = 1, tu = true; $('#man-khop').setAttribute('aria-live', 'off'); const sangLen = () => $$('.khop mark').filter((m) => m.closest('.khung,[aria-pressed=true]')).forEach((m) => m.animate([{ backgroundSize: '0 100%' }, { backgroundSize: '100% 100%' }], { duration: 650, delay: 150, fill: 'backwards', easing: 'ease-out' }));
  const dung = () => { tu = false; $('#man-khop').setAttribute('aria-live', 'polite'); }; $('#loi-giang').addEventListener('focusin', dung); cau.forEach((b) => b.addEventListener('click', () => { dung(); sangLen(); }));
  khiThay(k, () => { mo(0); i = 0; sangLen(); theoMan(k, 3.6, () => { if (tu) { mo((i = (i + 1) % 3)); sangLen(); } }); });
}
function haiThanh() { const h = $$('.diem>div').map((d) => ({ i: $('i', d), b: $('b', d), n: parseInt($('b', d).textContent) })); h.forEach((x) => { x.i.style.setProperty('--p', 0); x.b.textContent = '0%'; }); khiThay($('.diem'), () => chay(1.6, (k) => h.forEach((x) => { const v = Math.round(ra(k) * x.n); x.i.style.setProperty('--p', v); x.b.textContent = v + '%'; })), 0.15); }
function timeline() { // các đoạn hiện dần, con trỏ chạy ngang; đi qua đoạn cần xem thì chậm lại
  const tl = $('#tl'), sl = $('#lop-sl'), clip = [...sl.children], tro = document.createElement('u'); tl.append(tro); lanLuot(tl, clip, 70, [{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'none' }], 0.5);
  const nghi = clip.filter((e) => !e.classList.contains('xanh')); let x = 0, h = false, truoc = 0; new IntersectionObserver(([e]) => (h = e.isIntersecting)).observe(tl);
  (function l(n) { const dt = Math.min(0.05, (n - truoc) / 1000); truoc = n; if (h) { const a = tl.getBoundingClientRect(), b = sl.getBoundingClientRect(), v = b.left + x * b.width, o = clip.find((e) => { const r = e.getBoundingClientRect(); return v >= r.left && v <= r.right + 3; }); x = (x + dt * (nghi.includes(o) ? 0.035 : 0.12)) % 1; tro.style.transform = `translateX(${v - a.left - tl.clientLeft}px)`; clip.forEach((e) => e.classList.toggle('dang', e === o && nghi.includes(e))); } requestAnimationFrame(l); })(0);
}
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { document.documentElement.classList.add('dong'); for (const f of [nhanVat, () => lanLuot($('.luong'), [...$('.luong').children], 160), dongChu, () => lanLuot($('.loi4'), $$('.loi4 .xong'), 320), tuLat, haiThanh, timeline, () => lanLuot($('table'), $$('td.moi span'), 350)]) try { f(); } catch (e) { console.warn('Bỏ qua một chuyển động:', e); } }
})();
