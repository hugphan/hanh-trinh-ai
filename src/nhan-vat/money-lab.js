// Phần chạy trên trình duyệt của trang Money Lab: công cụ kéo thử và chuyển động. Không dùng thư viện.
// 1. Sáu cảnh nhân vật: một WebGL dùng chung uốn ảnh (đầu nhìn theo chuột, mắt liếc và chớp, đồ vật đung đưa), rồi vẽ thêm món rời lên canvas của từng cảnh.
// 2. Hình trong bài: biểu đồ, thẻ giá vàng, kính lúp, bốn khối.
// Máy bật giảm chuyển động thì không chạy gì, trang giữ nguyên bản tĩnh. Toạ độ dùng pixel của ảnh gốc 1536x1024.
/* ---------- Công cụ kéo thử (luôn chạy) ---------- */
(()=>{const $=i=>document.getElementById(i),LAI=.06,so=(x,n=0)=>x.toLocaleString('vi-VN',{maximumFractionDigits:n}),tien=t=>t>=1000?so(t/1000,2)+' tỷ':so(t)+' triệu'
function ve(){const g=+$('gop').value,n=+$('nam').value,l=+$('lp').value/100,a=[0],b=[0];for(let i=1;i<=n;i++){a[i]=a[i-1]*(1+LAI)+g*12;b[i]=a[i]/(1+l)**i}
$('o-gop').textContent=g+' triệu';$('o-nam').textContent=n+' năm';$('o-lp').textContent=so(l*100,1)+'%'
const m=Math.max(...a),d=v=>v.map((y,i)=>(i*1000/n).toFixed(0)+','+(300-y/m*290).toFixed(1)).join(' ');$('d1').setAttribute('points',d(a));$('d2').setAttribute('points',d(b))
const von=g*12*n;let s='Bạn bỏ ra '+tien(von)+'. Sau '+n+' năm, sổ ghi '+tien(a[n])+'. '
s+=l?'Nhưng đồ đắt lên, nên số tiền đó chỉ mua được lượng hàng bằng '+tien(b[n])+' hôm nay'+(b[n]<von*.995?', ít hơn cả số đã bỏ ra.':'.'):'Không có lạm phát thì sức mua giữ nguyên.'
$('sao').textContent=s}
for(const i of['gop','nam','lp'])$(i).addEventListener('input',ve);ve()})()

const it = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
const kep = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), em = (x) => { x = kep(x); return x * x * (3 - 2 * x); }, ra = (x) => 1 - (1 - kep(x)) ** 3;
const nay = (x) => { x = kep(x); return 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2; }; // tới nơi, quá đà chút rồi về
const W = 1536, H = 1024;

/* ---------- Các cảnh ----------
   dau: tâm, bán kính; co: gốc cổ; mat: hai mắt [x, y, độ nghiêng, nửa rộng, nửa cao]
   vung: tối đa hai vùng lắc quanh một gốc [tâm x, y, bán kính x, y, gốc x, y]; lac(t, s) trả góc và độ dời cho từng vùng */
