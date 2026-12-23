// Trang Về Hùng: bốn cảnh nhân vật. Shader uốn ảnh cho đầu xoay, mắt liếc và chớp.
// Ảnh nhân vật đã tách nền (tach-nen.mjs trong mockup), nên đồ vật 3D bay được cả phía trước lẫn phía sau người.
// Một renderer vẽ cho mọi cảnh rồi chép sang canvas 2D của từng cảnh, để máy chỉ phải giữ một ngữ cảnh WebGL.
// Đơn vị: chiều cao ảnh = 1, gốc ở giữa ảnh. Toạ độ mặt trong CANH là pixel của ảnh, đổi ảnh thì đo lại.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mau, hop, cau, o, nhom, xu, clap, cuonSach } from './do-vat.js';

/* ---------- Danh sách công cụ (luôn chạy) ---------- */
// Rê hoặc chọn một câu bên trái thì màn hình bên phải đổi sang công cụ đó
{const li=[...document.querySelectorAll('.do li')],khung=document.querySelector('.man div'),ban=document.querySelector('.ban'),anh=li.map(l=>{const a=l.querySelector('img').cloneNode();a.loading='eager';khung.append(a);return a});
const chon=i=>{li.forEach((l,k)=>l.classList.toggle('chon',k===i));anh.forEach((a,k)=>a.classList.toggle('chon',k===i));ban.style.setProperty('--m',li[i].style.getPropertyValue('--m'))};
li.forEach((l,i)=>['pointerenter','focusin','click'].forEach(e=>l.addEventListener(e,()=>chon(i))));chon(0)}

const V = (x, y, z) => new THREE.Vector3(x, y, z), kep = THREE.MathUtils.clamp, PI = Math.PI;
const gan = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const bat = (x) => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2; // nảy nhẹ khi bay ra
const em = (x) => { x = kep(x, 0, 1); return x * x * (3 - 2 * x); };

/* rong, cao, day: khung nhìn. dau: tâm và bán kính đầu. co: từ cằm tới chân cổ. mat: hai tròng mắt, rm: nửa bề ngang mắt */
// khongMat: mắt đang nhìn xuống thì không liếc, không chớp. man: ô màn hình xanh lá sẽ thay bằng hình vẽ. bong: bóng dưới chân [x, y, rx, ry]
const CANH = {
  chao: { rong: 1.62, cao: 1.22, day: -0.5, dau: [478, 280, 215, 275], co: [535, 690], mat: [[376, 328], [520, 318]], rm: 28, dung: vongQuanh },
  'ky-thuat': { rong: 1.16, cao: 1.12, day: -0.56, dau: [316, 635, 108, 134], co: [742, 812], mat: [[291.5, 664], [358, 669]], rm: 18, man: [516, 610, 539, 303], bong: [[-0.24, -0.47, 0.3, 0.045], [0.18, -0.445, 0.42, 0.04]], dung: mayChu },
  'quay-phim': { rong: 1.36, cao: 1.16, day: -0.58, dau: [497, 110, 80, 103], co: [208, 246], mat: [[470, 130], [525, 129]], rm: 13, bong: [[0, -0.475, 0.2, 0.035], [-0.33, -0.5, 0.22, 0.035]], dung: anhChup },
  nghi: { rong: 1.6, cao: 1.52, day: -0.56, dau: [535, 165, 125, 165], co: [300, 390], mat: [[515, 249], [592, 257]], rm: 18, khongMat: true, nhe: 0.45, dinh: 0.74, bong: [[0.02, -0.44, 0.34, 0.05]], dung: chiaBuoc },
};

