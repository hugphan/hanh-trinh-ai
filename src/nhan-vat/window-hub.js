// Trang AI Window Hub: dữ liệu mẫu và các chỗ bấm ở phần đầu, chuyển động ở phần sau. Không dùng thư viện.
// Bộ máy WebGL uốn ảnh giống dashboard.js, thêm `nham` (ép nhắm mắt) và mắt liếc xa hơn; sửa bộ máy thì xem cả ve-hung.js, dashboard.js.
// Toạ độ tính theo ảnh trong assets/nhan-vat/window-hub, đổi ảnh thì đo lại. Máy bật giảm chuyển động thì giữ bản tĩnh; không có WebGL thì chỉ mất phần nhân vật.
const $=s=>document.querySelector(s),DU=['Dashboard','Money Lab','Thư viện sách'],APP=['Claude','ChatGPT','Antigravity']
// Dữ liệu mẫu: mỗi ứng dụng ba cửa sổ, mỗi cửa sổ thuộc một dự án
const CS=[['Claude','Dashboard','Sửa vòng tròn RAM','Vòng RAM của laptop hiện sai so với máy.','Bộ nhớ đệm đang bị tính hai lần. Mình đã sửa cách cộng, giờ hai số khớp nhau.'],
['Claude','Thư viện sách','Lọc sách đọc nhanh','Thêm bộ lọc cho sách đọc dưới 3 tiếng.','Bạn muốn đặt bộ lọc cạnh ô tìm kiếm hay trong mục Thể loại?'],
['Claude','Money Lab','Công cụ lãi kép','Làm một công cụ kéo thử lãi kép.','Mình đã làm xong bản đầu, bạn mở lên xem nhé.'],
['ChatGPT','Money Lab','Đổi màu biểu đồ','Hai đường trên biểu đồ gần màu nhau quá.','Mình đổi sang xanh lá và cam cho dễ phân biệt.'],
['ChatGPT','Dashboard','Thử nút khởi động lại','Kiểm tra giúp mình nút khởi động lại.','Mình đã thử sáu lần, cả sáu lần đều chạy.'],
['ChatGPT','Thư viện sách','Tìm bìa còn thiếu','Còn bao nhiêu cuốn chưa có bìa?','Mình đang rà cả kho sách.'],
['Antigravity','Thư viện sách','Xem trên điện thoại','Mở trang trên màn hình nhỏ xem có vỡ không.','Trang chủ ổn, mình đang xem tới trang tìm kiếm.'],
['Antigravity','Money Lab','Soát lỗi chính tả','Đọc lại các bài học, tìm lỗi chính tả.','Mình tìm thấy bốn lỗi, đã đánh dấu trong bài.'],
['Antigravity','Dashboard','Chụp giao diện mới','Chụp lại giao diện mới cho mình.','Mình đã chụp xong ba màn hình.']]
const RONG=[[55,85,60],[40,70,90,45],[62,92,74],[48,80,55,72],[58,66,88],[36,90,64]]
const cua=(i,them='')=>`<span class="w ${CS[i][0]}"><span class="t">${CS[i][0]}</span><span class="n">${(them?[62,80]:RONG[i%6]).map(r=>`<i style="--r:${r}%"></i>`).join('')}${them}</span></span>`
const VT=[[3,5],[38,2],[52,14],[12,22],[46,34],[2,44],[28,50],[51,54],[17,33]]
$('#ban').innerHTML=VT.map(([x,y],i)=>cua([0,3,6,4,1,7,5,8,2][i]).replace('class="w',`style="--x:${x}%;--y:${y}%" class="w`)).join('')

const hub=$('#hub'),dau=n=>`<div class="dh">AI Window Hub${n}</div>`
function tatCa(ve){hub.innerHTML=dau('')+`<div class="luoi">${CS.map((c,i)=>`<button class="o" data-i="${i}">${cua(i)}<b>${c[2]}</b></button>`).join('')}</div>`;if(ve!=null)hub.querySelector(`[data-i="${ve}"]`).focus()}
hub.onclick=e=>{const o=e.target.closest('[data-i]'),v=e.target.closest('.ve');if(v)return tatCa(v.dataset.ve);if(!o)return;const i=o.dataset.i,c=CS[i]
hub.innerHTML=dau(`<button class="ve" data-ve="${i}">Xem tất cả</button>`)+`<div class="mot"><div class="w ${c[0]}"><span class="t">${c[0]}</span><div class="noi"><p class="toi">${c[3]}</p><p>${c[4]}</p></div></div></div>`;hub.querySelector('.ve').focus()}
tatCa()

