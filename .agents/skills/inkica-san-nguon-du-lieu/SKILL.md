---
name: inkica-san-nguon-du-lieu
description: "Dùng khi cần tìm và ghép thêm nguồn tin, trend, từ khóa, dịp lễ, báo chí hoặc shop từ dữ liệu công khai không cần khóa API, có kiểm nguồn, giãn nhịp và đo bộ nhớ."
---
# Săn nguồn dữ liệu mở và ghép vào app

**Phương châm của chủ dự án (26/12/2026): phát triển liên tục, không ngừng, đột phá sáng tạo, không giới hạn.** Cách làm dưới đây là điểm xuất phát, không phải trần; các việc phải hỏi trước vẫn hỏi.

Đúc từ đợt 24/12/2026: gọi thử hơn 110 địa chỉ trong một lượt, ghép 51 nguồn, thêm khoảng 25 MB bộ nhớ lúc cao nhất (đo trên máy đám mây, chưa đo trên máy chủ).

## 1. Xem app đang có gì trước
- Tìm theo tên miền trong mã, không theo trí nhớ: `grep -rniE "ten-mien-1|ten-mien-2" app/src web/src`.
- Tìm cả chỗ app ghi "không đọc nguồn này". Nếu nay đọc thì sửa câu đó, không để hai màn nói ngược nhau.
- Đọc đúng bản mã đang phát triển, không đọc bản cũ trong thư mục chính.

## 2. Tìm địa chỉ
Thử theo thứ tự: API công khai có tài liệu; RSS hoặc Atom; tệp tải về (TSV, ICS); địa chỉ JSON mà trang công khai tự gọi; dữ liệu nhúng trong trang (`__NEXT_DATA__`); cuối cùng mới đọc HTML.
Nghĩ theo nhóm câu hỏi: người ta gõ gì, cái gì đang nổi, cộng đồng bàn gì, công cụ nào mới, ngày nào sắp tới, sự kiện nào sắp diễn ra, đang nghe/xem/chơi gì, kiểu hình nào được thích.

## 3. Gọi thử hàng loạt
`bash scripts/thu-nguon.sh danh-sach.txt` (mỗi dòng `tên địa-chỉ`): 10 địa chỉ một lúc, chờ tối đa 20 giây, in mã trả lời, dung lượng, kiểu dữ liệu và 110 ký tự đầu. Hơn 110 địa chỉ xong dưới 2 phút.
- 200 chưa phải là dùng được: xem ký tự đầu, có trang trả vỏ rỗng hoặc trang chặn.
- Tên gửi kèm (User-Agent) để chung chung, không ghi tên dự án, tên người, email.
- "Just a moment...", 401, 403: ghi vào danh sách bị chặn rồi bỏ. Không giả trình duyệt, không xoay IP, không giải captcha.
- 301: dùng địa chỉ mới, vì app không tự đi theo chuyển hướng.
- Trong máy cloud, Node cần `NODE_USE_ENV_PROXY=1` mới ra được mạng.

## 4. Chọn
Giữ nguồn có tiêu đề, thứ hạng hoặc con số thật, và giúp trả lời một câu hỏi ở mục 2. Bỏ nguồn trùng, nguồn chỉ có lời của người đăng, nguồn trả rỗng.
Lấy qua bên thứ ba (trends24.in cho X, kworb.net cho Spotify) thì màn hình phải ghi rõ.
Nguồn người dùng đã nói bỏ (Temu, eBay, Etsy, shop.com) thì không thử lại.

## 5. Viết bộ đọc
- Mỗi nguồn là một mục trong một danh sách chung: địa chỉ, nhóm, nhịp, đơn vị của con số, hạn giữ, cách đọc.
- Cắt mỗi nguồn thành phần nhỏ (một nước, một danh sách, một chữ cái), thường một yêu cầu một phần. Hỏng thì chỉ mất một phần.
- Số nguồn không cho thì để trống, không điền 0. Luôn ghi đơn vị.
- Câu trả lời đổi cấu trúc là LỖI, không phải "không có gì".
- Không lưu tên tài khoản hay nguyên văn bài đăng. Chỉ nhận đường dẫn http, https. Tác phẩm đánh dấu người lớn thì bỏ.

## 6. Nhịp và lúc bị từ chối
- Mỗi nguồn nhịp riêng theo tốc độ đổi thật: bảng nóng 30 phút, xu hướng 1 giờ, bảng xếp hạng 1 ngày, ngày lễ 14 ngày.
- Mỗi phút tối đa 6 nguồn, lần lượt; hai phần của một nguồn cách nhau ít nhất 1 phút.
- 429, 503: chờ đúng Retry-After, ít nhất 5 phút, nhịp giãn gấp đôi, tối đa 16 lần; mỗi vòng yên thì giảm một nửa.
- 401, 403: nghỉ ít nhất 6 giờ. Lỗi khác: chờ từ 5 phút tới 24 giờ; hỏng 3 lần thì qua phần sau.
- Ghi mốc lần sau vào database TRƯỚC khi hỏi, để app chết giữa chừng không hỏi dồn.
- Lập bảng số yêu cầu mỗi giờ của từng nguồn (số phần chia cho nhịp). Cộng cả các nguồn chung một máy chủ.

