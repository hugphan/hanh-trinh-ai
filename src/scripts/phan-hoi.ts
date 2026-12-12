/**
 * Phản hồi tương tác dùng chung cho cả trang, gắn theo thuộc tính dữ liệu:
 *  data-nghieng  : nghiêng nhẹ theo chuột (≤ 6°), chỉ trên thiết bị có chuột
 *  data-nay      : nảy khi bấm (CSS lo), kèm tiếng "tách" nếu âm thanh đang bật
 *  data-hien-dan : hiện dần khi cuộn tới
 * Giảm chuyển động bật thì bỏ nghiêng và hiện dần.
 */
export const KHOA_AM_THANH = 'ht-am-thanh';

export function amThanhDangBat(): boolean {
  try {
    // Mặc định BẬT (Hùng chốt 2026-12-08), chỉ tắt khi người xem đã tự tắt
    return localStorage.getItem(KHOA_AM_THANH) !== 'tat';
  } catch {
    return true;
  }
}

export function datAmThanh(bat: boolean): void {
  try {
    localStorage.setItem(KHOA_AM_THANH, bat ? 'bat' : 'tat');
  } catch {
    /* trình duyệt chặn lưu trữ: bỏ qua */
  }
  document.documentElement.dataset.amThanh = bat ? 'bat' : 'tat';
}

let ctx: AudioContext | undefined;
export function tach(cao = 1): void {
  if (!amThanhDangBat()) return;
  ctx ??= new AudioContext();
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(1800 * cao, t);
  osc.frequency.exponentialRampToValueAtTime(600 * cao, t + 0.03);
  gain.gain.setValueAtTime(0.05, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.035);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.04);
}

const giamChuyenDong = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const coChuot = () => matchMedia('(hover: hover) and (pointer: fine)').matches;

function ganNghieng(el: HTMLElement) {
  el.addEventListener('pointermove', (e) => {
    if (giamChuyenDong() || !coChuot()) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg)`;
  });
  el.addEventListener('pointerleave', () => {
    el.style.transform = '';
  });
}

export function khoiDongPhanHoi(): void {
  document.documentElement.classList.remove('no-js');
  document.documentElement.dataset.amThanh = amThanhDangBat() ? 'bat' : 'tat';

  document.querySelectorAll<HTMLElement>('[data-nghieng]').forEach(ganNghieng);

  document.addEventListener('pointerdown', (e) => {
    const el = (e.target as Element).closest('[data-nay]');
    if (el) tach();
  });

  const canHien = document.querySelectorAll<HTMLElement>('[data-hien-dan]');
  if (giamChuyenDong() || !('IntersectionObserver' in window)) {
    canHien.forEach((el) => el.classList.add('da-hien'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const en of entries) {
        if (en.isIntersecting) {
          en.target.classList.add('da-hien');
          io.unobserve(en.target);
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px' },
  );
  canHien.forEach((el) => io.observe(el));
}
