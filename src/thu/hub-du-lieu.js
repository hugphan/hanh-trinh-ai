// Cửa sổ và lời chat giả cho bản dùng thử AI Window Hub, cùng các phép xếp tab lấy theo TabModel.swift của app thật.
export const CHUA_RO = 'Chưa rõ';
// ai: 'toi' là người dùng, 'may' là AI, 'viec' là một bước AI vừa làm. tiep: các bước hiện dần khi cửa sổ đang chạy.
export const taoCuaSo = () => [
  { id: 1, app: 'Claude', ten: 'Sửa vòng tròn RAM', duAn: 'Dashboard', phut: 3, chat: [['toi', 'Vòng RAM của laptop hiện sai so với máy. Xem giúp mình.'], ['viec', 'Đọc file đo máy'], ['viec', 'So với số liệu của máy: lệch 1,2 GB'], ['may', 'Phần bộ nhớ đệm đang bị tính hai lần. Mình đã sửa cách cộng, giờ hai số khớp nhau.']] },
  { id: 2, app: 'Claude', ten: 'Lọc sách đọc xong trong tối', duAn: 'Thư viện sách', phut: 26, chat: [['toi', 'Thêm bộ lọc cho mấy cuốn đọc dưới 3 tiếng.'], ['viec', 'Đếm chữ trong từng cuốn'], ['may', 'Có 412 cuốn đọc dưới 3 tiếng. Bạn muốn đặt bộ lọc cạnh ô tìm kiếm hay trong mục Thể loại?']] },
  { id: 3, app: 'Claude', ten: 'Tính lãi kép góp hằng tháng', duAn: CHUA_RO, phut: 48, chat: [['toi', 'Góp 5 triệu mỗi tháng, lãi 8% một năm, sau 10 năm được bao nhiêu?'], ['may', 'Khoảng 915 triệu, trong đó tiền góp là 600 triệu. Mình làm công cụ kéo thử cho Money Lab nhé?']] },
  { id: 4, app: 'Codex', ten: 'Kiểm tra nút khởi động lại', duAn: 'Dashboard', phut: 11, doi: 'Codex cần mở thư mục Nhật ký để đọc lỗi.', chat: [['toi', 'Viết bài kiểm tra cho nút khởi động lại dịch vụ.'], ['viec', 'Viết 6 bài kiểm tra'], ['viec', 'Chạy thử: 5 đạt, 1 hỏng']] },
  { id: 5, app: 'Codex', ten: 'Đổi màu biểu đồ VN-Index', duAn: 'Money Lab', phut: 65, chat: [['toi', 'Hai đường trên biểu đồ gần màu nhau quá.'], ['viec', 'Thử 3 cặp màu'], ['may', 'Mình chọn xanh lá và cam. In đen trắng vẫn phân biệt được vì một đường là nét đứt.']] },
  { id: 6, app: 'Codex', ten: 'Tìm bìa cho sách còn thiếu', duAn: 'Thư viện sách', phut: 7, chat: [['toi', 'Còn bao nhiêu cuốn chưa có bìa?'], ['viec', 'Rà cả kho'], ['may', 'Còn 38 cuốn. Mình đã xếp thành danh sách để bạn duyệt.']] },
  { id: 7, app: 'Antigravity', ten: 'Soi giao diện điện thoại', duAn: 'Dashboard', chay: true, chat: [['toi', 'Xem Dashboard trên màn hình nhỏ có chỗ nào vỡ không.'], ['viec', 'Mở khổ 390 px']], tiep: ['Chụp màn đầu', 'Chụp danh sách dịch vụ', 'Phát hiện chữ tràn ở thẻ PC', 'Thu nhỏ cỡ chữ của thẻ', 'Chụp lại: đã vừa', 'Mở khổ 360 px', 'Kiểm tra nút bấm đủ to'] },
  { id: 8, app: 'Antigravity', ten: 'Đọc lại bài đã viết', duAn: 'Hành trình AI', phut: 92, chat: [['toi', 'Đọc bài Bộ não thứ 2, chỗ nào khó hiểu thì ghi ra.'], ['may', 'Có hai chỗ dùng từ kỹ thuật mà chưa giải thích. Mình đã đánh dấu trong bài.']] },
];
/** Tab theo dự án: xếp theo tên, "Chưa rõ" đứng cuối, ô đã ẩn không tính. */
export function xepTab(ds) {
  const m = new Map();
  for (const c of ds) if (!c.an) m.set(c.duAn, [...(m.get(c.duAn) ?? []), c]);
  return [...m].map(([ten, o]) => ({ ten, o, chay: o.some((c) => c.chay) })).sort((a, b) => (a.ten === CHUA_RO) - (b.ten === CHUA_RO) || a.ten.localeCompare(b.ten, 'vi'));
}
/** Đang chọn một ô mà ô đó biến mất: lấy ô kế trong cùng tab, tab hết ô thì sang tab đầu còn ô. */
export function chonKe(ds, cu, tabCu) {
  if (ds.some((c) => c.id === cu && !c.an)) return cu;
  const tab = xepTab(ds), t = tab.find((x) => x.ten === tabCu) ?? tab[0];
  return t?.o[0].id ?? null;
}
