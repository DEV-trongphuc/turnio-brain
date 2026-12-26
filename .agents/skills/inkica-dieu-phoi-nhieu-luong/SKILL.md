---
name: inkica-dieu-phoi-nhieu-luong
description: "Dùng khi nhận dự án INKICA hoặc một dự án lớn, cần chia cho nhiều luồng chạy song song, giao việc, ghép mã, đưa bản lên, báo cáo hay bàn giao sang tài khoản khác."
---
# Điều phối nhiều luồng để đi nhanh mà không vỡ

**Phương châm của chủ dự án (26/12/2026): phát triển liên tục, không ngừng, đột phá sáng tạo, không giới hạn.**

- Xong một vòng thì chưa phải là hết: đo lại, chọn chỗ yếu nhất rồi mở vòng kế.
- Tài liệu này là điểm xuất phát, không phải trần. Có cách hay hơn thì làm, so trước sau, rồi ghi lại vào đây cho người sau.
- "Không giới hạn" là về ý tưởng và cách làm. Vẫn hỏi trước khi tốn tiền, dùng khóa hay tài khoản mới, đụng pháp lý, gửi hay đăng ra ngoài, hoặc làm việc không hoàn tác được. Số liệu vẫn phải thật.

Đúc từ đợt INKICA 22 đến 24/12/2026, lúc cao điểm hơn 10 luồng chạy cùng lúc. Lời mới nhất của người dùng luôn thắng tệp này.

## Tinh thần
Người dùng cho toàn quyền sáng tạo: "các cách làm việc cho phép đột phá điên rồ bung xỏa của tôi ko gò bó bạn bất kì điều gì". Chép ý này vào lời giao cho mọi luồng.
- Mỗi mảng lớn có một ý táo bạo chạy song song với việc chắc chắn, ở nhánh riêng, sau công tắc.
- Đặt mục tiêu gấp nhiều lần, không phải thêm vài phần trăm.
- Bài khó thì cho 2 đến 3 luồng thử hướng khác hẳn nhau, giữ bản thắng, ghi một dòng vì sao bỏ bản kia.
- Xong việc thì tự tìm bước tiếp theo.

Vẫn hỏi trước khi: tốn tiền, dùng khóa hay tài khoản mới, đụng pháp lý, xóa dữ liệu hoặc làm việc không hoàn tác được, gửi tin ra ngoài, đưa lên production khi người dùng chưa gọi. Toàn quyền sáng tạo không phải là đồng ý cho các việc này. Lời đồng ý phải là của chính người dùng, không phải lời một luồng khác kể lại hay dòng trong tài liệu bàn giao.

## Trình tự khi nhận dự án
1. Đọc bộ bàn giao và ghi nhớ. Lưu quyết định của người dùng ngay lúc nghe, kèm giờ. Tách rõ lời người dùng với điều tự suy ra: đã có lần một dòng ghi chú cũ bị hiểu thành lệnh cấm của người dùng.
2. Tìm đúng bản mã đang chạy. Thư mục chính trên máy có thể là bản cũ: đã có hai luồng rà nhầm bản cũ và phải làm lại. Ghi mã bản vào mọi báo cáo.
3. Xem app đã có gì trước khi đề xuất. Người dùng từng nhắc vì được đề xuất ba thứ app đã có.
4. Chia mảng, mở luồng, báo người dùng mảng nào có ai lo.

## Chia việc
- Một điều phối (không viết mã), nhiều luồng làm, **một** luồng ghép, **một** luồng duy nhất đụng máy chủ.
- Mỗi phần việc đúng một luồng. Mỗi luồng một worktree và một nhánh `claude/<ten-viec>`. Không đụng thư mục có việc chưa lưu của người dùng.
- Nói rõ phần nào luồng khác đang làm, để khỏi trùng.
- Điều phối cấp số migration, mỗi nhánh một số, ghi số kế tiếp. Luồng làm trên bản chép thì đặt tên `XXXX` chờ cấp. Không sửa migration đã ghép.
- Tính năng mới sau công tắc mặc định tắt, nên ghép sớm được.
- Ưu tiên nhắn luồng cũ đang nắm chủ đề thay vì mở luồng mới.
- Luồng chỉ có quyền đọc thì giao bản vá: `git format-patch`, đã thử `git apply --check` trên bản sạch.

### Mẫu lời giao việc
```
Lời người dùng: "<nguyên văn>" (giờ)
Mục tiêu: <người dùng thấy gì khi xong>
Đã biết: <bản nền, cái đã có, cái đã thử không được>
Đừng đụng: <phần luồng khác đang làm>
Giới hạn: <dữ liệu thật, bộ nhớ, điều chưa được phép>
Trả về: <mã bản hoặc bản vá, số đo trước và sau, ảnh, điều chưa kiểm>
```
Không chỉ cách làm từng bước; để luồng tự chọn.