$('#theo-app').innerHTML=dau('')+APP.map(a=>`<div class="nhom"><h3>${a}</h3><div class="luoi">${CS.map((c,i)=>c[0]==a?`<div class="o${c[1]==DU[0]?' tr':''}">${cua(i)}<small>${c[1]}</small></div>`:'').join('')}</div></div>`).join('')

const tabs=$('.tabs');tabs.innerHTML=DU.map(d=>`<button role="tab">${d}</button>`).join('')
const chon=k=>{[...tabs.children].forEach((b,j)=>{b.setAttribute('aria-selected',j==k);b.tabIndex=j==k?0:-1});$('#theo-du-an').innerHTML=CS.map((c,i)=>c[1]==DU[k]?`<div class="o">${cua(i)}<b>${c[2]}</b></div>`:'').join('')}
;[...tabs.children].forEach((b,k)=>{b.onclick=()=>chon(k);b.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:2}[e.key];if(d){const n=(k+d)%3;chon(n);tabs.children[n].focus()}}});chon(0)

const CHO=5;$('#tuong').innerHTML=CS.map((c,i)=>`<button data-i="${i}" aria-label="${c[0]}, ${c[2]}">${cua(i,i==CHO?'<span class="xin">Cho phép</span>':'')}</button>`).join('')
$('#tuong').onclick=e=>{const b=e.target.closest('button');if(!b)return;const dung=b.dataset.i==CHO;b.classList.toggle('thay',dung);$('.thu').textContent=dung?'Đúng ô này. ChatGPT đang chờ mình bấm “Cho phép”.':'Ô này không chờ gì. Bạn thử ô khác nhé.'}
// Đường nối từ tấm bảng của robot sang chân ghế của Hùng, các tờ xin phép nằm ở cuối đường
const THIEP=[...document.querySelectorAll('.noi .thiep')],DONG=[[0,0,-7],[12,-33,5],[-6,-66,-3]]
const noi=()=>{const c=$('.cho').getBoundingClientRect(),[a,b]=['wh-cho','wh-robot'].map(t=>{const r=$(`[data-canh=${t}]`).getBoundingClientRect();return{l:r.left-c.left,r:r.right-c.left,t:r.top-c.top,b:r.bottom-c.top,h:r.height}}),doc=b.t>a.b,y=b.t+b.h*.52
const d=doc?`M${b.r-14} ${y}C${c.width+6} ${y-130} ${c.width-4} ${a.b+90} ${Math.min(a.r+34,c.width-86)} ${a.b-24}`:`M${b.l} ${y}C${b.l-110} ${y-135} ${a.r+190} ${y-135} ${a.r+66} ${a.b-26}`
$('.noi path').setAttribute('d',d);THIEP.forEach((e,i)=>{e.style.offsetPath=`path("${d}")`;e.style.transform=`translate(${DONG[i][0]}px,${DONG[i][1]}px) rotate(${DONG[i][2]}deg)`})}
noi();addEventListener('resize',noi);addEventListener('load',noi)
const xong=()=>{$('.nghi').textContent='À, xong rồi!'}
$('#bien button').onclick=e=>{e.target.textContent='Đã cho phép';e.target.disabled=true;if(!document.documentElement.classList.contains('dong')){THIEP.forEach(t=>t.hidden=true);xong()}};
(() => {
const $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
const kep = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), em = (x) => { x = kep(x); return x * x * (3 - 2 * x); }, ra = (x) => 1 - (1 - kep(x)) ** 3;
const nay = (x) => { x = kep(x); return 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2; }; // tới nơi, quá đà chút rồi về
const doan = (s, a, b, vao = 0.3, het = 0.3) => Math.min(em((s - a) / vao), em((b - s) / het)); // hiện từ giây a tới giây b
const TAU = Math.PI * 2;
const NHAN = 'cubic-bezier(.2,1.4,.4,1)', EM = 'cubic-bezier(.3,.7,.2,1)';
const TRO = '<svg viewBox="0 0 24 28" width="26"><path d="M3 2v20l5.5-5 3.7 8.5 4-1.8-3.7-8.2H20z" fill="#fff" stroke="#1b2150" stroke-width="2" stroke-linejoin="round"/></svg>';
let canhTheo = () => null; // lấy một cảnh theo tên, có sau khi bộ máy chạy

/* ---------- Món vẽ thêm ---------- */
const sang = (c, x, y, r, mau, a) => { if (a <= 0) return; c.save(); c.globalAlpha = a; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, mau); g.addColorStop(1, mau + '00'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.restore(); };
const tia = (c, x, y, r1, r2, k, mau, n = 8, day = 6) => { if (k <= 0 || k >= 1) return; c.save(); c.strokeStyle = mau; c.lineWidth = day; c.lineCap = 'round'; c.globalAlpha = 1 - em((k - 0.5) * 2); const a = r1 + (r2 - r1) * ra(k), b = r1 + (r2 - r1) * ra(k * 1.6); for (let i = 0; i < n; i++) { const g = i / n * TAU + 0.2; c.beginPath(); c.moveTo(x + Math.cos(g) * a, y + Math.sin(g) * a); c.lineTo(x + Math.cos(g) * b, y + Math.sin(g) * b); c.stroke(); } c.restore(); };
const bong = (c, x, y, k, duoi, ve) => { if (k <= 0) return; c.save(); c.translate(x + duoi * 46, y + 62); c.scale(k, k); c.translate(-duoi * 46, -62); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-68, -44, 136, 88, 40); c.fill(); c.beginPath(); c.moveTo(duoi * 14, 36); c.lineTo(duoi * 48, 66); c.lineTo(duoi * 46, 24); c.fill(); ve(); c.restore(); };
const than = (c, mau) => { c.fillStyle = mau; c.beginPath(); c.roundRect(-6, -27, 12, 33, 6); c.fill(); c.beginPath(); c.arc(0, 19, 7, 0, TAU); c.fill(); };

