import { nhanVat } from './canh.js';
import kho from '../data/dac-san/thu-vien.json';
import { timSach } from '../lib/dac-san/thu-vien';

const dauKe = ['Rừng Na Uy', 'Đếm Sao', 'Người Cá', 'Ngàn cánh hạc', 'Đồi Gió Hú'];
const sachMau = [...kho].sort((a,b) => {
  const hang = t => dauKe.includes(t) ? dauKe.indexOf(t) : dauKe.length;
  return hang(a.t) - hang(b.t);
});

const mau = [
 ['#fb5943','#221f32','<circle cx="95" cy="48" r="43" fill="#ffe8b0"/><path d="M0 24L35 114H10L50 16L84 114H52L94 44L114 99L151 6L190 120L200 50V160H0Z"/>'],
 ['#363987','#fff2ce','<path fill="#ffc533" d="M100 0L111 45L160 45L120 72L138 118L100 88L62 118L80 72L40 45L89 45Z"/><circle cx="32" cy="21" r="4"/><circle cx="173" cy="103" r="6"/><circle cx="159" cy="15" r="3"/>'],
 ['#81efdf','#142666','<circle cx="100" cy="60" r="45" fill="#ff7343"/><path fill="#007ea3" d="M0 43Q50 18 100 54T200 50V160H0Z"/><path d="M0 74Q50 112 100 81T200 80V160H0Z"/><path fill="white" d="M54 106Q88 80 116 106Q88 132 54 106L35 120V92Z"/>'],
 ['#ffedce','#8d1930','<circle cx="123" cy="53" r="49" fill="#ff6444"/><path d="M8 20L100 74L184 19L112 108L69 93L17 112L50 79Z"/><path fill="#e5a485" d="M8 20L101 74L112 108Z"/>'],
 ['#452474','#ffe9a3','<circle cx="145" cy="40" r="34"/><path fill="#bb91ed" d="M0 0Q67 90 200 67V160H0Z"/><path fill="#241743" d="M0 131L87 87V50L112 27L137 50V68L200 40V160H0Z"/><path d="M107 53h10v13h-10Z"/>']
];
const ke = document.querySelector('.ke'), tim = document.querySelector('input');
function chon(i){
  const {t:ten='',a:tacgia='',s:loi=''} = sachMau[i] || {};
  document.querySelector('#chi-tiet h3').textContent = ten || 'Chưa tìm thấy sách';
  document.querySelector('#tacgia').textContent = tacgia;
  document.querySelector('#chi-tiet p').textContent = loi || 'Thử tên khác hoặc xóa từ khóa để xem lại giá sách.';
  for (const b of ke.children) b.setAttribute('aria-pressed', b.value === String(i));
}
const them = document.querySelector('#them');
function ve(ds){
  const n = matchMedia('(max-width:800px)').matches ? 3 : 5;
  them.hidden = ds.length <= n;
  them.onclick = ()=>{ve(ds.slice(n).concat(ds.slice(0,n))); ke.firstChild.focus()};
  ke.replaceChildren();
  ke.hidden = !ds.length;
  ds.slice(0,n).forEach(i=>{
    const [nen,chu,hinh] = mau[i%5], b = document.createElement('button');
    b.className = 'bia'; b.value = i;
    b.style.background = nen; b.style.color = chu;
    b.innerHTML = '<svg aria-hidden="true" viewBox="0 0 200 145" fill="currentColor">'+hinh+'</svg><span></span><b></b>';
    b.querySelector('span').textContent = sachMau[i].a;
    const t = b.querySelector('b');
    t.textContent = sachMau[i].t;
    if (t.textContent.length > 18) t.style.fontSize = t.textContent.length > 34 ? '7cqw' : '10cqw';
    b.onclick = ()=>chon(i);
    ke.append(b);
  });
  chon(ds[0]);
}
const tatCa = sachMau.map((_,i)=>i);
tim.oninput = ()=>ve(timSach(sachMau,tim.value,sachMau.length).map(s=>sachMau.indexOf(s)));
matchMedia('(max-width:800px)').addEventListener('change',tim.oninput);
document.querySelector('#boc').onclick = ()=>{
  tim.value = '';
  const ds = [...tatCa];
  for(let k=0;k<5;k++){
    const j = k+Math.floor(Math.random()*(ds.length-k));
    [ds[k],ds[j]] = [ds[j],ds[k]];
  }
  ve(ds);
};
ve(tatCa);

