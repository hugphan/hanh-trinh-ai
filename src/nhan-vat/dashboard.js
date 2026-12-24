// Trang Dashboard: dữ liệu mẫu và các chỗ bấm ở phần đầu, chuyển động ở phần sau. Không dùng thư viện.
// Bộ máy WebGL uốn ảnh (đầu nhìn theo chuột, mắt liếc và chớp, vùng lắc) giống ve-hung.js; sửa bộ máy thì xem cả hai file.
// Toạ độ tính theo ảnh trong assets/nhan-vat/dashboard. Máy bật giảm chuyển động hoặc không có WebGL thì giữ nguyên bản tĩnh.
const $=s=>document.querySelector(s),mau=p=>`var(--${p>=90?'do':p>=75?'vang':'xanh'})`,C={'Gặp lỗi':'do','Đang khởi động':'vang','Đang chạy':'xanh'}
const vong=(ten,p)=>`<div><span class="v" style="--p:${p};--c:${mau(p)}">${p}%</span>${ten}</div>`,dv=(ten,tt)=>`<div class="dv${tt=='Gặp lỗi'?' loi':''}" style="--c:var(--${C[tt]})">${ten}<span>${tt}</span></div>`
const LOGO='<svg viewBox="0 0 24 24" fill="none" stroke="#0a0e1f" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 13h4l3-8 4 14 3-6h4"/></svg>',CH='Đang chạy',L='Gặp lỗi'
$('#man-dau').innerHTML=`<div class="bd"><div class="tua"><span class="logo"></span>Dashboard</div><div class="the">
<div><b>PC</b><div class="vg">${vong('CPU',32)+vong('RAM',57)+vong('Ổ C',78)+vong('Ổ D',61)}</div></div>
<div><b>Card đồ họa</b> <small>RTX 4060 Ti</small><div class="vr"><div class="to"><span><b>13,1</b><small>trên 16 GB</small></span></div><ul>${[['Tạo video AI','8,2 GB','#6f97ff'],['AI trò chuyện','3,7 GB','#a784ff'],['Màn hình','0,9 GB','#50d5d0'],['Khác','0,3 GB','#ff8cc0']].map(([t,g,m])=>`<li style="--m:${m}"><i></i>${t}<b>${g}</b></li>`).join('')}</ul></div></div>
<div><b>Laptop</b><div class="vg">${vong('CPU',22)+vong('RAM',64)+vong('Ổ cứng',71)}</div></div></div>
<div class="bang"><div>${dv('Tạo video AI',CH)+dv('AI trò chuyện',CH)+dv('Thư viện sách',CH)}</div><div>${dv('Hành trình AI',CH)+dv('Money Lab',CH)+dv('Tạo ảnh AI','Đang khởi động')}</div></div></div>`
document.querySelectorAll('.logo').forEach(e=>e.innerHTML=LOGO)

const SO=[['PC','CPU',32],['PC','GPU',84],['PC','RAM',57],['PC','Ổ D',93],['Laptop','CPU',22],['Laptop','GPU',11],['Laptop','RAM',64],['Laptop','Ổ cứng',71]],DV=[['Tạo video AI',CH],['Thư viện sách',CH],['Tạo ảnh AI',L],['Hành trình AI',CH]]
$('#so-cu').innerHTML=SO.map(([m,t,p])=>`<p><span>${m} ${t}</span><span>${p}%</span></p>`).join('')
$('#dv-cu').innerHTML=DV.map(([t,s])=>`<p><span>${t}</span><span>${s==L?'Không phản hồi':s}</span></p>`).join('')
$('#so-moi').innerHTML=SO.map(([m,t,p])=>vong(`${t}<br><small>${m}</small>`,p)).join('')
$('#dv-moi').innerHTML=[...DV].sort((a,b)=>(b[1]==L)-(a[1]==L)).map(d=>dv(...d)).join('')
$('#so-dt').innerHTML=vong('CPU',32)+vong('GPU',84)+vong('RAM',57)