/* ---------- Đồ vật riêng của trang này ---------- */
const mayTinh = (den, w = 0.2) => nhom(hop(w, 0.066, 0.15, mau('#eef1ff')), ...den.map((m, i) => { const d = o(-w * 0.36 + i * 0.026, 0, 0.076, cau(0.0085, new THREE.MeshBasicMaterial({ color: m }))); d.userData.den = i; return d; }), o(w * 0.2, 0.008, 0.075, hop(w * 0.38, 0.008, 0.005, mau('#9aa6dc'), 0.002)), o(w * 0.2, -0.012, 0.075, hop(w * 0.38, 0.008, 0.005, mau('#9aa6dc'), 0.002)));
const tuMay = (n, w) => nhom(...Array.from({ length: n }, (_, i) => o(0, (i - (n - 1) / 2) * 0.076, 0, mayTinh([['#12a562', '#12a562'], ['#12a562', '#ff9d1c'], ['#12a562', '#2340d9']][i % 3], w))));
function oKhoa(k = 1) {
  const g = new THREE.Group();
  const duong = new THREE.CurvePath(); duong.add(new THREE.LineCurve3(V(-0.042, 0, 0), V(-0.042, 0.06, 0)));
  duong.add(new THREE.CubicBezierCurve3(V(-0.042, 0.06, 0), V(-0.042, 0.118, 0), V(0.042, 0.118, 0), V(0.042, 0.06, 0))); duong.add(new THREE.LineCurve3(V(0.042, 0.06, 0), V(0.042, 0.03, 0)));
  const quai = nhom(new THREE.Mesh(new THREE.TubeGeometry(duong, 60, 0.0125, 14), mau('#dfe4f7', 0.25))); quai.position.y = 0.05; quai.userData.quai = true;
  g.add(quai, hop(0.15, 0.125, 0.056, mau('#ffb52b'), 0.022), o(0, 0.012, 0.028, cau(0.015, mau('#1b2150'))), o(0, -0.014, 0.028, hop(0.012, 0.04, 0.012, mau('#1b2150'), 0.004)));
  g.scale.setScalar(k); return nhom(g);
}
function mayQuay() {
  const den = mau('#2b2f4d'), xam = mau('#4a5079'), ong = (r, d, m) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d, 40), m); c.rotation.x = PI / 2; return c; };
  const cuon = (x, y) => { const c = ong(0.05, 0.03, mau('#2340d9')); c.position.set(x, y, 0); return nhom(c, o(x, y, 0.017, cau(0.012, mau('#ffffff')))); };
  const kinh = nhom(o(0, 0, 0.02, ong(0.034, 0.05, xam)), o(0, 0, 0.05, ong(0.04, 0.02, den)), o(0, 0, 0.055, ong(0.028, 0.014, mau('#8ed1fc', 0.12)))); kinh.rotation.y = PI / 2; kinh.position.x = 0.1;
  return nhom(hop(0.2, 0.11, 0.07, den, 0.016), cuon(-0.05, 0.095), cuon(0.052, 0.095), kinh, o(-0.05, 0.02, 0.036, cau(0.009, mau('#e0393e'))));
}
const MAU_BUOC = ['#e0393e', '#ff9d1c', '#ffc533', '#12a562', '#2340d9', '#7b4dff'];
const khoiBuoc = () => nhom(...MAU_BUOC.map((m, i) => o(((i % 3) - 1) * 0.062, (i < 3 ? 0.031 : -0.031), 0, hop(0.058, 0.058, 0.058, mau(m), 0.012))));

