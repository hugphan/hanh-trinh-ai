// Bản dùng thử AI Window Hub. App thật viết bằng Swift, chỉ chạy trên Mac, nên trang này vẽ lại theo mã nguồn và README của bản 0.4.1.
import { chuoiViec } from './nhiem-vu.js';
import { CHUA_RO, chonKe, taoCuaSo, xepTab } from './hub-du-lieu.js';

const $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ban = $('#ban'), hep = matchMedia('(max-width:759px)').matches;
let ds = taoCuaSo(), moHub = false, luoi = false, chon = 2, tab = 'Thư viện sách', lop = 10, daThay = new Set();
const nho = {}, tim = (id) => ds.find((c) => c.id === +id);

/* ---------- Vẽ ---------- */
const dongChat = (c) => c.chat.map(([ai, loi]) => `<p class="${ai}">${esc(loi)}</p>`).join('')
  + (c.doi ? `<div class="xin"><p>${esc(c.doi)}</p><div><button data-lam="cho" data-id="${c.id}">Cho phép</button><button data-lam="tu-choi" data-id="${c.id}">Từ chối</button></div></div>` : '');
const cuaSo = (c, nhap, them = '') => `<div class="w ${c.app}" data-id="${c.id}" ${them}><div class="thanh"><span class="den"><i></i><i></i><i></i></span><b>${esc(c.ten)}</b><em>${c.app}</em></div><div class="chat">${dongChat(c)}</div>${nhap ? `<form data-id="${c.id}"><input aria-label="Nhắn cho ${c.app}" placeholder="Nhắn cho ${c.app}…" autocomplete="off"><button>Gửi</button></form>` : ''}</div>`;
const luc = (c) => c.chay ? 'Đang chạy' : c.phut < 1 ? 'Hoạt động vừa xong' : c.phut < 60 ? `Hoạt động ${c.phut} phút trước` : `Hoạt động ${Math.floor(c.phut / 60)} giờ trước`;
const o = (c) => `<div class="o${!luoi && c.id === chon ? ' chon' : ''}" data-o="${c.id}"><div class="anh" inert aria-hidden="true">${cuaSo(c)}</div><h3>${c.chay ? '<i class="cham"></i>' : ''}${c.app}${luoi ? ` · ${esc(c.duAn)}` : ''}</h3><p>${esc(c.ten)}</p><p>${luc(c)}</p>
<button class="mo" data-lam="mo" data-id="${c.id}" aria-label="Mở ${c.app}, ${esc(c.ten)}"></button><button class="dong" data-lam="an" data-id="${c.id}" aria-label="Ẩn ô ${esc(c.ten)}" title="Ẩn ô này"><span>×</span></button></div>`;