const CANH = {
  sach: { dau: [727, 190, 112, 150], co: [752, 335], mat: [[724, 221.5, -0.22, 16, 7.5], [793, 201, -0.22, 15, 7.5]],
    vung: [[375, 400, 190, 260, 390, 640], [1090, 400, 210, 260, 1090, 640]], lac: (t) => [[Math.sin(t * 1.1) * 0.012], [Math.sin(t * 1.3 + 2) * 0.012]] },
  soi: { dau: [662, 160, 108, 138], co: [672, 290], mat: [[687, 199.5, -0.08, 14, 5], [741, 186, -0.2, 11, 5]], nhe: 0.55,
    vung: [[850, 660, 170, 260, 850, 380], [800, 255, 130, 140, 735, 350]], lac: (t) => [[Math.sin(t * 1.5) * 0.045], [Math.sin(t * 0.9) * 0.03]] },
  cap: { dau: [352, 140, 112, 138], co: [395, 268], mat: [[371.5, 172, -0.15, 14, 5], [427, 156, -0.2, 13, 5]],
    vung: [[765, 330, 235, 250, 765, 120], [560, 230, 130, 150, 380, 330]],
    lac: (t, s) => { const k = s < 1.7 ? Math.sin(s * 15) * em(s * 4) * em((1.7 - s) * 1.6) : 0; return [[k * 0.1 + Math.sin(t * 1.2) * 0.012, 0, Math.abs(k) * -8], [k * 0.015, 0, Math.abs(k) * -4]]; }, vong: 6.5, ve: veCap },
  cua: { dau: [437, 185, 118, 135], co: [495, 318], mat: [[460, 239, -0.2, 14, 5], [510, 219, -0.3, 12, 5]],
    vung: [[1032, 600, 100, 145, 1030, 492], [500, 400, 330, 400, 640, 900]],
    lac: (t, s) => { const k = s < 2.2 ? Math.max(0, Math.sin(s * 8.5)) * em(s * 3) * em((2.2 - s) * 2) : 0, r = s < 0.3 ? 0 : Math.sin((s - 0.3) * 8.5) * Math.exp(-Math.max(0, s - 2) * 1.1) * em((s - 0.3) * 2); return [[r * 0.11], [-k * 0.022]]; }, vong: 6 },
  can: { dau: [345, 165, 118, 142], co: [335, 330], mat: [[348.5, 198, 0.02, 15.5, 6.5], [408.5, 201, 0, 14.5, 6.5]], vung: [], vong: 10, ve: veCan },
  ngu: { dau: [493, 180, 126, 150], co: [490, 350], mat: [], nhe: 0.6,
    vung: [[985, 350, 290, 270, 985, 580], [985, 500, 280, 110, 985, 600]],
    lac: (t, s) => { const g = s > 2.4 && s < 4 ? Math.sin(s * 24) * em((s - 2.4) * 8) * em((4 - s) * 1.5) : 0, day = em((s - 3.1) * 3) * (1 - em((s - 8.4) / 1.4)); return [[g * 0.016, 0, -day * 9], [0, 0, (Math.sin(t * 1.6) * 0.5 + 0.5) * -5 * (1 - day)]]; }, vong: 10, ve: veNgu },
};

/* ---------- Lớp vẽ thêm lên canvas ---------- */
const chu = (c, s, x, y, co, mau = '#1b2150', dam = 700) => { c.font = `${dam} ${co}px Lexend, sans-serif`; c.fillStyle = mau; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); };
const the = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, r); };

// Dốc cặp mãi chỉ rơi ra một tờ "0 ghi chú"
function veCap(c, s) {
  const x = (s - 1) / 0.75; if (x <= 0 || s > 6.3) return;
  const k = kep(x), roi = k < 0.72 ? (k / 0.72) ** 2 : 1 - Math.sin((k - 0.72) / 0.28 * Math.PI) * 0.07;
  c.save(); c.globalAlpha = Math.min(em(x * 6), em((6.3 - s) * 3)); c.translate(790 + ra(x) * 290, 330 + roi * 162); c.rotate((1 - roi) * -0.5 - 0.035);
  c.shadowColor = 'rgba(27,33,80,.22)'; c.shadowBlur = 16; c.shadowOffsetY = 6; c.fillStyle = '#fff'; the(c, 0, 0, 300, 88, 14); c.fill(); c.shadowColor = 'transparent';
  chu(c, '0 ghi chú', 0, 3, 50); c.restore();
}

