// Giao diện thật của Dashboard, chép từ dự án gốc ngày 24/12/2026. Chỗ gọi máy chủ được thay bằng máy giả lập ở dashboard-gia-lap.js.
// Đã bỏ: khóa GPU, danh sách web, tên máy và địa chỉ thật.
import { traLoi, khiVe } from './dashboard-gia-lap.js';
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ICON = {
 home:'M3 11 12 3l9 8v10h-6v-7H9v7H3z', pulse:'M2 12h5l3-9 4 18 3-9h5',
 sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
 moon:'M21 13A9 9 0 1 1 11 3a8 8 0 0 0 10 10Z', pc:'M2 4h20v13H2zM12 17v4m-5 0h10', mac:'M4 17V5h16v12M2 17h20l-2 3H4z',
 gpu:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
 alert:'M12 2 1 21h22zM12 9v5m0 3v.3', clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2', down:'M6 9l6 6 6-6',
 log:'M5 3h14v18H5zM9 8h6m-6 4h6m-6 4h4', restart:'M3 10a9 9 0 1 1 1 7M3 4v6h6', stop:'M6 6h12v12H6z', start:'M7 4l13 8-13 8z',
 open:'M14 4h6v6m0-6L10 14M19 14v6H4V5h6'};
const icon = k => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${ICON[k]}"/></svg>`;
const STATES = ['Lỗi','Đang chạy','Chạy ngầm','Đang tắt','Đang khởi động','Mất kết nối'];
const API = {pc:'/api/dich-vu', mac:'/api/mac'};
const TEN_MAY = {pc:'PC', mac:'Laptop'};
const TEN_VIEC = {bat:'đã bật', tat:'đã tắt', 'khoi-dong-lai':'đã khởi động lại'};
const MO_TA_DAI = {};

const S = {tocDo:[], may:null, dv:[], vram:null, khoa:null, certs:[], top:{}, mac:null, macMay:null, macErr:null, err:false, online:[]};
const busy = new Set();
let expanded = false, logOpen = null, hl = null;
const narrow = matchMedia('(max-width:759px)'), wide = matchMedia('(min-width:1200px)');

function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),3500)}
function age(ts){ if(!ts) return '—'; let s=Math.max(0,Date.now()/1000-ts); const n=Math.floor(s/86400); s%=86400;
 const g=Math.floor(s/3600), p=Math.floor(s%3600/60); return n?`${n}n ${g}g`:g?`${g}g ${String(p).padStart(2,'0')}p`:`${p}p` }
const mb = v => !v ? '—' : v>=1024 ? (v/1024).toFixed(1)+' GB' : v+' MB';
const gb = v => (v/1024).toFixed(v>=10240?1:2).replace(/\.?0+$/,'')+' GB';
async function get(u){return traLoi(u)}
async function post(u){return traLoi(u,true)}

// ---------- trang thai ----------
function state(s){
 if(s.may==='mac' && S.macErr) return 5;
 if(busy.has(s.may+':'+s.ma)) return 4;
 if(s.den==='vang') return 4;
 if(s.den==='xanh') return s.cap==='ngam' ? 2 : 1;
 return !s.tat_tay && (s.can_chay || s.loi) ? 0 : 3;
}
function sub(s){
 if(s.loi && !s.tat_tay) return s.loi;
 if(busy.has(s.may+':'+s.ma)) return 'Đang thực hiện…';
 if(s.ma==='comfyui' && s.hang_doi) return `${s.hang_doi} job trong hàng đợi`;
 if(s.task==='cho-lan-sau') return (s.mo_ta||'') + (s.so_lan?` · đã chạy ${s.so_lan} lần`:'');
 if(s.task==='khong-co') return s.loai==='app'?'Chưa cài app':'Chưa cài dịch vụ';
 return s.mo_ta || '';
}
function services(){ return [...S.dv.map(d=>({...d,may:'pc'})), ...((S.mac&&S.mac.dich_vu)||[]).map(d=>({...d,may:'mac'}))] }

