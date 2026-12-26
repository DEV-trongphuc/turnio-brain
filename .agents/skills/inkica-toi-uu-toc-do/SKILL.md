---
name: inkica-toi-uu-toc-do
description: "Dùng khi web mở chậm, chuyển màn khựng, cuộn giật, gói JS quá nặng, hoặc cảnh 3D trên web bị giật; gồm cách đo, thứ tự sửa và ngân sách tốc độ."
---
# Tối ưu tốc độ web và cảnh 3D

**Phương châm của chủ dự án (26/12/2026): phát triển liên tục, không ngừng, đột phá sáng tạo, không giới hạn.** Cách làm dưới đây là điểm xuất phát, không phải trần; các việc phải hỏi trước vẫn hỏi.

**Đo, tìm nguyên nhân thật, sửa một chỗ, đo lại cùng cách, ghi số trước và sau.** Đo xen kẽ bản cũ và mới nhiều lần, lấy giá trị giữa. Đo lúc máy rảnh. Rà bằng mã mà không đo thì ghi rõ là suy ra.

## Mục tiêu đã hứa với người dùng
Mở lần đầu 1,5 giây trên máy tính, 3 giây trên điện thoại, chuyển màn 0,3 giây. Không giật khi cuộn.
Ngân sách gói của INKICA Marketing, máy tự chặn bằng `scripts/screen-budget.mjs`: lần mở đầu 296 KB, trang kèm kiểu dáng 42 KB, `index.html` 45 KB, mã dùng chung 200 KB. Vượt ngân sách mở đầu thì tìm thứ để tải chậm lại, đừng nâng mức.

## Đo
Dán vào bảng điều khiển của trình duyệt đang mở trang (chỉ đọc, trả về JSON):
- `scripts/perf.js`: TTFB, FCP, LCP, CLS, tác vụ dài, dung lượng theo loại, tệp nặng nhất.
- `scripts/fps.js`: khung hình trong 4 giây. Trường `vis` phải là `visible`, nếu không số vô nghĩa.
- `scripts/navtime.js`, rồi `await __nav(el)`: thời gian chuyển màn. `el` là liên kết cần đo, lệnh này có bấm vào nó.
Cỡ gói phải lấy từ bản build production; thư mục của bản dev không nói lên gì.

## Sửa web, theo lợi ích chia công sức
1. **Thứ không cần ở lần mở đầu thì tải sau.** Cửa sổ, trình sửa, thư viện hoạt ảnh, nhóm icon ít dùng: `import()` hoặc `dynamic()`. Giữ chỗ đúng cỡ để trang không nhảy. Tải trước khi người dùng rê hoặc chạm vào lối mở.
2. **Tìm một import kéo theo cả khối.** Ví dụ thật: phần giá ở cuối trang chủ kéo cả thư viện hoạt ảnh và cửa sổ thanh toán; bản đồ phẳng kéo cả bộ cử chỉ nhân vật 3D.
3. **Gộp lượt gọi máy chủ.** Đợt này từ 70 đến 80 lượt còn khoảng 20. Cắt trường không dùng, phân trang, trả phần nhìn thấy trước.
4. **Middleware không chạy trên ảnh, video, font tĩnh.** Kiểm phần loại trừ trước khi đổi: có tệp cố ý được canh.
5. **Bỏ `backdrop-blur` trên thanh dính ở điện thoại**, nhất là khi nền đã đục 95%.
6. **Kéo thả và chuyển động** ghi thẳng DOM qua ref và `requestAnimationFrame`, không qua state mỗi khung.
7. **Thành phần khổng lồ** (hàng nghìn dòng, hàng chục state): tải lười phần con trước, tách state sau.
8. **Font:** cắt bộ Latin và tiếng Việt để tải trước, phần còn lại theo `unicode-range`.
Ghi cả mục "đã ổn, đừng làm lại" trong báo cáo để luồng sau khỏi rà lại.

## Màn giật vài giây một lần, như tải lại
Đã gặp ở INKICA Marketing ngày 25/12/2026. Nguyên nhân là dữ liệu tự về đẩy nội dung, không phải máy yếu.
1. Đừng đặt thành phần nào trước màn hình trong khung chính: nó hiện ra là cả trang lùi xuống. Thứ nổi để ở cuối, trong khối không chiếm chỗ.
2. Danh sách tự cập nhật: dòng đang hiện đứng yên, tin mới chờ sau nút "có tin mới". Dải tin vừa về chỉ thay đúng một ô.
3. Số và dòng không chạy lại hiệu ứng khi dữ liệu tự tới; chỉ chạy khi người dùng bấm.
4. Tìm chỗ dịch: ghi `layout-shift` bằng `PerformanceObserver` trong vài phút, để dữ liệu giả tự về đều đặn.

## Điện thoại mất mảng màn hình hoặc khựng khi mở cửa sổ
- Quá nhiều lớp hình. Bỏ `will-change`, `animation-timeline: view()` và hiệu ứng chạy mãi trên thẻ.
- Dựng lại lỗi trên máy tính: Chrome với `--force-gpu-mem-available-mb=24`, chụp từng khung.
- Hiệu ứng đóng phải chuẩn bị từ lúc cửa sổ mở. Chờ tới lúc đóng thì khung nhìn đã bị gỡ, nền tối nháy.
- Bản đồ nặng: vẽ ở luồng riêng (`OffscreenCanvas` trong worker), máy yếu tự bớt nét và số điểm.

## Cảnh 3D, theo thứ tự
Đọc `references/canh-3d.md` trước khi sửa: ngân sách, cách đo, 16 bước và bẫy. Tóm tắt:
1. Đo draw call, tam giác, bộ nhớ texture, thời gian khung, mốc khung đầu tiên.
2. Hạ pixel ratio xuống 1. Mượt hẳn: nghẽn ở điểm ảnh (bóng, hậu kỳ). Không đổi: nghẽn ở draw call, tam giác hoặc JavaScript.
3. Rẻ trước: chặn pixel ratio, dừng vẽ khi khuất, bỏ bóng động.
4. Rồi tới tài nguyên: KTX2, gộp lưới, nướng ánh sáng, nhân vật một lưới một vật liệu một atlas.
5. Cuối cùng: tải theo lớp, ảnh chờ đúng góc camera, tự hạ chất lượng.
Mức INKICA đặt cho văn phòng 3D: mỗi khung 7,5 ms ở cỡ điện thoại, 7 ms trên máy tính, vượt thì chưa đưa lên. Khuôn mặt mới không nặng hơn người đang có.

## Máy chủ
Tìm đoạn mã chạy lâu làm đứng cả tiến trình: đã gặp một mẫu tìm chữ (regex) đứng hơn một phút khi gặp chuỗi dài. Dữ liệu trễ thì kiểm từ nguồn trở xuống trước khi đổ cho app. Phần database xem skill `inkica-kho-du-lieu-lon`.

## Giao
Bảng số trước và sau, đo trên máy nào, bản nào, mấy lần. Phim đẹp không phải bằng chứng tốc độ. Chưa thử điện thoại thật thì nói rõ.
