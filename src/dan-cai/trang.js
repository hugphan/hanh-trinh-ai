// Phần chạy trên trình duyệt: chia màn, vuốt, hình 3D, chuyển trang không tải lại. Chữ đã có sẵn trong HTML.
import { taoCanh, tong, dk, sach } from './canh.js';
import { mauCua, bienMau } from './mau.js';
import { TRANG_RIENG } from '../nhan-vat/trang-rieng.js';
import { amThanhDangBat, datAmThanh, tach } from '../scripts/phan-hoi';
const $ = (q, g = document) => g.querySelector(q), $$ = (q, g = document) => [...g.querySelectorAll(q)], goc = document.documentElement, main = $('main'), kep = (x) => Math.min(1, Math.max(0, x)), muot = (x) => { x = kep(x); return x * x * (3 - 2 * x); };
const hep = () => innerWidth < 860, so = (n) => Math.round(n).toLocaleString('vi-VN');

const nho = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch { return null; } };

/* ---------- CÁC MÀN: trang luôn đứng ở đúng một màn, không có vị trí lưng chừng ---------- */
// máy không có WebGL thì bỏ hình, trang vẫn đọc và vuốt bình thường
const khongHinh = () => { const r = () => {}; return { sang: r, lamLai: r, tro: r, keo: r, tha: r, tung: r, tuDau: r, vt: r, veLai: r, giam: r }; };
const canh = (() => { try { return taoCanh($('#canh'), $('#nhan')); } catch { return khongHinh(); } })(), day = $('#day path'), chamDay = $$('#day circle');
let trang = '', ds = [], o = 0, dangDoc = null, tamGiam = matchMedia('(prefers-reduced-motion: reduce)').matches || nho('ht-giam') === '1';
let ep = null, henCanh = 0; // ep: cảnh của đoạn đang được rê chuột vào
const X = .762; // hình luôn đứng ở bên phải, không bay qua lại hai bên
canh.x = X; canh.khung = (w) => hep() ? [8, w - 8] : [w * .585, w - 44];
let henGo = 0;
function dien() { const m = ds[o]; if (!m) return; canh.sang(ep || m.dataset.canh); clearTimeout(henGo); const c2 = m.dataset.canh2; if (c2 && !ep) henGo = setTimeout(() => { if (ds[o] === m && !ep) { canh.sang(c2); const d = $(`.nhip[data-canh="${c2}"]`, m); if (d) datDoc(d); } }, 4200); }
function datDoc(d) { if (d === dangDoc) return; dangDoc?.classList.remove('doc'); d?.classList.add('doc'); dangDoc = d; }
// sang màn thứ i; ngay = nhảy thẳng, không trượt
function den(i, ngay) {
  i = Math.max(0, Math.min(ds.length - 1, i)); const xa = Math.abs(i - o), m = ds[i]; if (!m) return; ds[o]?.classList.remove('dang'); o = i; m.classList.add('dang'); ep = null; datDoc(null);
  main.style.transition = ngay || tamGiam ? 'none' : `transform ${.7 + Math.min(3, Math.max(0, xa - 1)) * .16}s cubic-bezier(.25,.75,.2,1)`; main.style.transform = `translate3d(0,${-i * 100}%,0)`; if (ngay) main.getBoundingClientRect();
  goc.classList.toggle('toi', 'toi' in m.dataset); goc.classList.toggle('co-giay', m.matches('.bai1')); goc.classList.toggle('khong-san', m.dataset.canh === 'trong'); goc.classList.toggle('xuong', i > 0);
  canh.vt(hep() ? { x: .5, y: .5, ry: 0 } : { x: X, y: .5, ry: -.34 }, ngay || tamGiam);
  clearTimeout(henCanh); if (ngay || tamGiam) dien(); else henCanh = setTimeout(dien, 90); // vuốt mạnh qua nhiều màn thì chỉ diễn cảnh của màn cuối
  $('#ray').style.setProperty('--p', ds.length > 1 ? i / (ds.length - 1) : 0); $$('#cham button').forEach((b, j) => b.toggleAttribute('aria-current', j === i));
}
// màn nào chữ cao hơn chỗ chứa thì tách bớt đoạn cuối sang màn mới; chỉ còn một đoạn mà vẫn cao thì thu chữ
function vua() {
  if (hep()) for (const l of $$('.luoi', main)) for (const p of $$('.phich', l).slice(1).reverse()) { const m = l.cloneNode(false); m.removeAttribute('id'); m.append(p); l.after(m); } // điện thoại: mỗi áp phích một màn
  for (let m = $('.bai1', main); m; m = m.nextElementSibling) {
    if (!m.matches('.bai1')) continue; const r = $('.ruot', m), cao = () => { const c = getComputedStyle(m); return m.clientHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom); }; let moi = null;
    while (r.offsetHeight > cao() && $$(':scope>.khuc', r).length > 1) {
      if (!moi) { moi = m.cloneNode(false); moi.innerHTML = `<div class="ruot"><p class="nhac" aria-hidden="true">${m.dataset.ten}</p></div>`; m.after(moi); }
      const k = r.lastElementChild; $('.nhac', moi).after(k); moi.dataset.canh = $('.nhip', k)?.dataset.canh.replace(/^(sau|s_bon|t_bon)\d$/, '$1') || m.dataset.canh; delete m.dataset.canh2;
    }
    // chỉ còn một danh sách dài: chuyển bớt dòng cuối sang màn kế, số thứ tự vẫn đếm tiếp
    const l = $(':scope>.khuc', r), tach = l?.matches('ol,ul') && r.offsetHeight > cao() ? l.cloneNode(false) : null;
    if (tach) {
      if (!moi) { moi = m.cloneNode(false); moi.innerHTML = `<div class="ruot"><p class="nhac" aria-hidden="true">${m.dataset.ten}</p></div>`; m.after(moi); }
      while (r.offsetHeight > cao() && l.children.length > 1) tach.prepend(l.lastElementChild);
      tach.style.counterReset = `a ${(parseInt(l.style.counterReset.slice(2)) || 0) + l.children.length}`; $('.nhac', moi).after(tach);
    }
    for (let co = 96; r.offsetHeight > cao() && co >= 60; co -= 4) r.style.zoom = co / 100;
  }
  ds = $$('.man', main); $('#cham').innerHTML = ds.map((m, i) => `<button type="button" class="${i && m.dataset.ten !== ds[i - 1].dataset.ten ? 'dau-chuong' : ''}" aria-label="Màn ${i + 1}${m.dataset.ten ? ': ' + m.dataset.ten.replace(/"/g, '') : ''}"></button>`).join('');
}
$('#cham').onclick = (e) => { const i = $$('#cham button').indexOf(e.target); if (i >= 0) den(i); };
// sợi dây nối câu đang đọc với vật trên sân khấu
canh.sau = () => {
  const b = !hep() && !canh.coSo && ep && dangDoc && canh.diem?.length && ($('b', dangDoc) || dangDoc), n = dangDoc?.closest('.ruot');
  if (!b || !n) { goc.classList.remove('co-day'); return; }
  const r1 = b.getClientRects(), o = r1[r1.length - 1], rn = dangDoc.getBoundingClientRect(), trai = canh.x > .5, [x2, y2, w] = canh.diem.reduce((a, c) => (trai ? c[0] - c[2] < a[0] - a[2] : c[0] + c[2] > a[0] + a[2]) ? c : a), x1 = trai ? rn.right + 14 : rn.left - 14, y1 = o.top + o.height / 2, xe = trai ? x2 - w : x2 + w;
  const vuong = $$('.xu', n).some((q) => { const k = q.getBoundingClientRect(); return y1 > k.top - 10 && y1 < k.bottom + 10; });
  if (vuong || y1 < 70 || y1 > innerHeight - 60 || (trai ? xe < x1 + 10 : xe > x1 - 10)) { goc.classList.remove('co-day'); return; }
  const m = (x1 + xe) / 2; day.setAttribute('d', `M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${xe} ${y2}`); chamDay[0].setAttribute('cx', x1); chamDay[0].setAttribute('cy', y1); chamDay[1].setAttribute('cx', xe); chamDay[1].setAttribute('cy', y2); goc.classList.add('co-day');
};

