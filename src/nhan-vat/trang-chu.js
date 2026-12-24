// Màn đầu trang chủ. Một canvas gồm hai lớp:
// 1. Ảnh nhân vật, được shader uốn theo chiều sâu nên đầu xoay, mắt liếc và chớp mà vẫn đúng khuôn mặt đã vẽ.
// 2. Đồ vật 3D của từng dự án, bay ra từ màn hình.
// Giữa hai lớp là cánh tay robot, cắt thành bốn mảnh (mockup/2026-12-24-trang-chu/cat-manh.mjs). Mỗi lần Hùng nhấn nút, màn hình đổi dự án và robot chuyển một tờ giấy từ chồng rối vào khay.
// Đơn vị: chiều cao ảnh = 1, gốc toạ độ ở giữa ảnh. Trong shader dùng pixel của ảnh gốc 1536x1024.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mau, hop, cau, o, nhom, mon, xu, clap, cuonSach } from './do-vat.js';

// Tên, liên kết, ảnh của từng dự án do src/pages/index.astro đưa sang (bài chưa kể thì ghi "Sắp kể"). Ở đây chỉ giữ hình 3D theo slug.
const VAT = { 'money-lab': tien, 'bo-nao-thu-hai': nao, 'slide-toi-video': phim, 'ai-window-hub': cuaSo, 'thu-vien-sach': sach, 'bang-dieu-khien': dongHo };
const DU_AN = JSON.parse(document.getElementById('du-an-3d').textContent).map((d) => ({ ...d, dung: VAT[d.slug] }));
const CAO = 1.3, GIUA = 0.15, MOI_DU_AN = 2; // chiều cao khung, tâm khung, số giây mỗi dự án
const NGUON = new THREE.Vector3(0.065, 0.17, 0.02); // giữa màn hình, tính trong hệ của đồ vật
const LECH = -0.086; // đồ vật dựng theo ảnh cũ, dời ngang cho khớp màn hình mới

const canh = document.querySelector('.canh');
const it = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (canh && !it) khoiDong().catch((e) => console.warn('Không chạy được 3D, giữ ảnh tĩnh.', e));

