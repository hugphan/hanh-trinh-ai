/**
 * Dòng thời gian học, chép tay từ ngày khởi tạo dự án trong _Tham-Chieu/Danh-Muc-Du-An.md của workspace.
 * Mục có slug thì link sang bài. Chỉ ghi dự án AI / tự động hoá, không ghi dự án riêng tư.
 */
export interface MocHoc { thang: string; ten: string; slug?: string }

export const DONG_THOI_GIAN: MocHoc[] = [
  { thang: '2026-07', ten: 'Money Lab: web app học tài chính bằng cách làm', slug: 'money-lab' },
  { thang: '2026-07', ten: 'Co slide bài giảng tự động', slug: 'slide-toi-video' },
  { thang: '2026-08', ten: 'Dựng video bài giảng tự động, từ slide tới thành phẩm', slug: 'slide-toi-video' },
  { thang: '2026-10', ten: 'Nghiên cứu kênh affiliate, dựng video bán hàng bằng CapCut' },
  { thang: '2026-10', ten: 'Làm phim hoạt hình ngắn bằng code' },
  { thang: '2026-11', ten: 'App gom các cửa sổ AI về một chỗ', slug: 'ai-window-hub' },
  { thang: '2026-11', ten: 'Thư viện sách 3.114 cuốn có tóm tắt AI', slug: 'thu-vien-sach' },
  { thang: '2026-11', ten: 'Bảng điều khiển máy chạy AI ở nhà', slug: 'bang-dieu-khien' },
  { thang: '2026-11', ten: 'Học dùng và làm lại công cụ tạo video ngắn tự động' },
  { thang: '2026-12', ten: 'Trang web này' },
];
