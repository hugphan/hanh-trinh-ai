// Màn đầu trang chủ. Một canvas gồm hai lớp:
// 1. Ảnh nhân vật, được shader uốn theo chiều sâu nên đầu xoay, mắt liếc và chớp mà vẫn đúng khuôn mặt đã vẽ.
// 2. Đồ vật 3D của từng dự án, bay ra từ màn hình.
// Đơn vị: chiều cao ảnh = 1, gốc toạ độ ở giữa ảnh. Trong shader dùng pixel của ảnh gốc 1536x1024.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mau, hop, cau, o, nhom, mon, xu, clap, cuonSach } from './do-vat.js';

// Tên, liên kết, ảnh của từng dự án do src/pages/index.astro đưa sang (bài chưa kể thì ghi "Sắp kể"). Ở đây chỉ giữ hình 3D theo slug.
const VAT = { 'money-lab': tien, 'bo-nao-thu-hai': nao, 'slide-toi-video': phim, 'ai-window-hub': cuaSo, 'thu-vien-sach': sach, 'bang-dieu-khien': dongHo };
const DU_AN = JSON.parse(document.getElementById('du-an-3d').textContent).map((d) => ({ ...d, dung: VAT[d.slug] }));
const CAO = 1.3, GIUA = 0.15, MOI_DU_AN = 5; // chiều cao khung, tâm khung, số giây mỗi dự án
const NGUON = new THREE.Vector3(0.065, 0.17, 0.02); // giữa màn hình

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
uniform sampler2D anh, manA, manB; uniform float tiA, tiB, doi, chop, tho;
uniform vec2 dau, mat, chuot;
const vec2 KT = vec2(1536., 1024.);
vec3 lay(vec2 p){ return texture2D(anh, vec2(p.x, KT.y - p.y) / KT).rgb; }
float vom(vec2 p, vec2 c, vec2 r){ vec2 q = (p - c) / r; return max(0., 1. - dot(q, q)); }
vec3 man(sampler2D t, float ti, vec2 uv){ // lấp đầy màn 16:9, giữ góc trên trái
  float k = (537. / 301.) / ti; vec2 s = k > 1. ? vec2(1., 1. / k) : vec2(k, 1.);
  return texture2D(t, vec2(uv.x * s.x, 1. - uv.y * s.y)).rgb; }