const thanh=(t,g,p,m)=>`<li style="--p:${p};--m:${m}">${t}<b>${g}</b><i></i></li>`,TRA=[
'<h3>AI nào đang sử dụng GPU?</h3><ul>'+thanh('Tạo video AI','82%',82,'#6f97ff')+thanh('AI trò chuyện','5%',5,'#a784ff')+thanh('Ứng dụng khác','3%',3,'#50d5d0')+'</ul>',
'<h3>Dịch vụ nào đang chiếm nhiều bộ nhớ nhất?</h3><ul>'+thanh('Tạo video AI','30,5 GB',48,'#6f97ff')+thanh('AI trò chuyện','12,4 GB',19,'#a784ff')+thanh('Ứng dụng khác','13,1 GB',21,'#50d5d0')+'</ul>',
'<h3>Vẫn đang chạy hay đã gặp lỗi?</h3><ul><li style="--c:var(--xanh);--p:58;--m:#6f97ff">Tạo video AI<b>Đang chạy</b><i></i><small>Xong 7 trên 12 cảnh, vừa cập nhật 3 giây trước</small></li><li style="--c:var(--do);--p:20;--m:#ff7f87">Tạo ảnh AI<b>Gặp lỗi</b><i></i><small>Dừng ở ảnh 2 trên 10, không phản hồi 14 phút</small></li></ul>'],nut=[...document.querySelectorAll('.chon button')]
const mo=i=>{nut.forEach((n,k)=>n.setAttribute('aria-pressed',k==i));$('.tra').innerHTML=TRA[i]};nut.forEach((n,i)=>n.onclick=()=>mo(i));mo(0)

const dat=t=>{const e=$('#dv-loi');e.style.setProperty('--c',`var(--${C[t]})`);e.classList.toggle('loi',t==L);e.lastElementChild.textContent=t;$('#sua').disabled=t!=L;$('#sua').textContent=t==L?'Khởi động lại':t==CH?'Đã khởi động lại':'Đang khởi động lại'}
$('#sua').addEventListener('click',()=>{dat('Đang khởi động');setTimeout(dat,1400,CH)});dat(L)

/* ---------- Chuyển động ---------- */
;(() => {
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

/* ---------- Món vẽ thêm ---------- */
const bi = (c, [x, y], r, mau, a = 1) => { if (a <= 0) return; c.save(); c.globalAlpha = a; const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(0.35, mau); g.addColorStop(1, mau); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.restore(); };
const sang = (c, x, y, r, mau, a) => { if (a <= 0) return; c.save(); c.globalAlpha = a; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, mau); g.addColorStop(1, mau + '00'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.restore(); };
const tia = (c, x, y, r1, r2, k, mau, n = 8, day = 6) => { if (k <= 0 || k >= 1) return; c.save(); c.strokeStyle = mau; c.lineWidth = day; c.lineCap = 'round'; c.globalAlpha = 1 - em((k - 0.5) * 2); const a = r1 + (r2 - r1) * ra(k), b = r1 + (r2 - r1) * ra(k * 1.6); for (let i = 0; i < n; i++) { const g = i / n * TAU + 0.2; c.beginPath(); c.moveTo(x + Math.cos(g) * a, y + Math.sin(g) * a); c.lineTo(x + Math.cos(g) * b, y + Math.sin(g) * b); c.stroke(); } c.restore(); };
const bong = (c, x, y, k, duoi, ve) => { if (k <= 0) return; c.save(); c.translate(x + duoi * 46, y + 62); c.scale(k, k); c.translate(-duoi * 46, -62); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-68, -44, 136, 88, 40); c.fill(); c.beginPath(); c.moveTo(duoi * 14, 36); c.lineTo(duoi * 48, 66); c.lineTo(duoi * 46, 24); c.fill(); ve(); c.restore(); };
const o = (c, x, y, w, h) => { const m = c.getTransform(), X = Math.round(x * m.a + m.e), Y = Math.round(y * m.d + m.f); return [(X - m.e) / m.a, (Y - m.f) / m.d, (Math.round((x + w) * m.a + m.e) - X) / m.a, (Math.round((y + h) * m.d + m.f) - Y) / m.d]; }; // khớp mép vào điểm ảnh, khỏi hở vệt
const veQuat = (c, g, x, y, r, dep, goc) => { c.save(); c.translate(x, y); c.scale(dep, 1); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip(); c.rotate(goc); c.scale(1 / dep, 1); c.drawImage(g.hinh, -x, -y); c.restore(); }; // quay cánh quạt bằng chính mảnh ảnh gốc
const the = (c, [x, y], k, nghieng, ve) => { if (k <= 0) return; c.save(); c.translate(x, y); c.rotate(nghieng); c.scale(k, k); c.shadowColor = '#1b215040'; c.shadowBlur = 14; c.shadowOffsetY = 6; c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-48, -34, 96, 68, 16); c.fill(); c.shadowColor = 'transparent'; ve(); c.restore(); };
const tich = (c, x, y, z, mau, day, k = 1) => { if (k <= 0) return; c.save(); c.strokeStyle = mau; c.lineWidth = day; c.lineCap = c.lineJoin = 'round'; c.setLineDash([z * 3.4 * k, 999]); c.beginPath(); c.moveTo(x - z, y); c.lineTo(x - z * 0.3, y + z * 0.7); c.lineTo(x + z, y - z * 0.7); c.stroke(); c.restore(); };
const khoi = (c, x, y, w, h, bo, mau) => { if (w <= 0 || h <= 0) return; c.fillStyle = mau; c.beginPath(); c.roundRect(x, y, w, h, Math.min(bo, w / 2, h / 2)); c.fill(); };