// ---------- canh bao ----------
function warnings(){
 const w=[];
 if(S.err) w.push(['', 'Không kết nối được PC.']);
 if(S.macErr) w.push(['', `Laptop không trả lời: ${S.macErr}`]);
 for(const s of services()) if(state(s)===0) w.push(['', `${s.ten} (${TEN_MAY[s.may]}): ${s.loi || 'đáng lẽ phải chạy mà đang tắt'}`]);
 for(const c of S.certs){ if(!c.het_han){ w.push(['', `Không đọc được chứng chỉ ${c.ten}`]); continue }
  const d=Math.floor((c.het_han*1000-Date.now())/864e5);
  if(d<=30) w.push([d<=14?'':'w', `Chứng chỉ ${c.ten} hết hạn ${new Date(c.het_han*1000).toLocaleDateString('vi-VN')} (còn ${d} ngày), gia hạn ngay`]); }
 const m=S.may; if(m) for(const o of m.o) if(o.trong_gb/o.tong_gb<.06) w.push(['w', `Ổ ${o.ten} của PC chỉ còn trống ${o.trong_gb} GB`]);
 const mm=S.macMay; if(mm) for(const o of mm.o) if(o.trong_gb/o.tong_gb<.06) w.push(['w', `Ổ đĩa laptop chỉ còn trống ${o.trong_gb} GB`]);
 $('warnings').innerHTML=w.map(([c,t])=>`<div class="${c}">${icon(c?'clock':'alert')}${esc(t)}</div>`).join('');
}

// ---------- the suc khoe ----------
// Mau theo muc do: xanh = thoai mai, vang = sap day (tu 75%), do = qua tai (tu 90%)
const muc = pt => pt>=90?'red':pt>=75?'yellow':'green';
function ring(k,v,used,may,loai){
 used=Math.round(Math.max(0,Math.min(100,used))); const r=26,c=2*Math.PI*r,col=muc(used);
 return `<div class="mring${loai?' hot':''}" ${loai?`data-may="${may}" data-loai="${loai}" tabindex="0"`:''}><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="${r}" class="rt"/><circle cx="32" cy="32" r="${r}" class="rv" transform="rotate(-90 32 32)" style="stroke:var(--${col});stroke-dasharray:${c*used/100} ${c}"/><text x="32" y="36">${used}%</text></svg><span>${k}</span><b>${v}</b></div>`;
}
function health(mac){
 const m = mac ? S.macMay : S.may;
 const head = `<h2>${icon(mac?'mac':'pc')}${mac?'Laptop':'PC'}<i class="dot" style="${(mac?S.macErr:S.err)?'background:var(--red)':''}"></i></h2>`;
 if(!m) return `<section class="health dim">${head}<span class="err">${mac?esc(S.macErr||'Đang hỏi laptop…'):'Đang tải…'}</span></section>`;
 const may=mac?'mac':'pc', rows=[['CPU',mac?esc(m.cpu_ten):'i9-14900K',m.cpu,may,'cpu'],['RAM',`${m.ram_dung_gb} / ${m.ram_tong_gb} GB`,m.ram_pt,may,'ram'],
  ...(mac&&m.gpu?[['GPU',m.gpu.nho_gb!=null?`giữ ${m.gpu.nho_gb} GB`:'',m.gpu.tai,may,'gpu']]:[]),
  ...m.o.map(o=>[mac?'Ổ đĩa':'Ổ '+o.ten, `trống ${o.trong_gb} GB`, 100-o.trong_gb/o.tong_gb*100])];
 return `<section class="health ${(mac?S.macErr:S.err)?'dim':''}">${head}<div class="rings r${rows.length}">${rows.map(r=>ring(...r)).join('')}</div><small>${icon('clock')}Đã bật ${age(m.bat_may_tu)}${mac&&S.macErr?' · số liệu cũ':''}</small></section>`;
}