/* ---------- Đồ vật ---------- */
function tien() {
  const cot = [0.1, 0.15, 0.205, 0.27].map((h, i) => mon(hop(0.07, h, 0.07, mau(['#8fe0b4', '#4cc98a', '#12a562', '#0c7a48'][i]), 0.014), -0.06 + i * 0.09, 0.355 + h / 2, 0.05, { tre: i * 0.09 }));
  return [...cot, mon(xu(0.062), -0.155, 0.47, 0.1, { quay: 1.1, tre: 0.3 }), mon(xu(0.045), 0.03, 0.61, 0.06, { quay: -1.4, tre: 0.42 }), mon(xu(0.052), 0.345, 0.5, 0.12, { quay: 0.9, tre: 0.36 })];
}
function nao() {
  const g = new THREE.Group(), nut = [[-0.21, 0.03, 0.03, 0.03, '#ffffff'], [-0.1, 0.13, -0.05, 0.036, '#2340d9'], [0.05, 0.15, 0.06, 0.026, '#ffffff'], [0.2, 0.09, -0.04, 0.038, '#ff7a59'], [0.22, -0.04, 0.06, 0.028, '#ffffff'], [-0.12, -0.07, 0.09, 0.034, '#b79bff'], [0.07, -0.09, -0.07, 0.03, '#2340d9']];
  g.add(cau(0.072, mau('#7b4dff')));
  const truc = new THREE.Vector3(0, 1, 0);
  for (const [x, y, z, r, m] of nut) {
    const v = new THREE.Vector3(x, y, z), que = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, v.length(), 12), mau('#e6defc'));
    que.position.copy(v).multiplyScalar(0.5); que.quaternion.setFromUnitVectors(truc, v.clone().normalize());
    g.add(que, o(x, y, z, cau(r, mau(m))));
  }
  return [mon(g, 0.075, 0.462, 0.09, { quay: 0.55 })];
}
function phim() {
  const den = mau('#23264a'), trang = mau('#ffffff'), do_ = mau('#e0393e');
  const slide = nhom(hop(0.25, 0.165, 0.018, trang), o(-0.045, 0.048, 0.012, hop(0.12, 0.022, 0.012, den, 0.005)), ...[0, 1, 2].map((i) => o(-0.07 + i * 0.07, -0.022, 0.014, hop(0.056, 0.062, 0.016, do_, 0.008))));
  return [mon(slide, -0.06, 0.475, 0.05, { xoay: [0.05, 0.4, 0.06] }), mon(clap(), 0.235, 0.405, 0.1, { xoay: [0.06, -0.35, -0.06], tre: 0.2 })];
}
function cuaSo() {
  const khung = (nen, thanh, dong) => nhom(hop(0.23, 0.16, 0.018, mau(nen)), o(0, 0.065, 0.006, hop(0.23, 0.032, 0.02, mau(thanh), 0.009)), ...['#ff6b5e', '#ffc533', '#3ecf7a'].map((m, i) => o(-0.096 + i * 0.017, 0.065, 0.018, cau(0.0055, mau(m)))), ...dong.map((w, i) => o(-0.095 + w / 2, 0.025 - i * 0.028, 0.011, hop(w, 0.012, 0.01, mau(thanh), 0.005))));
  return [mon(khung('#cfd8ff', '#2340d9', [0.12, 0.17, 0.09]), -0.09, 0.51, -0.02, { xoay: [0, 0.42, 0.04] }), mon(khung('#ffffff', '#1b2150', [0.16, 0.1, 0.14]), 0.075, 0.45, 0.13, { xoay: [0, 0.05, 0], tre: 0.14 }), mon(khung('#d9f6e4', '#12a562', [0.1, 0.15, 0.12]), 0.245, 0.52, 0.02, { xoay: [0, -0.42, -0.04], tre: 0.28 })];
}
function sach() {
  return [mon(cuonSach('#e0393e'), -0.115, 0.47, 0.03, { xoay: [0.05, 0.6, 0.16] }), mon(cuonSach('#2340d9', 0.14, 0.2), 0.05, 0.505, 0.1, { xoay: [0, 0.38, -0.05], tre: 0.12 }), mon(cuonSach('#0c7a48'), 0.2, 0.455, 0.05, { xoay: [0.05, 0.5, -0.14], tre: 0.24 }), mon(cuonSach('#7b4dff', 0.105, 0.14), 0.325, 0.55, 0.09, { xoay: [0.1, 0.65, 0.12], tre: 0.34 })];
}
function dongHo() {
  const g = nhom(hop(0.24, 0.17, 0.03, mau('#1b2150'), 0.02));
  [['#12a562', 0], ['#ffc533', 1], ['#e0393e', 2]].forEach(([m, i]) => { const c = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.011, 16, 32, Math.PI / 3 - 0.09), mau(m)); c.rotation.z = Math.PI - (i + 1) * (Math.PI / 3) + 0.045; c.position.set(0, -0.035, 0.02); g.add(c); });
  const kim = nhom(o(0, 0.028, 0, hop(0.009, 0.064, 0.009, mau('#ffffff'), 0.004))); kim.position.set(0, -0.035, 0.03); kim.userData.kim = true;
  g.add(kim, o(0, -0.035, 0.03, cau(0.013, mau('#ffffff'))));
  const may = (den) => nhom(hop(0.15, 0.052, 0.09, mau('#eef1ff')), ...den.map((m, i) => o(-0.05 + i * 0.02, 0, 0.046, cau(0.006, mau(m)))), o(0.035, 0, 0.045, hop(0.055, 0.008, 0.004, mau('#9aa6dc'), 0.002)));
  return [mon(g, -0.055, 0.48, 0.07, { xoay: [0.02, 0.3, 0.03] }), ...[0, 1, 2].map((i) => mon(may([['#12a562', '#12a562'], ['#12a562', '#ffc533'], ['#e0393e', '#12a562']][i]), 0.225, 0.4 + i * 0.066, 0.08, { xoay: [0.12, -0.45, 0], tre: 0.15 + i * 0.1 }))];
}

