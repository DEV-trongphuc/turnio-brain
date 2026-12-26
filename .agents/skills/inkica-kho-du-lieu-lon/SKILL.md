---
name: inkica-kho-du-lieu-lon
description: "Dùng khi app chậm hoặc sắp nạp nhiều dữ liệu, cần biết máy chủ chịu được bao nhiêu dòng, tối ưu Postgres, dọn dữ liệu, bộ nhớ Node, hoặc thu thập sản phẩm theo nhịp."
---
# Kho dữ liệu lớn trên máy nhỏ

**Phương châm của chủ dự án (26/12/2026): phát triển liên tục, không ngừng, đột phá sáng tạo, không giới hạn.** Cách làm dưới đây là điểm xuất phát, không phải trần; các việc phải hỏi trước vẫn hỏi.

Trình tự: **đo, tìm nguyên nhân thật, sửa một chỗ, đo lại cùng cách, ghi số trước và sau.** Máy của đợt INKICA: 2 GB, app 480 MB (heap 211 MB), Postgres 384 MB.

## 1. Thử trước bằng dữ liệu giả
1. Dựng Postgres riêng, không đụng máy chủ thật. Gói `@embedded-postgres/<nền tảng>` chạy được trong container, bằng người dùng không phải root.
2. Đặt đúng cấu hình của máy thật: bộ nhớ Postgres, `work_mem`, `max_connections`, cờ heap của Node (`--max-semi-space-size=4 --max-old-space-size=211`).
3. **Giới hạn cả tốc độ ổ đĩa**, không chỉ bộ nhớ. Ổ của máy đám mây loại nhỏ có tốc độ nền thấp hơn hẳn mức quảng cáo; xem tài liệu của hãng. Bỏ qua bước này thì số đo quá lạc quan.
4. Nạp dữ liệu giả ở 100 nghìn, 300 nghìn, 500 nghìn, 1 triệu dòng, kèm lịch sử nhiều tuần. Phân bố giống thật: tên lặp, đuôi dài, giá trị trống.
5. Chạy chính mã đã build của app. Ghi lần đầu (kho nguội) và các lần sau, đỉnh bộ nhớ, dung lượng bảng và chỉ mục.
CPU máy thử thường nhanh hơn máy thật, nên số giây là **mức sàn**. Nói rõ điều đó.

Kết quả mẫu (Postgres 384 MB, ổ 21,75 MB/giây): 100 nghìn mẫu mở bản đồ lần đầu 0,3 giây; 300 nghìn 3,1; 500 nghìn 11,1; 1 triệu 24,9. Chỗ gãy là khi bảng lớn hơn bộ nhớ của Postgres.

## 2. Các phép sửa đã có số đo
| Vấn đề | Cách sửa | Kết quả đo |
|---|---|---|
| Tìm dòng cũ để xóa phải đọc cả bảng | Chỉ mục BRIN trên cột thời điểm đọc | 1.646 ms còn 6 ms, chỉ mục khoảng 100 kB |
| Sắp xếp 2 triệu dòng ra đĩa trong một câu | Đọc lô 4.000 dòng, đếm trong app | 6,9 giây còn 4,0 |
| Lịch sử hạng và giá phình | Mốc cũ hơn 7 tuần gộp vào một dòng cho mỗi mẫu | 813 MB còn 217 MB, so mã băm mẫu 1/50 khớp hết |
| Bộ lọc chỉ thấy 100.000 dòng đầu | Gói cột thành nhiều tệp, trình duyệt tự lọc | 1 triệu dòng: tải 12,4 MB, lọc 0,07 giây |

Kinh nghiệm chưa có số đo riêng:
- Xóa theo lô (2.000 dòng, tối đa vài giây mỗi lượt), phần còn lại để lượt sau. Dọn cả khi công tắc tắt.
- Lượt đọc toàn kho cần thời hạn câu lệnh riêng (120 giây thay vì 15), chạy một mình trong "lượt nặng".
- Không đặt btree lên cột đổi ở mỗi lần đọc, vì mọi lượt ghi sẽ nặng thêm.
- Không phát mọi truy vấn cùng lúc: chạy 4 nguồn một lượt để không cạn pool. Việc nền có chung nhịp thì lệch pha.
- Địa chỉ sức khỏe công khai: gộp người hỏi cùng lúc vào một lượt kiểm, giữ kết quả tốt vài giây, kết quả xấu luôn kiểm lại.
- Redis cần giới hạn giờ cho mỗi lệnh, nhưng trước đó phải tìm xem có lệnh chờ có chủ ý không.
- Điện thoại chỉ tải phần đầu của kho. Luôn ghi "Đang xem N mẫu xếp cao nhất trên tổng M mẫu".

Trước khi thay cách làm, đọc mã xem giả thuyết có đúng không. Ý "chỉ ghi khi hạng đổi" nghe hợp lý nhưng gần như không giảm gì, vì một mẫu mới lên đầu làm mọi hạng sau nó đều đổi.

## 3. Thu thập sản phẩm theo nhịp, thay vì kéo cả kho
- Chỉ đọc vài dòng đầu của danh sách sản phẩm công khai; đây là nơi hàng mới xuất hiện (182 trên 182 shop Shopify đã đo).
- Nhịp riêng từng shop: 10 phút tới 3 giờ khi máy đủ sức. Có hàng mới thì đọc dày gấp đôi, không có thì thưa dần. Lùi lại 90 ngày từng trang khi rảnh, có trần dòng mỗi shop.
- Mỗi lượt một yêu cầu, nghỉ ít nhất 11 giây với cùng một shop. Kiểm robots.txt từng địa chỉ; đường dẫn xếp theo bán chạy (`sort_by`) hay bị cấm nên không dùng.
- 401, 403, 429: nghỉ một ngày, lần thứ hai liền nhau thì tắt shop đó. Shop chặn thì bỏ, không tìm đường vòng.
- Đừng thử lại: `updated_at`, `lastmod` của sitemap, ETag, `fields=` đều không cho biết hàng nào đổi trên Shopify.
- Ghi mốc lần sau vào database trước khi hỏi, để tiến trình chết giữa chừng không hỏi dồn hay báo trùng.
- Trần tổng của kho phải tự co theo số shop. Đổi giá hay hết hàng không phải là thứ hạng bán, đừng gọi như vậy trên màn hình.

## 4. Nạp thật theo nấc
Ghép bản vá sức chứa trước, sao lưu, rồi nạp theo nấc (ví dụ 50, 100, 200 shop). Sau mỗi nấc ghi: số dòng, tin mỗi giờ, đỉnh bộ nhớ app, dung lượng đĩa. Dừng ở ngưỡng đặt sẵn. Cần máy lớn hơn thì đưa số đo kèm giá mới tra để người dùng quyết; đó là tiền của họ.

## Báo cáo
Mở bằng kết luận: "100 nghìn mẫu kham được, 1 triệu thì không, vì...". Kèm cách thử, số đo, mức sàn hay dự báo, phần suy ra theo tỉ lệ, điều chưa kiểm.
