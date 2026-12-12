/**
 * Hành vi của phần xem đầu bài và ảnh phóng to, gắn theo thuộc tính dữ liệu:
 *  iframe[data-src]    : app nhúng, tải với ?embed=1&theme= theo chế độ đang xem
 *  [data-phong]        : nút bọc ảnh, bấm thì mở ảnh cỡ thật trong hộp thoại
 *  [data-doi-che-do]   : nút đổi sáng/tối, nhớ trong localStorage, báo cho app nhúng đổi theo
 */
export const KHOA_CHE_DO = 'hta-che-do';

export function cheDoHienTai(): 'sang' | 'toi' {
  return document.documentElement.dataset.cheDo === 'toi' ? 'toi' : 'sang';
}

/** Tham số gửi cho app nhúng: app dùng tên light/dark. */
export function urlNhung(goc: string, cheDo: 'sang' | 'toi'): string {
  const u = new URL(goc);
  u.searchParams.set('embed', '1');
  u.searchParams.set('theme', cheDo === 'toi' ? 'dark' : 'light');
  return u.toString();
}

function taiIframe(f: HTMLIFrameElement) {
  const cho = f.parentElement?.querySelector<HTMLElement>('[data-cho]');
  f.addEventListener('load', () => cho?.setAttribute('hidden', ''), { once: true });
  // máy chủ miễn phí ngủ: sau 40 giây vẫn chưa xong thì gợi ý mở tab mới
  setTimeout(() => cho?.classList.add('kx__cho--lau'), 40_000);
  f.src = urlNhung(f.dataset.src!, cheDoHienTai());
}

let hop: HTMLDialogElement | undefined;
function moAnh(src: string, alt: string) {
  if (!hop) {
    hop = document.createElement('dialog');
    hop.className = 'phong-anh';
    hop.innerHTML = '<button type="button" class="phong-anh__dong mono" aria-label="Đóng ảnh">Đóng ✕</button><img alt="" />';
    hop.addEventListener('click', (e) => {
      if (e.target === hop || (e.target as Element).closest('.phong-anh__dong')) hop!.close();
    });
    document.body.append(hop);
  }
  const img = hop.querySelector('img')!;
  img.src = src;
  img.alt = alt;
  hop.showModal();
}

export function khoiDongKhungXem(): void {
  document.querySelectorAll<HTMLIFrameElement>('iframe[data-src]').forEach(taiIframe);

  document.querySelectorAll<HTMLButtonElement>('[data-phong]').forEach((b) =>
    b.addEventListener('click', () => moAnh(b.dataset.phong!, b.querySelector('img')?.alt ?? '')),
  );

  document.querySelectorAll<HTMLButtonElement>('[data-doi-che-do]').forEach((b) => {
    const capNhat = () => b.setAttribute('aria-pressed', String(cheDoHienTai() === 'toi'));
    capNhat();
    b.addEventListener('click', () => {
      const moi = cheDoHienTai() === 'toi' ? 'sang' : 'toi';
      if (moi === 'toi') document.documentElement.dataset.cheDo = 'toi';
      else delete document.documentElement.dataset.cheDo;
      try { localStorage.setItem(KHOA_CHE_DO, moi); } catch { /* bỏ qua */ }
      capNhat();
      // app nhúng (Money Lab) nghe tin này và đổi theo ngay, không tải lại
      document.querySelectorAll<HTMLIFrameElement>('iframe[data-src]').forEach((f) => {
        f.contentWindow?.postMessage({ type: 'ml-theme', theme: moi === 'toi' ? 'dark' : 'light' }, new URL(f.dataset.src!).origin);
      });
    });
  });
}
