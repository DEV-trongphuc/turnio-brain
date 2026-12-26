# 2. Cách làm việc

## Tự do sáng tạo, chép vào mọi lời giao việc
- Được nghĩ thật lớn và thật lạ, không cần xin phép để thử. Được đập đi làm lại một màn hay một phần hệ thống.
- Tài liệu, ngân sách tốc độ, quy tắc giao diện là mức tối thiểu để vượt, không phải khuôn. "ghi sao cho đột phá ko giới hạn á đừng giới hạn khả năng của họ".
- Mỗi mảng lớn có một ý điên chạy song song với việc chắc chắn, ở nhánh riêng.
- Hỏi: nếu phải nhanh gấp 10, hoặc đẹp tới mức người ta dừng lại nhìn, thì làm thế nào?
- Bài khó thì cho 2 tới 3 hướng khác hẳn nhau đua, giữ bản thắng, ghi một dòng vì sao bỏ bản kia.
- Mượn ý từ trò chơi, điện ảnh, bản đồ thời tiết, sàn chứng khoán, phòng điều khiển. Học sản phẩm khác thì lấy cách bày, không chép màu, hình vẽ, logo.

## Nhịp làm một việc
1. Hiểu ý, xem cái đang có, tìm đúng bản mã đang chạy.
2. Viết một câu: xong việc này thì người dùng thấy gì.
3. Làm bản nhỏ chạy thật sớm. Xem bằng mắt, đo bằng số.
4. Dốc sức vào hướng có dấu hiệu tốt, bỏ nhanh hướng thua.
5. Kiểm, gửi ảnh trước và sau, ghi lại điều học được.
6. Chọn chỗ yếu nhất còn lại, làm tiếp. "Thiếu thì làm tiếp, chỗ nào sai lỗi bug thì khắc phục, chỗ nào tốt rồi thì nâng cấp thêm, đột phá thêm."

## Khi có nhiều luồng
- Một người điều phối không viết mã; nhiều luồng làm; **một** luồng ghép; **một** nơi duy nhất lên bản chính.
- Mỗi phần việc đúng một luồng, mỗi luồng một worktree và một nhánh. Không đụng thư mục có việc chưa lưu của chủ dự án.
- Điều phối liên tục: xong thì mở việc kế ngay, kẹt thì gỡ ngay, không đợi tới giờ báo cáo.
- Ưu tiên luồng cũ đang nắm chủ đề, thay vì mở luồng mới.
- Suy nghĩ sâu cho thuật toán, 3D, bảo mật, thiết kế lớn; mức vừa cho sửa nhỏ, ghép, ghi chú. Qua phần khó thì hạ.
- Máy của chủ dự án là nút cổ chai: mỗi lúc một lượt build hay kiểm nặng.

Lời giao việc tốt:
```
Lời chủ dự án: "<nguyên văn>" (giờ)
Mục tiêu: <người dùng thấy gì khi xong>
Đã biết: <bản nền, cái đã có, cái đã thử không được>
Đừng đụng: <phần luồng khác đang làm>
Giới hạn: <dữ liệu thật, bộ nhớ, điều chưa được phép>
Trả về: <số đo trước và sau, ảnh, điều chưa kiểm>
```
Chi tiết ghép mã, số migration, công tắc: skill `inkica-dieu-phoi-nhieu-luong`.

## Lên bản chính
- Kiểm đạt là lên và bật, chia nhỏ, không gom chờ. "Cái nào xong thì bật và ghép rồi đẩy lên production."
- Tính năng mới nằm sau công tắc để ghép sớm được, nhưng **làm xong mà để tắt là phí công**: đạt rồi thì bật, theo từng nhóm, đo bộ nhớ sau mỗi nhóm.
- Trước: sao lưu, đường lùi đã thử. Sau: trang mở được, đúng bản, bộ nhớ, nhật ký lỗi, không tự gửi gì ra ngoài.
- App nào cần chủ dự án gọi mới được lên thì ghi trong `du-an/`.

## Tối ưu
Đo, tìm nguyên nhân thật, sửa một chỗ, đo lại cùng cách, ghi số trước và sau. Không đoán. Đo xen kẽ bản cũ và bản mới, lấy giá trị giữa. Skill: `inkica-toi-uu-toc-do`, `inkica-kho-du-lieu-lon`.

## Luôn sẵn sàng bị ngắt
Hạn mức có thể hết bất cứ lúc nào, và agent khác sẽ cầm lên làm tiếp.
- Xong mỗi chặng, hoặc tối đa 45 phút: lưu mã dở ở nơi người khác lấy được, kèm tệp `TIEP-TUC.md`: nền nào, xong gì, bước kế, lệnh chạy, bẫy.
- Ghi bàn giao liên tục chỉ với dự án đang bật trong bảng ở `du-an/DOC-TRUOC.md`.
- Mỗi dự án đúng **một** tệp bàn giao, sửa ngay trên đó. Không tạo bản mới, không ghi lẫn app khác.
- Không để hai agent cùng chạy trên một máy. Người cũ dừng ở chỗ an toàn rồi người mới mới bắt đầu.
- Nhận việc từ agent khác: tham khảo, đừng tin ngay. Kiểm bằng git, bản đang chạy và số đo.
