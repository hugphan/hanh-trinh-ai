// Các bài đã có trang riêng ở src/pages/du-an/<slug>.astro. Khung Đan cài không dựng và không tự chuyển sang các trang này, trình duyệt mở như trang thường.
export const TRANG_RIENG = ['money-lab', 'bo-nao-thu-hai', 'thu-vien-sach', 'bang-dieu-khien', 'slide-toi-video', 'ai-window-hub'];
// Mọi địa chỉ không thuộc khung Đan cài
export const DUONG_RIENG = ['/', '/ve-hung/', ...TRANG_RIENG.map((p) => `/du-an/${p}/`)];
