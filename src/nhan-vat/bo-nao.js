// Phần chạy trên trình duyệt của trang Bộ não thứ 2: chuyển động từng đoạn, chỗ nối thử và hai đồ thị bong bóng.
// Nhân vật ngồi gãi đầu và soi kính lúp nằm ở canh.js, đồ thị ở do-thi-note.js.
// Máy bật giảm chuyển động thì trang giữ bản tĩnh, chỗ bấm và đồ thị vẫn dùng được.
import { $, $$, it, nhanVat } from './canh.js';
import { doThi } from './do-thi-note.js';
import duLieu from '../data/dac-san/do-thi-nao.json'; // dữ liệu minh họa, không lấy từ kho thật

const doi = (ms) => new Promise((r) => setTimeout(r, ms));
const NAY = 'cubic-bezier(.2,1.4,.4,1)', EM = 'cubic-bezier(.3,.7,.2,1)';
const an = (...ds) => ds.flat().forEach((e) => { e.style.opacity = 0; });
const hien = (e, tu = {}, ms = 420, easing = EM) => { e.style.opacity = ''; return e.animate([{ opacity: 0, ...tu }, { opacity: 1 }], { duration: ms, easing }); };
// Chỉ chạy khi hình đã lên tới hai phần ba trên của màn hình, để người đọc cuộn tới rồi mới diễn
const khiThay = (el, f, nguong = 0.35) => { const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); f(); } }, { threshold: nguong, rootMargin: '0px 0px -30% 0px' }); o.observe(el); };
// Mở bài: tài liệu từ ngoài bay dồn về quanh người, rồi lơ lửng (phần lơ lửng nằm ở CSS)
function bayVao() {
  const k = $('.quanh'), ds = $$('li', k); an(ds);
  khiThay(k, () => ds.forEach((e, i) => setTimeout(() => {
    const x = e.offsetLeft + e.offsetWidth / 2 - k.clientWidth / 2, y = e.offsetTop + e.offsetHeight / 2 - k.clientHeight / 2;
    hien(e, { transform: `translate(${x * 0.35}px,${y * 0.35}px) scale(.7)` }, 700, NAY);
  }, i * 130)));
}
// Bọc từng tiếng của một đoạn chữ vào span để hiện dần như đang được chép
function tachTieng(el) {
  const ra = [];
  for (const n of [...el.childNodes]) {
    if (n.nodeType === 1) { if (n.matches('.sai')) ra.push(...tachTieng(n)); else ra.push(n); continue; }
    const f = document.createDocumentFragment();
    for (const m of n.textContent.split(/(\s+)/)) { if (!m.trim()) { f.append(m); continue; } const s = document.createElement('span'); s.textContent = m; f.append(s); ra.push(s); }
    n.replaceWith(f);
  }
  return ra;
}

/* Video tách thành hai đường: tiếng cho Whisper nghe, hình cho Claude nhìn, rồi ghép lại ở cùng một mốc giờ */
function tachDuong() {
  const g = $('.tach'), [re1, re2] = $$('.re', g), song = $$('.song-am rect', g), cat = $$('.cat li', g), ai = $$('.ai', g), ra = $$('.doc-ra', g).map(tachTieng), lan = $$('.lan', g), ghep = $('.ghep', g), y = $$('p', ghep);
  const veDuong = (re) => $$('path', re).forEach((p) => hien(p, {}, 500));
  an($$('path', re1), $$('path', re2), lan, song, cat, ai, ra.flat(), ghep, y);
  khiThay(g, async () => {
    $('.chay', g).animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 1300, easing: 'linear' });
    $('.gv', g).animate([0, -10, 4, -6, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 1300, easing: 'ease-in-out' });
    await doi(900); veDuong(re1); await doi(300); lan.forEach((e) => hien(e, { translate: '0 10px' })); await doi(300);
    song.forEach(async (e, i) => { await doi(i * 45); hien(e, { transform: 'scaleY(.1)' }, 320, NAY); });
    cat.forEach(async (e, i) => { await doi(i * 420); hien(e, { transform: 'scale(.7)' }, 360, NAY); });
    await doi(1450);
    for (const k of [0, 1]) {
      hien(ai[k], { transform: 'scale(.6)' }, 360, NAY); await doi(300);
      for (const e of ra[k]) { hien(e, { translate: '0 6px' }, 220); await doi(80); }
      await doi(250);
    }
    veDuong(re2); await doi(380); hien(ghep, { transform: 'scale(.94)' }, 420, NAY);
    for (const e of y) { await doi(420); hien(e, { translate: '-12px 0' }); }
    song.forEach((e, i) => e.animate([{ transform: 'none' }, { transform: 'scaleY(.55)' }, { transform: 'none' }], { duration: 1500, delay: i * 70, iterations: Infinity, easing: 'ease-in-out' }));
  }, 0.3);
}