/* ---------- VUỐT: nhẹ hay mạnh đều sang màn, càng mạnh càng đi xa ---------- */
// Trackpad nhả tay rồi vẫn bắn quán tính cả giây, nên phải gộp cả chuỗi đó thành MỘT cú vuốt. Cú mới được tính khi:
// có quãng nghỉ, đổi chiều, lực bỗng tăng trở lại giữa lúc đang tắt dần, hoặc là từng nấc của chuột lăn.
const MUC = [3, 900, 2100, 3600], CUA = 420; // tổng lực để đi 1, 2, 3, 4 màn; chỉ xét trong CUA mili giây đầu của cú vuốt
let vu = { t: -1e4, t0: -1e4, chieu: 0, tong: 0, da: 0, luc: [], buoc: -1e4 };
const tb = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1);
addEventListener('wheel', (e) => {
  if (e.ctrlKey) return; e.preventDefault(); if (dangDi || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY) return;
  const d = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1), l = Math.abs(d), t = performance.now(), nghi = t - vu.t, chieu = Math.sign(d);
  vu.luc.push(l); if (vu.luc.length > 10) vu.luc.shift(); const moi3 = tb(vu.luc.slice(-3)), cu5 = tb(vu.luc.slice(0, -3)), sau = t - vu.buoc;
  if (nghi > 160 || (chieu !== vu.chieu && l > 3) || (sau > 320 && vu.luc.length > 6 && moi3 > cu5 * 1.5 + 6) || (sau > 420 && nghi > 45 && l >= 20)) vu = { t0: t, chieu, tong: 0, da: 0, luc: [l], buoc: vu.buoc };
  vu.t = t; if (chieu !== vu.chieu) return; vu.tong += l; if (vu.da && t - vu.t0 > CUA) return;
  const muc = MUC.filter((x) => vu.tong >= x).length; if (muc > vu.da) { den(o + (muc - vu.da) * chieu); vu.da = muc; vu.buoc = t; }
}, { passive: false });
let ngon = null;
addEventListener('touchstart', (e) => { ngon = e.touches.length === 1 && !e.target.closest('input') ? { x: e.touches[0].clientX, y: e.touches[0].clientY, t: performance.now() } : null; }, { passive: true });
addEventListener('touchmove', (e) => { if (ngon && e.cancelable) e.preventDefault(); }, { passive: false });
addEventListener('touchend', (e) => {
  if (!ngon || dangDi) return; const c = e.changedTouches[0], dy = ngon.y - c.clientY, dx = ngon.x - c.clientX, v = Math.abs(dy) / Math.max(1, performance.now() - ngon.t); ngon = null;
  if (Math.abs(dy) > 22 && Math.abs(dy) > Math.abs(dx)) den(o + Math.sign(dy) * (v > 3.2 ? 3 : v > 2 ? 2 : 1));
});
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || dangDi) return; const tr = e.target.closest?.('input, button, a');
  const di1 = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, Home: -999, End: 999, ' ': e.shiftKey ? -1 : 1 }[e.key]; if (!di1 || (tr && (e.key === ' ' || tr.matches('input')))) return; e.preventDefault(); den(o + di1);
});
main.addEventListener('focusin', (e) => { const i = ds.indexOf(e.target.closest('.man')); if (i >= 0 && i !== o) den(i); }); // bấm Tab tới món ở màn khác thì đi theo
addEventListener('keydown', (e) => { if (e.key === 'Tab') goc.classList.add('phim'); }); addEventListener('pointerdown', () => goc.classList.remove('phim'));

