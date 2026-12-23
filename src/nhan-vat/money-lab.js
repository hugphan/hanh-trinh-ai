// Phần chạy trên trình duyệt của trang Money Lab: công cụ kéo thử và chuyển động. Không dùng thư viện.
// Sáu cảnh nhân vật nằm ở canh.js. File này lo hình trong bài: biểu đồ, thẻ giá vàng, kính lúp, bốn khối.
// Máy bật giảm chuyển động thì không chạy gì, trang giữ nguyên bản tĩnh.
import { $, $$, em, it, kep, nhanVat, ra } from './canh.js';

/* ---------- Công cụ kéo thử (luôn chạy) ---------- */
(()=>{const $=i=>document.getElementById(i),LAI=.06,so=(x,n=0)=>x.toLocaleString('vi-VN',{maximumFractionDigits:n}),tien=t=>t>=1000?so(t/1000,2)+' tỷ':so(t)+' triệu'
function ve(){const g=+$('gop').value,n=+$('nam').value,l=+$('lp').value/100,a=[0],b=[0];for(let i=1;i<=n;i++){a[i]=a[i-1]*(1+LAI)+g*12;b[i]=a[i]/(1+l)**i}
$('o-gop').textContent=g+' triệu';$('o-nam').textContent=n+' năm';$('o-lp').textContent=so(l*100,1)+'%'
const m=Math.max(...a),d=v=>v.map((y,i)=>(i*1000/n).toFixed(0)+','+(300-y/m*290).toFixed(1)).join(' ');$('d1').setAttribute('points',d(a));$('d2').setAttribute('points',d(b))
const von=g*12*n;let s='Bạn bỏ ra '+tien(von)+'. Sau '+n+' năm, sổ ghi '+tien(a[n])+'. '
s+=l?'Nhưng đồ đắt lên, nên số tiền đó chỉ mua được lượng hàng bằng '+tien(b[n])+' hôm nay'+(b[n]<von*.995?', ít hơn cả số đã bỏ ra.':'.'):'Không có lạm phát thì sức mua giữ nguyên.'
$('sao').textContent=s}
for(const i of['gop','nam','lp'])$(i).addEventListener('input',ve);ve()})()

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