/* Ba bản chép chạy cùng lúc, mỗi bản vấp một kiểu; AI nhặt phần đúng của từng bản ghép lại */
function baBan() {
  const ban = $('.ban'), hang = $$(':scope > div', ban), chep = hang.slice(0, 3).map((h) => tachTieng($('dd', h))), chot = tachTieng($('dd', hang[3])), dt = $('dt', hang[3]);
  // [bản số mấy, từ tiếng, đến tiếng, từ tiếng của câu chốt, đến tiếng]
  const NHAT = [[0, 0, 3, 0, 3], [1, 3, 6, 3, 6], [2, 8, 14, 6, 12]];
  an(...chep, chot, dt); $$('.sai', ban).forEach((e) => e.classList.add('cho-sai'));
  khiThay(ban, async () => {
    await Promise.all(chep.map(async (ds, k) => {
      await doi(k * 180);
      for (const e of ds) {
        const sai = e.closest('.sai');
        if (e.matches('.trong-cho')) { hien(e, {}, 300); e.animate([{ borderColor: '#ff9d94' }, { borderColor: '#fff' }, { borderColor: '#ff9d94' }], { duration: 700, iterations: 3 }); await doi(500); continue; }
        sai?.classList.remove('cho-sai'); hien(e, sai ? { transform: 'scale(1.35)' } : { translate: '0 6px' }, sai ? 260 : 200, sai ? NAY : EM); await doi(sai ? 230 : 95);
      }
    }));
    await doi(350); hien(dt, { translate: '-10px 0' });
    for (const [b, tu, den, t2, d2] of NHAT) {
      await doi(300);
      chep[b].slice(tu, den).forEach((e) => e.classList.add('nhat')); await doi(380);
      chot.slice(t2, d2).forEach((e) => hien(e, { translate: `0 ${-(3 - b) * 46}px` }, 620));
      await doi(480);
    }
  });
}

/* Bốn lần chụp: người giảng đổi chỗ, bảng vẫn vậy. Xong thì giữ tấm lộ nhất */
function gomAnh() {
  const cum = $('.cum'), li = $$('li', cum), nhan = $('b', cum), svg = li.map((e) => $('svg', e)), nguoi = svg.map((s) => s.lastElementChild), X = nguoi.map((e) => +e.getAttribute('x'));
  an(svg, nhan); cum.classList.add('cho');
  khiThay(cum, async () => {
    for (let i = 0; i < 4; i++) {
      hien(svg[i], { transform: 'scale(.94)' }, 260);
      nguoi[i].animate([{ transform: `translateX(${(i ? X[i - 1] : -60) - X[i]}px)` }, { transform: 'none' }], { duration: 520, easing: 'ease-in-out' });
      await doi(540); svg[i].animate([{ filter: 'brightness(2.4)' }, { filter: 'none' }], { duration: 320, easing: 'ease-out' }); await doi(180);
    }
    await doi(350); cum.classList.remove('cho'); cum.classList.add('da-chon');
    li[3].animate([{ transform: 'none' }, { transform: 'scale(1.07)' }, { transform: 'none' }], { duration: 520, easing: 'ease-in-out' }); hien(nhan, { transform: 'scale(.4)' }, 380, NAY);
  });
}

