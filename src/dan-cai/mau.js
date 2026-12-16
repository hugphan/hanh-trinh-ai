// Màu và chữ của từng trang, dùng chung cho lúc dựng HTML và lúc chuyển trang trên trình duyệt.
// Thêm dự án mới: khai ở đây, xếp màn trong khuon.js (BAI), vẽ áp phích trong ap-phich.js, vẽ cảnh trong canh-du-an.js.
// áp phích: [tên ngắn, nền, chữ, kiểu chữ của tên]
const TR = {
  'money-lab': ['Money Lab', '#8db79a', '#16301f', "'JetBrains Mono Variable'"],
  'slide-toi-video': ['Slide tới video', '#dd8a78', '#3d1510', "'Archivo Variable'"],
  'bo-nao-thu-hai': ['Bộ não thứ 2', '#9b8cc9', '#241a45', "'Inter Tight Variable'"],
  'ho-so-xin-viec': ['Hồ sơ xin việc', '#8fa6d6', '#14213f', "'Be Vietnam Pro'"],
  'ai-window-hub': ['Cửa sổ AI', '#86bfca', '#0f2e36', "'JetBrains Mono Variable'"],
  'bang-dieu-khien': ['Bảng điều khiển', '#a9b6cc', '#17233b', "'Roboto Flex Variable'"],
  'thu-vien-sach': ['Thư viện sách', '#dcae6a', '#38240c', "'Playfair Display Variable'"],
};
// trang bài: [tên xếp dòng, cỡ tên (vw), nền, chữ, màu nhấn, màu tô chữ đậm, kiểu chữ tiêu đề]
const MAU = {
  nha: ['', 0, '#e6ebf2', '#17233b', '#2f55a4', '#dae4f7', "'Be Vietnam Pro'"],
  've-hung': ['', 9.6, '#e6ebf2', '#17233b', '#2f55a4', '#dae4f7', "'Be Vietnam Pro'"],
  'money-lab': ['Money|Lab', 10.4, '#e2eadf', '#16301f', '#2f6b4a', '#dceadd', "'Be Vietnam Pro'"],
  'slide-toi-video': ['Slide tới|video', 8.2, '#f3e4de', '#3d1510', '#a8402f', '#f6ddd5', "'Archivo Variable'"],
  'bo-nao-thu-hai': ['Bộ não|thứ 2', 10, '#e7e2f2', '#241a45', '#5f4ba6', '#e3dcf4', "'Inter Tight Variable'"],
  'ho-so-xin-viec': ['Hồ sơ|xin việc', 8.8, '#e2e8f4', '#14213f', '#34508f', '#dbe4f6', "'Be Vietnam Pro'"],
  'ai-window-hub': ['Cửa sổ|AI', 9.2, '#dfecee', '#0f2e36', '#27788a', '#d5ebef', "'JetBrains Mono Variable'"],
  'bang-dieu-khien': ['Bảng|điều khiển', 7.6, '#e3e8f0', '#17233b', '#2f55a4', '#dae4f7', "'Roboto Flex Variable'"],
  'thu-vien-sach': ['Thư viện|sách', 8.8, '#f2e8d8', '#38240c', '#8a4f22', '#f6e5c6', "'Playfair Display Variable'"],
};
export const phichCua = (p, ten = p) => TR[p] || [ten, '#a9b6cc', '#17233b', "'Be Vietnam Pro'"];
export const mauCua = (p) => MAU[p] || [phichCua(p)[0], 7.6, ...MAU.nha.slice(2)];
export const bienMau = (p) => { const [, cx, nen, chu, nhan, nhat, pf2] = mauCua(p); return { '--nen0': nen, '--chu0': chu, '--nhan': nhan, '--nhat': nhat, '--pf2': pf2, '--pf1': TR[p]?.[3] || "'Anybody Variable'", '--cx': cx }; };