/* ---------- Các cảnh ----------
   dau: tâm x, y, bán kính x, y; co: gốc cổ; mat: từng mắt [x, y, độ nghiêng, nửa rộng, nửa cao], hai mắt đầu liếc theo chuột
   vung(t, s): tối đa bốn vùng [tâm x, y, bán kính x, y, gốc x, y, góc, dời x, dời y]; nhin(s): ép hướng nhìn; bam: giây nhảy tới khi bấm */
const CAP = { // ba dây từ hai máy lên dashboard
  vang: duong([[742, 720], [768, 712], [795, 690], [812, 655], [822, 610], [825, 556]]),
  hong: duong([[742, 759], [780, 754], [815, 737], [845, 700], [868, 650], [881, 600], [885, 556]]),
  tim: duong([[915, 851], [890, 838], [872, 805], [868, 760], [878, 710], [903, 672], [945, 643], [972, 612], [984, 580], [986, 556]]),
};
const BAY = duong([[448, 248], [555, 118], [745, 50], [930, 110], [1050, 235]]); // từ laptop sang PC
const KIM = [[706, 63, 730, 36], [748, 128, 777, 110], [684, 183, 712, 161], [746, 242, 776, 225], [671, 292, 701, 277], [725, 347, 751, 324], [690, 416, 723, 388]]; // trục và đầu kim của bảy đồng hồ
const CHONG = [715, 210, 130, 330, 700, 440]; // vùng chồng đồng hồ và gốc nghiêng
const CANH = {
  // hai máy gửi số liệu lên dashboard
  'dash-mo': { co: [165, 235], dau: [150, 110, 95, 125], mat: [[145.5, 136, -0.15, 14, 5.5], [196, 123, -0.22, 10, 5.5]], nhe: 0.55, vong: 9, bam: 0,
    nhin: (s) => (s < 5.5 ? [0.8, 0.1 + 0.3 * Math.sin(s)] : s < 7.5 ? [0.1, 0.35] : [0.8, 0]),
    vung: () => [],
    ve(c, s, g, t) {
      veQuat(c, g, 542, 767, 32, 1, t * 7); veQuat(c, g, 626, 767, 32, 1, t * 7 + 1);
      for (const [d, mau, lech] of [[CAP.vang, '#fff3c4', 0], [CAP.hong, '#ffe3dd', 0.4], [CAP.tim, '#eee2ff', 0.75]]) for (let i = 0; i < 2; i++) { const x = (t * 0.55 + lech + i / 2) % 1; sang(c, ...d(x), 24, '#ffffff', 0.7 * Math.sin(x * Math.PI)); bi(c, d(x), 7, mau, Math.min(em(x * 10), em((1 - x) * 10))); }
      // màn laptop: cột chạy theo nhịp
      c.save(); c.beginPath(); c.rect(942, 668, 250, 158); c.clip(); for (let i = 0; i < 9; i++) { const h = 28 + 78 * Math.abs(Math.sin(i * 1.7 + t * (0.5 + (i % 3) * 0.13))); khoi(c, 962 + i * 24, 808 - h, 14, h, 5, i === 5 ? '#ffbf38' : '#4fd89a'); } c.restore();
    } },
  // gửi việc từ quán cà phê, PC ở nơi khác làm rồi trả kết quả
  'dash-hai': { co: [190, 230], dau: [180, 105, 95, 125], mat: [[192, 141, 0.03, 13, 4.5], [241.5, 138, -0.1, 9, 5]], nhe: 0.6, vong: 11, bam: 0.9,
    nhin: (s) => (s < 1.2 ? [0.4, 0.7] : s < 2.6 ? [1, -0.6] : s < 7 ? [0.4, 0.55] : s < 8.4 ? [1, -0.6] : [0.4, 0.6]),
    vung: (t, s) => { const go = doan(s, 0, 1.3, 0.2, 0.2) + doan(s, 3, 6.6, 0.3, 0.3) * 0.7; return [[275, 392, 62, 32, 200, 400, 0, Math.sin(t * 15) * 1.6 * go, Math.sin(t * 21) * 2.2 * go]]; },
    ve(c, s, g, t) {
      const lam = doan(s, 2.5, 7, 0.5, 0.6); g.goc = (g.goc ?? 0) + (0.035 + lam * 0.3) * (g.s === g.cu ? 0 : 1); g.cu = g.s;
      [[1107, 311, 0.88], [1174, 310, 0.93], [1246, 309, 1]].forEach(([x, y, d], i) => veQuat(c, g, x, y, 34, d, g.goc + i));
      for (const x of [1107, 1246]) sang(c, x, 309, 95, '#5dffe0', lam * (0.28 + 0.12 * Math.sin(t * 6))); sang(c, 1246, 195, 60, '#5dffe0', lam * 0.35);
      // đường nối chấm chấm giữa hai nơi
      for (let i = 1; i < 26; i++) { const x = i / 26, [a, b] = BAY(x); c.globalAlpha = 0.45 * Math.sin(x * Math.PI) ** 0.5; khoi(c, a - 4, b - 4, 8, 8, 4, '#fff'); } c.globalAlpha = 1;
      const x1 = (s - 1.15) / 1.4, x2 = (s - 7) / 1.4;
      if (x1 > 0 && x1 < 1) the(c, BAY(em(x1)), Math.min(nay(x1 * 5), em((1 - x1) * 6)), Math.sin(x1 * 7) * 0.12, () => { c.fillStyle = '#2340d9'; c.beginPath(); c.moveTo(-11, -17); c.lineTo(19, 0); c.lineTo(-11, 17); c.closePath(); c.fill(); });
      if (x2 > 0 && x2 < 1) the(c, BAY(1 - em(x2)), Math.min(nay(x2 * 5), em((1 - x2) * 6)), Math.sin(x2 * 7) * -0.12, () => tich(c, 0, 0, 18, '#17a673', 9));
      tia(c, 1170, 250, 175, 215, (s - 2.5) / 0.7, '#fff', 14, 7);
      tia(c, 446, 330, 118, 150, (s - 8.3) / 0.7, '#fff', 12, 6); // gói kết quả về tới laptop
      for (let i = 0; i < 2; i++) { const k = (t * 0.32 + i / 2) % 1; c.save(); c.globalAlpha = Math.sin(k * Math.PI) * 0.65; c.strokeStyle = '#fff'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); for (let j = 0; j <= 10; j++) { const y = 358 - k * 40 - j * 4, X = 512 + i * 18 + Math.sin(j * 0.45 + t * 2) * 5; j ? c.lineTo(X, y) : c.moveTo(X, y); } c.stroke(); c.restore(); }
    } },
  // đồng hồ càng quay nhanh, chồng càng lắc, máy càng lún
  'dash-cham': { co: [330, 385], dau: [310, 260, 105, 110], mat: [[322, 309, -0.28, 16, 6], [377, 291.5, -0.33, 12.5, 6]], nhe: 0.3, vong: 9, bam: 2.5,
    nhin: (s) => (s < 6 ? [0.9, -0.6 + 0.3 * Math.sin(s * 1.6)] : [0.3, 0.9]),
    cang: (s) => em(s / 5) * (1 - em((s - 6) / 0.7)),
    goc(t, s) { const k = this.cang(s); return Math.sin(t * 1.9) * (0.014 + k * 0.022) + Math.sin(t * 17) * 0.006 * k; },
    vung(t, s) { const k = this.cang(s); return [[...CHONG, this.goc(t, s), 0, 0], [700, 505, 165, 110, 700, 580, 0, Math.sin(t * 31) * 1.8 * k, k * 7 + Math.sin(t * 6) * 2 * k], [842, 405, 62, 75, 805, 462, Math.sin(t * 2.2) * 0.07, 0, 0]]; },
    ve(c, s, g, t) {
      const k = this.cang(s), goc = this.goc(t, s);
      g.mauKim ??= (() => { const v = document.createElement('canvas'); v.width = g.W; v.height = g.H; const x = v.getContext('2d', { willReadFrequently: true }); x.drawImage(g.hinh, 0, 0); return KIM.map(([a, b, p, q]) => { const d = Math.hypot(p - a, q - b), l = x.getImageData((a + p) / 2 + (q - b) / d * 11 | 0, (b + q) / 2 - (p - a) / d * 11 | 0, 1, 1).data; return `rgb(${l[0]},${l[1]},${l[2]})`; }); })();
      KIM.forEach(([a, b, p, q], i) => { // che kim cũ rồi vẽ kim mới, bám theo độ nghiêng của chồng
        const m = 1 - em((Math.hypot((a - CHONG[0]) / CHONG[2], (b - CHONG[1]) / CHONG[3]) - 0.55) / 0.45), r = goc * m, X = a - CHONG[4], Y = b - CHONG[5], L = Math.hypot(p - a, q - b), g0 = Math.atan2(q - b, p - a);
        c.save(); c.translate(CHONG[4] + X * Math.cos(r) - Y * Math.sin(r), CHONG[5] + X * Math.sin(r) + Y * Math.cos(r)); c.rotate(r + g0); c.lineCap = 'round'; c.strokeStyle = g.mauKim[i]; c.lineWidth = 12; c.shadowColor = g.mauKim[i]; c.shadowBlur = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(L, 0); c.stroke(); c.shadowBlur = 0;
        c.rotate(-0.9 + k * 1.15 + Math.sin(t * (2 + i * 0.4) + i * 2) * 0.28 + Math.sin(t * 23 + i) * 0.09 * k); c.fillStyle = '#e0313b'; c.beginPath(); c.moveTo(0, -4.5); c.lineTo(L, -1.4); c.arc(L, 0, 1.4, -Math.PI / 2, Math.PI / 2); c.lineTo(0, 4.5); c.fill(); bi(c, [0, 0], 6.5, '#e0313b'); c.restore(); });
      sang(c, 638, 538, 34, '#ff5a4d', k * (0.55 + 0.45 * Math.sin(t * 9)));
      for (let i = 0; i < 4; i++) { const n = (t * (0.28 + 0.12 * (i % 2)) + i / 4) % 1; sang(c, 848 + Math.sin(n * 5 + i) * 14, 372 - n * 150, 20 + n * 34, '#ffffff', Math.sin(n * Math.PI) * (0.35 + k * 0.6)); }
    } },
  // điện thoại báo lỗi, bấm một cái, dịch vụ chạy lại; điện thoại lớn bên cạnh đổi theo
  'dash-noi': { co: [645, 215], dau: [625, 110, 100, 130], mat: [[600, 150, 0, 14, 4], [661, 139, -0.2, 13, 5]], nhe: 0.5, vong: 12.5, bam: 4.6,
    nhin: (s) => (s < 8 ? [-0.3, 0.6] : s < 11 ? [0.5, -0.4] : [-0.2, 0.4]),
    vung: (t, s) => { const b = Math.sin(kep((s - 4.8) / 0.45) * Math.PI); return [[585, 345, 95, 95, 520, 440, Math.sin(t * 1.3) * 0.012 - b * 0.05, 0, b * 5], [98, 580, 130, 150, 100, 710, Math.sin(t * 1.4) * 0.035, 0, 0]]; },
    ve(c, s, g, t) {
      const tt = s < 5 ? 'Gặp lỗi' : s < 7.6 ? 'Đang khởi động' : 'Đang chạy'; if (tt !== g.tt) { g.tt = tt; if (typeof dat === 'function') { dat(tt); if (s > 4.9 && s < 5.4) $('#sua').animate([{ scale: 0.94 }, { scale: 1 }], { duration: 260 }); } }
      const k = nay((s - 0.4) / 0.45) * (s > 0.4 ? 1 : 0) * em((12.2 - s) * 4);
      bong(c, 478, 192, k, 1, () => {
        if (s < 5) { c.fillStyle = '#e5484d'; const n = 1 + Math.max(0, Math.sin(t * 6)) * 0.12; c.save(); c.scale(n, n); khoi(c, -6, -26, 12, 32, 6, '#e5484d'); khoi(c, -6.5, 13, 13, 13, 7, '#e5484d'); c.restore(); }
        else if (s < 7.6) { c.strokeStyle = '#ffe4a3'; c.lineWidth = 9; c.beginPath(); c.arc(0, 0, 22, 0, TAU); c.stroke(); c.strokeStyle = '#f0a800'; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 22, t * 6, t * 6 + 1.9); c.stroke(); }
        else tich(c, 0, 0, 23, '#17a673', 11, ra((s - 7.6) / 0.45)); });
      tia(c, 478, 192, 88, 118, (s - 7.65) / 0.8, '#fff', 12, 7);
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
  const nap = async (g) => { if (g.nap) return; g.nap = true; 
    try { g.hinh = await tai(g.anh.src); g.W = g.hinh.naturalWidth; g.H = g.hinh.naturalHeight;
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
  const noi = ds.find((g) => g.el.dataset.canh === 'dash-noi'); $('#sua').addEventListener('click', (e) => { if (noi?.san && noi.hien) { e.stopImmediatePropagation(); noi.s = 5; } }, true); // bấm trên điện thoại lớn thì cảnh nhân vật chạy theo
  let truoc = performance.now();
  (function lap(n) { const dt = kep((n - truoc) / 1000, 0, 0.05); truoc = n; if (!dung) { gio += dt; for (const g of ds) if (g.san && g.hien) buoc(g, dt); } requestAnimationFrame(lap); })(truoc);
  // Chỉ dùng khi chụp kiểm tra trên máy: đặt một cảnh vào đúng giây cần xem
  if (import.meta.env.DEV) window.__vh = { ten: Object.keys(CANH), async xem(ten, s, x, y, chop) { dung = true; const g = ds.find((d) => d.el.dataset.canh === ten); await nap(g); for (let i = 0; i < 100 && !g.san; i++) await new Promise((r) => setTimeout(r, 50)); const n = x === undefined ? g.nhin?.(s) ?? [0, 0] : [x, y]; Object.assign(g, { nx: n[0], ny: n[1], mx: n[0], my: n[1], s, epChop: chop, t: 3 + s }); chuot.luc = -99; buoc(g, 0); return g.san; } };
}

/* ---------- Dashboard trong trang ---------- */
const khiThay = (el, f, nguong = 0.4) => { if (!el) return; const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); f(); } }, { threshold: nguong }); o.observe(el); };
const chay = (giay, f) => { const d = performance.now(); (function l(n) { const k = kep((n - d) / giay / 1000); f(k); if (k < 1) requestAnimationFrame(l); })(d); };
const NHAN = 'cubic-bezier(.2,1.4,.4,1)', doc = (e) => +e.style.getPropertyValue('--p');
const theoMan = (el, giay, f) => { let h = false; new IntersectionObserver(([e]) => (h = e.isIntersecting)).observe(el); setInterval(() => h && !document.hidden && f(), giay * 1000); }; // chỉ chạy khi đang nhìn thấy
function vongSong(goc, nhich = true) { // vòng chạy lên từ 0, sau đó CPU, GPU, RAM nhích nhẹ quanh số gốc; ổ đĩa đứng yên
  const v = $$('.v', goc).map((e) => ({ e, n: doc(e), dong: !/Ổ/.test(e.parentElement.textContent) })), ghi = (x, p) => { x.e.style.setProperty('--p', p); x.e.style.setProperty('--c', mau(p)); x.e.textContent = p + '%'; };
  v.forEach((x) => ghi(x, 0)); khiThay(goc, () => { chay(1.3, (k) => v.forEach((x) => ghi(x, Math.round(ra(k) * x.n)))); if (nhich) setTimeout(() => theoMan(goc, 1, () => v.forEach((x) => { if (!x.dong) return; const bac = x.n >= 75 ? [75, 89] : [4, 74]; ghi(x, Math.round(kep(x.n + (Math.random() - 0.5) * 10, ...bac))); })), 1500); }, 0.3);
}
function bangMoDau() {
  const m = $('#man-dau'); vongSong(m);
  const d = [...$$('.dv', m)].at(-1), ct = [['Đang khởi động', 3], ['Đang chạy', 5], ['Gặp lỗi', 2]]; let i = 0, dem = 0;
  theoMan(m, 1, () => { if (++dem < ct[i][1]) return; dem = 0; i = (i + 1) % 3; const t = ct[i][0]; d.style.setProperty('--c', `var(--${C[t]})`); d.classList.toggle('loi', t === 'Gặp lỗi'); d.lastElementChild.textContent = t; d.lastElementChild.animate([{ scale: 1.2 }, { scale: 1 }], { duration: 350, easing: NHAN }); });
}
function soiBenTrong() { // tự lật ba câu hỏi, người đọc bấm thì dừng
  const p = $('.may-soi'), tra = $('.tra'); let i = 0, tuLat = true; tra.setAttribute('aria-live', 'off');
  nut.forEach((n) => n.addEventListener('click', () => { tuLat = false; tra.setAttribute('aria-live', 'polite'); }));
  p.addEventListener('focusin', () => (tuLat = false)); khiThay(p, () => { p.classList.add('chay'); mo(0); theoMan(p, 4, () => { if (tuLat) mo((i = (i + 1) % 3)); }); });
}
function haiThanh() { // 17 giây chạy nhanh gấp 5 lần, 0,1 giây thì gần như tức thì
  const [a, b] = $$('.do i'), [x, y] = $$('.do b'); a.style.transformOrigin = '0 50%'; a.style.transform = 'scaleX(0)'; x.textContent = '0 giây'; y.style.opacity = b.style.opacity = 0;
  khiThay($('.do'), () => { chay(3.4, (k) => { a.style.transform = `scaleX(${k})`; x.textContent = Math.round(k * 17) + ' giây'; }); setTimeout(() => { y.style.opacity = b.style.opacity = 1; y.animate([{ scale: 1.35 }, { scale: 1 }], { duration: 400, easing: NHAN }); }, 60); }, 0.6);
}
function docTungDong() { // bảng cũ: phải dò từng dòng mới tới chỗ lỗi; bảng mới: thấy ngay
  const p = [...$$('#so-cu p'), ...$$('#dv-cu p')], loi = p.findIndex((e) => /Không phản hồi/.test(e.textContent)), bao = $('.gon .bao'); let i = -1, cho = 0; vongSong($('#so-moi'), false); // giữ đúng số như bảng bên trái
 
  khiThay($('.canhnhau'), () => { bao.animate([{ scale: 0.9, opacity: 0 }, { scale: 1, opacity: 1 }], { duration: 450, easing: NHAN }); theoMan($('.cu'), 0.42, () => { if (i === loi && cho++ < 9) return; p[i]?.classList.remove('doc', 'thay'); if (i === loi) { i = -1; cho = 0; return; } i++; p[i].classList.add(i === loi ? 'thay' : 'doc'); }); }, 0.3);
}
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { document.documentElement.classList.add('dong'); for (const f of [nhanVat, bangMoDau, soiBenTrong, haiThanh, docTungDong, () => vongSong($('#so-dt'))]) try { f(); } catch (e) { console.warn('Bỏ qua một chuyển động:', e); } }
})();
