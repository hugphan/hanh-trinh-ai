// Dựng HTML các màn từ nội dung bài. Chạy lúc build nên chữ nằm sẵn trong trang, máy tìm kiếm và người tắt JavaScript đều đọc được.
import { HINH } from './ap-phich.js';
import { mauCua, phichCua } from './mau.js';

// tên trang tách từng chữ cái để chữ nhích lên khi chuột lướt qua
export const chuCai = (t) => `<h1 aria-label="${t.replace('|', ' ')}">${t.split('|').map((d) => `<span class="dong" aria-hidden="true">${d.split(' ').map((w) => `<span class="tu">${[...w].map((c) => `<i>${c}</i>`).join('')}</span>`).join(' ')}</span>`).join('')}</h1>`;
export const GOI = '<p class="goi"><span class="co-chuot">Rê chuột vào hình cho mảnh né ra. Kéo để xoay, bấm để tung lên.</span><span class="khong-chuot">Kéo ngang hình để xoay, chạm để tung lên.</span></p>';
const phich = (d, cot) => { const [ten, nen, chu, f] = phichCua(d.id, d.ten); return `<a class="phich phich--${d.id}" id="p-${d.id}" href="/du-an/${d.id}/" style="--pn:${nen};--pc:${chu};--pf:${f};--cot:${cot}"><div class="phich__chu"><h3>${ten}</h3><p>${d.mo_ta}</p><small>Đọc câu chuyện</small></div>${HINH[d.id] || ''}</a>`; };
// áp phích chia hai hoặc ba tấm một màn, tuỳ số bài đang công khai; điện thoại thì trang.js tách mỗi tấm một màn
const NHOM = { 1: [1], 2: [2], 3: [3], 4: [2, 2], 5: [2, 3], 6: [3, 3], 7: [2, 3, 2] };
const nhom = (n) => NHOM[n] || [...nhom(n - 3), 3];
export function luoi(ds) {
  let i = 0; return nhom(ds.length).map((n, h) => { const tam = ds.slice(i, i += n), cot = n === 1 ? [12] : n === 3 ? [4, 4, 4] : h % 4 ? [5, 7] : [7, 5]; return `<section class="man luoi" ${h ? '' : 'id="du-an"'} data-canh="trong" data-ten="Các dự án" aria-label="Các dự án">${tam.map((d, j) => phich(d, cot[j])).join('')}</section>`; }).join('');
}

