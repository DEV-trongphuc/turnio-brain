# Làm đẹp một màn toàn chữ

Ghi 24/12/2026, rút từ 11 bản vá thật. Mục tiêu: nhìn 3 giây là hiểu. Tên thành phần như `SourceMark`, `PatchIcon`, `ScreenKit` là của kho INKICA-MARKETING; kho khác thì tìm bộ khung tương đương.

## 1. Tìm màn thô
1. Chụp mọi màn và mọi tab con bằng dữ liệu thử, không cần đăng nhập (mục 5).
2. Ghép thành bảng ảnh nhỏ rồi nhìn từ xa. Màn thô lộ ra ngay: một khối xám đều, không có điểm nào to hơn điểm khác.
3. Dấu hiệu cần sửa:
   - Các dòng hay thẻ giống hệt nhau từ trên xuống dưới.
   - Một nhãn lặp lại ở mọi dòng ("Chờ bạn duyệt" bảy lần).
   - Số chỉ viết bằng chữ, không so được với nhau.
   - Tên nguồn, nền tảng viết bằng chữ dù có logo.
   - Nửa màn trống, còn nội dung thật phải bấm mới thấy.
   - Tên khóa kỹ thuật, câu lỗi dài in thẳng ra màn hình.
4. Sửa màn thô nhất trước. Hỏi xem luồng nào đang giữ màn đó để không làm trùng.

## 2. Câu hỏi trước khi vẽ
Người mở màn này muốn biết hay làm điều gì đầu tiên? Câu trả lời là điểm nhấn duy nhất. Bố cục đi theo nội dung, đừng dùng một khuôn cho mọi màn.

| Nội dung | Bố cục đã dùng | Ví dụ |
|---|---|---|
| Có thành phẩm xem được (trang, email) | Danh sách bên trái, thành phẩm thật thu nhỏ bên phải | Bài học, Mẫu email |
| Nhiều mục, vài mục cần người | Một câu tổng kết và thanh màu, việc cần người lên đầu, phần còn lại theo chủ đề | Kiến thức bot |
| Kênh, tài khoản có trạng thái | Mỗi kênh một hàng, gom theo cần xử lý, đang làm, đã xong | Trung tâm đa nền tảng |
| Quy trình | Chuỗi icon nối nhau | Luồng tự động |
| Rất nhiều khả năng | Mục tiêu bên trái, mỗi lần mở một mục tiêu | Làm được gì |
| Bảng xếp hạng có số | Mục đầu thành thẻ lớn, các mục sau thành thanh cùng thước đo | Đang nổi ở các nguồn mở |
| Hàng nghìn dòng | Mục lục trước (theo nước), có ô tìm, dòng lỗi lên đầu | Các báo theo từng nước |

## 3. Biến chữ thành hình
- Số lượng thành thanh dài, mọi thanh trong một nhóm dùng chung một số lớn nhất. Vẫn in số ở cuối thanh.
- Tăng giảm thành thanh hai chiều từ vạch giữa: xanh lá sang phải, đỏ sang trái, luôn kèm dấu cộng hoặc trừ để không chỉ dựa vào màu.
- Nguồn không có số thì ghi "Nguồn không ghi số". Đừng vẽ thanh rỗng, vì trông như bằng 0. Đừng bịa số.
- Nhãn lặp: nói một lần ở đầu nhóm. Trên dòng chỉ ghi điều khác thường.
- Nguồn, nền tảng: `SourceMark` (logo thật). Cửa hàng: `PlatformLogo`. Nước: cờ trước tên.
- Miếng thêu: `PatchIcon`, một miếng một thẻ, tối đa 12 miếng một khung nhìn, chỉ khi các mục khác loại nhau. Chủ đề không rõ thì để trống, vì hình sai tệ hơn không có hình.
- Có ảnh hay thành phẩm thật thì dùng nó, đừng vẽ hình minh họa.