// Một lượng nặng bằng mười chỉ: chín thỏi nhỏ rơi thêm vào đĩa phải thì đòn cân thăng bằng
const XEP = [[-49, 0], [49, 0], [-73, -20], [-24, -20], [25, -20], [74, -20], [-49, -44], [0, -44], [49, -44]].sort((a, b) => b[1] - a[1]);
function veCan(c, s, g, t) {
  const m = g.manh; if (!m) return;
  const luc = (i) => 1.2 + i * 0.22, day = s > 8.8 ? 1 - em((s - 8.8) / 0.8) : 1, tong = XEP.reduce((n, _, i) => n + em((s - luc(i) - 0.28) * 3), 0) / 9 * day;
  const rung = Math.sin(t * 1.4) * 0.008 + (s > 3.4 && s < 8.8 ? Math.sin((s - 3.4) * 4.2) * 0.075 * Math.exp(-(s - 3.4) * 1.1) : 0), goc = em(tong) * 0.385 + rung;
  const cs = Math.cos(goc), sn = Math.sin(goc), dau = (x, y) => [909 + (x - 909) * cs - (y - 352) * sn - x, 352 + (x - 909) * sn + (y - 352) * cs - y];
  const L = dau(596, 461), R = dau(1227, 205), dua = Math.sin(t * 1.9) * 0.006;
  const manh = (i, d, cx, cy) => { c.save(); c.translate(cx + d[0], cy + d[1]); c.rotate(dua * (i === 1 ? 1 : -1)); c.translate(-cx, -cy); c.drawImage(m, i * W, 0, W, H, 0, 0, W, H); if (i === 2) thoi(); c.restore(); };
  const thoi = () => { const con = (k) => { const [x, y] = XEP[k], q = (s - luc(k)) / 0.34; if (q <= 0) return; c.globalAlpha = Math.min(em(q * 4), day); c.drawImage(m, 3 * W + 1196, 404, 68, 48, 1230 - 34 * 0.95 + x, 430 - 26 + y - (1 - kep(q) ** 2) * 190, 68 * 0.95, 48 * 0.95); c.globalAlpha = 1; };
    XEP.map((v, k) => k).sort((a, b) => (XEP[a][1] === 0) - (XEP[b][1] === 0) || XEP[b][1] - XEP[a][1]).forEach(con); };
  manh(1, L, 596, 461); manh(2, R, 1227, 205);
  c.save(); c.translate(909, 352); c.rotate(goc); c.translate(-909, -352); c.drawImage(m, 0, 0, W, H, 0, 0, W, H); c.restore();
  c.save(); c.beginPath(); c.arc(909, 352, 40.5, -Math.PI / 2, Math.PI / 2); c.arc(893, 350, 43, Math.PI / 2, -Math.PI / 2); c.closePath(); c.clip(); c.drawImage(g.hinh, 0, 0); c.restore();
  const nhan = (s, x, y, w, a) => { if (a <= 0) return; c.save(); c.globalAlpha = a; c.fillStyle = '#1b2150'; the(c, x, y, w, 70, 35); c.fill(); chu(c, s, x, y + 2, 40, '#fff', 600); c.restore(); };
  nhan('1 lượng', 596 + L[0], 926 + L[1], 200, 1); const dem = 1 + XEP.filter((_, i) => s > luc(i) + 0.3).length;
  nhan((day < 0.5 ? 1 : dem) + ' chỉ', 1232 + R[0], 548 + R[1], 170, 1);
}

// Màn hình ngủ, có tiếng gõ cửa thì mở mắt, một lúc sau lại lim dim
function veNgu(c, s, g, t) {
  const v = g.vungGoc?.[0] ?? [0, 0, 0], mo = em((s - 3) * 4) * (1 - em((s - 8.3) / 1.1)), chop = [4.6, 6.4, 6.65].some((b) => s > b && s < b + 0.13) ? 0.1 : 1;
  if (mo > 0.02) {
    c.save(); c.translate(985, 580 + v[2]); c.rotate(v[0]); c.translate(-985, -580);
    for (const x of [908, 1023]) { c.drawImage(g.hinh, x - 42, 268, 84, 44, x - 42, 325, 84, 44); }
    c.fillStyle = '#f4f1ee'; const nhin = s < 5.4 ? 0 : Math.sin((s - 5.4) * 2) * 7;
    for (const x of [908, 1023]) { c.beginPath(); c.ellipse(x + nhin, 345, 15, Math.max(3, 23 * mo * chop), 0, 0, 7); c.fill(); }
    c.restore();
  } else for (let i = 0; i < 3; i++) { const k = (t * 0.42 + i / 3) % 1; c.save(); c.globalAlpha = Math.sin(k * Math.PI) * (s < 2.4 ? 1 : 0); chu(c, 'z', 1250 + k * 90 + Math.sin(k * 7) * 12, 225 - k * 150, 38 + k * 34, '#5a34d1'); c.restore(); }
  const go = s > 2.3 && s < 4.4 ? Math.min(em((s - 2.3) * 7), em((4.4 - s) * 4)) : 0;
  if (go) { c.save(); c.translate(1300, 425); const n = Math.sin(s * 24) * 0.04 * em((3.7 - s) * 3); c.rotate(n); c.scale(0.7 + go * 0.3, 0.7 + go * 0.3); c.globalAlpha = go; c.fillStyle = '#1b2150'; the(c, 0, 0, 250, 84, 42); c.fill(); chu(c, 'Cốc cốc!', 0, 3, 46, '#fff'); c.restore(); }
  const xong = s > 5 && s < 8.3 ? Math.min(nay((s - 5) * 2.4), em((8.3 - s) * 4)) : 0;
  if (xong > 0) { c.save(); c.translate(1300, 425); c.scale(xong, xong); c.fillStyle = '#fff'; the(c, 0, 0, 262, 84, 42); c.fill(); chu(c, 'Có giá mới', 0, 3, 42, '#0c6b40'); c.restore(); }
}