// ---------- VRAM ----------
function vramRows(){
 const g=S.may&&S.may.gpu, v=S.vram; if(!v) return [];
 let rows=v.ds.map(d=>({ma:d.ma,ten:d.ten,ct:d.chi_tiet,mb:d.mb}));
 if(rows.length>5){ const rest=rows.slice(4); rows=rows.slice(0,4); rows.push({ma:'khac',ten:'Khác',ct:rest.map(r=>r.ten).join(', '),mb:rest.reduce((a,r)=>a+r.mb,0)}) }
 if(g){ const sum=rows.reduce((a,r)=>a+r.mb,0), du=g.vram_dung-sum; if(du>150) rows.push({ma:'chua-ro',ten:'Chưa rõ của ai',ct:'Phần GPU báo dùng mà bộ đếm tiến trình không thấy',mb:du}) }
 // Bo dem tung tien trinh cua Windows hay cong du hon so GPU bao: co lai theo ti le de tong khop dung so GPU dang dung
 if(g){ const sum=rows.reduce((a,r)=>a+r.mb,0); if(sum>g.vram_dung) rows.forEach(r=>r.mb=r.mb*g.vram_dung/sum) }
 return rows;
}
function gpuCard(){
 const g=S.may&&S.may.gpu;
 if(!g) return `<h2>${icon('gpu')} VRAM <small>RTX 4060 Ti</small></h2><small>${S.may?'Không đọc được nvidia-smi':'Đang tải…'}</small>`;
 const rows=vramRows(), tong=g.vram_tong, trong=Math.max(0,g.vram_tong-g.vram_dung); let off=0;
 const card=S.vram&&S.vram.card, tran=card?card.tran_mb:0;
 const tranCt=(S.vram?S.vram.ds:[]).filter(d=>d.tran_mb>=20).map(d=>`${d.ten} ${gb(d.tran_mb)}`).join(' · ') + ' · nằm ngoài vòng (vòng chỉ là VRAM)';
 const arcs=rows.map((r,i)=>{const L=r.mb/tong*100, a=`<circle data-i="${i}" cx="50" cy="50" r="41" pathLength="100" stroke="var(--p${r.ma==='chua-ro'?5:i%5})" stroke-width="11" stroke-dasharray="${Math.max(0,L-.5)} ${100-L+.5}" stroke-dashoffset="${-off}"/>`; off+=L; return a}).join('');
 const empty=`<circle cx="50" cy="50" r="41" stroke="var(--free)" stroke-width="11" fill="none"/>`;
 const used=g.vram_dung/1024, pct=Math.round(g.vram_dung/g.vram_tong*100);
 const list=rows.map((r,i)=>`<button class="proc${hl==i?' active':''}" style="--c:var(--p${r.ma==='chua-ro'?5:i%5})" data-i="${i}" title="${esc(r.ct)}"><i></i><span>${esc(r.ten)}</span><b>${gb(r.mb)}</b>${r.ct?`<small>${esc(r.ct)}</small>`:''}</button>`).join('')
  + `<div class="proc free"><i></i><span>Trống</span><b>${gb(trong)}</b></div>`
  + (tran>=50?`<div class="proc spill" title="GPU để tạm trên RAM máy khi VRAM chật: chậm hơn VRAM nhiều"><i></i><span>Tràn sang RAM</span><b>${gb(tran)}</b><small>${esc(tranCt)}</small></div>`:'');
 return `<h2>${icon('gpu')} VRAM <small>${esc(g.ten.replace('NVIDIA GeForce ',''))}</small><span class="thermal">${g.nhiet}°C · Tải ${g.tai}%${g.dien?` · ${Math.round(g.dien)} W`:''}</span></h2>
 <div class="chart${hl!=null?' highlight':''}"><div class="ring"><svg viewBox="0 0 100 100" aria-label="VRAM theo tiến trình, cả vòng là ${Math.round(tong/1024)} GB">${empty}${arcs}</svg>
 <div class="center" style="--muc:var(--${muc(pct)})"><b>${used.toFixed(1)}</b>/ ${Math.round(g.vram_tong/1024)} GB<span>${pct}% đã dùng</span></div></div>
 <div class="procs">${list||'<small>Đang đọc bộ đếm VRAM…</small>'}</div></div>
 <small class="note">Cả vòng là toàn bộ bộ nhớ của card đồ họa, phần màu nhạt là chỗ còn trống.</small>`;
}
function wireChart(){
 const chart=document.querySelector('.chart'); if(!chart) return;
 const items=chart.querySelectorAll('[data-i]');
 const light=i=>{hl=i; chart.classList.toggle('highlight',i!=null); items.forEach(el=>el.classList.toggle('active',el.dataset.i===String(i)))};
 items.forEach(el=>{el.onpointerenter=el.onfocus=()=>light(el.dataset.i); el.onblur=()=>light(null);
  el.onclick=()=>{ if(narrow.matches&&!expanded) toggleStats(); light(el.dataset.i) }});
 chart.onpointerleave=e=>{if(e.pointerType==='mouse') light(null)};
 if(hl!=null) light(String(hl));
}
// ---------- re chuot vao CPU/RAM/GPU: tien trinh nang nhat, cung ban do voi vong tron nen tong luon khop ----------
const POP={dang:null};
function vePop(){
 const el=POP.dang, p=$('pop'); if(!el) return;
 if(!el.isConnected) return dongPop();
 const may=el.dataset.may, loai=el.dataset.loai, m=may==='mac'?S.macMay:S.may, top=S.top[may], ds=top&&top[loai];
 const dau=`<h4>${loai.toUpperCase()} ${TEN_MAY[may]}: nặng nhất (gộp theo tên app)</h4>`;
 if(!ds||!m){ p.innerHTML=dau+'<small>Chưa có số liệu</small>'; return }
 const ram=loai==='ram', so=t=>ram?t.ram_mb:t[loai], chu=v=>ram?mb(Math.round(v)):v.toFixed(1)+'%';
 const tong=ram?m.ram_dung_gb*1024:loai==='gpu'?m.gpu.tai:m.cpu, con=tong-ds.reduce((a,t)=>a+so(t),0);
 p.innerHTML=dau+ds.map(t=>`<div><span title="${esc(t.ten)}">${esc(t.ten)}${t.so>1?` <small>×${t.so}</small>`:''}</span><b>${chu(so(t))}</b></div>`).join('')
  +(con>=(ram?1:.1)?`<div><span><small>App khác và hệ thống</small></span><b>${chu(con)}</b></div>`:'')
  +`<div class="tong"><span>Tổng</span><b>${chu(tong)}</b></div>`;
}
function moPop(el){
 const p=$('pop'), b=el.getBoundingClientRect(); POP.dang=el; p.hidden=false; vePop();
 p.style.left=Math.min(innerWidth-292,Math.max(8,b.left+b.width/2-140))+'px';
 p.style.top=Math.max(8,Math.min(innerHeight-p.offsetHeight-8,b.bottom+6))+'px';
}
function dongPop(){ POP.dang=null; $('pop').hidden=true }
function wirePop(){
 document.querySelectorAll('.mring.hot').forEach(el=>{
  el.onpointerenter=e=>{ if(e.pointerType==='mouse') moPop(el) };
  el.onpointerleave=e=>{ if(e.pointerType==='mouse') dongPop() };
  el.onclick=e=>{ e.stopPropagation(); POP.dang===el?dongPop():moPop(el) };
  el.onfocus=()=>moPop(el); el.onblur=dongPop;
 });
}
document.addEventListener('click',e=>{ if(POP.dang&&!$('pop').contains(e.target)) dongPop() });
addEventListener('scroll',()=>{ if(POP.dang) dongPop() },{passive:true});