## 4. Quy trình trước và sau
1. Chụp màn hiện tại. Đọc tệp mã và mọi trạng thái: đang tải, lỗi, trống, tắt, chỉ xem.
2. Sửa trong bản sao riêng của mã, không đụng thư mục người dùng đang mở.
3. Dùng lại bộ khung chung (ScreenToolbar, ModernDropdown, ScreenKit, InspectorDrawer, PageThumb, LongList, useMedia). Giữ nguyên lời gọi máy chủ và các nút đã có.
4. Kiểm kiểu (`npx tsc --noEmit`), rồi chụp và TỰ XEM ảnh. Lượt đầu gần như luôn có lỗi, sửa rồi chụp lại.
5. Kiểm cả bộ: `node --test web/test/*.mjs`, soi bố cục, `node scripts/screen-budget.mjs`.
6. Xuất bản vá, áp thử nối tiếp trên nền sạch, so cả thư mục web với bản đang có.
7. Giao: ảnh bản sau, ghi rõ dữ liệu thử, đã kiểm gì và chưa kiểm gì, bản vá cần phần nào ghép trước.

## 5. Kiểm nhiều cỡ
- Cỡ cần xem: 390, 1280, 1440, nền sáng và nền tối.
- Cả app với dữ liệu thử (tự dựng Postgres tạm), chạy bằng người dùng KHÔNG phải root, sau khi `npx vite build` trong web và `npm run build` trong app:
  `node scripts/layout-check.mjs . --only=launches,flows --widths=1440,390 --dark=both --tabs=1 --shots=<thư mục>`
- Một thành phần với dữ liệu rất lớn: trang riêng `__scale.html` và `src/__scale.tsx` (mẫu trong `ma-mau/`), chụp bằng `scripts/chup-va-do.cjs`, đo lúc mở và lúc gõ bằng `scripts/do-mo-va-go.cjs`. Xóa hai tệp này trước khi lưu mã.
- Thử thêm: tên rất dài, chữ Nhật và Ả Rập, danh sách trống, lọc không ra gì.

## 6. Danh sách lớn
- Vẽ 40 dòng đầu, cuộn gần cuối thì thêm (`useGrowing`). Ô tìm không cần gõ dấu (`finder`).
- Đo thật với 3.789 báo, bản chạy thử trên máy đám mây: cửa sổ các báo mở từ khoảng 1.550 ms còn khoảng 130 ms; cửa sổ nguồn thu thập từ khoảng 630 ms còn khoảng 70 ms.
- Đừng lọc lại cả danh sách cho từng nhóm. Gom một lần vào Map rồi dùng.

## 7. Bẫy đã gặp
- Lưới `sm:grid-cols-2` không có `grid-cols-1` thì tràn trên điện thoại, mà phép đo tràn cả trang không thấy vì cửa sổ che mất. Phải nhìn ảnh.
- Hình thu nhỏ vẽ chung cho mọi dòng lại thành thô y như cũ. Chỉ hiện khi các mẫu khác nhau.
- `SourceMark` có `domain` thì bỏ qua `id`. Trang trung gian (trends24.in chép X) phải truyền `id="x"`, không truyền tên miền.
- Rút gọn nhãn nút làm hỏng bài kiểm so chữ trong `web/test/`. Chạy kiểm trước khi giao.
- Soi bố cục báo lỗi: chạy cùng phép kiểm trên bản chưa sửa để biết lỗi có sẵn hay do mình.
- Máy chủ thử phải biên dịch lại khi bản vá thêm đường API, nếu không thẻ mới báo "Máy chủ không trả lời".
- Với màn Tình báo, thiếu `--tabs=1` thì phép soi hai lần chạy quá 4 phút không xong.
- Ảnh "trước và sau" phải mở ra xem. Đã có lần cả hai nửa đều là bản mới.
- Ngân sách dung lượng: icon và bảng quy tắc cũng nặng. Bộ miếng thêu lớn phải tải sau.

## 8. Tự chấm trước khi giao
Ba giây có biết điều quan trọng nhất không? Có một điểm nhấn hay không có điểm nào? Che chữ đi còn đoán được màn nói gì không? Có chỗ nào chữ bị cắt, nút xuống dòng, cột trống không? Số nào không có nguồn không?