/* ---------- Bốn cảnh. Mỗi cảnh trả về hàm chạy mỗi khung hình ---------- */
// Màn đầu: đồ vật của cả hành trình bay thành vòng quanh người. Kéo để xoay, bấm một món để tới đoạn kể về nó.
function vongQuanh(c) {
  const MON = [[oKhoa(1.05), 'Bảo mật', '#ky-thuat'], [mayQuay(), 'Quay phim', '#quay-phim'], [khoiBuoc(), 'Chia việc cho AI', '#lam-voi-ai'], [cuonSach('#e0393e', 0.15, 0.2, 0.045), 'Thư viện sách', '#cong-cu'], [tuMay(3), 'Vận hành hệ thống', '#ky-thuat'], [clap(), 'Dựng video', '#quay-phim'], [xu(0.075), 'Money Lab', '#cong-cu']];
  const vat = MON.map(([v, ten, link], i) => { const g = nhom(v); g.userData = { ten, link, i, to: 1 }; c.do.add(g); return g; });
  let goc = 0.35, toc = 0, keo = null, tro = null; const nhan = document.createElement('div'); nhan.className = 'nhan'; c.hop.append(nhan);
  const tia = new THREE.Raycaster(), diem = new THREE.Vector2(), cv = c.cv;
  const tim = (e) => { const r = cv.getBoundingClientRect(); diem.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2); tia.setFromCamera(diem, c.mt); let h = tia.intersectObjects(vat, true)[0]; if (!h) return null; let n = h.object; while (n.userData.link === undefined) n = n.parent; return n.position.z < 0 && Math.abs(n.position.x) < 0.24 ? null : n; };
  cv.addEventListener('pointerdown', (e) => { keo = { x: e.clientX, dau: e.clientX, luc: performance.now(), mon: tim(e) }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', (e) => { if (keo) { const d = (e.clientX - keo.x) / c.hop.clientWidth * 1.9; keo.x = e.clientX; goc -= d; toc = -d * 60; tro = null; } else if (e.pointerType !== 'touch') tro = tim(e); cv.style.cursor = keo ? 'grabbing' : tro ? 'pointer' : 'grab'; });
  const tha = (e) => { if (keo && e.type === 'pointerup' && keo.mon && Math.abs(e.clientX - keo.dau) < 6 && performance.now() - keo.luc < 500) document.querySelector(keo.mon.userData.link).scrollIntoView({ behavior: 'smooth' }); keo = null; };
  cv.addEventListener('pointerup', tha); cv.addEventListener('pointercancel', tha); cv.addEventListener('pointerleave', () => (tro = null));
  const p = V();
  return (t, dt) => {
    toc = keo ? toc * 0.8 : gan(toc, tro ? 0 : -0.26, tro ? 9 : 1.6, dt); if (!keo) goc += toc * dt;
    for (const g of vat) {
      const s = g.userData, k = bat(kep((t - 0.25 - s.i * 0.09) / 0.8, 0, 1)), a = goc + (s.i / vat.length) * PI * 2, R = 0.6 * k;
      g.position.set(Math.cos(a) * R, 0.02 - Math.sin(a) * 0.27 * k + Math.sin(t * 1.2 + s.i * 2) * 0.012, Math.sin(a) * 0.5 * k);
      s.to = gan(s.to, tro === g ? 1.28 : 1, 12, dt); g.scale.setScalar(Math.max(k, 0.001) * s.to);
      g.rotation.set(0.12 + c.chuot.y * 0.2, Math.sin(t * 0.7 + s.i) * 0.45 + c.chuot.x * 0.4 + (1 - k) * 3, Math.sin(t * 0.9 + s.i * 3) * 0.08);
    }
    nhan.classList.toggle('hien', !!tro);
    if (tro) { nhan.textContent = tro.userData.ten; p.copy(tro.position); p.y += 0.21; p.project(c.mt); const w = c.k.rong, h = c.k.cao, A = c.hop.clientWidth; nhan.style.transform = `translate(${(0.5 + (p.x * w) / 2) * A}px,${(0.5 - c.k.day - h / 2 - (p.y * h) / 2) * A}px) translate(-50%,-50%)`; }
  };
}
// Kỹ thuật: hai tủ máy chủ phía sau bàn, ổ khoá phía trên tự mở rồi đóng, màn hình chạy nhật ký kiểm tra máy.
function mayChu(c) {
  const trai = tuMay(12, 0.24), phai = tuMay(12, 0.24), khoa = oKhoa(1.2); c.do.add(trai, phai, khoa); const den = [], quai = [];
  c.do.traverse((n) => { if (n.userData.den !== undefined) den.push(n); if (n.userData.quai) quai.push(n); });
  const v = document.createElement('canvas'), g = v.getContext('2d'); v.width = 860; v.height = 484; const hinh = new THREE.CanvasTexture(v); hinh.colorSpace = THREE.NoColorSpace; c.u.man.value = hinh;
  const VIEC = ['máy chủ 01', 'máy chủ 02', 'sao lưu dữ liệu', 'tường lửa', 'chứng chỉ', 'máy chủ 03', 'ổ đĩa', 'mật khẩu cũ'], DONG = 7; let dong = -1;
  const ghi = (n) => { g.fillStyle = '#141842'; g.fillRect(0, 0, 860, 484); g.font = '600 34px Lexend, sans-serif'; g.textBaseline = 'middle'; for (let i = 0; i < DONG; i++) { const s = n - DONG + 1 + i; if (s < 0) continue; const y = 46 + i * 65, cu = s === n, canh = s % VIEC.length === 7; g.fillStyle = cu ? '#9aa6dc' : canh ? '#ffc533' : '#3ecf7a'; g.beginPath(); g.arc(46, y, 11, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillText(VIEC[s % VIEC.length], 82, y); g.fillStyle = cu ? '#9aa6dc' : canh ? '#ffc533' : '#3ecf7a'; g.textAlign = 'right'; g.fillText(cu ? 'đang xem' : canh ? 'cần đổi' : 'ổn', 822, y); g.textAlign = 'left'; } hinh.needsUpdate = true; };
  return (t) => {
    const k = (tre) => Math.max(0.001, bat(kep((t - tre) / 0.8, 0, 1))), n = 3 + Math.floor(t / 1.1); if (n !== dong) ghi((dong = n));
    trai.position.set(0.02, -0.04 - (1 - k(0.1)) * 0.3, -0.3); trai.rotation.set(0.02, 0.3 + c.chuot.x * 0.15, 0); trai.scale.setScalar(k(0.1));
    phai.position.set(0.4, -0.08 - (1 - k(0.22)) * 0.3, -0.3); phai.rotation.set(0.02, -0.4 + c.chuot.x * 0.15, 0); phai.scale.setScalar(k(0.22));
    khoa.position.set(-0.24, 0.3 + Math.sin(t * 1.3) * 0.014, 0.05); khoa.rotation.set(0.05 + c.chuot.y * 0.2, 0.3 + Math.sin(t * 0.8) * 0.2 + c.chuot.x * 0.4, -0.06); khoa.scale.setScalar(k(0.4));
    const w = t % 4.2, m = em((w - 1) / 0.35) - em((w - 2.9) / 0.18); for (const q of quai) { q.position.y = 0.05 + m * 0.03; q.rotation.y = m * 0.7; }
    den.forEach((d, i) => (d.visible = Math.sin(t * (3 + (i * 7) % 5) + i * 2.3) > -0.55));
  };
}
// Quay phim: ảnh chụp bay quanh. Bấm nút là máy nháy và nhả ra một tấm mới.
const CANH_DEP = [
  (g) => { nen(g, '#ffb27a', '#ffe2a8'); tron(g, 176, 92, 30, '#fff4d0'); nui(g, '#b4567a', [[0, 170], [70, 90], [130, 150], [190, 80], [256, 160]]); nui(g, '#5b2f63', [[0, 205], [60, 160], [140, 205], [210, 150], [256, 190]]); },
  (g) => { nen(g, '#7fd0f5', '#d8f3ff'); tron(g, 60, 56, 22, '#ffd84d'); g.fillStyle = '#1c86c9'; g.fillRect(0, 128, 256, 128); g.fillStyle = '#ffe3a6'; g.beginPath(); g.ellipse(70, 262, 190, 52, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(170, 78); g.lineTo(170, 140); g.lineTo(212, 140); g.fill(); g.fillStyle = '#e0393e'; g.fillRect(150, 144, 66, 10); },
  (g) => { nen(g, '#2a2f7d', '#6a4fb5'); for (let i = 0; i < 26; i++) tron(g, (i * 97) % 256, (i * 53) % 130, 1 + (i % 3), '#fff'); tron(g, 190, 60, 20, '#ffe9a8'); nui(g, '#141842', [[0, 190], [80, 120], [150, 190], [220, 140], [256, 180]]); },
  (g) => { nen(g, '#bfeccb', '#f4ffe6'); [['#8fd39b', 150], ['#58b26d', 180], ['#2f8a4c', 212]].forEach(([m, y], i) => { g.fillStyle = m; g.beginPath(); g.moveTo(0, 256); for (let x = 0; x <= 256; x += 8) g.lineTo(x, y + Math.sin(x / 38 + i * 2) * 14); g.lineTo(256, 256); g.fill(); }); tron(g, 200, 60, 24, '#ffb52b'); },
];
function nen(g, a, b) { const l = g.createLinearGradient(0, 0, 0, 200); l.addColorStop(0, a); l.addColorStop(1, b); g.fillStyle = l; g.fillRect(0, 0, 256, 256); }
function tron(g, x, y, r, m) { g.fillStyle = m; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
function nui(g, m, d) { g.fillStyle = m; g.beginPath(); g.moveTo(0, 256); d.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(256, 256); g.fill(); }
function tamAnh(i) {
  const v = document.createElement('canvas'); v.width = v.height = 256; CANH_DEP[i](v.getContext('2d'));
  const t = new THREE.CanvasTexture(v); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return nhom(hop(0.19, 0.225, 0.012, mau('#ffffff', 0.6), 0.006), o(0, 0.018, 0.0066, new THREE.Mesh(new THREE.PlaneGeometry(0.162, 0.162), new THREE.MeshBasicMaterial({ map: t }))));
}
function anhChup(c) {
  const CHO = [[-0.27, 0.36, -0.12, 0.14, 0.3], [0.27, 0.37, -0.1, -0.12, -0.3], [-0.49, 0.2, 0.04, -0.1, 0.35], [0.47, 0.13, 0.05, 0.1, -0.35]], MAY = V(-0.24, -0.08, 0.2);
  // máy quay trên chân ba, ống kính quay về phía người xem
  const dau = mayQuay(), chan = new THREE.Group(), que = (x, z) => { const d = V(x, -0.36, z), m = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.008, d.length(), 16), mau('#23264a')); m.position.copy(d).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m; };
  chan.add(que(-0.13, 0.06), que(0.13, 0.06), que(0, -0.12), cau(0.022, mau('#4a5079'))); const may = nhom(chan, o(0, 0.075, 0, dau)); may.position.set(-0.33, -0.15, 0.08); c.do.add(may); dau.scale.setScalar(1.15);
  const anh = CANH_DEP.map((_, i) => { const g = tamAnh(i); g.userData = { cho: i, luc: 0.5 + i * 0.22 }; c.do.add(g); return g; });
  const loe = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7), new THREE.ShaderMaterial({ transparent: true, depthTest: false, uniforms: { m: { value: 0 } }, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform float m;void main(){float d=length(v),t=max(0.,1.-abs(v.x*v.y)*60.)*max(0.,1.-d);float a=clamp((exp(-d*d*14.)*1.4+t*.8)*m,0.,1.);gl_FragColor=vec4(1.,1.,1.,a*smoothstep(1.,.7,d));}' })); loe.position.copy(MAY); loe.renderOrder = 9; c.do.add(loe);
  let ke = 0, chop = 0, gio = 0;
  document.querySelector('.chup').addEventListener('click', () => { chop = 1; c.nhay(); const g = anh[ke++ % anh.length]; g.userData.luc = gio + 0.06; });
  return (t, dt) => {
    gio = t; may.scale.setScalar(Math.max(0.001, bat(kep(t / 0.7, 0, 1)))); dau.rotation.set(-chop * 0.15 + c.chuot.y * 0.15, -1.15 + c.chuot.x * 0.35 + Math.sin(t * 0.6) * 0.12, 0); chop = Math.max(0, chop - dt * 3.2); loe.material.uniforms.m.value = chop;
    for (const g of anh) {
      const s = g.userData, [x, y, z, rz, ry] = CHO[s.cho], q = kep((t - s.luc) / 0.95, 0, 1), k = bat(q);
      g.visible = q > 0; g.position.lerpVectors(MAY, V(x, y, z), k); g.position.z += Math.sin(kep(q, 0, 1) * PI) * 0.25; g.position.y += Math.sin(t * 1.1 + s.cho * 2) * 0.012;
      g.scale.setScalar(Math.max(0.001, 0.25 + 0.85 * k)); g.rotation.set(c.chuot.y * 0.25, ry + c.chuot.x * 0.4 + Math.sin(t * 0.7 + s.cho) * 0.12 + (1 - k) * 4, rz);
    }
  };
}
// Để AI làm giúp: một khối việc tách thành sáu bước, viên bi chạy qua từng bước, rồi khối ráp lại.
function chiaBuoc(c) {
  const buoc = MAU_BUOC.map((m) => { const g = nhom(hop(0.115, 0.115, 0.115, mau(m), 0.022)); c.do.add(g); return g; }), bi = cau(0.034, mau('#ffffff', 0.2)); c.do.add(bi);
  const TAM = V(0, c.k.dinh ?? 0.66, 0.05), n = buoc.length, VONG = 7.4, noi = (i) => V((i - (n - 1) / 2) * 0.2, TAM.y - 0.05 + Math.cos(((i - (n - 1) / 2) / n) * 2.2) * 0.1 - 0.05, 0.05);
  const p = V(), g0 = new THREE.Euler(), a = V(), b = V();
  return (t) => {
    const k = bat(kep((t - 0.1) / 0.8, 0, 1)), v = Math.max(0, t - 0.4) % VONG, chay = (v - 2.1) / 0.42; // chay: bi đang ở bước thứ mấy
    buoc.forEach((g, i) => {
      const m = em((v - 1.1 - i * 0.06) / 0.6) - em((v - 5.6 - i * 0.05) / 0.6), xoay = t * 0.55 + c.chuot.x * 0.5;
      p.set(((i % 3) - 1) * 0.118, i < 3 ? 0.059 : -0.059, 0).applyEuler(g0.set(0.3, Math.sin(xoay) * 0.7, 0)).add(TAM);
      const nay = Math.max(0, 1 - Math.abs(chay - i - 1) * 2.4);
      g.position.lerpVectors(p, noi(i), m); g.position.y += Math.sin(m * PI) * 0.06 - nay * 0.03 + Math.sin(t * 1.4 + i * m) * 0.008;
      g.rotation.set(0.3, Math.sin(xoay) * 0.7 * (1 - m) + m * (c.chuot.x * 0.4 + 0.35), 0); g.scale.set(k * (1 + nay * 0.1), Math.max(0.001, k * (1 - nay * 0.18)), k);
    });
    bi.visible = chay > 0 && chay < n + 1; if (!bi.visible) return;
    const i = Math.floor(chay), f = chay - i; a.copy(i ? noi(i - 1) : noi(0).add(V(-0.2, 0.05, 0))); b.copy(i < n ? noi(i) : noi(n - 1).add(V(0.2, 0.05, 0)));
    bi.position.lerpVectors(a, b, f); bi.position.y += 0.085 + Math.sin(f * PI) * 0.09; bi.scale.setScalar(Math.min(1, chay * 3, (n + 1 - chay) * 3));
  };
}

/* ---------- Lớp nhân vật ---------- */
const FRAG = /* glsl */`
precision highp float;
varying vec2 vUv;
uniform sampler2D anh; uniform vec2 KT, dau, mat, chuot, e1, e2; uniform vec4 D; uniform vec4 oMan; uniform sampler2D man; uniform vec2 co; uniform float rm, chop, tho;
vec4 lay(vec2 p){ return texture2D(anh, vec2(p.x, KT.y - p.y) / KT, -.6); }
float vom(vec2 p, vec2 c, vec2 r){ vec2 q = (p - c) / r; return max(0., 1. - dot(q, q)); }
void moMat(inout vec4 c, vec2 p, vec2 e){
  float s = rm / 18.; vec2 q = (p - e) / s; float u = q.x / 18.; if (abs(u) > 1. || abs(q.y) > 10.) return;
  float v = 1. - u * u, mo = 7.5 * v, day = 6. * v, mi = mix(-mo, day, chop);
  float trong = smoothstep(0., 1., q.y + mo + .5) * (1. - smoothstep(mi - .5, mi + .5, q.y)) * smoothstep(.0, .12, chop);
  c.rgb = mix(c.rgb, lay(vec2(p.x, e.y - 10.5 * s)).rgb * .97, trong);
  c.rgb = mix(c.rgb, vec3(.13, .08, .07), (1. - smoothstep(.5, 1.5, abs(q.y - mi))) * smoothstep(.12, .5, chop) * smoothstep(0., .3, v) * .9);
}
void main(){
  vec2 p = vec2(vUv.x, 1. - vUv.y) * KT; float f = D.z / 108.;
  p.y += tho * 2.4 * f * vom(p, vec2(D.x, D.y + D.w * 2.), vec2(D.z * 2.4, D.w * 1.7));
  float quanh = 1. - smoothstep(.95, 1.5, length((p - D.xy) / D.zw)), duoi = 1. - smoothstep(co.x, co.y, p.y), m = quanh * duoi;
  float a = -dau.x * .035 * m; vec2 t = vec2(D.x, co.x), q = p - t;
  p = t + vec2(q.x * cos(a) + q.y * sin(a), -q.x * sin(a) + q.y * cos(a));
  p -= dau * vec2(20., 11.) * f * (.22 * m + vom(p, D.xy, D.zw * 1.04) * duoi);
  float s = rm / 18.; vec2 r = vec2(11., 6.5) * s, d1 = (p - e1) / r, d2 = (p - e2) / r;
  vec4 c = lay(p - mat * vec2(4., 1.3) * s * (exp(-dot(d1, d1)) + exp(-dot(d2, d2))));
  moMat(c, p, e1); moMat(c, p, e2);
  if (oMan.z > 0.) { // màn hình xanh lá thay bằng hình vẽ
    vec2 h = (p - oMan.xy) / oMan.zw;
    if (h.x > -.006 && h.x < 1.006 && h.y > -.01 && h.y < 1.01) { float n = smoothstep(.12, .55, c.g - max(c.r, c.b)); c.g = min(c.g, max(c.r, c.b) + .02); vec2 v = clamp(h, 0., 1.); c.rgb = mix(c.rgb, texture2D(man, vec2(v.x, 1. - v.y)).rgb, n); }
  }
  if (c.a < .004) discard;
  gl_FragColor = c;
}`;
const VERT = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) khoiDong().catch((e) => { document.querySelectorAll('.song').forEach((n) => n.classList.remove('song')); console.warn('Không chạy được 3D, giữ ảnh tĩnh.', e); });

async function khoiDong() {
  const ve = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  ve.setClearColor(0, 0); ve.setScissorTest(true); ve.toneMapping = THREE.NoToneMapping;
  const moiTruong = new THREE.PMREMGenerator(ve).fromScene(new RoomEnvironment(), 0.04).texture, tai = new THREE.TextureLoader();
  let maxW = 1, maxH = 1; const chuot = { x: 0, y: 0, luc: -1e9 };
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') { chuot.x = e.clientX; chuot.y = e.clientY; chuot.luc = performance.now(); } }, { passive: true });

  const canh = await Promise.all([...document.querySelectorAll('[data-canh]')].map(async (hopEl) => {
    const k = CANH[hopEl.dataset.canh], anh = await tai.loadAsync(hopEl.dataset.anh); anh.colorSpace = THREE.NoColorSpace; anh.premultiplyAlpha = true; anh.anisotropy = 8;
    const { width: W, height: H } = anh.image, sk = new THREE.Scene(), mt = new THREE.PerspectiveCamera(25, k.rong / k.cao, 0.1, 10);
    mt.position.set(0, k.day + k.cao / 2, k.cao / 2 / Math.tan(THREE.MathUtils.degToRad(12.5))); mt.updateMatrixWorld();
    sk.environment = moiTruong; sk.environmentIntensity = 0.62; const den = new THREE.DirectionalLight('#fff4e0', 1.9); den.position.set(-1.2, 2, 2.4); sk.add(den);
    const u = { anh: { value: anh }, KT: { value: new THREE.Vector2(W, H) }, D: { value: new THREE.Vector4(...k.dau) }, co: { value: new THREE.Vector2(...k.co) }, e1: { value: new THREE.Vector2(...k.mat[0]) }, e2: { value: new THREE.Vector2(...k.mat[1]) }, rm: { value: k.rm }, oMan: { value: new THREE.Vector4(...(k.man ?? [0, 0, 0, 0])) }, man: { value: null }, chop: { value: 0 }, tho: { value: 0 }, dau: { value: new THREE.Vector2() }, mat: { value: new THREE.Vector2() }, chuot: { value: new THREE.Vector2() } };
    const nguoi = new THREE.Mesh(new THREE.PlaneGeometry(W / H, 1), new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, transparent: true, premultipliedAlpha: true, depthWrite: false, toneMapped: false }));
    sk.add(nguoi);
    for (const [x, y, rx, ry] of k.bong ?? []) { // bóng dưới chân
      const b = new THREE.Mesh(new THREE.PlaneGeometry(rx * 2, ry * 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, vertexShader: VERT, fragmentShader: 'varying vec2 vUv;void main(){float d=length(vUv*2.-1.);gl_FragColor=vec4(.08,.09,.28,.3*pow(max(0.,1.-d),1.4));}' })); b.position.set(x, y, 0); b.renderOrder = -1; sk.add(b);
    }
    const cv = document.createElement('canvas'), but = cv.getContext('2d'); cv.setAttribute('aria-hidden', 'true');
    const pt = (n) => n * 100 + '%'; Object.assign(cv.style, { width: pt(k.rong), height: pt(k.cao), left: pt((1 - k.rong) / 2), bottom: pt(k.day + 0.5) });
    hopEl.append(cv);
    const c = { k, hop: hopEl, cv, mt, do: new THREE.Group(), chuot: u.chuot.value, u, t: 0, hien: false, chopLuc: 1.6 + Math.random() * 2, nhay() { c.chopLuc = c.t + 0.05; } };
    sk.add(c.do); const chay = k.dung(c); let batDau = false, nhin = 0;
    const co = () => { const r = Math.min(devicePixelRatio, 1.6); cv.width = Math.round(hopEl.clientWidth * k.rong * r); cv.height = Math.round(hopEl.clientWidth * k.cao * r); maxW = Math.max(maxW, cv.width); maxH = Math.max(maxH, cv.height); };
    new ResizeObserver(() => { co(); if (hopEl.classList.contains('song')) c.buoc(0); }).observe(hopEl); co();
    new IntersectionObserver(([e]) => (c.hien = e.isIntersecting), { rootMargin: '40px' }).observe(hopEl);
    new IntersectionObserver(([e], q) => { if (e.isIntersecting) { batDau = true; q.disconnect(); } }, { threshold: 0.35 }).observe(hopEl);
    c.buoc = (dt) => {
      c.t += batDau || c.gia ? dt : 0; const t = c.t, r = hopEl.getBoundingClientRect(), theo = performance.now() - chuot.luc < 2500;
      // chuột nghỉ thì nhìn người xem, vài giây lại liếc sang chữ
      const liec = t % 6.5 > 4.6 && t % 6.5 < 5.8, ben = hopEl.dataset.canh === 'quay-phim' && innerWidth > 800 ? 0.7 : innerWidth > 800 ? -0.7 : 0;
      let lx = theo ? kep((chuot.x - r.left - (r.width * k.dau[0]) / W) / (innerWidth * 0.38), -1, 1) : liec ? ben : 0, ly = theo ? kep((chuot.y - r.top - (r.height * k.dau[1]) / H) / (innerHeight * 0.5), -1, 1) : liec ? (k.dinh ? -0.5 : 0.1) : 0;
      if (c.gia) [lx, ly] = c.gia; if (k.nhe) { lx *= k.nhe; ly *= k.nhe; }
      const g = (v, x, y, n) => v.set(gan(v.x, x, n, dt), gan(v.y, y, n, dt)); if (!k.khongMat) g(u.mat.value, lx, ly, 14); g(u.dau.value, lx, ly, 5); g(u.chuot.value, theo || c.gia ? lx : 0, theo || c.gia ? ly * 0.5 : 0, 3);
      u.tho.value = Math.sin(t * 1.7) * 0.5 + 0.5; const h = t - c.chopLuc; u.chop.value = k.khongMat || h < 0 ? 0 : h < 0.07 ? h / 0.07 : h < 0.11 ? 1 : h < 0.23 ? 1 - (h - 0.11) / 0.12 : 0; if (h > 0.23) c.chopLuc = t + 2.2 + Math.random() * 3;
      chay(t, dt);
      if (ve.domElement.width < maxW || ve.domElement.height < maxH) ve.setSize(maxW, maxH, false);
      ve.setViewport(0, 0, cv.width, cv.height); ve.setScissor(0, 0, cv.width, cv.height); ve.render(sk, mt);
      but.clearRect(0, 0, cv.width, cv.height); but.drawImage(ve.domElement, 0, ve.domElement.height - cv.height, cv.width, cv.height, 0, 0, cv.width, cv.height);
    };
    c.buoc(0); hopEl.classList.add('song'); return c;
  }));
  let truoc = performance.now();
  ve.setAnimationLoop((n) => { const dt = Math.min(0.05, (n - truoc) / 1000); truoc = n; if (!window.__dung) for (const c of canh) if (c.hien) c.buoc(dt); });
  // Chỉ dùng khi chụp kiểm tra: dừng vòng lặp, chạy một cảnh tới giây mong muốn
  if (import.meta.env.DEV) window.__canh = { chay(i, giay, x = 0, y = 0) { window.__dung = true; const c = canh[i]; c.gia = [x, y]; for (let k = 0; k < giay * 60; k++) c.buoc(1 / 60); return c.t; } };
}