// Nguong mau: binh thuong 35-45 token/giay, duoi 10 thuong la VRAM tran sang RAM
function drawSpeed(){
 const so=n=>Number(n).toLocaleString('vi-VN',{maximumFractionDigits:n<10?1:0});
 $('speed').innerHTML=S.err?'':S.tocDo.map(d=>{
  const v=d.toc_do, mau=v==null?'muted':v>=25?'green':v>=10?'yellow':'red';
  const truoc=d.truoc?`Lượt trước: ${so(d.truoc.toc_do)} token/giây`:'';
  const [to,phu]=d.trang_thai==='dang-viet'?[`${so(v)} <small>token/giây</small>`,`Đang viết · ${so(d.so_token)} token · trung bình ${so(d.trung_binh)}${v<10?' · rất chậm, xem VRAM':''}`]
   :d.trang_thai==='nap-prompt'?['Đang đọc prompt',d.nap?`${Math.round(d.nap.phan*100)}% · ${so(d.nap.toc_do)} token/giây`:truoc]
   :d.trang_thai==='ranh'?['Đang rảnh',truoc]
   :d.trang_thai==='nap-model'?['Đang nạp model','']:['Chưa có số liệu','Khởi động lại model để bắt đầu ghi log'];
  return `<section style="--c:var(--${mau})"><h2>${icon('pulse')} ${esc(d.ten)}</h2><b>${to}</b><em>${phu}</em></section>`}).join('');
}
function toggleStats(){ expanded=!expanded; drawStats() }
// Va noi dung moi vao DOM cu thay vi ve lai: dang re chuot hay bam nut thi phan tu van con nguyen
function va(cu,moi){
 if(cu.nodeType!==moi.nodeType||cu.nodeName!==moi.nodeName) return cu.replaceWith(moi);
 if(cu.nodeType===3){ if(cu.data!==moi.data) cu.data=moi.data; return }
 for(const a of [...cu.attributes]) if(!moi.hasAttribute(a.name)) cu.removeAttribute(a.name);
 for(const a of moi.attributes) if(cu.getAttribute(a.name)!==a.value) cu.setAttribute(a.name,a.value);
 const c=[...cu.childNodes], m=[...moi.childNodes];
 m.forEach((x,i)=>c[i]?va(c[i],x):cu.append(x)); c.slice(m.length).forEach(x=>x.remove());
}
function drawStats(){
 const card=`<section id="gpu">${gpuCard()}</section>`;
 $('stats').classList.toggle('expanded',expanded);
 const moi=$('stats').cloneNode(false); moi.innerHTML = narrow.matches
  ? card+`<button id="toggle" aria-expanded="${expanded}">${expanded?'Thu gọn':'Chi tiết hai máy'}${icon('down')}</button>`+health(false)+health(true)
  : health(false)+card+health(true);
 va($('stats'),moi);
 if($('toggle')) $('toggle').onclick=toggleStats;
 wireChart();
 wirePop();
 vePop();
}

