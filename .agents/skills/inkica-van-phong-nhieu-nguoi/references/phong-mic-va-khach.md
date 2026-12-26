# Phòng, mic và khách ngoài

## Vé vào phòng
- App kiểm phiên đăng nhập rồi ký `{id, name, look, room, ring, exp, once}` bằng HMAC. Khóa ký là khóa mới, chỉ app và máy chủ phòng biết, không dùng lại khóa nào khác. Đặt khóa do chủ dự án duyệt.
- `id` trong vé là mã công khai của hình người, không phải mã tài khoản, không phải email.
- Vé đi trong `Sec-WebSocket-Protocol`, đừng để trên địa chỉ vì sẽ vào nhật ký.
- Kiểm `Origin`. `ring` là `nha` hoặc `khach`; mã phòng ghép với `ring`, nên hai vòng không gặp nhau dù trùng tên phòng.
- Khóa hay xóa tài khoản thì báo máy chủ phòng cho người đó ra ngay.

## Hình người
- Mỗi tài khoản một hình: dáng, mặt, tóc, đồ, màu, chọn từ tủ có sẵn. Lưu mã lựa chọn, không lưu tệp ảnh.
- Người tả thực, không phải kiểu anime, không giống hệt nhân sự AI nào. Bảng tên người thật khác bảng tên AI để nhìn là biết ai là người.
- Không dựng mặt từ ảnh người thật nếu chưa có đồng ý rõ ràng.
- Gần thì vẽ thân đầy đủ, xa thì vẽ thân nhẹ. Đặt trần số thân đầy đủ trên điện thoại, bắt đầu từ 3, đo rồi chỉnh.

## Đi chung
- Gửi vị trí 10 lần một giây, chỉ khi có đổi. Vẽ người khác trễ 200 ms rồi nối giữa hai lần nhận.
- Máy chủ chặn bước quá 9 m/giây rồi kéo về. Thang máy, cửa chuyển khu là việc riêng, phải báo trước cho máy chủ.
- Ghế, tay nắm cửa, cốc cà phê: xin máy chủ giữ chỗ, ai xin trước được trước, rời phòng thì trả.
- Bắt tay, đập tay, cụng ly: một người mời, người kia nhận, máy chủ phát một giờ bắt đầu chung cho cả hai.
- Nhân sự AI đang tự gieo ngẫu nhiên trên từng máy, nên hai người sẽ thấy họ ở hai chỗ khác nhau. Một máy trong phòng dẫn (vào sớm nhất), gửi đích đi và dáng của nhân sự; máy kia làm theo; người dẫn rời thì người kế nhận.

## Mic
- Trạng thái: tắt, đang mở, bị trình duyệt chặn, không có mic. Mỗi trạng thái một hình và một câu.
- Có hai kiểu: bấm để mở hẳn, giữ để nói. Trên điện thoại nút to, nằm trong tầm ngón cái, không đè nút trò chơi.
- Trong 2 m nghe trọn, nhỏ dần tới 12 m thì im. Đang cùng trận thì luôn nghe nhau.
- Ai đang nói thì có dấu sáng trên đầu. Tắt tiếng riêng từng người được.
- Người vào phòng cuộc họp nội bộ phải thấy rõ ai đang nghe được.
- Nối thẳng từng đôi hợp với 4 tới 6 người trong một vòng nói. Đông hơn thì chia vòng theo khoảng cách, hoặc dùng máy trộn tiếng (SFU).
- Rời trang, khóa màn hình, gập máy: trả hẳn mic, đèn mic của máy phải tắt.

## Khách ngoài
- Tên miền khác hẳn app, bản dựng riêng chỉ có sân chơi, không kèm chuỗi, dữ liệu hay đường gọi API nội bộ. Soi gói đã dựng để tìm từ khóa nội bộ, có thì hỏng bản dựng.
- Bảng tài khoản khách và cơ sở dữ liệu riêng. Không dùng chung cookie.
- Mic, chữ: có nút báo xấu, chặn, đuổi, giới hạn nhịp. Người dưới 16 tuổi: hỏi luật sư trước.
- Trước khi mở phải có luật sư xem: giấy phép trò chơi trực tuyến (Nghị định 147/2024), đồng ý xử lý dữ liệu cá nhân, dữ liệu trẻ em, chuyển dữ liệu ra nước ngoài (Luật 91/2025/QH15).

## Đưa lên máy chủ
- Bản đầu: tiến trình thứ hai trên máy đang có, trần 128 MB, tự khởi động lại, có `/health`. App không phụ thuộc vào nó để chạy.
- Đo bộ nhớ trống trước và sau khi bật. Còn dưới 300 MB thì tắt, đừng cố.
- Chuyển máy chủ phòng về Singapore khi nhiều cặp không nối thẳng được. Việc này tốn tiền, hỏi trước.
