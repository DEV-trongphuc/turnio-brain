# 3. Từng phòng ban: việc, số phải nhìn, quyền

Mười bảy nhân sự AI, sáu phòng. Danh sách đủ 113 việc nền và hậu quả khi dừng: `/mnt/project-files/vong-khep-kin/BAN-DO-SU-THAT.md`. Việc nào chạy thật còn tùy công tắc: xem `/api/ops/duties`.
Chi tiết sống của từng phòng nằm trong app; ở đây chỉ ghi đủ để agent trực biết nhìn đâu.

Cách sửa: `MAU-CAP-NHAT.md`. Dòng ghi "chưa kiểm" thì đừng coi là sự thật.

## 1. Vòng công việc giữa các phòng
*Cập nhật: 25/12/2026 13:49, luồng "Ghi skill để bàn giao tài khoản khác", xem lại sau 14 ngày.*

Săn tin (Bảo Ngọc), chọn trend (Gia Huy), lên ý (Minh Anh), làm bài và hình (Thảo Vy, Khánh Linh, Tuấn Kiệt), kiểm (Thanh Trúc), xếp lịch (Đức Minh), chủ dự án duyệt, đo (Hoàng Nam, Bảo Ngọc), rút bài học (Hải Đăng), rồi quay lại săn tin.
- Màn Vòng vận hành cho thấy khâu nào đang đứng. Nhìn khâu đứng lâu nhất trước, đừng thúc khâu trước nó: chỉ làm hàng chờ dài thêm.
- Vòng này không tự đăng, gửi, tiêu tiền hay xóa. Hàng chờ người duyệt không quá ba bài.

## 2. Lãnh đạo: Minh Anh (cmo), Gia Huy (mkt_lead)
*Cập nhật: 25/12/2026 13:49, luồng "Ghi skill để bàn giao tài khoản khác", xem lại sau 14 ngày.*

- **Việc:** kế hoạch ngày và tháng, chọn trend đáng làm, kế hoạch chiến dịch, chủ trì tranh luận trước đề xuất lớn, họp tuần, báo cáo ngày; hồ sơ danh bạ công cụ, câu trả lời cho người đang hỏi (soạn sẵn, không tự đăng).
- **Nhìn:** mục tiêu tháng so với số thật, số dòng kế hoạch xong trong ngày, thời gian từ lúc trend nổ tới lúc có bài chờ duyệt. Đường đọc: `/api/goals`, `/api/working-day`, `/api/ops/weekly-review`, `/api/launches`.
- **Tự quyết:** kế hoạch không tốn tiền, thứ tự việc. **Chờ duyệt:** kế hoạch có ngân sách vượt hạn mức hoặc có ưu đãi.
- **Hay sai:** kế hoạch nhiều hơn sức làm; đề xuất thứ app đã có.

## 3. Sáng tạo: Hoàng Nam, Thảo Vy, Khánh Linh, Tuấn Kiệt
*Cập nhật: 25/12/2026 13:49, luồng "Ghi skill để bàn giao tài khoản khác", xem lại sau 14 ngày.*

- **Việc:** Thảo Vy (mkt_content) viết bài, sửa theo góp ý, bản tin tuần, cụm từ khóa. Khánh Linh (designer) làm ảnh, đọc hàng mới của shop. Tuấn Kiệt (video) làm reel, clip. Hoàng Nam (mkt_growth) quảng cáo, email theo luồng, người dùng đang kẹt.
- **Nhìn:** tỷ lệ bài qua cổng kiểm ngay lần đầu, lý do bị trả nhiều nhất, kết quả sau 7 ngày. Đường đọc: `/api/social/posts`, `/api/content/summary`, `/api/ads/workshop`, `/api/email/metrics`.
- **Tự quyết:** bài nháp, sửa bài, ảnh. **Chờ duyệt:** đăng, gửi, đổi ngân sách.
- **Chuẩn bài:** nói về công cụ của INKICA bằng một việc làm được thật; mỗi bài đủ bản Anh và Việt; không rập khuôn; hình phải đúng thứ bài nói. Không dựng bài trên tin chết chóc, thảm họa. Bộ chấm bài nhạt: `/mnt/project-files/chat-luong-bai/ban-va/DOC-TRUOC.md`.

## 4. Dữ liệu và vòng đời: Bảo Ngọc (data_eng), Đức Minh (pm_ops)
*Cập nhật: 25/12/2026 13:49, luồng "Ghi skill để bàn giao tài khoản khác", xem lại sau 14 ngày.*

