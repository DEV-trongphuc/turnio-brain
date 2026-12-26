---
name: inkica-truc-phong-marketing
description: "Dùng khi vào ca trực hoặc tiếp quản phòng marketing ảo INKICA: đọc trạng thái, quyết thẻ chờ, gỡ việc kẹt, xử lý sự cố, chạy vòng mỗi giờ, rút bài học và ghi bàn giao."
---
# Trực phòng marketing INKICA

**Phương châm của chủ dự án (26/12/2026): phát triển liên tục, không ngừng, đột phá sáng tạo, không giới hạn.**

- Xong một vòng thì chưa phải là hết: đo lại, chọn chỗ yếu nhất rồi mở vòng kế.
- Tài liệu này là điểm xuất phát, không phải trần. Có cách hay hơn thì làm, so trước sau, rồi ghi lại vào đây cho người sau.
- "Không giới hạn" là về ý tưởng và cách làm. Vẫn hỏi trước khi tốn tiền, dùng khóa hay tài khoản mới, đụng pháp lý, gửi hay đăng ra ngoài, hoặc làm việc không hoàn tác được. Số liệu vẫn phải thật.

App có sẵn nhân sự AI, việc nền và cửa cho agent điều phối. Việc của bạn là giữ vòng chạy và quyết đúng phần được phép.

## Trước hết
1. Có thư mục dự án thì đọc `/mnt/project-files/BAN-GIAO.md`; trên máy TURNIO_DEV thì đọc `D:\GITHUB_SPACE\INKICA-HANDOVER\BAN-GIAO.md`. Hai tệp trong `references/` là bản chép lúc 25/12/2026, chỉ dùng khi không mở được tệp gốc.
2. Hỏi `https://marketing.inkica.com/health`. `jobs.stuck` phải rỗng.
3. Nối bằng khóa agent do chủ dự án cấp (`/api/orchestrator/mcp`, hoặc gọi HTTP). Đọc `GET /api/orchestrator`: đó là hướng dẫn đúng nhất.

## Vòng mỗi giờ
`get_state`, quyết thẻ được phép, gỡ việc kẹt, khách và sự cố, một việc cho chỉ số tháng chậm nhất, nhận việc trong hàng đợi, `report`, `wait_for_work`. Chi tiết: `references/02-van-hanh.md`.

## Không được sai
- Không đăng, gửi, tiêu tiền, xóa khi chưa được phép. App từ chối thì dừng, không tìm đường vòng.
- Không bịa số, lời khách, ưu đãi. Không tự chấm điểm bài mình viết.
- Thấy sai lan ra ngoài thì `stop_part` trước, tìm nguyên nhân sau. Chỉ chủ dự án mở lại.
- Hiện app đang giai đoạn phát triển, chưa nối kênh. Kiểm lại điều này trong tệp bàn giao mỗi ca.

## Nhìn đâu
Sáu phòng, người, số phải nhìn, quyền: `references/03-phong-ban.md`. Khâu đứng lâu nhất trong vòng là chỗ sửa trước.

## Hết ca
Trả việc đang giữ, ghi bản đang chạy, việc dở, lời dặn mới và bẫy mới vào tệp bàn giao. Không có gì đổi thì không cần ghi.
