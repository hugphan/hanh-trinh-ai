/**
 * Vài dòng nhật ký thật (viết lại cho dễ hiểu) hiện ở đầu trang chủ.
 * Lấy từ log.md của các dự án. Đã lọc: không IP, không đường dẫn máy, không tên khách.
 *  loai: 'lam' = làm được một bước, 'hong' = vấp, 'go' = gỡ xong
 */
export interface DongNhatKy {
  ngay: string; // YYYY-MM-DD
  du_an: string;
  loai: 'lam' | 'hong' | 'go';
  noi_dung: string;
}

export const NHAT_KY: DongNhatKy[] = [
  { ngay: '2026-07-07', du_an: 'Co slide', loai: 'lam', noi_dung: 'Bài 1: máy tự co 18/30 slide, 12 slide còn lại phải sửa tay.' },
  { ngay: '2026-08-21', du_an: 'Co slide', loai: 'hong', noi_dung: 'Bảng điểm báo ổn, mở ảnh ra thì ảnh đè kín chữ.' },
  { ngay: '2026-08-21', du_an: 'Co slide', loai: 'go', noi_dung: 'Thêm bước xuất ảnh từng slide để soi bằng mắt.' },
  { ngay: '2026-11-02', du_an: 'Cửa sổ AI', loai: 'hong', noi_dung: 'Đã bật quyền mà app vẫn báo chưa có quyền.' },
  { ngay: '2026-11-10', du_an: 'Thư viện sách', loai: 'go', noi_dung: 'Chép xong kho sách: khớp 4.315/4.315 file, thiếu 0.' },
  { ngay: '2026-11-11', du_an: 'Máy chủ', loai: 'hong', noi_dung: 'Trang điều khiển đơ 17 giây mỗi lần mở.' },
  { ngay: '2026-11-11', du_an: 'Máy chủ', loai: 'go', noi_dung: 'Nhớ tạm danh sách tiến trình: còn 0,1 giây.' },
  { ngay: '2026-11-15', du_an: 'Cửa sổ AI', loai: 'lam', noi_dung: 'Bản 0.4.0 chạy thật: tab, ô, đổi bố cục đều đạt.' },
];

/** Chữ chạy ngang dưới phần mở đầu: những thứ đã phải học trên đường. */
export const DA_HOC = [
  'Python', 'Đọc log', 'Qwen chạy tại nhà', 'Tailscale', 'Viết test trước', 'CapCut', 'Swift',
  'Chia việc cho nhiều AI', 'Astro', 'Soi bằng mắt', 'PowerPoint từ bên trong', 'Ổ cứng exFAT',
];
