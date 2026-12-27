# 7. Lỗi đã mắc, đừng lặp lại

Thêm dòng mới ở cuối bảng đúng nhóm. Mỗi dòng: chuyện gì, cách tránh.

## Với chủ dự án
| Chuyện đã xảy ra | Từ nay |
|---|---|
| Đề xuất ba thứ app đã có | Đối chiếu từng ý với app thật rồi mới gửi |
| Gọi ghi chú của agent cũ là "lệnh cấm của bạn" | Tách lời họ với ghi chú; ghi nguồn cho từng luật |
| Thêm bước chạy thử khi họ đã bảo lên ngay | "Đẩy lên" là lên, chỉ giữ sao lưu |
| Nói "đang đưa lên" khi còn ở bước trước đó | Xem trạng thái thật rồi mới nói |
| Làm xong mà công tắc tắt, họ mở app không thấy gì | Đạt thì bật; báo rõ cái gì đã bật |
| Giữ hình lại để gộp vào báo cáo | Có hình là gửi liền |
| Đưa thêm hướng màu khi họ đã chê | Chê hướng mới hai lần thì về bản cũ, dừng đề xuất |
| Ước giờ rồi trễ | Đo tốc độ thật rồi mới hẹn |
| Giao diện sửa xong thiếu bằng chứng so sánh | Luôn chụp và kiểm mắt **Trước → Sau** cạnh nhau (ảnh nét hoặc MP4 1080p) trước khi báo cáo |
| Clip cảnh điện ảnh đặt nhầm góc quay lưng bảng rổ / quay ra cầu | Soi từng ảnh mở màn trước khi ghép clip cuối; ưu tiên khung điện thoại sắc nét |

## Khi làm
| Chuyện đã xảy ra | Từ nay |
|---|---|
| Rà 25 lỗi trên bản mã cũ, 17 lỗi đã sửa từ trước | Xác nhận bản đang chạy trước khi đọc mã |
| Lệnh đứng im 10 phút mà không ai biết | Im quá 3 phút thì kiểm; gói lớn gửi theo phần, có giới hạn giờ |
| Nhiều luồng nặng cùng lúc làm máy hết bộ nhớ | Mỗi lúc một việc nặng trên một máy |
| Mã chỉ nằm trên máy tạm, hết hạn mức là mất | Cất mã dở mỗi chặng, kèm `TIEP-TUC.md` |
| Hai agent cùng sửa một lõi trên một máy | Một phần một người; bàn giao xong mới bắt đầu |
| Kiểm kiểu qua hết nhưng màn hình trắng vì lỗi card đồ họa | Mở bằng trình duyệt thật trước khi ghép |
| Quên chụp bản trước ở hơn nửa số ca | Chụp ngay khi mở màn |
| Màn đẹp với ít dữ liệu, vỡ khi dữ liệu gấp ba | Thử với lượng lớn hơn hiện tại nhiều lần |
| Tự học từ một lần bấm nhầm | Có nút "Bấm nhầm", loại lần đó ra khỏi việc học |
| Săn nguồn chỉ đuổi shop mới, bỏ đói shop cũ | Làm mới xoay vòng cả shop cũ đã kiểm khi có mẫu mới và chỉ số mới |
| Lỗi 502 ở cửa đăng nhập do giữ kết nối lệch Caddy | Căn đúng `keepAliveTimeout` / timeout proxy ngược để không cắt ngang tay |
| Dịch API sang Rust dễ lọt cache chung hoặc bỏ sót lọc người xem | Bắt buộc giữ nguyên lọc theo người xem (`viewer`) và `Cache-Control: private` |
| Đọc/grep hàng chục file thô trên kho lớn làm tốn hàng chục nghìn token mỗi phiên | Tra đồ thị AST cục bộ qua **Graphify MCP** (`query_graph`, `affected`, `shortest_path`) trước khi mở file thô; chỉ cập nhật nền theo git/script, không gắn vào hook dừng lượt AI |
| Định nghĩa phòng ban hardcode ở 4 nơi khác nhau và mọc thêm bảng `*_settings` 1 dòng cho từng tính năng | Giữ 1 nguồn chân lý trong DB (`mkt_departments`, `mkt_staff_profiles`, `mkt_module_settings`) và gom trí nhớ/công việc/nâng cấp về 1 ống thống nhất |
| Cắm Antigravity/Claude điều phối trực tiếp qua nhiều tool lẻ trả JSON 40k ký tự gây đốt token | Tách phản xạ nội bộ 0-token (Rust/SQL) khỏi não điều phối ngoài; cấp MCP tool nén theo delta (`since_cursor`), đồ thị 1-hop (`query_org_graph`) và gom lệnh (`batch_orchestrate`) |

## Về thiết kế
Xem mục "Bị chê" ở `04-gu-thiet-ke.md`.