/* Trang ghi chép viết dần, dòng cuối là phần đối chiếu rồi bổ sung */
function trangGhi() {
  const tr = $('.trang'), dau = [...$$('ol li', tr)], dong = $$('.dong i', tr), hang = $$('tr', tr);
  an(dau, dong, hang);
  khiThay(tr, async () => {
    for (const e of dau) { hien(e, { translate: '-14px 0' }); await doi(130); }
    for (const e of dong.slice(0, -1)) { e.style.transformOrigin = '0 50%'; hien(e, { transform: 'scaleX(0)' }, 480); await doi(220); }
    for (const e of hang) { hien(e, { translate: '0 10px' }); await doi(130); }
    await doi(450); const b = dong.at(-1); b.style.opacity = ''; b.style.transformOrigin = '0 50%';
    b.animate([{ transform: 'scaleX(0)', background: '#ffc533' }, { transform: 'none', background: '#ffc533', offset: 0.4 }, { transform: 'none', background: '#ffc533', offset: 0.75 }, { transform: 'none' }], { duration: 1900, easing: EM });
  });
}

/* Rê vào một mục thì mốc video của mục đó sáng lên, và ngược lại. Chạy cả khi giảm chuyển động */
function traMoc() {
  const a = $$('.trang ol li'), b = $$('.trang tr');
  a.forEach((e, i) => [e, b[i]].forEach((x) => { x.addEventListener('pointerenter', () => { a.forEach((m, k) => { m.classList.toggle('tra-sang', k === i); b[k].classList.toggle('tra-sang', k === i); }); }); }));
  $('.trang').addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') [...a, ...b].forEach((m) => m.classList.remove('tra-sang')); });
}

for (const f of it ? [traMoc] : [nhanVat, bayVao, tachDuong, baBan, gomAnh, trangGhi, traMoc]) try { f(); } catch (e) { console.warn('Bỏ qua một chuyển động:', e); }