void moMat(inout vec3 c, vec2 p, vec2 e, float nghieng){
  vec2 q = p - e; q.y -= q.x * nghieng; float u = q.x / 18.; if (abs(u) > 1. || abs(q.y) > 9.) return;
  float v = 1. - u * u, mo = 6.5 * v, day = 5. * v, mi = mix(-mo, day, chop);
  float trong = smoothstep(0., 1., q.y + mo + .5) * (1. - smoothstep(mi - .5, mi + .5, q.y)) * smoothstep(.0, .12, chop);
  vec3 da = lay(vec2(p.x, e.y - 9.5 + (p.x - e.x) * nghieng));
  c = mix(c, da * .97, trong);
  c = mix(c, vec3(.13, .08, .07), (1. - smoothstep(.5, 1.5, abs(q.y - mi))) * smoothstep(.12, .5, chop) * smoothstep(0., .3, v) * .9);
}
void main(){
  vec2 p = vec2(vUv.x, 1. - vUv.y) * KT, g = p;
  // chiều sâu chung của cảnh: người ở gần hơn màn hình
  p -= chuot * (5. * vom(g, vec2(350., 560.), vec2(330., 600.)) + 2.5 * vom(g, vec2(1230., 520.), vec2(220., 160.)));
  p.y += tho * 2.2 * vom(g, vec2(320., 430.), vec2(230., 210.));
  // đầu: nghiêng quanh cổ, rồi trượt theo mặt cong
  float quanh = 1. - smoothstep(.92, 1.45, length((p - vec2(366., 215.)) / vec2(108., 134.)));
  float co = 1. - smoothstep(322., 392., p.y), m = quanh * co;
  float a = -dau.x * .035 * m; vec2 t = vec2(352., 350.), q = p - t;
  p = t + vec2(q.x * cos(a) + q.y * sin(a), -q.x * sin(a) + q.y * cos(a));
  float cong = vom(p, vec2(368., 232.), vec2(112., 140.));
  p -= dau * vec2(20., 11.) * (.22 * m + cong * co);
  // tròng mắt
  vec2 e1 = vec2(341.5, 244.), e2 = vec2(408., 249.);
  vec2 d1 = (p - e1) / vec2(11., 6.5), d2 = (p - e2) / vec2(11., 6.5);
  vec2 s = p - mat * vec2(4., 1.3) * (exp(-dot(d1, d1)) + exp(-dot(d2, d2)));
  vec3 c = lay(s);
  moMat(c, p, e1 + vec2(1., -.5), .04); moMat(c, p, e2 + vec2(1.5, -.5), .02);
  // màn hình: thay phần xanh lá bằng ảnh dự án, trang mới trượt từ dưới lên
  vec2 h = (p - vec2(566., 190.)) / vec2(539., 303.);
  if (h.x > -.006 && h.x < 1.006 && h.y > -.01 && h.y < 1.01){
    float k = smoothstep(.12, .55, c.g - max(c.r, c.b)); c.g = min(c.g, max(c.r, c.b) + .02);
    vec2 u = clamp(h, 0., 1.); float bien = 1. - doi;
    vec3 x = u.y < bien ? man(manA, tiA, vec2(u.x, u.y + doi * .25)) * (1. - doi * .6) : man(manB, tiB, vec2(u.x, u.y - bien));
    c = mix(c, x, k);
  }
  float w = smoothstep(0., .06, vUv.x) * smoothstep(0., .06, 1. - vUv.x) * smoothstep(0., .08, 1. - vUv.y);
  gl_FragColor = vec4(c * w, w);
}`;

async function khoiDong() {
  const ve = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  ve.toneMapping = THREE.NoToneMapping; ve.setClearColor(0, 0);
  const bt = ve.domElement; bt.className = 'bt'; bt.setAttribute('aria-hidden', 'true');
  const tai = new THREE.TextureLoader(), hoa = (f) => tai.loadAsync(f).then((t) => { t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; return t; });
  const [anh, ...man] = await Promise.all([hoa(canh.querySelector('img').src), ...DU_AN.map((d) => hoa(d.anh))]);

  const sk = new THREE.Scene(), mt = new THREE.PerspectiveCamera(25, 1.5 / CAO, 0.1, 10);
  mt.position.set(0, GIUA, CAO / 2 / Math.tan(THREE.MathUtils.degToRad(12.5)));
  const pm = new THREE.PMREMGenerator(ve); sk.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; sk.environmentIntensity = 0.62;
  const den = new THREE.DirectionalLight('#fff4e0', 1.9); den.position.set(-1.2, 2, 2.4); sk.add(den);
  const u = { anh: { value: anh }, manA: { value: man[0] }, manB: { value: man[0] }, tiA: { value: DU_AN[0].ti }, tiB: { value: DU_AN[0].ti }, doi: { value: 1 }, chop: { value: 0 }, tho: { value: 0 }, dau: { value: new THREE.Vector2() }, mat: { value: new THREE.Vector2() }, chuot: { value: new THREE.Vector2() } };
  const nen = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1), new THREE.ShaderMaterial({ uniforms: u, fragmentShader: FRAG, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', depthWrite: false, depthTest: false, toneMapped: false }));
  nen.renderOrder = -1; // không đặt transparent, vì three vẽ vật trong suốt sau cùng và sẽ che đồ vật
  sk.add(nen);
  const bo = DU_AN.map((d) => { const g = new THREE.Group(); g.add(...d.dung()); g.visible = false; g.userData.t = 0; sk.add(g); return g; });

  /* Tên dự án dưới bàn và chấm chọn */
  const the = document.createElement('div'); the.className = 'san';
  the.innerHTML = `<a class="ten"><b></b><span></span></a><div class="cham" role="group" aria-label="Chọn dự án">${DU_AN.map((d, i) => `<button type="button" aria-label="${d.ten}" data-i="${i}"></button>`).join('')}</div>`;
  const vao = document.createElement('a'); vao.className = 'vao'; canh.append(bt, vao, the);
  const ten = the.querySelector('.ten'), cham = [...the.querySelectorAll('button')];

  let dung = false, so = -1, tuChay = true, denLuot = 0, gio = 0, nhin = 0, coChuot = -99, chopLuc = 2.2, hien = true, giu = false;
  const muc = { x: 0, y: 0 };
  function chon(i) {
    if (i === so) return;
    u.manA.value = man[Math.max(so, 0)]; u.tiA.value = DU_AN[Math.max(so, 0)].ti; u.manB.value = man[i]; u.tiB.value = DU_AN[i].ti; u.doi.value = so < 0 ? 1 : 0;
    if (so >= 0) nhin = gio + 1.5; // liếc sang màn hình khi đổi dự án
    so = i; denLuot = gio + MOI_DU_AN; const d = DU_AN[i];
    ten.href = vao.href = d.link; ten.querySelector('b').textContent = d.ten; ten.querySelector('span').textContent = d.nhan; vao.setAttribute('aria-label', d.ten + ': ' + d.nhan);
    ten.getAnimations().forEach((a) => a.cancel()); ten.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
    cham.forEach((c, k) => c.setAttribute('aria-pressed', k === i));
  }
  cham.forEach((c) => c.addEventListener('click', () => { tuChay = false; chon(+c.dataset.i); }));
  for (const e of [vao, the]) { e.addEventListener('pointerenter', () => (giu = true)); e.addEventListener('pointerleave', () => { giu = false; denLuot = Math.max(denLuot, gio + 1.5); }); e.addEventListener('focusin', () => (giu = true)); e.addEventListener('focusout', () => (giu = false)); }
  // Bấm vào dự án có trang riêng: lao vào màn hình rồi mới chuyển trang
  const lao = (e) => { if (!DU_AN[so].link.startsWith('/') || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); const l = DU_AN[so].link; document.querySelector('.dau').classList.add('lao'); setTimeout(() => (location.href = l), 620); };
  vao.addEventListener('click', lao); ten.addEventListener('click', lao);
  addEventListener('pageshow', () => document.querySelector('.dau').classList.remove('lao'));
  addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; const r = canh.getBoundingClientRect(); coChuot = gio; muc.x = THREE.MathUtils.clamp((e.clientX - r.left - r.width * 0.24) / (innerWidth * 0.42), -1, 1); muc.y = THREE.MathUtils.clamp((e.clientY - r.top - r.height * 0.23) / (innerHeight * 0.5), -1, 1); }, { passive: true });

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
    u.tho.value = Math.sin(gio * 1.7) * 0.5 + 0.5;
    const c = gio - chopLuc; u.chop.value = c < 0 ? 0 : c < 0.07 ? c / 0.07 : c < 0.11 ? 1 : c < 0.23 ? 1 - (c - 0.11) / 0.12 : 0;
    if (c > 0.23) chopLuc = gio + (Math.random() < 0.18 ? 0.12 : 2.2 + Math.random() * 3);
    bo.forEach((g, i) => {
      const d = g.userData, vao = i === so; d.t = vao ? Math.min(2, d.t + dt * (d.t < 0.01 ? 0.6 : 1)) : Math.max(0, Math.min(d.t, 0.55) - dt * 1.6);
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