/* ---------- Lớp ảnh ---------- */
const FRAG = /* glsl */`
precision highp float;
varying vec2 vUv;
uniform sampler2D anh, manA, manB; uniform float tiA, tiB, doi, chop, tho, nhan;
uniform vec2 dau, mat, chuot;
const vec2 KT = vec2(1536., 1024.);
vec3 lay(vec2 p){ return texture2D(anh, vec2(p.x, KT.y - p.y) / KT).rgb; }
float vom(vec2 p, vec2 c, vec2 r){ vec2 q = (p - c) / r; return max(0., 1. - dot(q, q)); }
vec3 man(sampler2D t, float ti, vec2 uv){ // lấp đầy màn 16:9, giữ góc trên trái
  float k = (526. / 299.) / ti; vec2 s = k > 1. ? vec2(1., 1. / k) : vec2(k, 1.);
  return texture2D(t, vec2(uv.x * s.x, 1. - uv.y * s.y)).rgb; }
void moMat(inout vec3 c, vec2 p, vec2 e, float nghieng){
  vec3 da = lay(vec2(p.x, e.y - 7.6 + (p.x - e.x) * nghieng)); // lấy màu trước khi rẽ nhánh, nếu không GPU chọn sai mức ảnh thu nhỏ và lóe điểm màu lạ
  vec2 q = p - e; q.y -= q.x * nghieng; float u = q.x / 13.6; if (abs(u) > 1. || abs(q.y) > 7.) return;
  float v = 1. - u * u, mo = 6.3 * pow(v, .6), day = 4.4 * v, mi = mix(-mo, day, chop);
  float trong = smoothstep(0., 1., q.y + mo + .5) * (1. - smoothstep(mi - .5, mi + .5, q.y)) * smoothstep(.0, .12, chop);
  c = mix(c, da * .97, trong);
  c = mix(c, vec3(.13, .08, .07), (1. - smoothstep(.5, 1.5, abs(q.y - mi))) * smoothstep(.12, .5, chop) * smoothstep(0., .3, v) * .9);
}
void main(){
  vec2 p = vec2(vUv.x, 1. - vUv.y) * KT, g = p;
  // chiều sâu chung của cảnh: người ở gần hơn màn hình
  p -= chuot * 4. * vom(g, vec2(228., 480.), vec2(235., 520.));
  p.y += tho * 1.8 * vom(g, vec2(225., 370.), vec2(165., 170.));
  // bàn tay ấn nút xuống; chừa góc màn hình ngay cạnh
  p.y -= nhan * 7. * vom(g, vec2(440., 508.), vec2(78., 50.)) * max(1. - smoothstep(462., 471., g.x), smoothstep(509., 515., g.y));
  // đầu: nghiêng quanh cổ, rồi trượt theo mặt cong
  float quanh = 1. - smoothstep(.92, 1.45, length((p - vec2(232., 142.)) / vec2(80., 103.)));
  float co = 1. - smoothstep(230., 276., p.y), m = quanh * co;
  float a = -dau.x * .035 * m; vec2 t = vec2(232., 252.), q = p - t;
  p = t + vec2(q.x * cos(a) + q.y * sin(a), -q.x * sin(a) + q.y * cos(a));
  float cong = vom(p, vec2(232., 156.), vec2(86., 108.));
  p -= dau * vec2(15., 8.) * (.22 * m + cong * co);
  // tròng mắt
  vec2 e1 = vec2(209.2, 161.2), e2 = vec2(258.8, 161.);
  vec2 d1 = (p - e1) / vec2(8.5, 5.), d2 = (p - e2) / vec2(8.5, 5.);
  vec2 s = p - mat * vec2(3.2, 1.) * (exp(-dot(d1, d1)) + exp(-dot(d2, d2)));
  vec3 c = lay(s);
  moMat(c, p, e1 + vec2(-2., .2), .05); moMat(c, p, e2 + vec2(2., .2), -.05);
  // màn hình: thay phần xanh lá bằng ảnh dự án, trang mới trượt từ dưới lên
  vec2 h = (p - vec2(485., 191.)) / vec2(526., 299.);
  if (h.x > -.006 && h.x < 1.006 && h.y > -.01 && h.y < 1.01){
    float k = smoothstep(.12, .55, c.g - max(c.r, c.b)); c.g = min(c.g, max(c.r, c.b) + .02);
    vec2 u = clamp(h, 0., 1.); float bien = 1. - doi;
    vec3 x = u.y < bien ? man(manA, tiA, vec2(u.x, u.y + doi * .25)) * (1. - doi * .6) : man(manB, tiB, vec2(u.x, u.y - bien));
    c = mix(c, x, k);
  }
  float w = smoothstep(0., .02, vUv.x) * smoothstep(0., .02, 1. - vUv.x) * smoothstep(0., .03, 1. - vUv.y);
  gl_FragColor = vec4(c * w, w);
}`;