/* ---------- Shader ---------- */
const FRAG = `precision highp float;varying vec2 v;uniform sampler2D anh;uniform vec4 dau,mA,mB,vA,vB;uniform vec3 lA,lB;uniform vec2 co,nhin,mat,cA,cB,gA,gB;uniform float chop,tho,nhe;
const vec2 KT=vec2(1536.,1024.);
vec3 lay(vec2 p){return texture2D(anh,p/KT).rgb;}
vec2 lac(vec2 p,vec4 o,vec2 g,vec3 l){float m=1.-smoothstep(.55,1.,length((p-o.xy)/o.zw));float a=-l.x*m;vec2 q=p-g-l.yz*m;return g+vec2(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a));}
void mi(inout vec3 c,vec2 p,vec4 e,float cao){if(e.w<1.||chop<.01)return;vec2 q=p-e.xy;q.y-=q.x*e.z;float u=q.x/(e.w*1.2);if(abs(u)>1.)return;float k=1.-u*u,tr=-(cao+1.5)*k,d=(cao-.5)*k,b=mix(tr,d,chop);
float t=smoothstep(0.,1.,q.y-tr+.5)*(1.-smoothstep(b-.5,b+.5,q.y));vec3 da=lay(vec2(p.x,e.y+cao+6.+q.x*e.z));c=mix(c,da*.97,t);c=mix(c,vec3(.13,.08,.07),(1.-smoothstep(.6,1.6,abs(q.y-b)))*smoothstep(.1,.5,chop)*smoothstep(0.,.3,k)*.9);}
void main(){vec2 p=v*KT;
if(vA.z>0.)p=lac(p,vA,gA,lA);if(vB.z>0.)p=lac(p,vB,gB,lB);
p.y+=tho*2.5*(1.-smoothstep(.3,1.,length((p-vec2(co.x,co.y+110.))/vec2(230.,220.))));
float m=(1.-smoothstep(.95,1.5,length((p-dau.xy)/dau.zw)))*(1.-smoothstep(co.y-25.,co.y+45.,p.y));
float a=-nhin.x*.045*m*nhe;vec2 q=p-co;p=co+vec2(q.x*cos(a)+q.y*sin(a),-q.x*sin(a)+q.y*cos(a));
vec2 r=(p-dau.xy)/dau.zw;p-=nhin*vec2(17.,10.)*nhe*(.25*m+max(0.,1.-dot(r,r))*m);
vec2 s=p;if(mA.w>0.){vec2 d1=(p-mA.xy)/vec2(mA.w*.75,cA.x),d2=(p-mB.xy)/vec2(mB.w*.75,cB.x);s-=mat*vec2(3.6,1.1)*(exp(-dot(d1,d1))+exp(-dot(d2,d2)));}
vec3 c=lay(s);mi(c,p,mA,cA.x);mi(c,p,mB,cB.x);gl_FragColor=vec4(c,1.);}`;

