type PhanChu = { chu: string; kieu?: string; coDinh?: boolean };
type ViTri = 'truoc' | 'sau';
type CauTruc = { truoc?: boolean; sau?: boolean; xoa?: boolean; muc?: boolean; className?: string; vaoThan?: boolean };
type DuLieuKhoi = { parts: PhanChu[]; xuongDong: boolean; cauTruc: CauTruc };
type KhoiCu = {
  el: HTMLElement; nodes: ChildNode[]; href: string | null; fields: HTMLElement[]; banDau: string[];
  truoc: KhoiMoi[]; sau: KhoiMoi[]; xoa: boolean; cauTruc: CauTruc;
};
type KhoiMoi = { el: HTMLElement; fields: HTMLElement[]; goc: KhoiCu; viTri: ViTri };

function taoOChu(chu: string, kieu: string, nhan: string, xuongDong: boolean) {
  const field = document.createElement('span');
  field.className = 'o-sua-chu';
  field.setAttribute('role', 'textbox');
  field.setAttribute('aria-label', nhan);
  field.setAttribute('aria-multiline', String(xuongDong));
  field.spellcheck = false;
  field.dataset.kieu = kieu;
  field.textContent = chu;
  return field;
}

function docOChu(field: HTMLElement) {
  const chu = field.innerText.replace(/\r\n?/g, '\n').replaceAll('\t', ' ');
  return field.getAttribute('aria-multiline') === 'true' ? chu : chu.replace(/\n+/g, ' ');
}