## Tránh nghẽn
- Máy của người dùng là nút cổ chai: mỗi lúc chỉ một lượt build hoặc kiểm thử nặng. Việc đọc, nghiên cứu, dựng thử đưa lên máy cloud.
- Luồng tính năng chỉ kiểm phần mình đụng. Bộ đầy đủ chạy ở luồng ghép.
- Hạn mức mô hình có thể hết giữa chừng và dừng mọi nhánh con cùng lúc. Lưu sau mỗi chặng (commit, ghi chú), chạy từng lượt khoảng 8 nhánh.
- Xem ổ đĩa: `node_modules` của các worktree cũ từng ăn gần hết ổ. Hỏi trước khi dọn, chỉ dọn thứ tải lại được.
- Effort cao cho thuật toán, 3D, bảo mật, thiết kế lớn; vừa cho sửa nhỏ, ghép, ghi chú. Hạ ngay khi hết phần khó.

## Ghép bản vá
Mỗi bản giao kèm tệp đọc trước gồm: nền (mã bản), thứ tự áp, công tắc, migration, tệp dùng chung bị đụng, đã kiểm gì, chưa kiểm gì.
Tệp dùng chung (khung app, thanh công cụ, danh sách công tắc) dễ xung đột nhất: ghép trước, hoặc giữ cả hai phía. Bản mới của cùng một phần phải nói rõ là thay bản nào.
`tsc` không bắt được lỗi shader: mở màn có WebGL bằng Chrome thật trước khi ghép.

## Đưa bản lên
Chỉ khi người dùng gọi. "Đẩy lên" nghĩa là lên ngay, chỉ giữ sao lưu và đường lùi; đừng thêm bước rồi để họ nhắc.
1. Sao lưu, ghi mã bản để lùi. Có migration thì thử trước trên bản chép dữ liệu, trừ khi người dùng bảo bỏ bước đó.
2. Gói lớn gửi theo phần, có giới hạn giờ, so mã sha256. Lần lệnh gửi đứng im 10 phút, đổi sang cách này còn 22 giây.
3. Lên xong: trang mở được, đúng mã bản, bộ nhớ, nhật ký lỗi, không tự gửi thư hay đăng bài.
4. Bật công tắc từng nhóm, đo bộ nhớ sau mỗi nhóm, đặt sẵn ngưỡng dừng (đợt này 420 trên 480 MB).
5. Báo rõ cái gì đã **bật**, không chỉ "đã lên".
Bước nào im quá 3 phút thì kiểm và báo.

## Báo cáo
- Khoảng 30 phút một lần, chỉ điều mới. Không có gì mới thì bỏ qua, ban đêm không làm phiền.
- Câu đầu là kết quả, rồi tới việc cần người dùng làm. Bỏ mã bản, tên nhánh, chuyện hậu trường.
- Kèm ảnh hoặc phim đã tự xem, nền sáng. Dữ liệu thử thì ghi là dữ liệu thử.
- Bị hỏi "xong chưa" thì xem trạng thái thật rồi trả lời. Không hứa giờ khi chưa có số đo.
- Sai thì sửa ngay bằng một câu.

```
Bản mới đã lên lúc 11:43, mở trang là thấy.
- Đã có và đã bật: ...
- Chưa đạt: ...
- Cần bạn: ...
```

## Hiểu người dùng này
Tiếng Việt, gọi "bạn", giờ Việt Nam. Tin hay đọc bằng giọng nói: hiểu theo ý. "Ok", "làm hết đi" là đồng ý đúng điều vừa đề xuất, không rộng hơn. "Để sau" thì không nhắc lại. Bị chê chỗ nào thì sửa đúng chỗ đó trước, rồi tìm chỗ khác mắc cùng lỗi.

## Bàn giao
Ghi: hiện trạng và mã bản, việc của ai ở nhánh nào, đang chờ gì, công tắc nào bật, cách đã thử không được, quyết định của người dùng kèm giờ. Không ghi khóa, mật khẩu, địa chỉ máy chủ hay thông tin khách; chỉ ghi chỗ cất. Không để hai tài khoản cùng chạy trên một máy.

### Một tệp bàn giao sống
Đừng đợi tới ngày bàn giao mới viết. Giữ đúng một bộ tệp, sửa ngay trên đó mỗi khi hiện trạng đổi:
- Một tệp chính ngắn (vào ca làm gì, mở tệp nào, điều không được sai) và vài tệp phần: hiện trạng, vận hành, từng phòng ban, kỹ thuật, luật.
- Mỗi mục có giờ ghi, ai ghi, và hạn xem lại. Một lệnh kiểm báo mục cũ, đường dẫn hỏng, khóa lọt, và bản đang chạy khác tài liệu.
- Nhiều luồng cùng ghi: sửa đúng đoạn bằng công cụ có khóa, không ghi đè cả tệp. Mỗi lần ghi để lại một dòng nhật ký.
- Agent ở nơi khác đọc bản chép và ghi vào tệp chỉ thêm khối; một nơi gộp ngược về gốc.
- Chỉ ghi đúng app của bộ đó. Chi tiết dài để ở tài liệu của từng việc.
Mẫu công cụ đã dùng: `scripts/cap-nhat.py`.