/* ---------- Các cảnh ----------
   dau: tâm x, y, bán kính x, y; co: gốc cổ; mat: từng mắt [x, y, độ nghiêng, nửa rộng, nửa cao], hai mắt đầu liếc theo chuột
   vung(t, s): tối đa bốn vùng [tâm x, y, bán kính x, y, gốc x, y, góc, dời x, dời y]; nhin(s): ép hướng nhìn; nham(s): ép nhắm; bam: giây nhảy tới khi bấm */
const CANH = {
  // đang nhắn ChatGPT; mở cửa sổ Claude khuất phía sau lên mới thấy nó xin phép từ lâu
  'wh-mo': { co: [149, 250], dau: [209, 130, 110, 130], mat: [[233, 171, 0, 10, 6], [267, 175.5, -0.3, 6, 6]], nhe: 0.6, vong: 13.5, bam: 5.4,
    nhin: (s) => (s < 2.8 ? [0.3 + 0.2 * Math.sin(s * 2), 0.5] : s < 5.4 ? [0.8, 0] : s < 9.8 ? [1, -0.5] : [0.8, 0]),
    vung(t, s) { const go = doan(s, 0.4, 2.7, 0.15, 0.2), nhap = Math.sin(kep((s - 6.2) / 0.25) * Math.PI) + Math.sin(kep((s - 9.2) / 0.25) * Math.PI), giat = Math.sin(kep((s - 6.7) / 0.4) * Math.PI); return [[354, 437, 75, 40, 249, 440, 0, Math.sin(t * 13) * 2 * go, Math.sin(t * 23) * 2.6 * go + nhap * 4], [199, 150, 230, 260, 139, 280, -giat * 0.03, 0, -giat * 4]]; },
    ve(c, s, g) {
      const h = $('#hoi'), dat = (k, v) => { if (g[k] !== v) { g[k] = v; return true; } };
      g.khung ??= { chat: $('.toi', h), dap: $$('.dap i', h), go: $('.go span', h), ten: $('.cl .t', h), nut: $('.xq i', h), tro: h.appendChild(Object.assign(document.createElement('div'), { className: 'tro', innerHTML: TRO })) };
      const { chat, dap, go, ten, nut, tro } = g.khung, CAU = 'Viết lời mời sinh nhật';
      if (dat('chu', s < 2.8 ? CAU.slice(0, Math.max(0, Math.round((s - 0.4) / 2.1 * CAU.length))) : '')) go.textContent = g.chu;
      if (dat('gui', s >= 2.8)) { chat.style.opacity = g.gui ? 1 : 0; if (g.gui) chat.animate([{ opacity: 0, translate: '0 60%' }, { opacity: 1, translate: '0 0' }], { duration: 260, easing: EM }); }
      dap.forEach((e, i) => (e.style.cssText = `transform-origin:0 50%;transform:scaleX(${em((s - 3.3 - i * 0.55) / 0.55)})`));
      if (dat('truoc', s < 6.3 || s >= 12.8 ? 'gpt' : 'claude')) { h.classList.toggle('gpt', g.truoc === 'gpt'); $(g.truoc === 'gpt' ? '.gp' : '.cl', h).animate(g.truoc === 'gpt' ? [{ translate: '0 4%' }, { translate: '0 0' }] : [{ scale: 0.93 }, { scale: 1 }], { duration: 300, easing: NHAN }); }
      h.classList.toggle('lam', s >= 9.4 && s < 12.8); // Claude chỉ xin phép lúc đang khuất, nên không báo trước cho người xem
      const cho = s < 5.4 ? 0 : s < 8.3 ? 1 : 2; if (dat('cho', cho)) { const [x, y] = [[60, 80], [30, 8], [17, 58]][cho]; tro.style.left = x + '%'; tro.style.top = y + '%'; }
      tro.style.opacity = s > 5.2 && s < 10 ? 1 : 0; ten.classList.toggle('nhan', s > 6.15 && s < 6.35); nut.classList.toggle('nhan', s > 9.2 && s < 9.4);
      const k = s > 6.7 ? nay((s - 6.7) / 0.4) * em((9 - s) * 5) : 0; bong(c, 420, 88, k, -1, () => than(c, '#e5484d'));
    } },
  // chờ lâu quá: nhịp chân, xem đồng hồ, gục dần rồi giật mình
  'wh-cho': { co: [330, 400], dau: [285, 180, 150, 190], mat: [[272, 264, -0.2, 23, 6], [366, 238, -0.33, 21, 6.5]], nhe: 0.3, vong: 9, bam: 7.3,
    guc(s) { return this.vui ? 0 : this.guc0(s); }, guc0: (s) => em((s - 4) / 2.6) * (1 - em((s - 7.3) / 0.2)),
    nhin(s) { return this.vui ? [1, -0.3] : this.nhin0(s); }, nhin0: (s) => (s < 2.4 ? [0.5, 0.9] : s < 4 ? [1, -0.4] : s < 7.3 ? [0, 0.8] : [0.6, -0.3]),
    nham(s) { return this.vui ? 0 : this.nham0(s); }, nham0: (s) => em((s - 4.2) / 1.6) * (1 - em((s - 7.3) / 0.12)),
    vung(t, s) { const k = this.guc(s), giat = Math.sin(kep((s - 7.3) / 0.5) * Math.PI), nhip = doan(s, 0.2, 4, 0.3, 0.4), xem = doan(s, 0.4, 2.4, 0.4, 0.5);
      return [[100, 1215, 190, 170, 190, 1290, Math.max(0, Math.sin(t * 9)) * 0.07 * nhip, 0, 0], [285, 230, 330, 400, 330, 520, -k * 0.025, 0, 8 + k * 18 - giat * 8], [450, 590, 190, 150, 640, 620, xem * 0.05, 0, -xem * 8]]; },
    ve(c, s) {
      for (let i = 0; i < 3; i++) { const k = (s - 4.9 - i * 0.7) / 1.5; if (k <= 0 || k >= 1 || s > 7.3 || this.vui) continue; c.save(); c.globalAlpha = Math.sin(k * Math.PI); c.fillStyle = '#1b2150'; c.font = `700 ${34 + k * 26}px Lexend,sans-serif`; c.fillText('z', 432 + k * 40, 190 - k * 90); c.restore(); }
    } },
  // robot giơ bảng nhấp nhổm; được cho phép thì mừng
  'wh-robot': { co: [420, 470], dau: [420, 260, 250, 230], mat: [[262, 277, 0, 27, 34], [390, 310, 0, 29, 34]], nhe: 0.7, vong: 4, tuChop: true, // mắt đèn: tự vẽ lúc chớp
    nhin: (s) => (s < 2 ? [-0.9, 0] : s < 3.4 ? [-0.2, 0.9] : [0.4, 0]),
    bang(t, s) { if (this.vui) { const k = kep((t - this.vui) / 1.6); return [Math.sin(k * TAU * 2) * 0.03 * (1 - k), -Math.abs(Math.sin(k * TAU)) * 34 * (1 - k)]; } const k = doan(s, 2, 3.5, 0.2, 0.35); return [Math.sin(t * 1.5) * 0.008 + Math.sin(t * 15) * 0.016 * k, -k * 22]; },
    vung(t, s) { const [a, y] = this.bang(t, s); return [[324, 680, 640, 390, 324, 680, a, 0, y], [643, 45, 80, 95, 608, 135, Math.sin(t * (this.vui ? 9 : 5)) * 0.1, 0, 0]]; },
    ve(c, s, g, t) {
      const [a, y] = this.bang(t, s), b = $('#bien'); b.style.transform = `translateY(${y * g.anh.clientWidth / g.W}px) rotate(${a}rad)`;
      const X = g.nx * 13, Y = g.ny * 7, che = (x, z) => { c.fillStyle = g.den ??= (() => { const v = document.createElement('canvas'); v.width = v.height = 1; const q = v.getContext('2d'); q.drawImage(g.hinh, 326, 292, 1, 1, 0, 0, 1, 1); return `rgb(${[...q.getImageData(0, 0, 1, 1).data].slice(0, 3)})`; })(); c.beginPath(); c.ellipse(x + X, z + Y, 32, 42, 0.12, 0, TAU); c.fill(); };
      if (!this.vui && s >= 2.1 && !g.gui) { g.gui = true; guiThiep(); } if (s < 2) g.gui = false; // tờ xin phép bay đi đúng lúc giơ bảng
      if (!this.vui) { if (g.ch > 0.02) for (const [x, z] of [[262, 277], [390, 310]]) { che(x, z); c.fillStyle = '#fff1c9'; c.beginPath(); c.ellipse(x + X, z + Y, 20, Math.max(3, 30 * (1 - g.ch)), 0, 0, TAU); c.fill(); } sang(c, 643, 38, 95, '#ffd264', 0.35 + 0.35 * Math.sin(t * 5)); return; }
      // mắt cười: che mắt cũ rồi vẽ hai nét cong
      for (const [x, z] of [[262, 277], [390, 310]]) { che(x, z); c.strokeStyle = '#fff1c9'; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.arc(x + X, z + Y + 12, 23, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); }
      tia(c, 643, 38, 54, 84, (t - this.vui) / 0.9, '#fff', 10, 9);
    } },
  // soi hết khung này tới khung khác
  'wh-tim': { co: [770, 400], dau: [730, 210, 150, 190], mat: [[672, 246, -0.1, 36, 15], [783, 217, -0.2, 20, 12]], nhe: 0.55, vong: 7.2,
    nhin: (s) => [Math.sin(s / 7.2 * TAU - Math.PI / 2), 0.25],
    vung: (t, s) => { const x = Math.sin(s / 7.2 * TAU - Math.PI / 2); return [[640, 290, 250, 300, 520, 540, x * 0.03, x * 5, Math.sin(t * 2.3) * 3]]; },
    ve(c, s) { // khung đang được nhìn tới thì sáng lên
      const x = Math.sin(s / 7.2 * TAU - Math.PI / 2);
      [[[24, 158], [246, 238], [278, 838], [40, 905]], [[250, 275], [374, 312], [398, 750], [280, 782]], [[378, 346], [474, 374], [486, 696], [402, 716]], [[1044, 372], [1125, 350], [1103, 716], [1027, 696]], [[1130, 316], [1248, 284], [1211, 786], [1104, 754]], [[1252, 250], [1464, 186], [1450, 910], [1212, 838]]].forEach((p, i) => {
        const k = em(1 - Math.abs(x - [-0.95, -0.7, -0.35, 0.35, 0.7, 0.95][i]) / 0.3); if (k <= 0) return; c.save(); c.globalAlpha = k * 0.55; c.lineJoin = 'round'; c.fillStyle = c.strokeStyle = '#fff'; c.lineWidth = 22; c.beginPath(); p.forEach(([a, b], j) => { const X = a + (j === 0 || j === 3 ? 11 : -11), Y = b + (j < 2 ? 13 : -13); j ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.closePath(); c.fill(); c.stroke(); c.restore(); });
    } },
  // dò từng ô trên tường màn hình; bỏ qua ô đang chờ, để người đọc tự tìm
  'wh-nhin': { co: [150, 220], dau: [150, 110, 100, 115], mat: [[176, 135, -0.35, 13, 6], [215, 116, -0.5, 6, 6]], nhe: 0.6, vong: 8.1,
    nhin(s) { const i = this.thay ? CHO : Math.floor(s / 0.9) % 9; return [0.2 + (i % 3) * 0.4, -0.5 + Math.floor(i / 3) * 0.7]; },
    vung: (t, s) => [[215, 235, 60, 70, 235, 300, Math.sin(t * 2.4) * 0.03, 0, 0]],
    ve(c, s, g, t) {
      const i = this.thay ? -1 : Math.floor(s / 0.9) % 9; if (i !== g.o) { g.o = i; $$('#tuong button').forEach((b, k) => b.classList.toggle('do', k === i)); }
      if (this.thay) { const k = t - this.thay; bong(c, 316, 60, nay(k / 0.4), -1, () => { c.strokeStyle = '#17a673'; c.lineWidth = 11; c.lineCap = c.lineJoin = 'round'; c.setLineDash([78 * em((k - 0.2) / 0.4), 999]); c.beginPath(); c.moveTo(-23, 0); c.lineTo(-7, 16); c.lineTo(23, -16); c.stroke(); }); tia(c, 316, 60, 85, 112, (k - 0.3) / 0.8, '#fff', 12, 7); }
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
vec2 s=p;for(int i=0;i<2;i++){vec2 d=(p-M[i].xy)/vec2(M[i].w*.75,C[i]);s-=mat*vec2(3.4,1.1)*max(1.,M[i].w/15.)*exp(-dot(d,d));}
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
  const nap = async (g) => { if (g.nap) return; g.nap = true; const goc = g.anh.src.replace(/[^/]*$/, '');
    try { [g.hinh, ...g.manh] = await Promise.all([tai(g.anh.src), ...(CANH[g.el.dataset.canh].manh ?? []).map((m) => tai(goc + m))]); g.W = g.hinh.naturalWidth; g.H = g.hinh.naturalHeight;
      g.tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, g.tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, g.hinh); } catch { return; }
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    g.cv.style.cssText = `left:${-LE / g.W * 100}%;top:${-LE / g.H * 100}%;width:${(1 + 2 * LE / g.W) * 100}%;height:${(1 + 2 * LE / g.H) * 100}%`;
    g.san = true; g.s = 0; buoc(g, 0.001); g.anh.after(g.cv); g.el.classList.add('song'); };
  const gan = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && nap(ds.find((g) => g.el === e.target))), { rootMargin: '600px' });
  const thay = new IntersectionObserver((es) => es.forEach((e) => { const g = ds.find((x) => x.el === e.target); if (e.isIntersecting && !g.hien) g.s = 0; g.hien = e.isIntersecting; }), { threshold: 0.2 });
  ds.forEach((g) => { gan.observe(g.el); thay.observe(g.el); g.el.addEventListener('click', (e) => { if (g.bam !== undefined && !e.target.closest('button')) g.s = g.bam; }); });
  function buoc(g, dt) {
    const w = Math.min(g.W, Math.round(g.anh.clientWidth * Math.min(devicePixelRatio, 2))), h = Math.round(w * g.H / g.W); if (!w) return; const z = w / g.W, cw = Math.round(w + 2 * LE * z), ch0 = Math.round(h + 2 * LE * z);
    if (g.cv.width !== cw || g.cv.height !== ch0) { g.cv.width = cw; g.cv.height = ch0; } if (man.width !== w || man.height !== h) { man.width = w; man.height = h; }
    g.t += dt; g.s += dt; if (g.s > g.vong) g.s = 0;
    const r = g.anh.getBoundingClientRect(), theo = gio - chuot.luc < 2.5, ep = g.nhin?.(g.s) ?? [Math.sin(g.t * 0.7) * 0.25, 0], k = (n) => 1 - Math.exp(-n * dt);
    const lx = theo ? kep((chuot.x - r.left - g.dau[0] / g.W * r.width) / (innerWidth * 0.4), -1, 1) : ep[0], ly = theo ? kep((chuot.y - r.top - g.dau[1] / g.H * r.height) / (innerHeight * 0.5), -1, 1) : ep[1];
    g.nx += (lx - g.nx) * k(5); g.ny += (ly - g.ny) * k(5); g.mx += (lx - g.mx) * k(14); g.my += (ly - g.my) * k(14);
    const c = g.t - g.chopLuc; let ch = c < 0 ? 0 : c < 0.07 ? c / 0.07 : c < 0.11 ? 1 : c < 0.23 ? 1 - (c - 0.11) / 0.12 : 0; if (c > 0.23) g.chopLuc = g.t + 2.2 + Math.random() * 3; ch = Math.max(ch, g.nham?.(g.s) ?? 0); if (g.epChop !== undefined) ch = g.epChop;
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindTexture(gl.TEXTURE_2D, g.tx);
    u('KT', g.W, g.H); u('dau', ...g.dau); u('co', ...g.co); u('nhin', g.nx, g.ny); u('mat', g.mx, g.my); g.ch = ch; u('chop', g.tuChop ? 0 : ch); u('tho', Math.sin(g.t * 1.7) * 0.5 + 0.5); u('nhe', g.nhe ?? 1);
    const V = g.vung(g.t, g.s); for (let i = 0; i < 4; i++) { const a = V[i] ?? [0, 0, 0, 0, 0, 0, 0, 0, 0], m = g.mat[i] ?? [0, 0, 0, 0, 1]; u(`V[${i}]`, ...a.slice(0, 4)); u(`G[${i}]`, a[4], a[5]); u(`L[${i}]`, a[6], a[7], a[8]); u(`M[${i}]`, ...m.slice(0, 3), m[3] || 0.001); u(`C[${i}]`, m[4]); }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    g.cx.setTransform(1, 0, 0, 1, 0, 0); g.cx.clearRect(0, 0, cw, ch0); g.cx.setTransform(z, 0, 0, z, LE * z, LE * z); g.cx.drawImage(man, 0, 0, g.W, g.H); g.ve(g.cx, g.s, g, g.t);
  }
  canhTheo = (ten) => ds.find((g) => g.el.dataset.canh === ten);
  let truoc = performance.now();
  (function lap(n) { const dt = kep((n - truoc) / 1000, 0, 0.05); truoc = n; if (!dung) { gio += dt; for (const g of ds) if (g.san && g.hien) buoc(g, dt); } requestAnimationFrame(lap); })(truoc);
  // Chỉ dùng khi chụp kiểm tra trên máy: đặt một cảnh vào đúng giây cần xem
  if (import.meta.env.DEV) window.__vh = { ten: Object.keys(CANH), async xem(ten, s, x, y, chop, g0) { dung = true; const g = ds.find((d) => d.el.dataset.canh === ten); await nap(g); for (let i = 0; i < 100 && !g.san; i++) await new Promise((r) => setTimeout(r, 50)); const n = x === undefined ? g.nhin?.(s) ?? [0, 0] : [x, y]; Object.assign(g, { nx: n[0], ny: n[1], mx: n[0], my: n[1], s, epChop: chop, t: 3 + s }, g0); chuot.luc = -99; buoc(g, 0); return g.san; } };
}

/* ---------- Khung cửa sổ trong trang ---------- */
const khiThay = (el, f, nguong = 0.4) => { const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); f(); } }, { threshold: nguong }); o.observe(el); };
const theoMan = (el, giay, f) => { let h = false; new IntersectionObserver(([e]) => (h = e.intersectionRatio > 0.38), { threshold: 0.4 }).observe(el); setInterval(() => h && !document.hidden && f(), giay * 1000); }; // chỉ chạy khi thấy được gần nửa khung
const doi = (ms) => new Promise((r) => setTimeout(r, ms));