// ---------- danh sach dich vu ----------
function controls(s,compact){
 const k=state(s), off=k===5||busy.has(s.may+':'+s.ma), run=s.task==='dang-chay'||s.den!=='do';
 const b=(v,label,g,cls='')=>`<button data-m="${s.may}" data-ma="${esc(s.ma)}" data-v="${v}" title="${label}" aria-label="${label} ${esc(s.ten)}" class="${cls}" ${off?'disabled':''}>${compact?icon(g):label}</button>`;
 if(s.khoa_nut) return '';
 return (run?'':b('bat','Bật','start')) + b('khoi-dong-lai','Khởi động lại','restart') + (run?b('tat','Tắt','stop','c3'):'') + (s.co_log?b('log','Log','log'):'');
}
// GPU cua dich vu: tren la VRAM dang chiem, duoi la % chip GPU dang dung. Mac dung chung RAM nen chi co %.
const phanGpu=s=>{const g=s.gpu||{}; return [g.vram_mb>=20?mb(g.vram_mb):'', g.tai>=.5?`tải ${Math.round(g.tai)}%`:'']};
const chuGpu=s=>{const p=phanGpu(s).filter(Boolean); return p.length?' · GPU '+p.join(', '):''};
function oGpu(s,k){ const [v,t]=k===5?['','']:phanGpu(s); if(!v&&!t) return '<span class="values">—</span>';
 return `<span class="values gpu" title="${v?'VRAM đang chiếm; ':''}tải là phần chip GPU đang dùng lúc này">${v||t}${v?`<small>${t||'đang nghỉ'}</small>`:''}</span>` }