function veHub() {
  const dangO = document.activeElement?.dataset, tabs = xepTab(ds), t = tabs.find((x) => x.ten === tab) ?? tabs[0], c = tim(chon), hien = ds.filter((x) => !x.an);
  const oCuon = $('.cot'), cu = oCuon && [oCuon.scrollLeft, oCuon.scrollTop];
  $('#hub')?.remove();
  ban.insertAdjacentHTML('beforeend', `<div id="hub" class="${luoi ? 'luoi' : ''}">
<div class="dau-hub"><span class="den"><button data-lam="dong" aria-label="Thoát Hub, trả cửa sổ về chỗ cũ" title="Thoát Hub"></button><i></i><i></i></span><b>AI Window Hub</b><div class="che-do"><button data-lam="tap-trung" aria-pressed="${!luoi}">Tập trung</button><button data-lam="luoi" aria-pressed="${luoi}">Grid</button></div></div>
${luoi ? '' : `<div class="tabs" role="tablist" aria-label="Dự án">${tabs.map((x) => `<button role="tab" data-lam="tab" data-tab="${esc(x.ten)}" aria-selected="${x === t}">${x.chay ? '<i class="cham"></i>' : ''}${esc(x.ten)} (${x.o.length})</button>`).join('')}</div>`}
<div class="than"><div class="cot">${(luoi ? tabs.flatMap((x) => x.o) : t?.o ?? []).map(o).join('')}${luoi ? '' : '<button class="them" data-lam="them">+ Thêm</button>'}</div>
${luoi ? '' : `<div class="vach" title="Kéo để đổi độ rộng hàng ô"></div><div class="san">${c ? cuaSo(c, true) : '<p class="trong">Không còn ô nào đang hiện.<br>Bấm Thêm để hiện lại ô đã ẩn.</p>'}</div>`}</div>
<div class="chan-hub"><span>${luoi ? 'Bấm một ô để mở cửa sổ đó' : 'Bấm chuột phải vào một ô để chuyển dự án'}</span><span>${hien.length} cửa sổ · ${tabs.length} dự án</span></div></div>`);
  if (veHub.roi) $('#hub').style.animation = 'none'; veHub.roi = true;
  if (cu) [$('.cot').scrollLeft, $('.cot').scrollTop] = cu;
  if (dangO?.lam) $(`#hub [data-lam="${dangO.lam}"]${dangO.id ? `[data-id="${dangO.id}"]` : ''}${dangO.tab ? `[data-tab="${dangO.tab}"]` : ''}`)?.focus();
  $('.tabs [aria-selected=true]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  doCo(); cuoiChat(); viec?.xem();
}
const cuoiChat = () => $$('.w .chat').forEach((e) => { e.scrollTop = 1e6; });
function doCo() {
  const h = $('#hub'); if (!h) return;
  h.classList.toggle('doc', h.clientHeight > h.clientWidth);
  $$('.anh', h).forEach((a) => a.style.setProperty('--s', a.clientWidth / 560));
}
function capNhat(c) { $$(`.w[data-id="${c.id}"] .chat`).forEach((e) => { e.innerHTML = dongChat(c); e.scrollTop = 1e6; }); }

// Màn hình bừa: vị trí tính theo phần trăm để vừa mọi khổ
const CHO = [[34, 30], [6, 6], [52, 8], [20, 44], [42, 2], [3, 36], [55, 40], [25, 14]], THU_TU = [7, 1, 4, 2, 6, 3, 8, 5];
function veBua() {
  const r = Math.round(Math.min(560, ban.clientWidth * (hep ? 0.66 : 0.4), ban.clientHeight * 0.75));
  $('#bua').innerHTML = ds.map((c, i) => { const [x, y] = CHO[i % CHO.length]; return cuaSo(c, true, `style="--i:${i};--r:${r}px;--x:${Math.round((ban.clientWidth - r) * x / 58)}px;--y:${Math.round((ban.clientHeight - r * 0.66 - 90) * y / 46 + 8)}px;z-index:${THU_TU.indexOf(c.id) + 1}"`); }).join('');
  cuoiChat();
}

/* ---------- Thao tác ---------- */
function mo(id) { const c = tim(id); luoi = false; chon = c.id; tab = c.duAn; nho[tab] = c.id; veHub(); }
function anHien(c, an) { c.an = an; const cu = tab; chon = chonKe(ds, an ? chon : c.id, cu); tab = tim(chon)?.duAn ?? tab; veHub(); }
function dongMenu() { $('#menu')?.remove(); }
function menu(x, y, muc) {
  dongMenu();
  document.body.insertAdjacentHTML('beforeend', '<div id="menu" role="menu"></div>'); const m = $('#menu');
  for (const k of muc) {
    if (typeof k === 'string') { m.insertAdjacentHTML('beforeend', k === '-' ? '<hr>' : `<small>${k}</small>`); continue; }
    const b = document.createElement('button'); b.setAttribute('role', 'menuitem'); b.textContent = k.ten; b.disabled = !!k.tat; b.onclick = () => { dongMenu(); k.lam(); }; m.append(b);
  }
  m.style.left = Math.max(8, Math.min(x, innerWidth - m.offsetWidth - 8)) + 'px'; m.style.top = Math.max(8, Math.min(y, innerHeight - m.offsetHeight - 8)) + 'px';
  $('button:not(:disabled)', m)?.focus();
}
function menuO(id, x, y) {
  const c = tim(id), ten = [...new Set([...taoCuaSo().map((d) => d.duAn), ...ds.map((d) => d.duAn)])].filter((t) => t !== CHUA_RO).sort((a, b) => a.localeCompare(b, 'vi'));
  const gan = (t) => { c.goc ??= c.duAn; c.duAn = t; if (chon === c.id) { tab = t; nho[t] = c.id; } veHub(); };
  menu(x, y, ['Chuyển sang dự án', ...ten.map((t) => ({ ten: (c.duAn === t ? '✓ ' : '') + t, lam: () => gan(t) })), '-', { ten: 'Bỏ gán tay', tat: !c.goc, lam: () => { const g = c.goc; delete c.goc; gan(g); delete c.goc; } }]);
}
function menuThem(x, y) {
  const an = ds.filter((c) => c.an);
  menu(x, y, [...['Claude', 'Codex', 'Antigravity'].map((app) => ({ ten: `Cửa sổ mới ở ${app}`, lam: () => { const id = Math.max(...ds.map((c) => c.id)) + 1; ds.push({ id, app, ten: 'Phiên mới', duAn: tab, phut: 0, chat: [['may', 'Mình có thể giúp gì?']] }); mo(id); } })),
    ...(an.length ? ['-', 'Hiện lại ô đã ẩn', ...an.map((c) => ({ ten: `${c.app} · ${c.ten}`, lam: () => anHien(c, false) }))] : [])]);
}
const LAM = {
  tab: (b) => { const t = xepTab(ds).find((x) => x.ten === b.dataset.tab); mo((t.o.find((c) => c.id === nho[t.ten]) ?? t.o[0]).id); },
  mo: (b) => mo(b.dataset.id), an: (b) => anHien(tim(b.dataset.id), true),
  luoi: () => { luoi = true; veHub(); }, 'tap-trung': () => { luoi = false; veHub(); },
  them: (b) => { const r = b.getBoundingClientRect(); menuThem(r.left, r.bottom + 4); },
  cho: (b) => traLoiXin(b, true), 'tu-choi': (b) => traLoiXin(b, false),
  dong: () => { moHub = false; $('#hub').remove(); veHub.roi = false; $('#bua').classList.remove('gom'); veBua(); $('#neo').hidden = false; viec.xem(); },
};
function traLoiXin(b, dongY) {
  const c = tim(b.dataset.id); delete c.doi; c.phut = 0;
  c.chat.push(...(dongY ? [['viec', 'Được phép mở thư mục Nhật ký'], ['may', 'Tìm ra rồi: nút bấm hai lần liền thì gửi hai lệnh. Mình khóa nút trong lúc chờ, giờ cả 6 bài kiểm tra đều đạt.']] : [['may', 'Không sao, mình dừng ở đây. Khi nào bạn cho phép thì mình làm tiếp.']]));
  moHub ? veHub() : capNhat(c); viec.xem();
}
ban.addEventListener('click', (e) => { const b = e.target.closest('[data-lam]'); if (b && !giuLau) LAM[b.dataset.lam](b); });
ban.addEventListener('submit', (e) => {
  e.preventDefault(); const f = e.target.closest('form'), i = $('input', f), c = tim(f.dataset.id), loi = i.value.trim(); if (!loi) return;
  i.value = ''; c.phut = 0; c.chat.push(['toi', loi]); capNhat(c);
  setTimeout(() => { c.chat.push(['may', 'Đây là bản dùng thử nên mình chỉ trả lời được câu này thôi.']); capNhat(c); }, 700);
});
$('#neo').onclick = () => { moHub = true; $('#neo').hidden = true; $('#bua').classList.add('gom'); veHub(); };

// Bấm phải, hoặc giữ lâu trên màn cảm ứng, để chuyển ô sang dự án khác
let giuLau = false, hen;
ban.addEventListener('contextmenu', (e) => { const t = e.target.closest('.o'); if (!t) return; e.preventDefault(); menuO(t.dataset.o, e.clientX, e.clientY); });
ban.addEventListener('pointerdown', (e) => {
  giuLau = false; const t = e.target.closest('.o'); if (t && e.pointerType === 'touch') hen = setTimeout(() => { giuLau = true; menuO(t.dataset.o, e.clientX, e.clientY); }, 520);
  const v = e.target.closest('.vach'); if (v) { v.setPointerCapture(e.pointerId); v.onpointermove = (m) => { ban.style.setProperty('--cot', Math.max(190, Math.min(ban.clientWidth * 0.5, m.clientX)) + 'px'); doCo(); }; v.onpointerup = () => { v.onpointermove = null; }; }
  const w = !moHub && e.target.closest('#bua .w'); if (!w) return;
  w.style.zIndex = ++lop; const c = tim(w.dataset.id);
  if (c.duAn === 'Dashboard') { daThay.add(c.id); w.classList.add('thay'); viec.xem(); }
  if (!e.target.closest('.thanh')) return;
  const x0 = e.clientX - w.offsetLeft, y0 = e.clientY - w.offsetTop; w.classList.add('keo'); w.setPointerCapture(e.pointerId);
  w.onpointermove = (m) => { w.style.setProperty('--x', Math.max(-w.offsetWidth * 0.7, Math.min(ban.clientWidth - 60, m.clientX - x0)) + 'px'); w.style.setProperty('--y', Math.max(0, Math.min(ban.clientHeight - 44, m.clientY - y0)) + 'px'); };
  w.onpointerup = w.onpointercancel = () => { w.onpointermove = null; w.classList.remove('keo'); };
});
for (const t of ['pointerup', 'pointercancel', 'pointermove']) ban.addEventListener(t, (e) => { if (t !== 'pointermove' || Math.abs(e.movementX) + Math.abs(e.movementY) > 3) clearTimeout(hen); });
document.addEventListener('pointerdown', (e) => { if (!e.target.closest('#menu')) dongMenu(); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') return dongMenu();
  const m = $('#menu'); if (!m || !['ArrowDown', 'ArrowUp'].includes(e.key)) return;
  e.preventDefault(); const b = $$('button:not(:disabled)', m), i = b.indexOf(document.activeElement); b[(i + (e.key === 'ArrowDown' ? 1 : -1) + b.length) % b.length].focus();
});
addEventListener('resize', () => moHub ? doCo() : veBua());
setInterval(() => { if (document.hidden) return; for (const c of ds) if (c.chay && c.tiep) { c.buoc = (c.buoc ?? 0) % c.tiep.length; c.chat.push(['viec', c.tiep[c.buoc++]]); if (c.chat.length > 9) c.chat.splice(1, 1); capNhat(c); } }, 2600);

/* ---------- Việc gợi ý ---------- */
veBua();
const viec = chuoiViec([
  { de: `Ba cửa sổ trong đống này đang cùng làm Dashboard. ${hep ? 'Chạm' : 'Bấm'} vào từng cửa sổ để tìm. Nản rồi thì mở AI Window Hub ở dưới.`, goi: 'Tên việc nằm trên thanh của mỗi cửa sổ: Sửa vòng tròn RAM, Kiểm tra nút khởi động lại, Soi giao diện điện thoại. Kéo thanh đó để dời cửa sổ.', xong: () => moHub || daThay.size === 3, khen: 'Trước đây lần nào muốn xem Dashboard tới đâu, mình cũng phải lục như vậy.' },
  { de: 'Mở AI Window Hub, rồi bấm tab Dashboard để thấy cả ba cửa sổ nằm cạnh nhau.', goi: 'Nút mở Hub nằm giữa mép dưới. Trong Hub, hàng tab trên cùng xếp theo dự án.', xong: () => moHub && !luoi && tab === 'Dashboard', khen: 'Mỗi dự án một tab. Bấm từng ô để đổi cửa sổ ở vùng lớn.' },
  { vao: () => { const c = tim(4); if (c.doi) return; Object.assign(c, { doi: 'Codex cần mở thêm thư mục Cấu hình.', an: false }); moHub ? veHub() : capNhat(c); }, de: 'Có một AI đang dừng lại đợi bạn cho phép. Chuyển sang Grid để nhìn hết một lượt, tìm nó và trả lời.', goi: 'Nút Grid ở góc phải trên. Ô có khung vàng là Codex, việc Kiểm tra nút khởi động lại. Bấm ô đó để mở ra rồi bấm Cho phép.', xong: () => ds.every((c) => !c.doi), khen: 'Bỏ sót cái này là AI ngồi đợi cả buổi. Hub chưa tự báo được, mình đang muốn làm tiếp chỗ đó.' },
  { vao: () => { Object.assign(tim(3), { duAn: CHUA_RO, an: false }); if (moHub) veHub(); }, de: `Tab Chưa rõ còn một cửa sổ, thật ra là việc của Money Lab. ${hep ? 'Giữ lâu vào ô' : 'Bấm chuột phải vào ô'} rồi chuyển nó về đúng dự án.`, goi: 'Mở chế độ Tập trung, bấm tab Chưa rõ ở cuối hàng, rồi mở menu của ô bên dưới và chọn Money Lab.', xong: () => tim(3).duAn === 'Money Lab', khen: 'Gán một lần, Hub thật sẽ nhớ cho những lần sau.' },
], { loi: 'Bạn thử ẩn ô, thêm cửa sổ hay nhắn cho AI nhé.', nut: 'Làm lại từ đầu', bam: () => location.reload() });