/* ---------- CHUYỂN TRANG: áp phích nở ra thành trang, về thì thu lại đúng chỗ ---------- */
const man = $('#man');
const nenCua = (p) => mauCua(p)[2];
function datMau(p) { for (const [k, v] of Object.entries(bienMau(p))) goc.style.setProperty(k, v); goc.dataset.trang = p; $$('#ray a, .dau a').forEach((a) => a.toggleAttribute('aria-current', a.dataset.p === p)); }
const khungCat = (b) => `inset(${Math.max(0, b.top)}px ${Math.max(0, innerWidth - b.right)}px ${Math.max(0, innerHeight - b.bottom)}px ${Math.max(0, b.left)}px round 18px)`;
// địa chỉ <-> tên trang; trang nào không thuộc khung này thì để trình duyệt mở như thường
const tenTrang = (duong) => { const d = duong.replace(/index\.html$/, '').replace(/\/*$/, '/'); if (TRANG_RIENG.some((p) => d === `/du-an/${p}/`)) return null; return d === '/' ? 'nha' : d === '/ve-hung/' ? 've-hung' : d.match(/^\/du-an\/([\w-]+)\/$/)?.[1] || null; };
const diaChi = (p) => p === 'nha' ? '/' : p === 've-hung' ? '/ve-hung/' : `/du-an/${p}/`;
const kho = new Map(), moTa = () => $('meta[name=description]'), layTrang = (d) => ({ html: $('main', d).innerHTML, ten: d.title, mo: $('meta[name=description]', d).content });
// tải sẵn chữ của trang sắp mở, nhớ lại để lần sau khỏi tải
function lay(p) {
  if (!kho.has(p)) kho.set(p, fetch(diaChi(p)).then((r) => { if (!r.ok) throw Error(r.status); return r.text(); }).then((h) => layTrang(new DOMParser().parseFromString(h, 'text/html'))).catch((l) => { kho.delete(p); throw l; }));
  return kho.get(p);
}
function dung(p, t) {
  trang = p; goc.classList.add('khong-chuyen'); datMau(p); document.title = t.ten; moTa().content = t.mo; $('link[rel=canonical]').href = new URL(diaChi(p), $('link[rel=canonical]').href).href; main.innerHTML = t.html; dangDoc = null; o = 0; tinh(); vua();
  const ks = $('#kho-sach'); if (ks && !sach.length) sach.push(...JSON.parse(ks.textContent));
  $$('.phich', main).forEach((e) => thay.observe(e)); requestAnimationFrame(() => goc.classList.remove('khong-chuyen'));
}
let dangDi = false;
// màn chứa một mốc trong trang, vd #p-money-lab hay #hong-o-dau
const manCua = (moc) => { const e = moc ? document.getElementById(moc) : null; return Math.max(0, ds.indexOf(e?.closest('.man'))); };
async function di(p, moc, ghiSu) {
  const url = diaChi(p) + (moc ? '#' + moc : '');
  if (p === trang) { if (ghiSu && url !== location.pathname + location.hash) history.pushState(null, '', url); den(manCua(moc)); return; } if (dangDi) return; dangDi = true;
  const cu = trang, TG = { duration: 620, easing: 'cubic-bezier(.65,0,.2,1)', fill: 'forwards' }; let t; try { t = await lay(p); } catch { location.href = url; return; }
  if (ghiSu) { document.title = t.ten; history.pushState(null, '', url); }
  if (tamGiam) { dung(p, t); den(manCua(moc), true); dangDi = false; return; }
  if (p !== 'nha') { // áp phích đang thấy trên màn thì nở ra từ chỗ nó, không thì trang mới trồi từ dưới lên
    const b = $('#p-' + p)?.getBoundingClientRect() || { top: 1e5, bottom: 1e5 }; man.style.background = nenCua(p); man.hidden = false;
    const tuDau = b.bottom < 0 || b.top > innerHeight ? 'inset(100% 0 0 0 round 18px)' : khungCat(b);
    await man.animate({ clipPath: [tuDau, 'inset(0 0 0 0 round 0px)'] }, TG).finished; dung(p, t); canh.tuDau(); den(manCua(moc), true);
    await man.animate({ opacity: [1, 0] }, { duration: 260 }).finished;
  } else {
    man.style.background = nenCua(cu); man.hidden = false; await man.animate({ opacity: [0, 1] }, { duration: 240 }).finished;
    dung('nha', t); canh.tuDau(); den(manCua(moc || 'p-' + cu), true); const b = $('#p-' + cu)?.getBoundingClientRect();
    await man.animate(b ? { clipPath: ['inset(0 0 0 0 round 0px)', khungCat(b)] } : { opacity: [1, 0] }, TG).finished;
  }
  man.hidden = true; man.getAnimations().forEach((a) => a.cancel()); dangDi = false; const n = tenTrang(location.pathname); if (n && n !== trang) di(n, location.hash.slice(1));
}
const lienKet = (e) => { const a = e.target.closest?.('a[href]'); if (!a || a.target || a.origin !== location.origin) return null; const p = tenTrang(a.pathname); return p && { p, moc: a.hash.slice(1) }; };
addEventListener('click', (e) => { if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; const l = lienKet(e); if (l) { e.preventDefault(); di(l.p, l.moc, true); } });
addEventListener('pointerover', (e) => { const l = lienKet(e); if (l) lay(l.p).catch(() => {}); }, { passive: true });
addEventListener('popstate', () => { const p = tenTrang(location.pathname); if (p) di(p, location.hash.slice(1)); else location.reload(); });
const thay = new IntersectionObserver((ds) => ds.forEach((d) => d.target.classList.toggle('thay', d.isIntersecting)), { rootMargin: '-8% 0px' });

/* ---------- MÓN KÉO ---------- */
const khongDau = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
function tinh() {
  $$('[data-gop]').forEach((e) => { e.textContent = dk.gop; }); $$('[data-hut]').forEach((e) => { e.textContent = so((tong(20) - tong(15)) * dk.gop); }); $$('[data-co]').forEach((e) => { e.textContent = dk.co; });
  const i = $('#gop'), c = $('#co'); if (i) { i.value = dk.gop; i.setAttribute('aria-valuetext', `${dk.gop} triệu mỗi tháng, sau 20 năm có ${so(tong(20) * dk.gop)} triệu`); } if (c) c.value = dk.co;
  $$('button[data-dk]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.kieu === 'bat' ? !!dk.bat[b.dataset.v] : dk[b.dataset.dk] === +b.dataset.v)); canh.veLai();
}
main.addEventListener('input', (e) => {
  const k = e.target.dataset.dk; if (!k) return;
  if (k === 'tim') { const q = khongDau(e.target.value.trim()); dk.tim = q.length < 2 ? -1 : sach.findIndex((x) => khongDau(x.t).includes(q)); if (q.length > 1 && dk.tim < 0) dk.tim = sach.findIndex((x) => khongDau(x.a).includes(q)); const x = sach[dk.tim]; $('#tim-ra').textContent = x ? `${x.t}, ${x.a}. ${x.s}` : q.length < 2 ? '200 cuốn mẫu trong kho 3.114 cuốn.' : 'Không có cuốn nào tên như vậy trong 200 cuốn mẫu.'; canh.lamLai(); return; }
  dk[k] = +e.target.value; tinh();
});
main.addEventListener('click', (e) => { const b = e.target.closest('button[data-dk]'); if (!b) return; const v = +b.dataset.v; if (b.dataset.kieu === 'bat') dk.bat[v] = dk.bat[v] ? 0 : 1; else dk[b.dataset.dk] = v; tinh(); canh.sang(ds[o].dataset.canh); canh.lamLai(); });

/* ---------- CHUỘT VÀ CHẠM ---------- */
const trenSan = (e) => !(e.target.closest && e.target.closest('.ruot, .mo__chu, .phich, .tiep, .hong-mo > *, a, button, input, #ray, #cham')); // chỗ trống quanh hình mới tính là sân khấu
let nhan = null, cham = 0;
addEventListener('pointermove', (e) => {
  const san = trenSan(e), chuot = e.pointerType === 'mouse'; if (nhan) { const dx = e.clientX - nhan.x; nhan.di += Math.abs(dx); nhan.x = e.clientX; nhan.doc = Math.max(nhan.doc, Math.abs(e.clientY - nhan.y)); if (nhan.di > 5 && (chuot || nhan.di > nhan.doc)) canh.keo(dx); }
  canh.tro(e.clientX, e.clientY, san && (chuot || !!nhan)); goc.classList.toggle('tren-san', san && chuot); if (!chuot) return;
  if (e.clientY < 64) goc.classList.remove('xuong'); else if (e.clientY > 110 && o > 0) goc.classList.add('xuong');
  goc.style.setProperty('--mx', e.clientX + 'px'); goc.style.setProperty('--my', e.clientY + 'px'); if (tamGiam) return;
  for (const i of $$('.mo h1 i', main)) { const b = i.parentElement.getBoundingClientRect(); if (b.bottom < 0) break; const x = b.left + i.offsetLeft - i.parentElement.offsetLeft + i.offsetWidth / 2, d = Math.hypot(e.clientX - x, (e.clientY - b.top - b.height / 2) * .8); i.style.translate = d < 190 ? `0 ${-26 * (1 - d / 190) ** 2}px` : ''; }
  const p = e.target.closest?.('.phich'); if (p) { const b = p.getBoundingClientRect(); p.style.transform = `perspective(1100px) rotateX(${(-((e.clientY - b.top) / b.height - .5) * 6).toFixed(2)}deg) rotateY(${(((e.clientX - b.left) / b.width - .5) * 6).toFixed(2)}deg)`; }
  // dừng chuột trên đoạn nào thì cảnh của đoạn đó diễn, khỏi phải cuộn
  const d = e.target.closest?.('.nhip') || null; if (d !== cham) { cham = d; clearTimeout(hoan); if (d) hoan = setTimeout(() => { if (ds[o]?.contains(d)) { ep = d.dataset.canh; datDoc(d); dien(); } }, 160); }
}, { passive: true });
let hoan = 0;
main.addEventListener('pointerout', (e) => { const p = e.target.closest('.phich'); if (p && !p.contains(e.relatedTarget)) p.style.transform = ''; });
document.documentElement.addEventListener('pointerleave', () => canh.tro(0, 0, false));
addEventListener('pointerdown', (e) => { if (e.target.closest?.('.phich, button, #ray a')) tach(); if (e.button || !trenSan(e)) return; if (e.pointerType === 'mouse') e.preventDefault(); nhan = { x: e.clientX, y: e.clientY, di: 0, doc: 0 }; canh.tro(e.clientX, e.clientY, true); goc.classList.add('dang-keo'); });
const tha = (e) => { if (!nhan) return; const nhe = nhan.di <= 5 && nhan.doc <= 8; nhan = null; canh.tha(); goc.classList.remove('dang-keo'); if (nhe && e.type === 'pointerup') requestAnimationFrame(() => requestAnimationFrame(() => { canh.tung(); tach(.7); if (e.pointerType !== 'mouse') canh.tro(0, 0, false); })); else if (e.pointerType !== 'mouse') canh.tro(0, 0, false); };
addEventListener('pointerup', tha); addEventListener('pointercancel', tha);

/* ---------- KHUNG CHUNG ---------- */
const nutTieng = $('#tieng'), datTieng = () => { nutTieng.textContent = amThanhDangBat() ? 'Tắt tiếng' : 'Bật tiếng'; }; nutTieng.onclick = () => { datAmThanh(!amThanhDangBat()); datTieng(); }; datTieng();
const nut = $('#giam'); function datGiam() { goc.classList.toggle('giam', tamGiam); nut.setAttribute('aria-pressed', tamGiam); nut.innerHTML = tamGiam ? 'Bật <span class="dai-chu">chuyển </span>động' : 'Bớt <span class="dai-chu">chuyển </span>động'; canh.giam(tamGiam); }
nut.onclick = () => { tamGiam = !tamGiam; nho('ht-giam', tamGiam ? '1' : '0'); datGiam(); }; datGiam();
// đổi cỡ cửa sổ hoặc font vừa tải xong thì chia lại màn, vẫn giữ người đọc ở đúng đoạn
let coCu = [innerWidth, innerHeight].join(), henCo = 0;
async function chiaLai() { if (dangDi || !trang) return; const t = await lay(trang); const cu = o, dau = '.nhip, h1, h3, :scope > h2', chu = $(dau, ds[o])?.textContent; dung(trang, t); const moi = ds.findIndex((m) => $$(dau, m).some((e) => e.textContent === chu)); den(moi < 0 ? Math.min(cu, ds.length - 1) : moi, true); }
addEventListener('resize', () => { const c = [innerWidth, innerHeight].join(); if (c === coCu) return; coCu = c; clearTimeout(henCo); henCo = setTimeout(chiaLai, 180); });
document.fonts.ready.then(() => setTimeout(chiaLai, 60));
history.scrollRestoration = 'manual'; { const p = tenTrang(location.pathname), t = layTrang(document); kho.set(p, Promise.resolve(t)); dung(p, t); den(manCua(location.hash.slice(1)), true); goc.classList.add('san-sang'); }
if (import.meta.env.DEV) Object.assign(window, { canh, dk, deck: { den, get o() { return o; }, get ds() { return ds; } } });