function row(s){
 const k=state(s), cls=`s${k}${s.cap==='ngam'?' ngam':''}`, id=`r-${s.may}-${s.ma}`;
 const dot=`<i class="dot" title="${STATES[k]}"></i>`, web=s.link&&k===1?` <a target="_blank" rel="noopener" href="${esc(s.link)}">mở ↗</a>`:'';
 const tip=esc(MO_TA_DAI[s.ma]||s.mo_ta||''), st=s.task==='cho-lan-sau'&&k===2?'Chờ lần sau':STATES[k];
 const t=k===5||!s.chay_tu?'—':age(s.chay_tu), r=k===5?'—':mb(s.ram_mb);
 if(wide.matches) return `<article id="${id}" class="${cls}" title="${tip}">${dot}<div class="name">${esc(s.ten)}${web}<small>${esc(sub(s))}</small></div><span class="state">${st}</span><span class="values">${t}</span><span class="values">${r}</span>${oGpu(s,k)}<div class="tools">${controls(s,true)}</div></article>`;
 return `<details id="${id}" class="${cls}"><summary>${dot}<span class="name">${esc(s.ten)}</span><small>${narrow.matches?TEN_MAY[s.may]:st}</small>${icon('down')}</summary>
 <div class="extra"><small>${esc(sub(s))}</small>${tip&&tip!==esc(sub(s))?`<small>${tip}</small>`:''}<small>${st}${k===5?'':' · '+t+' · RAM '+r+chuGpu(s)}</small><div class="tools">${web}${controls(s,false)}</div></div></details>`;
}
// Dich vu cap 'ngam' (dang chay hoac co y de tat) gom vao mot dong, bam moi xo ra. Loi / dang khoi dong van nam ngoai de thay ngay.
const GOM='dc-mo-ngam', moNgam=new Set(JSON.parse(localStorage.getItem(GOM)||'[]'));
const laNgam=s=>s.cap==='ngam'&&[2,3].includes(state(s));
function rows(g,khoa,tim){
 const ngam=g.filter(laNgam), tat=ngam.filter(s=>state(s)===3).length; if(!ngam.length) return g.map(row).join('');
 const i=g.indexOf(ngam[0]), con=g.filter(s=>!laNgam(s));
 const gom=`<details class="gom" data-gom="${khoa}" ${tim||moNgam.has(khoa)?'open':''}><summary><i class="dot"></i><span class="name">${ngam.length} dịch vụ ngầm</span><small>${tat?`${ngam.length-tat} chạy · ${tat} tắt`:'đều chạy'}</small>${icon('down')}</summary>${ngam.map(row).join('')}</details>`;
 return con.slice(0,i).map(row).join('')+gom+con.slice(i).map(row).join('');
}
// Thu tu: loi, dang khoi dong, dang chay, dang tat, mat ket noi, nhom ngam cuoi cung. Trong moi nhom AI tro chuyen len dau.
const ORDER=[0,4,1,2,3,5], rank=s=>laNgam(s)?9:ORDER.indexOf(state(s)), laChat=s=>s.ma==='tro-chuyen';
function drawList(){
 const open=new Set(Array.from(document.querySelectorAll('#list details[id][open]'),d=>d.id));
 const q=$('query').value.toLowerCase().trim(), f=$('machine').value;
 const all=services().filter(s=>(!f||s.may===f)&&(!q||(s.ten+' '+(s.mo_ta||'')).toLowerCase().includes(q)))
  .sort((a,b)=>rank(a)-rank(b) || laChat(b)-laChat(a) || (a.cap==='ngam')-(b.cap==='ngam'));
 const groups = narrow.matches
  ? [0,4,1,3,5,2].map(n=>[STATES[n], all.filter(s=>n===2?laNgam(s):state(s)===n&&!laNgam(s))])
  : [['PC',all.filter(s=>s.may==='pc')],['Laptop',all.filter(s=>s.may==='mac')]];
 $('list').innerHTML = groups.filter(([,g])=>g.length).map(([name,g])=>{
  const errs=g.filter(s=>state(s)===0).length;
  if(name===STATES[2]) return `<section class="group">${rows(g,name,!!q)}</section>`;  // dien thoai: dong gom da la tieu de
  return `<section class="group"><h3>${name} <small>${g.length}</small>${!narrow.matches&&errs?`<small class="err">· ${errs} lỗi</small>`:''}${wide.matches?'<small class="labels"><span>Trạng thái</span><span>Thời gian</span><span>RAM</span><span>GPU</span><span>Thao tác</span></small>':''}</h3>${rows(g,name,!!q)}</section>`}).join('') || '<small>Không tìm thấy dịch vụ</small>';
 open.forEach(id=>{const d=$(id); if(d) d.open=true});
 document.querySelectorAll('#list .gom>summary').forEach(e=>e.onclick=()=>{const d=e.parentNode,k=d.dataset.gom; d.open?moNgam.delete(k):moNgam.add(k); localStorage.setItem(GOM,JSON.stringify([...moNgam]))});
 document.querySelectorAll('#list button[data-v]').forEach(b=>b.onclick=e=>{e.preventDefault(); act(b.dataset.m,b.dataset.ma,b.dataset.v)});
}
function drawAll(){ warnings(); drawStats(); drawList(); khiVe() }

