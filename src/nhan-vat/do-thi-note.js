// Đồ thị bong bóng kiểu Obsidian, lấy ý từ món DoThiNao ở bản web cũ. Không dùng thư viện.
// Mỗi bong bóng có một "nhà" (hx, hy) và bị kéo về đó bằng lò xo; bong bóng bị kéo thì lôi hàng xóm theo.
const NS = 'http://www.w3.org/2000/svg', GIAM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tao = (t, a = {}, cha) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); cha?.append(e); return e; };
const kep = (x, a, b) => Math.min(b, Math.max(a, x)), em = (t) => 1 - (1 - kep(t, 0, 1)) ** 3;

// Tự xếp chỗ: đẩy nhau, kéo theo dây, rồi gỡ các nhãn đè lên nhau. Cùng khổ thì luôn ra cùng một hình.
function xep(N, D, W, H, hienNhan) {
  const n = N.length, K = 1 / Math.sqrt(n);
  // Xếp trong ô vuông tưởng tượng cho các cụm gom tròn, xong mới kéo giãn ra vừa khung
  N.forEach((v, i) => { const g = i * 2.4, r = Math.sqrt((i + .5) / n) * .5; v.hx = Math.cos(g) * r; v.hy = Math.sin(g) * r; });
  for (let k = 0; k < 500; k++) {
    const nong = .12 * (1 - k / 500) + .001;
    for (const v of N) { v.fx = -v.hx * .9; v.fy = -v.hy * .9; }
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const p = N[i], q = N[j], dx = p.hx - q.hx, dy = p.hy - q.hy, f = K * K / Math.max(dx * dx + dy * dy, 1e-5); p.fx += dx * f; p.fy += dy * f; q.fx -= dx * f; q.fy -= dy * f; }
    for (const { p, q } of D) { const dx = q.hx - p.hx, dy = q.hy - p.hy, f = Math.hypot(dx, dy) / K; p.fx += dx * f; p.fy += dy * f; q.fx -= dx * f; q.fy -= dy * f; }
    for (const v of N) { const d = Math.hypot(v.fx, v.fy) || 1, m = Math.min(d, nong) / d; v.hx += v.fx * m; v.hy += v.fy * m; }
  }
  const X = N.map((v) => v.hx), Y = N.map((v) => v.hy), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y);
  const giu = (v) => { const m = Math.min(hienNhan(v) ? v.rong / 2 + 8 : v.r + 8, W / 2); v.hx = kep(v.hx, m, W - m); v.hy = kep(v.hy, v.r + 12, H - v.r - 30); };
  for (const v of N) { v.hx = 50 + (v.hx - x0) / (x1 - x0) * (W - 100); v.hy = 24 + (v.hy - y0) / (y1 - y0) * (H - 70); giu(v); }
  for (let k = 0; k < 900; k++) for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    // Hộp của mỗi bong bóng tính cả nhãn bên dưới; chừa thêm 12 px cho lúc trôi nhẹ
    const p = N[i], q = N[j], np = hienNhan(p), nq = hienNhan(q), dx = p.hx - q.hx, dy = p.hy - q.hy;
    const ox = (np ? p.rong / 2 : p.r) + (nq ? q.rong / 2 : q.r) + 14 - Math.abs(dx);
    const oy = p.r + q.r + 12 + ((dy > 0 ? nq : np) ? 26 : 0) - Math.abs(dy);
    if (ox <= 0 || oy <= 0) continue;
    if (ox < oy) { const s = Math.sign(dx || 1) * ox * .5; p.hx += s; q.hx -= s; } else { const s = Math.sign(dy || 1) * oy * .5; p.hy += s; q.hy -= s; }
    giu(p); giu(q);
  }
}