## 7. Đổ vào chỗ có sẵn
Ưu tiên màn, kho và radar đang có, không mở màn mới. Xem điều kiện của nơi nhận: radar chỉ giữ một số chủ đề lớn nhất, nên đưa số bài của X vào sẽ lấn hết nguồn khác; đã đổi sang đếm số nước có chủ đề đó.
Bảng mới phải có hạn giữ, dọn theo lô, và dọn cả khi công tắc tắt.

## 8. Đo bộ nhớ
- Viết một kịch bản đọc phần đầu của mọi nguồn, lấy RSS và heap mỗi 20 ms (`process.memoryUsage()`). Chạy với đúng cờ của máy chủ: `node --max-semi-space-size=4 --max-old-space-size=211`.
- Ghi ba số: trước, cao nhất, sau. Nói rõ đo ở đâu và có ghi database hay không.
- Trần 4 MB một câu trả lời. Nguồn trả câu lớn xếp vào lượt việc nặng. Tham số `limit` không chắc làm nhẹ: Polymarket `/events` trả 7,4 MB, đổi sang `/markets` còn 0,3 MB.

## 9. Kiểm
- Đọc thật hai phần cuối của từng nguồn, in số dòng, số dòng có con số, và dòng đầu để nhìn bằng mắt.
- Bài kiểm có mẫu trả lời thật thu nhỏ: đọc đúng, cấu trúc lạ thì báo lỗi, giãn nhịp, dọn, công tắc mặc định tắt.
- Bài nào trượt thì chạy lại trên bản gốc chưa sửa trước khi nhận hay đổ lỗi.
- Xem màn hình thật ở 390, 1280, 1440. Lần này bước đó bắt được lỗi đổi nhóm mà danh sách không tải lại.

## 10. Bật dần
Công tắc tổng cộng với công tắc từng nhóm, đều mặc định tắt. Thứ tự đề xuất: tổng, xu hướng, dịp lễ, công cụ AI, cộng đồng, văn hóa, sự kiện, thiết kế, cuối cùng từ khóa vì thêm nhiều dòng nhất. Bật một nhóm, xem bộ nhớ và lỗi rồi mới bật nhóm sau. Nhóm cần công tắc khác đi kèm thì ghi ngay trong mô tả. Thứ tự này chưa được thử trên máy chủ thật.

## 11. Giao
Bản vá đánh số, thử áp trên bản lấy mới. Đã giao bản 1 thì phần thêm là bản 2, không sửa bản 1. Kèm tệp đọc trước: nền, cách áp, công tắc, bảng nhịp, số đo, điều chưa kiểm.
Nguồn cần khóa gom thành bảng ngắn: xin ở đâu, giá, được thêm gì. Giá phải đọc từ trang của hãng; trang không ghi thì nói là không ghi.

## 12. Riêng cho báo chí
Đọc `references/mo-rong-nguon-bao.md` trước: tìm ứng viên từ Wikidata, bộ script mở kiểm và lọc, tra chủ sở hữu, đo báo nào đưa tin sớm, chia nhịp đọc.
- "Mở được" khác với "còn sống": phải có bài trong 30 ngày, có ngày bài, tên khớp với trang.
- "Chưa tra chủ sở hữu" khác với "không thuộc nhà nước": ghi đúng "chưa tra".
- Nạp từng lô, đo nhịp vòng đọc và bộ nhớ sau mỗi lô.

## 13. Riêng cho shop
Đọc `references/tim-va-cham-shop.md` trước: đường đọc của Shopify, Haravan, Sapo, WooCommerce, bốn cách tìm tên miền, bộ script lọc và cách chấm điểm.
- Chấm đúng ngành bằng **tên sản phẩm thật**, đừng tin nhãn danh bạ. Xem tay 40 shop trước khi báo số.
- Điểm hoạt động là dấu hiệu tự động, không phải đánh giá của khách. Khóa là tên miền để nạp lại không trùng.
- Gặp 401, 403, 429 hay captcha thì dừng. Nhịp đọc sau khi nạp: xem skill `inkica-kho-du-lieu-lon`.

## Lỗi đã mắc
- Báo "không nguồn nào trùng với app" khi mới rà một phần mã. Sau đó thấy có trùng và phải đính chính.
- Số tăng của Pinterest là tỉ lệ (8 là +800%) mà ghi thành phần trăm. Luôn so một dòng với trang gốc.
- Bảng Apple đã đổi máy chủ, tài liệu cũ sai.
- Wikimedia trả 429 khi gọi dồn: chỉ giãn nhịp, không đổi danh tính.

## Đo độ trễ tin cho đúng
1. Tách theo đường tin về (đọc thẳng từ báo, qua nơi tổng hợp). Gộp chung thì số giữa vô nghĩa.
2. Bỏ lượt đọc đầu của mỗi nguồn: nó mang cả tin cũ về.
3. So hai bản cùng lúc, cùng báo, theo từng bài. Tính cả bài mà một bên chưa có, bỏ 10 phút cuối.
4. Kiểm giờ đăng: giờ ở tương lai, thiếu múi giờ, giờ địa phương. Bỏ, đừng đoán.
5. Báo mất khoảng 2 tới 3 phút mới đưa bài vào RSS. Đọc dày hơn không xuống dưới mức này; chỉ WebSub hoặc sitemap tin giúp thêm.