/* ---------- CÁC BÀI ---------- */
// man: mỗi chương gồm mấy màn, mỗi màn là [cảnh, các đoạn]. Màn nào không vừa chiều cao máy thì vua() tự tách thêm.
// hong: cảnh của từng lần vấp [lúc hỏng, lúc đã gỡ]. canh: cảnh riêng của từng đoạn khi rê chuột vào (null là giữ của đoạn trước).
// truoc / sau: món chèn trước và sau đoạn "chương-đoạn"; dinh: câu in to; li: cảnh khi rê vào từng dòng của danh sách.
const go = (t, n) => Array.from({ length: n }, (_, i) => [t + (i + 1), t + (i + 1) + 'g']);
const chon = (khoa, ten, ds, loi, kieu = 'mot') => `<div class="keo nut" role="group" aria-label="${ten}"><p class="nut__ten">${ten}</p><div class="nut__day">${ds.map((t, i) => `<button type="button" data-dk="${khoa}" data-v="${i}" data-kieu="${kieu}">${t}</button>`).join('')}</div><p>${loi}</p></div>`;
const xu = (so1, chu) => `<div class="xu" aria-hidden="true"><b>${so1}</b><span>${chu}</span></div>`;
export const BAI = {
  'money-lab': {
    man: [[['luong', 0, 1], ['lotrinh', 2, 3]], [['lai', 0], ['muon', 1, 2], ['sau', 3]], [['code', 0, 1], ['mang', 2, 3]], [['taisan', 0, 1, 2], ['ngu', 3, 4], ['gia', 5, 6, 7]], [['quen', 0, 1], ['on', 2]], [['den10', 0, 1], ['them', 2], ['dua', 3]], [['lop', 0], ['no', 1, 2], ['thu', 3, 4, 5], ['taisan', 6, 7]]],
    hong: [['bac', 'bac2'], ['may', 'may2'], ['doi', 'doi2'], ['gio', 'gio2']], mo: 'mo', li: { sau: 1 },
    canh: [['luong', null, 'lotrinh', 'lop'], ['lai', 'muon', 'sau', 'sau'], ['code', null, 'mang', 'mau'], ['taisan', null, null, 'ngu', null, 'gia', null, null], ['quen', null, 'on'], ['den10', 'them', null, 'dua'], ['lop', 'no', null, 'thu', null, null, 'code', 'taisan']],
    sau: { '1-0': `<div class="keo"><label for="gop">Mỗi tháng góp <b data-gop>3</b> triệu</label><input id="gop" data-dk="gop" type="range" min="1" max="5" step="1" value="3"><p>Kéo thử, mấy cột tiền đổi theo ngay. <span class="co-chuot">Rê vào từng cột để xem số của năm đó.</span> Giả sử góp cuối tháng, lãi 6% một năm, làm tròn đến triệu đồng.</p></div>` },
    truoc: { '1-2': `<div class="xu" aria-live="polite"><b data-hut></b><span>triệu bị hụt nếu bắt đầu muộn 5 năm</span></div>`, '3-6': xu('+50.000 đ', '100 chứng chỉ, giá từ 20.000 lên 20.500 đ') }, dinh: ['3-3'],
  },
  'slide-toi-video': {
    man: [[['s_phong', 0], ['s_keo', 1, 2, 3]], [['s_bon', 0, 1], ['s_khop', 2]], [['s_co', 0], ['s_81', 1], ['s_lop', 2], ['s_nest', 3], ['s_ba', 4]], [['s_25', 0, 1], ['s_tieng', 2], ['s_phong', 3]], [['s_lop', 0]]],
    hong: go('x', 11), mo: 's_mo', li: { s_bon: 1 },
    sau: { '2-0': `<div class="keo"><label for="co">Chữ chiếm <b data-co>55</b>% bề ngang</label><input id="co" data-dk="co" type="range" min="55" max="100" step="1" value="55"><p>Kéo về bên trái để co slide, chừa chỗ cho giảng viên đứng.</p></div>` },
  },
  'bo-nao-thu-hai': {
    man: [[['b_roi', 0, 1], ['b_noi', 2, 3], ['b_do', 4, 5]], [['b_day', 0, 1], ['b_phi', 2, 3]], [['b_ghep', 0, 1], ['b_ba', 2, 3], ['b_chon', 4, 5], ['b_tang', 6]], [['b_khai', 0, 1], ['b_nap', 2, 3]], [['b_soat', 0], ['b_do', 1, 2]]],
    hong: go('y', 3), mo: 'b_mo',
    sau: { '0-5': `<p class="meo"><span class="co-chuot">Rê vào một chấm để xem nó nối với đâu. </span>Các khái niệm trong hình chỉ để minh họa.</p>` },
  },
  'ho-so-xin-viec': {
    man: [[['h_viec', 0, 1], ['h_dai', 2, 3], ['h_chon', 4], ['h_ke', 5]], [['h_tim', 0, 1], ['h_pheu', 2, 3], ['h_am', 4, 5]], [['h_hoi', 0, 1], ['h_tra', 2, 3, 4], ['h_dung', 5, 6]], [['h_muc', 0, 1], ['h_bang', 2], ['h_bang', 3], ['h_5p', 4, 5]], [['h_cuoi', 0, 1, 2]]],
    hong: go('z', 3), mo: 'h_mo', dinh: ['2-2'],
    sau: { '0-4': chon('viec', 'Thử nộp vào từng chỗ', ['Dựng phim', 'Đào tạo', 'Tự động hóa'], 'Cùng từng ấy việc đã làm, mỗi nơi mình đưa vào CV một phần khác nhau.') },
  },
  'ai-window-hub': {
    man: [[['w_lon', 0, 1]], [['w_7', 0]], [['w_thu', 0], ['w_ba', 1], ['w_12', 2], ['w_cu', 3]], [['w_luoi', 0], ['w_7', 1], ['w_luong', 2]], [['w_khoa', 0]]],
    hong: go('q', 4), mo: 'w_mo',
    sau: { '3-0': chon('kieu', 'Đổi cách xếp cửa sổ', ['Grid', 'Focus'], 'Grid để thấy tất cả cùng lúc, Focus để làm việc với một cửa sổ.') },
  },
  'bang-dieu-khien': {
    man: [[['p_nghi', 0, 1], ['p_video', 2], ['p_dichvu', 3, 4], ['p_hoi', 5]], [['p_mang', 0], ['p_ssh', 1, 2]], [['p_bang', 0, 1], ['p_hoi', 2]], [['p_man', 0, 1], ['p_hai', 2, 3], ['p_tat', 4, 5]]],
    hong: go('r', 3), mo: 'p_mo',
    sau: { '2-1': chon('bat', 'Bấm để tắt, bấm lại để bật', ['Trang đọc sách', 'Qwen', 'Tạo video', 'Dọn bộ nhớ'], 'Đây là bản mô phỏng, trang đọc sách của mình vẫn chạy bình thường.', 'bat') },
  },
  'thu-vien-sach': {
    man: [[['t_lon', 0, 1]], [['t_bon', 0, 1]], [['t_khop', 0], ['t_chia', 1], ['u4g', 2], ['t_tom', 3]], [['t_tim', 0, 1], ['t_tim', 2]], [['t_ke', 0]]],
    hong: go('u', 6), mo: 't_mo', li: { t_bon: 1 },
    sau: { '3-1': `<div class="keo tim"><label for="tim">Gõ tên sách hoặc tác giả</label><input id="tim" data-dk="tim" type="text" autocomplete="off" spellcheck="false" placeholder="Thử “sup do”, không cần dấu"><p id="tim-ra" aria-live="polite">200 cuốn mẫu trong kho 3.114 cuốn.</p></div>` },
  },
};
const sach = (t) => t.replace(/"/g, '&quot;');
const doan = (b, B, i, j, canhMan) => {
  const d = B.chuong[i].doan[j], k = `${i}-${j}`; let c = null; if (b.canh?.[i]) for (let q = j; q >= 0 && !c; q--) c = b.canh[i][q] || null; c ||= canhMan;
  if (d.anh) return `<figure class="khuc anh"><img src="${d.src}" width="${d.w}" height="${d.h}" alt="${sach(d.alt)}" decoding="async"><figcaption>${d.anh.replace(' Bấm vào ảnh để xem rõ từng bài.', '')}</figcaption></figure>`;
  const sau = b.sau?.[k] ? `<div class="khuc">${b.sau[k]}</div>` : '';
  if (d.ds) { const the = d.cham ? 'ul' : 'ol'; return `<${the} class="khuc ${d.ds.join('').length > 330 ? 'dai' : ''}">${d.ds.map((x, q) => `<li class="nhip" data-canh="${b.li?.[c] ? c + (q + 1) : c}">${x}</li>`).join('')}</${the}>${sau}`; }
  return `<div class="khuc">${b.truoc?.[k] || ''}<p class="nhip ${b.dinh?.includes(k) ? 'vat' : ''}" data-canh="${c}">${d.p}</p></div>${sau}`;
};
// một màn chữ; màn đầu chương có tiêu đề to, các màn sau nhắc lại tên chương bằng chữ nhỏ
export const man1 = (canh, ten, dau, ruot, toi, them = '') => `<section class="man bai1 ${toi === 2 ? 'gon' : ''}" data-canh="${canh}" data-ten="${sach(ten)}" ${toi ? 'data-toi' : ''} ${them}><div class="ruot">${dau ? `<${toi ? 'h3' : 'h2'}>${ten}</${toi ? 'h3' : 'h2'}>` : `<p class="nhac" aria-hidden="true">${ten}</p>`}${ruot}</div></section>`;
const loi = (canh, em, chu) => `<div class="khuc"><p class="nhip" data-canh="${canh}"><em>${em}</em>${chu}</p></div>`;
// bài nhiều lần vấp thì lần nhỏ gói trong một màn: hình lúc hỏng hiện trước, vài giây sau tự chuyển sang lúc đã gỡ
const suCo = (b, s, i, nhieu) => { const [x, y] = b.hong[i] || ['roi', 'roi'], dau = loi(x, 'Bị sao', s.hien_tuong) + loi(x, 'Vì sao', s.nguyen_nhan), cuoi = loi(y, 'Gỡ thế nào', s.cach_go); return nhieu && !s.noi_bat ? man1(x, s.tieu_de, true, dau + cuoi, 2, `data-canh2="${y}"`) : man1(x, s.tieu_de, true, dau, 1) + man1(y, s.tieu_de, false, cuoi, 1); };
// Bài vừa sửa thêm đoạn mà chưa kịp xếp màn thì đoạn đó theo sau đoạn đứng trước, không đoạn nào bị rơi mất.
export function xepMan(ke, n, canhCuoi) {
  const man = (ke?.length ? ke : [[canhCuoi]]).map(([c, ...js]) => [c, ...js.filter((j) => j < n)]), co = new Set(man.flatMap((m) => m.slice(1)));
  for (let j = 0; j < n; j++) if (!co.has(j)) { const m = man.find((x) => x.slice(1).includes(j - 1)) || man[0]; m.splice(j ? m.indexOf(j - 1, 1) + 1 : 1, 0, j); }
  return man.filter((m) => m.length > 1);
}
export function trangBai(d, ds) {
  const b = BAI[d.id] || { man: [], hong: [], mo: 'roi' }, ke = ds[(ds.findIndex((x) => x.id === d.id) + 1) % ds.length];
  const chuong = d.chuong.map((c, i) => xepMan(b.man[i], c.doan.length, b.mo).map(([canh, ...js], m) => man1(canh, c.h, !m, js.map((j) => doan(b, d, i, j, canh)).join(''))).join(''));
  if (d.su_co.length) chuong.splice(d.hong_sau + 1, 0, `<section class="man hong-mo" id="hong-o-dau" data-toi data-canh="roi" data-ten="Hỏng ở đâu"><h2>Hỏng ở đâu</h2><p>${d.su_co.length} lần vấp, kể từ lúc chưa hiểu gì tới lúc gỡ được.</p></section>${d.su_co.map((s, i) => suCo(b, s, i, d.su_co.length > 4)).join('')}`);
  const cuoi = d.cong_cu.length ? man1(b.mo, 'Công cụ đã dùng', true, `<ul class="khuc cong-cu">${d.cong_cu.map((c) => `<li>${c}</li>`).join('')}</ul>`) : '';
  return `<section class="man mo" data-canh="${b.mo}"><div class="mo__chu">${chuCai(mauCua(d.id)[0] || d.ten)}<p class="mo__ten">${d.tagline || d.ten}</p><p class="mo__ta">${d.mo_ta}</p>${d.lien_ket ? `<a class="mo__nut" href="${d.lien_ket.url}" target="_blank" rel="noopener">${d.lien_ket.nhan} ↗</a>` : ''}<ul class="mo__cs">${d.con_so.map((c) => `<li><b>${c.gia_tri}</b>${c.nhan}</li>`).join('')}</ul>${GOI}</div></section>
  ${chuong.join('')}${cuoi}
  <nav class="man tiep" data-canh="trong" data-ten="Dự án kế tiếp" aria-label="Dự án kế tiếp"><p>Dự án kế tiếp</p>${phich(ke, 12)}<a class="ve" href="/#p-${d.id}">Về trang chủ, xem cả ${ds.length} dự án</a></nav>`;
}