export function doThi(khung, { nut, canh, bam = false, cho = 0, doi }) {
  const svg = tao('svg', { class: 'dt', ...(bam ? { role: 'group', 'aria-label': khung.dataset.nhan } : { 'aria-hidden': 'true' }) }, khung);
  const gD = tao('g', {}, svg), gN = tao('g', {}, svg), theo = new Map();
  const N = nut.map((o, i) => { const v = { ...o, i, bac: 0, xom: new Set(), x: 0, y: 0, vx: 0, vy: 0 }; theo.set(o.id, v); return v; });
  const D = canh.map(([a, b]) => { const p = theo.get(a), q = theo.get(b); p.bac++; q.bac++; p.xom.add(q); q.xom.add(p); return { p, q, e: tao('line', {}, gD) }; });
  for (const v of N) {
    v.r = v.x0 === undefined ? 6 + Math.min(v.bac, 11) * 1.25 : v.to ? 15 : 9;
    v.e = tao('g', { class: 'bb' + (v.to ? ' to' : ''), ...(bam ? { tabindex: 0, role: 'button', 'aria-label': `${v.nhan}, nối với ${v.bac} khái niệm` } : {}) }, gN);
    tao('circle', { r: Math.max(v.r + 8, 20), class: 'vung' }, v.e); tao('circle', { r: v.r + 8, class: 'quang' }, v.e); tao('circle', { r: v.r, class: 'cham' }, v.e);
    const t = tao('text', {}, v.e); v.nhan.split('|').forEach((s, k) => { tao('tspan', { x: 0, y: v.r + 17 + k * 16 }, t).textContent = s; }); v.t = t;
  }
  let W = 0, H = 0, bd = 0, truoc = 0, nhin = false, chay = false, keo = null, chon = null, daMo = false;
  const nho = () => W < 560, hienNhan = (v) => !bam || !nho() || v.to;

  function co() {
    const w = khung.clientWidth, h = khung.clientHeight; if (!w || (w === W && h === H)) return;
    W = w; H = h; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.classList.toggle('nho', nho());
    for (const v of N) v.rong = Math.max(...[...v.t.children].map((s) => s.getComputedTextLength()), v.r * 2);
    if (N[0].x0 === undefined) xep(N, D, W, H, hienNhan);
    else for (const v of N) { const m = v.rong / 2 + 4; v.hx = kep(v.x0 * W, m, W - m); v.hy = v.y0 * H; }
    if (daMo || GIAM) for (const v of N) { v.x = v.hx; v.y = v.hy; v.vx = v.vy = 0; } else rai();
    ve(performance.now());
  }
  // Lúc mở: các bong bóng nằm rời, lệch khỏi chỗ của mình
  function rai() {
    for (const v of N) {
      const g = v.i * 2.4, xa = Math.min(46, W * .06), m = v.rong / 2 + 4;
      if (bam) { v.x = W / 2 + (v.hx - W / 2) * .2; v.y = H / 2 + (v.hy - H / 2) * .2; }
      else { v.x = kep(v.hx + Math.cos(g) * xa, m, W - m); v.y = kep(v.hy + Math.sin(g) * xa, v.r, H - v.r - 40); }
    }
  }

  function ve(t) {
    for (const v of N) v.e.setAttribute('transform', `translate(${v.x.toFixed(1)} ${v.y.toFixed(1)})`);
    D.forEach(({ p, q, e }, i) => {
      const k = GIAM ? 1 : bd ? em((t - bd - cho - i * (bam ? 18 : 170)) / 650) : 0;
      e.setAttribute('x1', p.x.toFixed(1)); e.setAttribute('y1', p.y.toFixed(1)); e.setAttribute('x2', (p.x + (q.x - p.x) * k).toFixed(1)); e.setAttribute('y2', (p.y + (q.y - p.y) * k).toFixed(1));
    });
  }
  function lap(t) {
    if (!nhin) { chay = false; return; }
    const dt = Math.min((t - truoc) / 16.7, 2.5) || 1; truoc = t;
    const veNha = bam || t - bd > cho - 300, kx = keo ? keo.v.x - keo.v.hx : 0, ky = keo ? keo.v.y - keo.v.hy : 0;
    for (const v of N) {
      if (keo?.da && keo.v === v) continue;
      const loi = keo?.da ? (keo.v.xom.has(v) ? .38 : .07) : 0;
      const tx = v.hx + kx * loi + Math.sin(t / 1500 + v.i * 1.7) * 5, ty = v.hy + ky * loi + Math.cos(t / 1800 + v.i * 2.3) * 5;
      const k = veNha ? .03 : .0015;
      v.vx = (v.vx + (tx - v.x) * k * dt) * .86 ** dt; v.vy = (v.vy + (ty - v.y) * k * dt) * .86 ** dt; v.x += v.vx * dt; v.y += v.vy * dt;
    }
    ve(t); requestAnimationFrame(lap);
  }
  function soi(v) {
    svg.classList.toggle('soi', !!v);
    for (const u of N) { u.e.classList.toggle('tam', u === v); u.e.classList.toggle('sang', !!v && (u === v || v.xom.has(u))); }
    for (const d of D) d.e.classList.toggle('sang', !!v && (d.p === v || d.q === v));
    doi?.(v && { nhan: v.nhan, xom: [...v.xom].sort((a, b) => b.bac - a.bac).map((u) => u.nhan) });
  }

  const cho2 = (e) => { const g = svg.getBoundingClientRect(); return [(e.clientX - g.left) * W / g.width, (e.clientY - g.top) * H / g.height]; };
  for (const v of N) {
    v.e.addEventListener('pointerenter', (e) => { if (!keo && e.pointerType === 'mouse') soi(v); });
    v.e.addEventListener('pointerleave', () => { if (!keo) soi(chon); });
    v.e.addEventListener('pointerdown', (e) => { if (e.button) return; const [x, y] = cho2(e); keo = { v, dx: v.x - x, dy: v.y - y, x, y, da: false }; v.e.setPointerCapture(e.pointerId); soi(v); });
    v.e.addEventListener('pointermove', (e) => {
      if (keo?.v !== v) return; const [x, y] = cho2(e);
      if (!keo.da && Math.hypot(x - keo.x, y - keo.y) < 5) return;
      keo.da = true; v.x = kep(x + keo.dx, v.r, W - v.r); v.y = kep(y + keo.dy, v.r, H - v.r); v.vx = v.vy = 0; if (GIAM) ve(0);
    });
    const tha = (e) => { if (keo?.v !== v) return; const da = keo.da; keo = null; if (GIAM) { v.hx = v.x; v.hy = v.y; } if (!da && e.type === 'pointerup') chon = chon === v ? null : v; soi(chon ?? (e.pointerType === 'mouse' && e.type === 'pointerup' ? v : null)); };
    v.e.addEventListener('pointerup', tha); v.e.addEventListener('pointercancel', tha);
    if (bam) {
      v.e.addEventListener('focus', () => { if (v.e.matches(':focus-visible')) soi(v); }); v.e.addEventListener('blur', () => soi(chon));
      v.e.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); chon = chon === v ? null : v; soi(v); } if (e.key === 'Escape') { chon = null; soi(null); } });
    }
  }
  svg.addEventListener('click', (e) => { if (!e.target.closest('.bb')) { chon = null; soi(null); } });

  document.fonts.ready.then(() => {
    new ResizeObserver(co).observe(khung); co();
    new IntersectionObserver(([e]) => { nhin = e.isIntersecting; if (!nhin || GIAM) return; if (!daMo) { daMo = true; bd = performance.now(); } if (!chay) { chay = true; truoc = performance.now(); requestAnimationFrame(lap); } }, { threshold: bam ? .25 : 0 }).observe(khung);
  });
}