const tai = (src) => new Promise((ok, sai) => { const i = new Image(); i.onload = () => ok(i); i.onerror = sai; i.src = src; });
function nhanVat() {
  const khung = $$('[data-canh]'), man = document.createElement('canvas'), gl = man.getContext('webgl', { alpha: false, preserveDrawingBuffer: true });
  if (!gl) return;
  const bien = (l, s) => { const x = gl.createShader(l); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const ct = gl.createProgram(); gl.attachShader(ct, bien(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0.,1.);}')); gl.attachShader(ct, bien(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(ct); gl.useProgram(ct);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(ct, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(ct, 'p'), 2, gl.FLOAT, false, 0, 0);
  const vt = {}, u = (n, ...a) => gl['uniform' + a.length + 'f']((vt[n] ??= gl.getUniformLocation(ct, n)), ...a);
  const chuot = { x: 0, y: 0, luc: -99 }; let gio = 0, dung = false;
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') { chuot.x = e.clientX; chuot.y = e.clientY; chuot.luc = gio; } }, { passive: true });
  const ds = khung.map((el) => { const g = { ...CANH[el.dataset.canh], el, cv: document.createElement('canvas'), s: 0, t: Math.random() * 9, nx: 0, ny: 0, mx: 0, my: 0, chopLuc: 1 + Math.random() * 3, hien: false }; g.cx = g.cv.getContext('2d'); g.cv.setAttribute('aria-hidden', 'true'); return g; });
  const nap = async (g) => { if (g.nap) return; g.nap = true; try { [g.hinh, g.manh] = await Promise.all([tai(g.el.dataset.nen || $('img', g.el).src), g.el.dataset.manh ? tai(g.el.dataset.manh) : null]); } catch { return; }
    g.tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, g.tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, g.hinh); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    g.san = true; g.s = 0; buoc(g, 0.001); g.el.append(g.cv); g.el.classList.add('song'); };
  const gan = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && nap(ds.find((g) => g.el === e.target))), { rootMargin: '600px' });
  const thay = new IntersectionObserver((es) => es.forEach((e) => { const g = ds.find((x) => x.el === e.target); if (e.isIntersecting && !g.hien) g.s = 0; g.hien = e.isIntersecting; }), { threshold: 0.25 });
  ds.forEach((g) => { gan.observe(g.el); thay.observe(g.el); if (g.vong) g.el.addEventListener('click', () => (g.s = 0)); });
  function buoc(g, dt) {
    const w = Math.min(W, Math.round(g.el.clientWidth * Math.min(devicePixelRatio, 2))), h = Math.round(w / 1.5); if (!w) return;
    if (g.cv.width !== w) { g.cv.width = w; g.cv.height = h; } if (man.width !== w || man.height !== h) { man.width = w; man.height = h; }
    g.t += dt; g.s += dt; if (g.vong && g.s > g.vong) g.s = 0;
    const r = g.el.getBoundingClientRect(), theo = gio - chuot.luc < 2.5, lx = theo ? kep((chuot.x - r.left - g.dau[0] / W * r.width) / (innerWidth * 0.4), -1, 1) : Math.sin(g.t * 0.7) * 0.25, ly = theo ? kep((chuot.y - r.top - g.dau[1] / H * r.height) / (innerHeight * 0.5), -1, 1) : 0, k = (n) => 1 - Math.exp(-n * dt);
    g.nx += (lx - g.nx) * k(5); g.ny += (ly - g.ny) * k(5); g.mx += (lx - g.mx) * k(14); g.my += (ly - g.my) * k(14);
    const c = g.t - g.chopLuc; let ch = c < 0 ? 0 : c < 0.07 ? c / 0.07 : c < 0.11 ? 1 : c < 0.23 ? 1 - (c - 0.11) / 0.12 : 0; if (c > 0.23) g.chopLuc = g.t + 2.2 + Math.random() * 3; if (g.epChop !== undefined) ch = g.epChop;
    const l = g.lac?.(g.t, g.s) ?? []; g.vungGoc = [0, 1].map((i) => [l[i]?.[0] ?? 0, l[i]?.[1] ?? 0, l[i]?.[2] ?? 0]);
    gl.viewport(0, 0, w, h); gl.bindTexture(gl.TEXTURE_2D, g.tx);
    u('dau', ...g.dau); u('co', ...g.co); u('nhin', g.nx, g.ny); u('mat', g.mx, g.my); u('chop', ch); u('tho', Math.sin(g.t * 1.7) * 0.5 + 0.5); u('nhe', g.nhe ?? 1);
    ['A', 'B'].forEach((n, i) => { const v = g.vung[i] ?? [0, 0, 0, 0, 0, 0], m = g.mat[i] ?? [0, 0, 0, 0, 0]; u('v' + n, ...v.slice(0, 4)); u('g' + n, v[4], v[5]); u('l' + n, ...g.vungGoc[i]); u('m' + n, ...m.slice(0, 4)); u('c' + n, m[4], 0); });
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); g.cx.setTransform(1, 0, 0, 1, 0, 0); g.cx.drawImage(man, 0, 0);
    if (g.ve) { g.cx.setTransform(w / W, 0, 0, w / W, 0, 0); g.ve(g.cx, g.s, g, g.t); }
  }
  let truoc = performance.now();
  (function lap(n) { const dt = Math.min(0.05, Math.max(0, (n - truoc) / 1000)); truoc = n; if (!dung) { gio += dt; for (const g of ds) if (g.san && g.hien) buoc(g, dt); } requestAnimationFrame(lap); })(truoc);
  // Chỉ dùng khi chụp kiểm tra: đặt một cảnh vào đúng giây cần xem
  if (import.meta.env.DEV) window.__ml = { async xem(ten, s, x = 0, y = 0, chop) { dung = true; const g = ds.find((d) => d.el.dataset.canh === ten); await nap(g); for (let i = 0; i < 100 && !g.san; i++) await new Promise((r) => setTimeout(r, 50)); Object.assign(g, { nx: x, ny: y, mx: x, my: y, s, epChop: chop, t: 3 }); chuot.luc = -99; buoc(g, 0); return g.san; } };
}