// ---------- hanh dong ----------
async function showLog(){
 if(!logOpen) return; const {may,ma}=logOpen, pre=$('logtext');
 const {j}=await get(`${API[may]}/${ma}/log?dong=80`);
 const atEnd=pre.scrollTop+pre.clientHeight>=pre.scrollHeight-8;
 pre.textContent=j.co?(j.dong.join('\n')||'(log trống)'):`Chưa có file log: ${j.file||j.detail||''}`;
 if(atEnd) pre.scrollTop=pre.scrollHeight;
}
$('logclose').onclick=()=>$('log').close(); $('log').addEventListener('close',()=>logOpen=null);
async function act(may,ma,v){
 const s=services().find(x=>x.may===may&&x.ma===ma); if(!s) return; const key=may+':'+ma;
 if(v==='log'){ logOpen={may,ma}; $('logname').textContent=`${s.ten} · ${TEN_MAY[may]}`; $('logtext').textContent='Đang tải…'; $('log').showModal(); await showLog(); $('logtext').scrollTop=1e9; return }
 if(v==='tat'&&!confirm(`Tắt "${s.ten}" trên ${TEN_MAY[may]}?`)) return;
 busy.add(key); drawList();
 try{
  let {r,j}=await post(`${API[may]}/${ma}/${v}`);
  if(r.status===409&&j.can_xac_nhan){ if(!confirm(j.can_xac_nhan)) return; ({r,j}=await post(`${API[may]}/${ma}/${v}?ep=true`)) }
  toast(r.ok?`${s.ten} (${TEN_MAY[may]}): ${TEN_VIEC[v]}`:`Lỗi: ${j.detail||r.status}`);
 }catch(e){ toast('Lỗi kết nối') }
 finally{ busy.delete(key); setTimeout(()=>may==='mac'?refreshMac():refresh(),1500) }
}

// ---------- lam moi ----------
async function refreshMac(){ try{ const {r,j}=await get('/api/mac'); if(r.ok) S.mac=j }catch(e){} drawAll() }
async function refresh(){ try{ const {r,j}=await get('/api/dich-vu'); if(r.ok) S.dv=j }catch(e){} drawAll(); showLog().catch(()=>{}) }
// So lieu may (1 giay): vong tron, bang tien trinh, VRAM, toc do token, khoa GPU deu tu mot ban do
async function song(){
 const loiCu=S.err+'|'+S.macErr;
 try{
  const {r,j}=await get('/api/song'); if(!r.ok) throw 0;
  S.err=false; S.may=j.may; S.vram=j.vram; S.tocDo=j.toc_do; S.khoa=j.khoa; S.top.pc=j.top; S.macErr=j.mac_loi;
  if(j.mac){ S.macMay=j.mac.may; S.top.mac=j.mac.top }
  $('clock').className=''; $('clock').lastChild.textContent=new Date().toLocaleTimeString('vi-VN');
 }catch(e){ S.err=true; $('clock').className='err'; $('clock').lastChild.textContent='mất kết nối' }
 drawSpeed(); if(loiCu!==S.err+'|'+S.macErr) drawAll(); else { warnings(); drawStats() }
}
async function chungChi(){ // moi ngay mot lan; doc chua du (Mac ngu) thi 10 phut sau thu lai
 let du=false; try{ const {r,j}=await get('/api/chung-chi'); if(r.ok){ S.certs=j.ds; du=j.du } }catch(e){}
 warnings(); setTimeout(chungChi, du?864e5:6e5);
}
// Lap khong chong len nhau: lan sau chi chay khi lan truoc xong. Tab an thi nghi, mo lai thi chay ngay.
const VONG=[[song,1000],[refresh,4000],[refreshMac,8000]].map(([f,ms])=>({f,ms,on:false,sau:0}));
function nhip(){ if(document.hidden) return;
 for(const v of VONG) if(!v.on&&Date.now()>=v.sau){ v.on=true; v.sau=Date.now()+v.ms-50; v.f().finally(()=>v.on=false) } }
function paintTheme(){ const l=document.documentElement.dataset.theme==='sang'; $('theme').innerHTML=icon(l?'moon':'sun'); $('theme').title=l?'Nền tối':'Nền sáng' }
$('theme').onclick=()=>{ const t=document.documentElement.dataset.theme==='sang'?'toi':'sang'; document.documentElement.dataset.theme=t; localStorage.setItem('dc-theme',t); paintTheme() };
$('brand').innerHTML=icon('pulse')+'Dashboard';
$('query').oninput=drawList; $('machine').onchange=drawList;
narrow.onchange=drawAll; wide.onchange=drawList;
paintTheme();
chungChi(); nhip(); setInterval(nhip,250);
document.addEventListener('visibilitychange',()=>{ if(!document.hidden){ VONG.forEach(v=>v.sau=0); nhip() } });