/* ---------- Cánh tay robot ---------- */
// Toạ độ theo pixel của ảnh gốc: vai, khuỷu, cổ tay lúc nghỉ, và chỗ cổ tay dừng khi thả giấy vào khay, khi nhặt giấy ở chồng rối
const VAI = [1098, 416], KHUYU = [1198, 317], CO_TAY = [1316, 328], THA = [1322, 351], NHAT = [1172, 456], VONG = 4.2, NHANH = 2.25; // VONG: độ dài một lượt chuyển giấy, NHANH: chạy nhanh gấp mấy để xong trong một cảnh 2 giây
const muot = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
function robot(hinh) {
  const g = new THREE.Group(), don = (x, y) => [(x - 768) / 1024, (512 - y) / 1024];
  const [giay, cang, kep, bap] = [[3, 1346, 448], [1, ...KHUYU], [2, ...CO_TAY], [0, ...VAI]].map(([k, x, y], i) => { // mảnh vẽ trước nằm dưới
    const geo = new THREE.PlaneGeometry(370 / 1024, 250 / 1024), uv = geo.attributes.uv, c = k % 2, h = k >> 1;
    for (let j = 0; j < 4; j++) uv.setXY(j, (uv.getX(j) + c) / 2, (uv.getY(j) + 1 - h) / 2);
    geo.translate((1060 + 185 - x) / 1024, (y - 270 - 125) / 1024, 0);
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: { t: { value: hinh }, mo: { value: 1 } }, transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform sampler2D t;uniform float mo;void main(){vec4 c=texture2D(t,v);gl_FragColor=vec4(c.rgb,c.a*mo);}' }));
    m.renderOrder = i + 1; g.add(m); return m;
  });
  const D1 = Math.hypot(KHUYU[0] - VAI[0], KHUYU[1] - VAI[1]), D2 = Math.hypot(CO_TAY[0] - KHUYU[0], CO_TAY[1] - KHUYU[1]);
  const gocBap = Math.atan2(KHUYU[1] - VAI[1], KHUYU[0] - VAI[0]), gocCang = Math.atan2(CO_TAY[1] - KHUYU[1], CO_TAY[0] - KHUYU[0]);
  const dat = (m, x, y) => m.position.set(...don(x, y), 0), di = (a, b, k, len = 0) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * len];
  let t = VONG;
  g.userData = { nhan() { if (t >= VONG) t = 0; }, buoc(dt, gio) {
    t = Math.min(VONG, t + dt * NHANH);
    const NHAC = [1300, 312]; let w, lac = 0;
    if (t < 0.5) w = di(CO_TAY, THA, muot(t / 0.5));
    else if (t < 0.95) w = di(THA, NHAC, muot((t - 0.5) / 0.45));
    else if (t < 1.95) { const k = muot((t - 0.95) / 1); w = di(NHAC, NHAT, k, 25); lac = Math.sin(k * Math.PI) * 0.16; }
    else if (t < 2.25) w = NHAT;
    else if (t < 3.7) { const k = muot((t - 2.25) / 1.45); w = di(NHAT, CO_TAY, k, 75); lac = -Math.sin(k * Math.PI) * 0.14; }
    else { w = CO_TAY; lac = Math.sin((t - 3.7) * 12) * Math.exp(-(t - 3.7) * 5) * 0.05; }
    if (t >= VONG) w = [w[0], w[1] + Math.sin(gio * 1.6) * 1.5];
    // khuỷu: giao của hai đường tròn, chọn phía trên
    const dx = w[0] - VAI[0], dy = w[1] - VAI[1], d = Math.hypot(dx, dy), a = (D1 * D1 - D2 * D2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, D1 * D1 - a * a));
    const e = [VAI[0] + (dx * a + dy * h) / d, VAI[1] + (dy * a - dx * h) / d];
    dat(bap, ...VAI); bap.rotation.z = gocBap - Math.atan2(e[1] - VAI[1], e[0] - VAI[0]);
    dat(cang, ...e); cang.rotation.z = gocCang - Math.atan2(w[1] - e[1], w[0] - e[0]);
    dat(kep, ...w); kep.rotation.z = lac;
    // tờ giấy: rơi xuống nằm phẳng trên khay, rồi tờ mới dựng dần lên từ chồng rối
    const mo = giay.material.uniforms.mo; giay.rotation.z = 0; mo.value = 1;
    if (t >= 0.5 && t < 1.95) { const k = muot((t - 0.5) / 0.3); dat(giay, 1352 + 6 * k, 471 + 62 * k); giay.scale.set(1 + 0.08 * k, 1 - 0.8 * k, 1); mo.value = 1 - muot((t - 0.85) / 0.25); }
    else { const k = t < 0.5 ? 1 : muot((t - 2.1) / 0.6), sy = 0.16 + 0.84 * k, r = lac * 1.3, x = 19, y = 65; giay.scale.set(1, sy, 1); if (t >= 1.95 && t < 2.1) mo.value = (t - 1.95) / 0.15; giay.rotation.z = r;
      const c = Math.cos(-r), s = Math.sin(-r), gx = 11, gy = 55 * sy; dat(giay, w[0] + x * c - y * s + gx * c - gy * s, w[1] + x * s + y * c + gx * s + gy * c); }
  } };
  return g;
}