/* Nối thử: chọn hai ghi chú cùng ý thì chúng gặp nhau ở một trang khái niệm */
(()=>{const h=document.getElementById('noi'),sv=h.querySelector('svg'),bao=document.getElementById('bao'),lai=document.getElementById('lai'),nut=[...h.querySelectorAll('button[data-k]')],o=[...document.querySelectorAll('.kn-o')],dau=bao.textContent
const KN=[['Giữ khách quay lại','Cho khách một lý do để không bỏ dở giữa chừng.'],['Thử trước khi mua','Để khách tự trải nghiệm, khỏi phải tin lời quảng cáo.'],['Giá đổi theo thời điểm','Lúc đông thì đắt, lúc vắng thì rẻ.']]
let luc=-9e9,dang=null,noi=[] // noi: danh sách [ghi chú, ghi chú, số ô]
function ve(){const g=h.getBoundingClientRect(),b=h.clientWidth;sv.setAttribute('viewBox','0 0 '+b+' '+h.clientHeight);sv.innerHTML=noi.map(([x,y,i])=>[x,y].map(n=>{const r=n.getBoundingClientRect(),q=o[i].getBoundingClientRect(),x1=r.right-g.left,y1=r.top+r.height/2-g.top,x2=q.left-g.left,y2=q.top+q.height/2-g.top,m=(x1+x2)/2;return`<path d="M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}" fill="none" stroke="#ffc533" stroke-width="3"/>`}).join('')).join('')
const qua=performance.now()-luc;if(!it&&qua<700)[...sv.children].slice(-2).forEach(p=>{const d=p.getTotalLength();p.animate([{strokeDasharray:d,strokeDashoffset:d},{strokeDasharray:d,strokeDashoffset:0}],{duration:700,easing:'ease-in-out'}).currentTime=qua})}
function bo(){dang?.setAttribute('aria-pressed','false');dang=null}
for(const n of nut)n.addEventListener('click',()=>{if(n===dang)return bo();if(!dang){dang=n;n.setAttribute('aria-pressed','true');bao.textContent='Còn ghi chú nào nói cùng chuyện này?';return}
const a=dang;bo();if(a.dataset.k!==n.dataset.k){bao.textContent='Hai ghi chú này chưa có ý chung rõ. Thử cặp khác xem.';if(!it)[a,n].forEach(e=>e.animate([0,-7,7,-4,4,0].map(x=>({translate:x+'px 0'})),{duration:380}));return}
const i=noi.length,[t,m]=KN[n.dataset.k];a.disabled=n.disabled=true;noi.push([a,n,i]);o[i].classList.add('co');o[i].innerHTML=`<b>${t}</b>${m}`;lai.hidden=false
bao.textContent=noi.length<3?'Đúng rồi. Hai ghi chú giờ gặp nhau ở trang “'+t+'”.':'Xong cả ba. Từ một khái niệm, bạn lần ra được mọi ghi chú nhắc đến nó.';luc=performance.now();ve();if(!it)o[i].animate([{transform:'scale(.9)',opacity:0},{transform:'none',opacity:1}],{duration:420,delay:450,fill:'backwards',easing:'cubic-bezier(.2,1.4,.4,1)'})})
lai.addEventListener('click',()=>{bo();noi=[];nut.forEach(n=>n.disabled=false);o.forEach(e=>{e.classList.remove('co');e.textContent='Trang khái niệm'});bao.textContent=dau;lai.hidden=true;ve();nut[0].focus()})
new ResizeObserver(ve).observe(h)})()

/* Hai đồ thị bong bóng: màn đầu là ghi chú rời tự nối lại, cuối bài là đồ thị minh họa rê và kéo được */
doThi($('#dt-dau'), {cho:1500,nut:[{"id":"g","nhan":"Giữ khách|quay lại","x0":0.15,"y0":0.42,"to":1},{"id":"t","nhan":"Thử trước|khi mua","x0":0.85,"y0":0.36,"to":1},{"id":"m","nhan":"Giá đổi theo|thời điểm","x0":0.83,"y0":0.7,"to":1},{"id":"a","nhan":"Ly cà phê|thứ mười","x0":0.27,"y0":0.1},{"id":"b","nhan":"Chuỗi ngày|học","x0":0.08,"y0":0.21},{"id":"c","nhan":"Email nhắc|khách","x0":0.13,"y0":0.65},{"id":"d","nhan":"Thẻ|thành viên","x0":0.24,"y0":0.84},{"id":"e","nhan":"Tập thử|một tuần","x0":0.72,"y0":0.08},{"id":"f","nhan":"Mời nếm|món mới","x0":0.93,"y0":0.17},{"id":"h","nhan":"Vé máy bay|dịp Tết","x0":0.8,"y0":0.87},{"id":"i","nhan":"Suất phim|buổi sáng","x0":0.95,"y0":0.53}],canh:[["g","a"],["g","b"],["g","c"],["g","d"],["t","e"],["t","f"],["m","h"],["m","i"],["g","t"],["t","m"],["d","m"],["a","t"]]});
const doc = $('#doc'), goc = doc.textContent;
doThi($('#do-thi'), {
  bam: true,
  doi: (v) => { doc.textContent = v ? `${v.nhan} nối với ${v.xom.length} khái niệm: ${v.xom.join(', ')}.` : goc; },
  nut: duLieu.nut.map((n) => ({ id: n.id, nhan: n.nhan, to: n.nhom === 'chu-de' })), canh: duLieu.canh.map((c) => [c.a, c.b]),
});