(() => {
  const lay = s => document.querySelector(s);
  const giam = matchMedia('(prefers-reduced-motion: reduce)');
  const em = 'cubic-bezier(.2,.72,.25,1)';
  const nay = 'cubic-bezier(.2,1.34,.4,1)';
  const dangChay = new Set();
  function chay(el, frames, duration, delay = 0, easing = em) {
    const a = el.animate(frames, { duration, delay, easing, fill: 'backwards' });
    dangChay.add(a);
    a.onfinish = a.oncancel = () => dangChay.delete(a);
    return a;
  }
  function themVao(el, ten, noiDung) {
    const lop = document.createElement('div');
    lop.className = ten;
    lop.setAttribute('aria-hidden','true');
    lop.innerHTML = noiDung;
    el.append(lop);
    return lop;
  }
  function khiThay(el, fn) {
    const o = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || e.intersectionRatio < .18) return;
      o.disconnect();
      if (!giam.matches) fn();
    }, {threshold:.18, rootMargin:'0px 0px -8% 0px'});
    o.observe(el);
  }

  // Hai chồng sách đáp xuống lệch nhịp. Mặt đồng hồ bật ra từ cổ tay.
  function xepSach() {
    document.querySelectorAll('.chong').forEach((c,k) => {
      [...c.children].forEach((b,i) => {
        chay(b, [
          {opacity:0,transform:'translateY(-135px) rotate(-8deg)',easing:'ease-in'},
          {opacity:1,transform:'none',offset:.67,easing:'ease-out'},
          {transform:'translateY(-5px) rotate(1deg)',offset:.82,easing:'ease-in'},
          {transform:'none'}
        ], 450, i*117 + k*175,'linear');
      });
    });
    const dongHo = themVao(lay('.canh'),'kim',`<svg viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="44" fill="#fff9de" stroke="#1b2150" stroke-width="7"/>
      <circle cx="50" cy="50" r="36" fill="none" stroke="#1b2150" stroke-width="6" stroke-dasharray="2.85 16"/>
      <g stroke-linecap="round"><path d="M50 50V29" stroke="#1b2150" stroke-width="7"/>
      <path d="M50 50V21" stroke="#e74132" stroke-width="5"/></g><circle cx="50" cy="50" r="4" fill="#1b2150"/></svg>`);
    const [gio,phut] = dongHo.querySelectorAll('path');
    const a = chay(dongHo,[
      {opacity:0,transform:'translate(-125%,87%) scale(.08)'},
      {opacity:1,transform:'scale(1.08)',offset:.19},
      {opacity:1,transform:'none',offset:.25},
      {opacity:1,transform:'none',offset:.86},
      {opacity:0,transform:'translate(-125%,87%) scale(.08)'}
    ],3100,950,'ease-in-out');
    for (const [x,deg] of [[gio,90],[phut,1080]]) {
      chay(x,[{transform:'rotate(0deg)'},{transform:'rotate('+deg+'deg)'}],2200,1330,'ease-in-out');
    }
    a.finished.catch(()=>{}).then(()=>dongHo.remove());
  }
  khiThay(lay('.canh'),xepSach);
  if (!giam.matches) nhanVat();
  const nv = lay('.nv');
  khiThay(nv,()=>{
    for(let i=0;i<3;i++) {
      const hoi = themVao(nv,'hoi','?');
      const a = chay(hoi,[
        {opacity:0,transform:'translateY(60%) scale(.3)'},
        {opacity:1,transform:'translate(25%,0) rotate(15deg)',offset:.32},
        {opacity:1,transform:'translate(40%,-10%) rotate(22deg)',offset:.72},
        {opacity:0,transform:'translate(55%,-28%) scale(.6)'}
      ],950,i*850,'ease-in-out');
      a.finished.catch(()=>{}).then(()=>hoi.remove());
    }
  });

  // Tọa độ theo ảnh chụp 1285 × 1034. Giữ vùng nhận chuột đứng yên khi nâng bìa.
  const tu = lay('.tu-sach');
  const ten = ['Chuyện Người Đánh Cá Và Con Cá Vàng','Tỳ Bà Hành','Hoàng tử bé','Hà Nội 36 phố phường','Tình Yêu Cuộc Sống','Những ngày thơ ấu','Hoàng tử Hạnh phúc','Hòn Đảo Cá Heo Xanh','Nàng Aura','AQ chính truyện'];
  let hen;
  function tat() {
    clearTimeout(hen);
    tu.querySelector('.sang')?.classList.remove('sang');
  }
  ten.forEach((t,i)=>{
    const x = 44 + 243*(i%5), y = i<5 ? 105 : 571;
    const b = document.createElement('button');
    b.className = 'bia-that';
    b.setAttribute('aria-label','Phóng to bìa '+t);
    b.style.cssText = `left:${100*x/1285}%;top:${100*y/1034}%;width:${22500/1285}%;height:${33700/1034}%;--vi-tri:${100*x/(1285-225)}% ${100*y/(1034-337)}%`;
    function sang() { tat(); b.classList.add('sang'); }
    b.onpointerenter = e=>{if(e.pointerType==='mouse') sang()};
    b.onpointerleave = e=>{if(e.pointerType==='mouse') tat()};
    b.onclick = e=>{
      sang();
      if(e.pointerType!=='mouse') hen = setTimeout(tat,1600);
    };
    b.onblur = tat;
    tu.append(b);
  });
  const so = lay('.so'), chu = so.querySelector('b');
  const dich = chu.textContent;
  let dem;
  function chot() { cancelAnimationFrame(dem); chu.textContent=dich; }
  khiThay(so,()=>{
    const giay = themVao(so,'lat','');
    const a = chay(giay,[{transform:'rotateY(0deg)'},{transform:'rotateY(-180deg)'}],840,0,'ease-in-out');
    a.finished.catch(()=>{}).then(()=>giay.remove());
    const [to,dong] = so.querySelectorAll('path');
    // Mỗi lệnh M là một dòng riêng, cho nét bút đi từ trái qua phải.
    const net = dong.getAttribute('d').split('M').filter(Boolean).map(d=>{
      const path = dong.cloneNode();
      path.setAttribute('d','M'+d);
      return path;
    });
    dong.replaceWith(...net);
    net.forEach((path,i)=>{
      const dai = path.getTotalLength()+6;
      path.setAttribute('stroke-dasharray',dai);
      chay(path,[{strokeDashoffset:dai},{strokeDashoffset:0}],290,440+i*145);
    });
    chay(to,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)'}],640,1550);
    const start = performance.now()+690;
    const dinhDang = new Intl.NumberFormat('vi-VN');
    function tang(t) {
      const p = Math.max(0,(t-start)/1540);
      if (p>=1 || giam.matches) return chot();
      chu.textContent = dinhDang.format(Math.floor(Number(dich.replaceAll('.',''))*(1-(1-p)**3)));
      dem=requestAnimationFrame(tang);
    }
    dem=requestAnimationFrame(tang);
  });

  // Chỉ đổi bìa khi có bộ kết quả mới, giữ nguyên tiêu điểm bàn phím.
  const gia = lay('.ke'), chiTiet = lay('#chi-tiet');
  function bay() {
    [...gia.children].forEach((b,i)=>chay(b,[
      {opacity:0,translate:'0 26px',rotate:'-6deg'},
      {opacity:1,translate:'0 0',rotate:'0deg'}
    ],440,65*i,nay));
  }
  khiThay(gia,bay);
  new MutationObserver(()=>{
    if (!giam.matches && !tim.value) bay();
  }).observe(gia,{childList:true});
  new MutationObserver(()=>{
    if(giam.matches || document.activeElement===tim) return;
    chiTiet.getAnimations().forEach(a=>a.cancel());
    chay(chiTiet,[{opacity:.35,translate:'0 8px'},{opacity:1,translate:'0 0'}],280);
  }).observe(chiTiet.querySelector('h3'),{childList:true});
  giam.addEventListener('change',()=>{
    if (!giam.matches) return;
    dangChay.forEach(a=>a.cancel());
    tat(); chot();
  });
})();
