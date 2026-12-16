# Hành trình AI: mã nguồn trang web

Trang kể quá trình Hùng làm từng sản phẩm AI: vì sao làm, hỏng ở đâu, gỡ thế nào. Astro + MDX, build ra trang tĩnh.
Thiết kế: `../docs/superpowers/specs/2026-12-08-hanh-trinh-ai-design.md`.

## Lệnh
| Lệnh | Làm gì |
|---|---|
| `npm run dev` | Chạy thử trên máy (bài nháp vẫn hiện, video chờ duyệt vẫn hiện) |
| `npm test` | Chạy test các hàm xử lý và cổng lọc riêng tư |
| `npm run build` | Build ra `dist/` (bài `nhap: true` bị bỏ, `dist/video` bị xoá) |

## Thêm một dự án mới (5 bước)

1. **Đọc nguồn**: `memory.md`, `log.md`, git log của dự án. Dự án lớn (hơn khoảng 800 dòng) thì giao Gemini tóm tắt
   theo khuôn `../de-bai/04-tom-tat-slide-video.md`, rồi soi lại từng con số trong file gốc.
2. **Lọc riêng tư**: không IP Tailscale, tên máy `.ts.net`, đường dẫn ổ đĩa, tên khách hàng, tên trường, mã môn,
   khoá API, số điện thoại. `npm test` quét tự động (`src/lib/rieng-tu.ts`); tên cấm riêng ghi vào
   `rieng-tu.cam.txt` (gitignored, mỗi dòng một tên).
3. **Viết nháp** `src/content/du-an/<slug>.mdx`, frontmatter theo `src/lib/schema.ts`, `nhap: true`. Các lần hỏng ghi
   vào `su_co` và đặt `<HongODau />` trong bài (test bắt buộc có). Chỉ viết sự cố có trong log, không tự nghĩ ra.
4. **Dựng hình** trong `src/dan-cai/`: khai màu ở `mau.js`, vẽ áp phích ở `ap-phich.js`, vẽ cảnh 3D ở `canh-du-an.js`, xếp đoạn
   vào màn ở bảng `BAI` của `khuon.js`. Chưa làm bước này thì bài vẫn hiện đủ chữ với màu và cảnh mặc định.
5. **Hùng duyệt chữ và gỡ `nhap`** → `npm test` + `npm run build` → hỏi Hùng trước khi đẩy lên mạng.

## Khuôn một món đặc sản (giao diện cũ, nay chỉ còn trên trang `/sua/` để sửa chữ)

- `src/lib/dac-san/<ten>.ts`: hàm thuần (không đọc DOM, không đọc đồng hồ), test ở `test/<ten>.test.ts`, viết test
  trước.
- `src/components/dac-san/<Ten>.astro`: HTML tĩnh đọc được khi tắt JS, `<script>` nhỏ gọi hàm thuần. Phần tử do JS
  chèn thêm thì dùng `<style is:global>` với tên lớp có tiền tố riêng (style có phạm vi của Astro không áp vào chúng).
- Dữ liệu mẫu ở `src/data/dac-san/`, tối đa khoảng 60 KB, đã qua cổng riêng tư.
- Bắt buộc: dùng được bằng bàn phím, chạm ở 375px, giảm chuyển động thì đứng yên hoặc đổi tức thì.

## Video và ảnh có người thật

Video hay ảnh có mặt hoặc giọng người ngoài (giảng viên, khách) để ở `media-cho-duyet/` (gitignored) cho tới khi
Hùng xác nhận đã được phép công khai, rồi mới chuyển vào `public/` hoặc `src/assets/`. Chặng Video thành phẩm
của bài slide tới video dùng mô phỏng trên trang. Bản quay và ảnh bìa cũ được lưu cục bộ trong `media-cho-duyet/`.

## Ảnh thật của dự án

Mỗi bài dùng ảnh chụp thật của app, để ở `src/assets/du-an/<slug>/` (webp, rộng tối đa 1800 px). Chụp trang web
bằng `node scripts/chup-man-hinh.mjs <url> <file.png> [rộng] [cao] [js] [chờ-ms]` (Chrome headless, ảnh 2x).
Trước khi thêm ảnh: xem kỹ không lộ IP, đường dẫn máy, tên khách, nội dung chat riêng. Màu riêng của dự án đặt ở
`giao_dien` trong frontmatter (lấy từ CSS thật của app), test tự kiểm độ tương phản.

## Đề xuất

Quy trình 5 bước trên đã lặp cho 5 bài. Nên đóng gói thành skill `nap-du-an-hanh-trinh` (chờ Hùng gật).