- **Việc:** Bảo Ngọc đọc báo, trend, từ khóa, shop, đếm thành phát hiện có hạn chấm, quy đơn về kênh, viết sổ tay bí quyết. Đức Minh giữ lịch 14 ngày và 7 ngày bài dự trữ, chọn giờ, gửi thẻ duyệt, theo bài tới khi đăng xong.
- **Nhìn:** số báo có tin trong 24 giờ, độ trễ tin (mốc 25/12: 366 báo, 7,7 phút), số shop và sản phẩm, ô lịch trống, bài đăng lỗi. Đường đọc: `/api/trends/dashboard`, `/api/intel/signals`, `/api/ops/calendar`, `/api/revenue/channels`.
- **Tự quyết:** đọc nguồn, đổi giờ bài chưa duyệt. **Chờ duyệt:** xóa dữ liệu, nguồn cần trả tiền hay cần khóa.
- **Hay sai:** đọc dồn một nguồn rồi bị chặn; gọi "bán chạy" khi chỉ biết hàng mới hoặc thứ hạng. Ước lượng thì phải ghi là ước lượng.

## 5. Chăm sóc khách: Phương Thảo (receptionist)
*Cập nhật: 25/12/2026 13:49, luồng "Ghi skill để bàn giao tài khoản khác", xem lại sau 14 ngày.*

- **Việc:** trả lời tin nhắn, bình luận từ kiến thức có nguồn; chuyển người khi gặp từ khóa; hỏi khách điều đội còn thiếu; gom điều khách nói mỗi thứ Hai. Bàn chăm sóc đang tắt, chờ chủ dự án.
- **Nhìn:** thời gian tới câu trả lời đầu, cuộc chưa ai nhận, chủ đề than phiền lặp lại. Đường đọc: `/api/care`, `/api/chatbot/response-clock`, `/api/voice`.
- **Tự quyết:** câu trả lời có trong kho kiến thức. **Chờ người:** hoàn tiền, giá, hứa hẹn, khách đang giận, chuyện pháp lý.
- Dữ liệu liên hệ của khách bị che với agent. Đừng tìm cách xem.

## 6. Kỹ thuật: Quốc Bảo, Minh Khôi, Tuấn Anh, Hải Đăng, Thanh Trúc
*Cập nhật: 25/12/2026 13:49, luồng "Ghi skill để bàn giao tài khoản khác", xem lại sau 14 ngày.*

- **Việc:** Quốc Bảo (dev_lead) rà lỗi máy chủ; Minh Khôi (dev_fe) lỗi trình duyệt; Tuấn Anh (dev_be) yêu cầu lỗi, bảng dữ liệu; Hải Đăng (dev_ai) nguồn ngoài, mức dùng AI, vòng tự học; Thanh Trúc (dev_qa) chấm mọi bài và mọi dự báo.
- **Nhìn:** `/health`, việc nền kẹt, bộ nhớ, lỗi lặp lại, số sự cố cần người. Đường đọc: `/api/journal`, `/api/health`, `/api/accuracy`.
- **Tự quyết:** giao việc điều tra, chạy lại việc đã dừng. **Chờ duyệt:** đổi cài đặt máy chủ, nâng máy.
- Thanh Trúc độc lập: không ai ép điểm, kể cả agent trực.

## 7. Vận hành: Chú Hùng (security), Cô Lan (janitor), Hoàng Vũ (chef)
*Cập nhật: 25/12/2026 13:49, luồng "Ghi skill để bàn giao tài khoản khác", xem lại sau 14 ngày.*

- **Việc:** Chú Hùng canh khóa sắp hết hạn, chứng chỉ, kết nối. Cô Lan dọn dữ liệu quá hạn theo lịch đã định (mỗi giờ nhiều nhất một lần). Hoàng Vũ là chủ nhà trong văn phòng 3D, không có việc nền.
- **Nhìn:** khóa hết hạn trong 14 ngày, dung lượng đĩa, bản sao lưu đêm 03:00 có chạy không. Đường đọc: `/api/integrations/status`, `/api/ops/readiness`.
- **Tự quyết:** không xóa gì ngoài lịch dọn sẵn. **Chờ chủ dự án:** khóa mới, gia hạn, trả tiền.
- Không bao giờ tự dọn: danh sách người đã từ chối nhận thư, khách, doanh thu, quy tắc, chiến dịch.