/* ---------- Hình trong bài ---------- */
const khiThay = (el, f, nguong = 0.45) => { if (!el) return; const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); f(); } }, { threshold: nguong }); o.observe(el); };
const chay = (giay, f) => { const d = performance.now(); (function l(n) { const k = kep((n - d) / giay / 1000); if (f(k) !== false && k < 1) requestAnimationFrame(l); })(d); };
const so = (x, n = 0) => x.toLocaleString('vi-VN', { minimumFractionDigits: n, maximumFractionDigits: n });

function mauDau() { // màn hình mở đầu: hiện lên rồi nghiêng nhẹ theo chuột
  const m = $('.dau .may-tinh'); m.animate([{ transform: 'translateY(60px) scale(.94)' }, { transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.2,.8,.2,1)' });
  $('.dau').addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; m.style.transform = `perspective(1400px) rotateY(${((e.clientX / innerWidth - 0.5) * 9).toFixed(2)}deg)`; });
}
function bieuDo() { // hai đường chạy đua, xong thì rê chuột hoặc chạm để xem từng tháng
  const bd = $('.vi-du .bd'), svg = $('svg', bd), [von, hoang, minh] = $$('polyline', svg), nh = $$('.nh', bd), doc = (p) => p.getAttribute('points').split(' ').map((s) => s.split(',').map(Number)), M = doc(minh), Ho = doc(hoang), V = doc(von), n = M.length;
  const the_ = document.createElement('div'); the_.className = 'xem-thang'; the_.hidden = true; bd.append(the_); let xong = false;
  const cat = (a, k) => { const x = k * (n - 1), i = Math.floor(x), q = a.slice(0, i + 1); if (i < n - 1) q.push([a[i][0] + (a[i + 1][0] - a[i][0]) * (x - i), a[i][1] + (a[i + 1][1] - a[i][1]) * (x - i)]); return q.map((p) => p.join(',')).join(' '); };
  const dat = (k) => { minh.setAttribute('points', cat(M, k)); hoang.setAttribute('points', cat(Ho, k)); von.setAttribute('points', `${V[0]} ${V[1][0] * k},${V[0][1] + (V[1][1] - V[0][1]) * k}`); };
  dat(0.001); nh.forEach((e) => (e.style.opacity = 0));
  khiThay(bd, () => chay(3.4, (k) => { dat(Math.max(0.001, k)); if (k === 1) { xong = true; nh.forEach((e, i) => { e.style.opacity = ''; e.animate([{ opacity: 0, translate: '-12px 0' }, { opacity: 1, translate: '0 0' }], { duration: 400, delay: i * 120, fill: 'backwards', easing: 'ease-out' }); }); } }));
  const xem = (e) => { if (!xong) return; const r = svg.getBoundingClientRect(), i = Math.round(kep((e.clientX - r.left) / r.width) * (n - 1)), th = 8 + i, tr = (p) => so((500 - p[1]) * 1.04); the_.hidden = false; the_.style.left = i / (n - 1) * 100 + '%'; the_.classList.toggle('phai', i > n / 2);
    the_.innerHTML = `<span>Tháng ${th % 12 + 1}/${2017 + Math.floor(th / 12)}<br>Minh <b>${tr(M[i])} triệu</b><br>Hoàng <b>${tr(Ho[i])} triệu</b></span>`; };
  bd.addEventListener('pointermove', xem); bd.addEventListener('pointerdown', xem); bd.addEventListener('pointerleave', () => (the_.hidden = true));
}
function giaVang() { // giá hôm nay nhích từ 13 lên 14 triệu, tổng và lãi tính lại theo
  const o = $('.gia-vd'), g = $('[data-gia]', o), t = $('[data-tong]', o), l = $('[data-lai]', o);
  khiThay(o, () => chay(2.6, (k) => { const x = k === 1 ? 14 : 13 + Math.round(kep(em(k) + Math.sin(k * 19) * 0.07 * (1 - k)) * 20) / 20, n = Number.isInteger(x) ? 0 : 2; g.textContent = so(x, n) + ' triệu một chỉ'; t.textContent = so(x * 2, Number.isInteger(x * 2) ? 0 : 1) + ' triệu'; l.textContent = (x > 13 ? '▲ ' : '') + so((x - 13) * 2, Number.isInteger(x * 2) ? 0 : 1) + ' triệu'; }), 0.6);
}
function kinhLup() { // rê chuột lên ảnh bài học thì phóng to chữ
  const m = $('.lup'), i = $('img', m), k = document.createElement('div'); k.className = 'kinh'; k.style.backgroundImage = `url(${i.src})`; m.append(k);
  m.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; const r = i.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, z = 2, trong = x > 0 && y > 0 && x < r.width && y < r.height; k.classList.toggle('hien', trong); k.style.backgroundSize = r.width * z + 'px'; k.style.backgroundPosition = `${85 - x * z}px ${85 - y * z}px`; k.style.transform = `translate(${x + i.offsetLeft - 90}px,${y + i.offsetTop - 90}px)`; });
  m.addEventListener('pointerleave', () => k.classList.remove('hien'));
}
function lanLuot(ds, khung, tre = 140) { khiThay(ds[0]?.parentElement, () => ds.forEach((e, i) => e.animate(khung(i), { duration: 520, delay: i * tre, fill: 'backwards', easing: 'cubic-bezier(.2,1.3,.4,1)' })), 0.5); }
function keoThu() { // tự kéo số năm một lượt cho thấy là kéo được, người xem chạm vào thì dừng
  const n = $('#nam'); if (!n) return; let dung = false; $('#may').addEventListener('pointerdown', () => (dung = true)); $('#may').addEventListener('keydown', () => (dung = true));
  khiThay($('#may'), () => chay(2.2, (k) => { if (dung) return false; n.value = Math.round(1 + ra(k) * 19); n.dispatchEvent(new Event('input')); }), 0.5);
}

if (!it) for (const f of [nhanVat, mauDau, bieuDo, giaVang, kinhLup, keoThu, () => lanLuot($$('.ba li'), () => [{ opacity: 0, transform: 'translateX(40px)' }, { opacity: 1, transform: 'none' }]), () => lanLuot($$('.thu-tu li'), () => [{ opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1 }], 260),
  () => lanLuot($$('.bon li'), (i) => [{ transform: `translate(${i % 2 ? -52 : 52}%,${i > 1 ? -54 : 54}%) scale(.7)` }, { transform: 'none' }], 90)]) try { f(); } catch (e) { console.warn('Bỏ qua một chuyển động:', e); }