export function khoiDongSuaChu() {
  const thanh = document.querySelector<HTMLElement>('[data-thanh-sua-chu]');
  if (!thanh) return;
  const bat = thanh.querySelector<HTMLButtonElement>('[data-bat-sua]')!;
  const huy = thanh.querySelector<HTMLButtonElement>('[data-bo-sua]')!;
  const luu = thanh.querySelector<HTMLButtonElement>('[data-luu-chu]')!;
  const trangThai = thanh.querySelector<HTMLElement>('[data-trang-thai]')!;
  const thanhKhoi = thanh.querySelector<HTMLElement>('[data-cau-truc]')!;
  const themTruoc = thanhKhoi.querySelector<HTMLButtonElement>('[data-khoi="truoc"]')!;
  const themSau = thanhKhoi.querySelector<HTMLButtonElement>('[data-khoi="sau"]')!;
  const xoa = thanhKhoi.querySelector<HTMLButtonElement>('[data-khoi="xoa"]')!;
  const tabCu = new Map([...document.querySelectorAll<HTMLElement>('[data-sua-chu]')].map((el) => [el, el.getAttribute('tabindex')]));
  const maDaLuu = `hanh-trinh-sua-chu:${location.pathname}`;
  const khoiCu = new Map<HTMLElement, KhoiCu>();
  const khoiMoi = new Map<HTMLElement, KhoiMoi>();
  let phien = '';
  let duLieu: Record<string, DuLieuKhoi> = {};
  let dangBat = false;
  let dangXuLy = false;
  let daLuu = false;
  let dangChon: KhoiCu | KhoiMoi | undefined;

  function bao(text: string) {
    trangThai.textContent = text;
    trangThai.hidden = !text;
  }

  function thayDoi() {
    return [...khoiCu.values()].flatMap((item) => {
      const values = item.fields.map(docOChu);
      const doiChu = !item.xoa && values.some((value, i) => value !== item.banDau[i]);
      const truoc = item.truoc.map(({ fields }) => docOChu(fields[0]));
      const sau = item.sau.map(({ fields }) => docOChu(fields[0]));
      if (!doiChu && !truoc.length && !sau.length && !item.xoa) return [];
      return [{ id: item.el.dataset.suaChu!, values: doiChu ? values : undefined, truoc, sau, xoa: item.xoa }];
    });
  }

  function capNhatNut() {
    const changes = dangBat ? thayDoi() : [];
    const dem = changes.reduce((n, entry) => n + entry.truoc.length + entry.sau.length + Number(entry.xoa || !!entry.values), 0);
    bat.hidden = dangBat;
    huy.hidden = luu.hidden = !dangBat;
    bat.disabled = huy.disabled = dangXuLy;
    luu.disabled = dangXuLy || dem === 0;
    luu.textContent = dem ? `Lưu tất cả (${dem})` : 'Lưu tất cả';
    const muc = dangChon;
    themTruoc.hidden = !muc || !('goc' in muc || muc.cauTruc.truoc);
    themSau.hidden = !muc || !('goc' in muc || muc.cauTruc.sau);
    xoa.hidden = !muc || !('goc' in muc || muc.cauTruc.xoa);
    xoa.textContent = muc && 'xoa' in muc && muc.xoa ? 'Giữ lại khối' : 'Xóa khối';
    thanhKhoi.hidden = themTruoc.hidden && themSau.hidden && xoa.hidden;
    themTruoc.disabled = themSau.disabled = xoa.disabled = dangXuLy;
  }

  async function goi(payload?: object) {
    const params = new URLSearchParams({ trang: location.pathname });
    const response = await fetch(`/__sua-chu?${params}`, {
      method: payload ? 'POST' : 'GET',
      headers: { 'X-Sua-Chu': '1', ...(payload && { 'Content-Type': 'application/json' }) },
      body: payload && JSON.stringify(payload),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.loi);
    return result;
  }

  function oDangChon(muc: KhoiCu | KhoiMoi | undefined, chon: boolean) {
    if (!muc) return;
    muc.el.classList.toggle('dang-sua-chu', chon);
    const choGo = chon && !dangXuLy && !('xoa' in muc && muc.xoa);
    for (const field of muc.fields) {
      field.setAttribute('contenteditable', choGo ? 'plaintext-only' : 'false');
      field.tabIndex = choGo ? 0 : -1;
    }
  }

  function chon(muc?: KhoiCu | KhoiMoi) {
    oDangChon(dangChon, false);
    dangChon = muc;
    oDangChon(muc, true);
    capNhatNut();
    if (!muc) return;
    bao('Anh có thể chọn khối khác và tiếp tục sửa. Bấm Lưu tất cả khi xong.');
    if ('xoa' in muc && muc.xoa) muc.el.focus({ preventScroll: true });
    else muc.fields[0].focus({ preventScroll: true });
  }

  function moKhoi(el: HTMLElement) {
    if (dangXuLy) return;
    const cached = khoiCu.get(el) ?? khoiMoi.get(el);
    if (cached) return chon(cached);
    const data = duLieu[el.dataset.suaChu!];
    if (!data) return bao('Khối này đã đổi. Anh tải lại trang rồi mở lại chế độ sửa nhé.');
    const item: KhoiCu = {
      el, nodes: [...el.childNodes], href: el.getAttribute('href'), fields: [], banDau: [],
      truoc: [], sau: [], xoa: false, cauTruc: data.cauTruc,
    };
    const editor = data.parts.map((part) => {
      if (part.coDinh) return part.chu === '\n' ? document.createElement('br') : document.createTextNode(part.chu);
      const nhan = data.parts.length === 1 ? 'Chữ trong đoạn' : `Phần chữ ${item.fields.length + 1}`;
      const field = taoOChu(part.chu, part.kieu ?? '', nhan, data.xuongDong);
      item.fields.push(field);
      return field;
    });
    khoiCu.set(el, item);
    el.removeAttribute('href');
    el.replaceChildren(...editor);
    item.banDau = item.fields.map(docOChu);
    chon(item);
  }

  function them(viTri: ViTri) {
    const muc = dangChon;
    if (!muc || dangXuLy) return;
    const goc = 'goc' in muc ? muc.goc : muc;
    const phia = 'goc' in muc ? muc.viTri : viTri;
    const { cauTruc } = goc;
    if (!cauTruc[phia]) return;
    const el = document.createElement(cauTruc.muc ? 'li' : 'p');
    if (cauTruc.className) el.classList.add(cauTruc.className);
    el.classList.add('khoi-chu-moi');
    el.dataset.khoiMoi = '';
    el.tabIndex = 0;
    const field = taoOChu('', '', 'Chữ trong khối mới', true);
    field.dataset.goiY = cauTruc.muc ? 'Nhập mục mới…' : 'Nhập đoạn mới…';
    el.append(field);
    const item = { el, fields: [field], goc, viTri: phia };
    const group = goc[phia];
    const index = 'goc' in muc ? group.indexOf(muc) + Number(viTri === 'sau') : viTri === 'truoc' ? group.length : 0;
    group.splice(index, 0, item);
    if (viTri === 'truoc') muc.el.before(el);
    else if (!('goc' in muc) && cauTruc.vaoThan && muc.el.nextElementSibling) muc.el.nextElementSibling.prepend(el);
    else muc.el.after(el);
    khoiMoi.set(el, item);
    chon(item);
  }

  function danhDauXoa() {
    if (!dangChon || dangXuLy) return;
    const muc = dangChon;
    if ('goc' in muc) {
      const group = muc.goc[muc.viTri];
      group.splice(group.indexOf(muc), 1);
      khoiMoi.delete(muc.el);
      muc.el.remove();
      chon(muc.goc);
    } else if (muc.cauTruc.xoa) {
      muc.xoa = !muc.xoa;
      muc.el.classList.toggle('cho-xoa-khoi', muc.xoa);
      chon(muc);
      if (muc.xoa) bao('Khối sẽ được xóa khi anh bấm Lưu tất cả.');
    }
  }

  async function batSua(daLuuTruoc = false) {
    dangXuLy = true;
    capNhatNut();
    try {
      const result = await goi();
      phien = result.phien;
      duLieu = result.khoi;
      dangBat = true;
      document.documentElement.classList.add('dang-chon-chu');
      for (const el of tabCu.keys()) el.tabIndex = 0;
      bao(daLuuTruoc ? 'Đã lưu tất cả thay đổi trên máy.' : 'Bấm vào đoạn có viền để sửa.');
    } catch (error) {
      bao(error instanceof Error ? error.message : 'Không mở được chế độ sửa.');
    } finally {
      dangXuLy = false;
      capNhatNut();
    }
  }

  function huySua() {
    if (thayDoi().length && !window.confirm('Bỏ tất cả thay đổi chưa lưu trên trang này?')) return;
    chon();
    for (const item of khoiCu.values()) {
      item.el.replaceChildren(...item.nodes);
      if (item.href !== null) item.el.setAttribute('href', item.href);
      item.el.classList.remove('cho-xoa-khoi');
    }
    for (const el of khoiMoi.keys()) el.remove();
    khoiCu.clear();
    khoiMoi.clear();
    for (const [el, tab] of tabCu) {
      if (tab === null) el.removeAttribute('tabindex');
      else el.setAttribute('tabindex', tab);
    }
    dangBat = false;
    document.documentElement.classList.remove('dang-chon-chu');
    bao('');
    capNhatNut();
    bat.focus();
  }

  async function luuTrang() {
    if (dangXuLy) return;
    const changes = thayDoi();
    if (!changes.length) return;
    const rong = [...khoiMoi.values()].find(({ fields }) => !docOChu(fields[0]).trim());
    if (rong) {
      chon(rong);
      return bao('Nhập chữ cho khối mới hoặc xóa khối đó trước khi lưu.');
    }
    dangXuLy = true;
    oDangChon(dangChon, true);
    capNhatNut();
    bao('Đang lưu tất cả thay đổi trên máy…');
    try {
      await goi({ phien, thayDoi: changes });
      daLuu = true;
      try { sessionStorage.setItem(maDaLuu, '1'); } catch { /* Vẫn lưu được nếu trình duyệt tắt bộ nhớ phiên. */ }
      bao('Đã lưu trên máy. Đang cập nhật trang…');
      window.setTimeout(() => location.reload(), 500);
    } catch (error) {
      bao(error instanceof Error ? error.message : 'Không lưu được các thay đổi.');
      dangXuLy = false;
      oDangChon(dangChon, true);
      capNhatNut();
    }
  }

  const selector = '[data-sua-chu], [data-khoi-moi]';
  bat.addEventListener('click', () => void batSua());
  huy.addEventListener('click', huySua);
  luu.addEventListener('click', () => void luuTrang());
  themTruoc.addEventListener('click', () => them('truoc'));
  themSau.addEventListener('click', () => them('sau'));
  xoa.addEventListener('click', danhDauXoa);
  document.addEventListener('input', (event) => {
    if (dangBat && event.target instanceof HTMLElement && event.target.matches('.o-sua-chu')) capNhatNut();
  });
  document.addEventListener('click', (event) => {
    if (!dangBat || !(event.target instanceof Element)) return;
    const el = event.target.closest<HTMLElement>(selector);
    if (!el || (dangChon?.el === el && !(event.target instanceof HTMLAnchorElement))) return;
    event.preventDefault();
    event.stopPropagation();
    moKhoi(el);
  }, true);
  document.addEventListener('keydown', (event) => {
    if (!dangBat || dangXuLy || event.isComposing) return;
    if (event.key === 'Escape' && dangChon) {
      const el = dangChon.el;
      chon();
      el.focus({ preventScroll: true });
    }
    if (event.key !== 'Enter') return;
    if (event.metaKey || event.ctrlKey) {
      event.preventDefault();
      void luuTrang();
    } else if (event.target instanceof HTMLElement) {
      if (event.target.matches('.o-sua-chu[aria-multiline="false"]')) event.preventDefault();
      if (event.target.matches(selector)) {
        event.preventDefault();
        moKhoi(event.target);
      }
    }
  });
  window.addEventListener('beforeunload', (event) => {
    if (!daLuu && !dangXuLy && thayDoi().length) event.preventDefault();
  });

  try {
    if (sessionStorage.getItem(maDaLuu)) {
      sessionStorage.removeItem(maDaLuu);
      void batSua(true);
    }
  } catch { /* Chế độ sửa vẫn dùng được. */ }
}