function gomCuaSo() { // chín cửa sổ hiện chồng lên nhau, con trỏ mở từng cái; rồi từng cái bay về Hub
  const ban = $('#ban'), ds = $$('.w', ban), THU_TU = [0, 3, 6, 4, 1, 7, 5, 8, 2], o = () => $$('.o', hub); // THU_TU khớp với thứ tự vẽ trong trang
  ds.forEach((w) => (w.style.opacity = 0)); o().forEach((e) => (e.style.opacity = 0)); let xong;
  const day = new Promise((r) => (xong = r));
  khiThay(ban, async () => { for (const w of ds) { w.style.opacity = ''; w.animate([{ opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1 }], { duration: 320, easing: NHAN }); await doi(110); } await doi(500); xong(); }, 0.6);
  khiThay(hub, async () => {
    await Promise.race([day, doi(1800)]); // người đọc lướt qua chồng cửa sổ thì Hub vẫn phải có ô
    if (!$('.luoi', hub)) return; hub.classList.add('bay');
    await Promise.all(o().map((e, i) => { const a = ds[THU_TU.indexOf(i)].getBoundingClientRect(), b = $('.w', e).getBoundingClientRect(); e.style.opacity = '';
      $('b', e).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 650 + i * 70, fill: 'backwards' });
      return $('.w', e).animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height})`, transformOrigin: '0 0', opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: 'none', transformOrigin: '0 0' }], { duration: 750, delay: i * 70, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'backwards' }).finished; }));
    hub.classList.remove('bay');
  }, 0.6);
  const tro = document.createElement('div'); tro.className = 'tro'; tro.innerHTML = TRO; let z = 20, n = 0;
  day.then(() => { ban.append(tro); theoMan(ban, 1.3, () => { const w = ds[[4, 0, 7, 2, 5, 8, 1, 6, 3][n++ % 9]]; tro.style.left = w.offsetLeft + w.offsetWidth * 0.55 + 'px'; tro.style.top = w.offsetTop + 10 + 'px'; setTimeout(() => { w.style.zIndex = ++z; w.animate([{ scale: 1 }, { scale: 1.06 }, { scale: 1 }], { duration: 300 }); }, 560); }); });
  // bấm một ô thì cửa sổ phóng ra từ chính ô đó
  let tu; hub.addEventListener('click', (e) => { tu = e.target.closest('[data-i]')?.getBoundingClientRect(); }, true);
  hub.addEventListener('click', () => { const m = $('.mot .w', hub); if (m && tu) { const b = m.getBoundingClientRect(); m.animate([{ transformOrigin: '0 0', transform: `translate(${tu.left - b.left}px,${tu.top - b.top}px) scale(${tu.width / b.width},${tu.height / b.height})`, opacity: 0.4 }, { transformOrigin: '0 0', transform: 'none', opacity: 1 }], { duration: 380, easing: EM }); } else if (!m) o().forEach((x, i) => x.animate([{ opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1 }], { duration: 260, delay: i * 20, easing: EM, fill: 'backwards' })); tu = null; });
}
function doTheoApp() { // tìm dự án Dashboard: phải lướt hết từng nhóm
  const h = $('#theo-app'), ds = $$('.o', h), dung = ds.map((e) => e.classList.contains('tr')); let i = -1;
  khiThay(h, () => { ds.forEach((e) => e.classList.remove('tr')); theoMan(h, 0.5, () => { ds.forEach((e) => e.classList.remove('do')); i++; if (i > 15) { i = -1; ds.forEach((e) => e.classList.remove('tr')); return; } if (i > 8) return; ds[i].classList.add('do'); if (dung[i]) { ds[i].classList.add('tr'); $('small', ds[i]).animate([{ scale: 1.3 }, { scale: 1 }], { duration: 350, easing: NHAN }); } }); }, 0.5);
}
function tuDoiTab() { // tự lật ba dự án, người đọc chạm vào thì dừng
  const p = tabs.parentElement; let k = 0, tuLat = true;
  const vao = () => $$('#theo-du-an .o').forEach((e, i) => e.animate([{ opacity: 0, transform: `translate(${[-46, 0, 46][i]}px,26px) rotate(${[-5, 0, 5][i]}deg)` }, { opacity: 1, transform: 'none' }], { duration: 480, delay: i * 60, easing: NHAN, fill: 'backwards' }));
  tabs.addEventListener('click', vao); tabs.addEventListener('keydown', (e) => /Arrow(Left|Right)/.test(e.key) && vao());
  for (const x of ['pointerdown', 'focusin']) p.addEventListener(x, () => (tuLat = false));
  khiThay(p, () => { vao(); theoMan(p, 3, () => { if (tuLat) { chon((k = (k + 1) % 3)); vao(); } }); }, 0.6);
}
function tuongManHinh() { // các ô tự làm việc, ô đang chờ thì đứng yên
  $('#tuong').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const g = canhTheo('wh-nhin');
    if (+b.dataset.i === CHO) { if (g && !g.thay) g.thay = g.t; b.animate([{ scale: 0.92 }, { scale: 1 }], { duration: 400, easing: NHAN }); }
    else b.animate([0, -5, 5, -3, 0].map((x) => ({ translate: x + 'px' })), { duration: 300 }); });
}
/* Hai bên cùng chờ: tờ xin phép bay sang chỗ Hùng rồi nằm dồn ở chân ghế; được phép thì bay về, kết quả bay sang */
let daGui = 0, choPhep = false;
const bay = (e, nguoc, ms = 1300) => { const o = { duration: ms, easing: 'cubic-bezier(.45,0,.4,1)' }; // phóng to thu nhỏ phải nằm trong transform, nếu không sẽ kéo lệch cả đường bay
  e.animate([{ transform: 'scale(.4)' }, { transform: 'scale(1.12)', offset: 0.35 }, { transform: 'scale(1)' }], { ...o, composite: 'add' });
  return e.animate([{ offsetDistance: nguoc ? '100%' : '0%' }, { offsetDistance: nguoc ? '0%' : '100%' }], o).finished; };
function guiThiep() { if (choPhep) return; if (daGui < THIEP.length) { const e = THIEP[daGui++]; e.style.opacity = 1; bay(e); } else THIEP.at(-1).animate([{ transform: 'scale(1)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }], { duration: 400, composite: 'add' }); }
function bangRobot() {
  THIEP.forEach((e) => (e.style.opacity = 0));
  $('#bien button').addEventListener('click', async () => {
    choPhep = true; const g = canhTheo('wh-robot'), hung = canhTheo('wh-cho'), [e, ...con] = THIEP; con.forEach((x) => (x.style.opacity = 0));
    e.getAnimations().forEach((a) => a.cancel()); e.style.opacity = 1; e.textContent = 'Được, làm đi'; e.classList.add('duoc'); await bay(e, true, 950); if (g) g.vui = g.t;
    e.style.opacity = 0; await doi(1300); e.classList.replace('duoc', 'xong'); e.textContent = 'Kết quả đây'; e.style.opacity = 1; await bay(e, false, 1200); xong(); $('.nghi').animate([{ scale: 0.8 }, { scale: 1 }], { duration: 350, easing: NHAN }); if (hung) hung.vui = hung.t;
  });
}
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { document.documentElement.classList.add('dong'); $('#hoi .w').insertAdjacentHTML('beforeend', '<div class="lv"><i></i><i></i><i></i><i></i></div>'); for (const f of [nhanVat, gomCuaSo, doTheoApp, tuDoiTab, tuongManHinh, bangRobot]) try { f(); } catch (e) { console.warn('Bỏ qua một chuyển động:', e); } }
})();