async function khoiDong() {
  const ve = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  ve.toneMapping = THREE.NoToneMapping; ve.setClearColor(0, 0);
  const bt = ve.domElement; bt.className = 'bt'; bt.setAttribute('aria-hidden', 'true');
  const tai = new THREE.TextureLoader(), hoa = (f) => tai.loadAsync(f).then((t) => { t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; return t; });
  const [anh, hinhTay, ...man] = await Promise.all([hoa(canh.dataset.nen), hoa(canh.dataset.manh), ...DU_AN.map((d) => hoa(d.anh))]);

  const sk = new THREE.Scene(), mt = new THREE.PerspectiveCamera(25, 1.5 / CAO, 0.1, 10);
  mt.position.set(0, GIUA, CAO / 2 / Math.tan(THREE.MathUtils.degToRad(12.5)));
  const pm = new THREE.PMREMGenerator(ve); sk.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; sk.environmentIntensity = 0.62;
  const den = new THREE.DirectionalLight('#fff4e0', 1.9); den.position.set(-1.2, 2, 2.4); sk.add(den);
  const u = { anh: { value: anh }, manA: { value: man[0] }, manB: { value: man[0] }, tiA: { value: DU_AN[0].ti }, tiB: { value: DU_AN[0].ti }, doi: { value: 1 }, chop: { value: 0 }, tho: { value: 0 }, nhan: { value: 0 }, dau: { value: new THREE.Vector2() }, mat: { value: new THREE.Vector2() }, chuot: { value: new THREE.Vector2() } };
  const nen = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1), new THREE.ShaderMaterial({ uniforms: u, fragmentShader: FRAG, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', depthWrite: false, depthTest: false, toneMapped: false }));
  nen.renderOrder = -1; // không đặt transparent, vì three vẽ vật trong suốt sau cùng và sẽ che đồ vật
  const tay = robot(hinhTay); sk.add(nen, tay);
  const bo = DU_AN.map((d) => { const g = new THREE.Group(); g.add(...d.dung()); g.position.x = LECH; g.visible = false; g.userData.t = 0; sk.add(g); return g; });

  /* Tên dự án dưới bàn và chấm chọn */
  const the = document.createElement('div'); the.className = 'san';
  the.innerHTML = `<a class="ten"><b></b><span></span></a><div class="cham" role="group" aria-label="Chọn dự án">${DU_AN.map((d, i) => `<button type="button" aria-label="${d.ten}" data-i="${i}"></button>`).join('')}</div>`;
  const vao = document.createElement('a'); vao.className = 'vao';
  const nutDo = document.createElement('button'); nutDo.type = 'button'; nutDo.className = 'nut-do'; nutDo.setAttribute('aria-label', 'Sang dự án tiếp theo'); canh.append(bt, vao, the, nutDo);
  const ten = the.querySelector('.ten'), cham = [...the.querySelectorAll('button')];

  let dung = false, so = -1, tuChay = true, denLuot = 0, gio = 0, nhin = 0, coChuot = -99, chopLuc = 2.2, hien = true, giu = false, luc = -9; // luc: lúc nhấn nút gần nhất
  const muc = { x: 0, y: 0 };
  function chon(i) {
    if (i === so) return;
    u.manA.value = man[Math.max(so, 0)]; u.tiA.value = DU_AN[Math.max(so, 0)].ti; u.manB.value = man[i]; u.tiB.value = DU_AN[i].ti; u.doi.value = so < 0 ? 1 : 0;
    if (so >= 0) { nhin = gio + 0.7; luc = gio; tay.userData.nhan(); } // nhấn nút, liếc sang màn hình, robot chạy một vòng
    so = i; denLuot = gio + MOI_DU_AN; const d = DU_AN[i];
    ten.href = vao.href = d.link; ten.querySelector('b').textContent = d.ten; ten.querySelector('span').textContent = d.nhan; vao.setAttribute('aria-label', d.ten + ': ' + d.nhan);
    ten.getAnimations().forEach((a) => a.cancel()); ten.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
    cham.forEach((c, k) => c.setAttribute('aria-pressed', k === i));
  }
  nutDo.addEventListener('click', () => chon((so + 1) % DU_AN.length));
  cham.forEach((c) => c.addEventListener('click', () => { tuChay = false; chon(+c.dataset.i); }));
  for (const e of [vao, the]) { e.addEventListener('pointerenter', () => (giu = true)); e.addEventListener('pointerleave', () => { giu = false; denLuot = Math.max(denLuot, gio + 1); }); e.addEventListener('focusin', () => (giu = true)); e.addEventListener('focusout', () => (giu = false)); }
  // Bấm vào dự án có trang riêng: lao vào màn hình rồi mới chuyển trang
  const lao = (e) => { if (!DU_AN[so].link.startsWith('/') || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); const l = DU_AN[so].link; document.querySelector('.dau').classList.add('lao'); setTimeout(() => (location.href = l), 620); };
  vao.addEventListener('click', lao); ten.addEventListener('click', lao);
  addEventListener('pageshow', () => document.querySelector('.dau').classList.remove('lao'));
  addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; const r = canh.getBoundingClientRect(); coChuot = gio; muc.x = THREE.MathUtils.clamp((e.clientX - r.left - r.width * 0.15) / (innerWidth * 0.42), -1, 1); muc.y = THREE.MathUtils.clamp((e.clientY - r.top - r.height * 0.15) / (innerHeight * 0.5), -1, 1); }, { passive: true });

  const co = () => { const w = canh.clientWidth; ve.setPixelRatio(Math.min(devicePixelRatio, 2)); ve.setSize(w, (w / 1.5) * CAO, false); };
  new ResizeObserver(co).observe(canh); co();
  new IntersectionObserver(([e]) => (hien = e.isIntersecting)).observe(canh);

  const gan = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), bat = (x) => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2, tam = new THREE.Vector3();
  function buoc(dt) {
    gio += dt;
    if (so < 0) chon(0); else if (tuChay && !giu && gio > denLuot) chon((so + 1) % DU_AN.length);
    u.doi.value = Math.min(1, u.doi.value + dt * 1.7);
    // đầu và mắt: theo chuột; chuột nghỉ thì nhìn người xem, thỉnh thoảng liếc màn hình
    const theo = gio - coChuot < 2.5, lx = theo ? muc.x : gio < nhin ? 0.85 : 0, ly = theo ? muc.y : gio < nhin ? 0.1 : 0;
    u.mat.value.set(gan(u.mat.value.x, lx, 14, dt), gan(u.mat.value.y, ly, 14, dt));
    u.dau.value.set(gan(u.dau.value.x, lx, 5, dt), gan(u.dau.value.y, ly, 5, dt));
    u.chuot.value.set(gan(u.chuot.value.x, theo ? muc.x : 0, 3, dt), gan(u.chuot.value.y, theo ? muc.y * 0.4 : 0, 3, dt));
    const an = gio - luc; u.nhan.value = an < 0.12 ? an / 0.12 : an < 0.22 ? 1 : 1 - muot((an - 0.22) / 0.35); tay.userData.buoc(dt, gio);
    u.tho.value = Math.sin(gio * 1.7) * 0.5 + 0.5;
    const c = gio - chopLuc; u.chop.value = c < 0 ? 0 : c < 0.07 ? c / 0.07 : c < 0.11 ? 1 : c < 0.23 ? 1 - (c - 0.11) / 0.12 : 0;
    if (c > 0.23) chopLuc = gio + (Math.random() < 0.18 ? 0.12 : 2.2 + Math.random() * 3);
    bo.forEach((g, i) => {
      const d = g.userData, vao = i === so; d.t = vao ? Math.min(2, d.t + dt * (d.t < 0.01 ? 0.6 : 1.5)) : Math.max(0, Math.min(d.t, 0.55) - dt * 1.6);
      g.visible = d.t > 0.001; if (!g.visible) return;
      for (const m of g.children) {
        const s = m.userData, x = vao ? THREE.MathUtils.clamp((d.t - s.tre) / 0.75, 0, 1) : d.t / 0.55, p = vao ? bat(x) : x * x;
        if (vao) s.dinh = p; const k = vao ? p : Math.min(p, s.dinh ?? p);
        tam.lerpVectors(NGUON, s.nha, k); m.position.copy(tam); m.position.z += Math.sin(Math.min(k, 1) * Math.PI) * 0.12; m.position.y += Math.sin(gio * 1.3 + s.pha) * 0.007 * k;
        m.scale.setScalar(Math.max(k, 0.001));
        m.rotation.set(s.xoay[0] + u.chuot.value.y * 0.25, s.xoay[1] + (s.quay ? gio * s.quay : Math.sin(gio * 0.8 + s.pha) * 0.08) + u.chuot.value.x * 0.4 + (1 - k) * 2, s.xoay[2]);
        m.traverse((n) => { if (n.userData.nap) n.rotation.z = -0.38 * Math.min(1, Math.abs(Math.sin(gio * 1.4)) * 1.6); if (n.userData.kim) n.rotation.z = -0.5 - Math.sin(gio * 1.1) * 0.55 - Math.sin(gio * 2.7) * 0.12; });
      }
    });
    ve.render(sk, mt);
  }
  buoc(0.001); canh.classList.add('song');
  let truoc = performance.now();
  ve.setAnimationLoop((n) => { const dt = Math.min(0.05, (n - truoc) / 1000); truoc = n; if (hien && !dung) buoc(dt); });
  // Chỉ dùng khi chụp kiểm tra: nhảy thẳng tới một trạng thái
  if (import.meta.env.DEV) window.__canh = { chay(i, giay, x = 0, y = 0, chop) { dung = true; if (i !== so) chon(i); tuChay = false; for (let k = 0; k < giay * 60; k++) { coChuot = gio; muc.x = x; muc.y = y; buoc(1 / 60); } if (chop !== undefined) { u.chop.value = chop; ve.render(sk, mt); } return ve.info.render.triangles; } };
}
