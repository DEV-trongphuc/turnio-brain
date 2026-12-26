---
name: inkica-lam-dep-man-hinh
description: "Dùng khi một màn hình web bị chê thô, toàn chữ, rối hoặc giống mẫu có sẵn; khi cần thiết kế lại, rà bố cục, chụp và chấm giao diện theo gu INKICA. Có sẵn các ca trước và sau thật, kèm lời chê, lời khen nguyên văn."
---
# Làm đẹp một màn hình

**Phương châm của chủ dự án (26/12/2026): phát triển liên tục, không ngừng, đột phá sáng tạo, không giới hạn.** Cách làm dưới đây là điểm xuất phát, không phải trần; các việc phải hỏi trước vẫn hỏi.

Mục tiêu: nhìn 3 giây là biết điều quan trọng nhất, giàu thông tin mà không rối, có chiều sâu, không giống giao diện AI làm hàng loạt.

**Lỗi vừa bị chê (26/12, 17:52 tới 18:11), soát trước khi giao:** ngăn chi tiết "trắng tươi hai bên rồi bố trí layout gì kỳ vậy" (nội dung co vào giữa, hai bên bỏ trống: chia cột cho kín); "Các card trống trơn, trắng tươi" (thẻ phải có ngữ cảnh, icon và nền có chiều sâu); màn cài đặt "gọn lại và chuyển các icon thành thêu icon".

## Trình tự
1. **Đọc đúng bản mã mới nhất** và ghi mã bản. Đọc bộ khung dùng chung trước (thanh công cụ, danh sách thả xuống, đầu khối, ngăn kéo, ảnh đại diện, logo). Phần lớn chỗ thô là chỗ tự vẽ thay vì dùng khung. Rồi tìm ca giống màn đang sửa trong `references/ca-truoc-sau.md`, xem hình trong `anh/`.
2. **Xem màn thật bằng mắt.** Trang đòi đăng nhập thì dựng app với dữ liệu thử (mục cuối). Chấm từ mã chỉ là phỏng đoán, phải nói rõ.
3. **Viết câu trả lời của màn** trước khi vẽ: "2 kênh đang lỗi kết nối, 3 trong 9 kênh sẵn sàng". Câu đó thay cho hàng ô số ngang nhau.
4. **Xếp hạng việc** theo mức thô chia công sức. Lấy màn tốt nhất của app làm mẫu.
5. **Sửa một màn, chụp, nhìn, sửa lại**, rồi mới sang màn kế. Mỗi màn một bản vá.
6. **Kiểm** bằng `scripts/chup-va-do.cjs` và bằng danh sách ở dưới.

## Các phép sửa hay dùng
| Thấy | Đổi thành |
|---|---|
| Sáu ô số ngang nhau | Một câu kết luận, kèm thanh màu bấm được để lọc |
| 10 đến 14 nút lọc, rớt hai hàng | Danh sách thả xuống có logo hoặc cờ và số đếm, tất cả trên một hàng |
| Lưới thẻ giống hệt nhau, chữ nhỏ, nhiều viên thuốc | Thứ bậc: thứ mạnh nhất thành thẻ lớn có hình và số to; thẻ còn lại một ý chính; chi tiết vào ngăn kéo |
| Thẻ 9 khối, một màn hình thấy 3 mục | Mỗi mục một dòng, mục lỗi lên đầu, bấm mở ngăn kéo |
| Mỗi nguồn một cột, có cột trống | Mỗi nguồn một hàng; thêm nguồn không vỡ bố cục |
| Danh sách toàn chữ | Ảnh thu nhỏ thật, logo, chân dung, chuỗi biểu tượng các bước |
| 9 tab ngang lẫn báo cáo với cài đặt | 4 tab, mỗi tab trả lời một câu hỏi; công cụ ít dùng vào menu |
| Khối kết luận toàn chữ | Hình lớn, mức chắc, một câu in đậm, bằng chứng chia ba nhóm (ủng hộ, chưa rõ, ngược lại), việc nên làm thành nút |
| Tên khóa kỹ thuật trên màn hình | "Chưa nối Threads" và nút "Nối ngay" |
| Việc cần người quyết nằm dưới báo cáo | Một việc lớn lên đầu, có xem trước và nút quyết; việc kế xếp cạnh |
| Mảng màu trống có một biểu tượng ở giữa | Chính nội dung làm hình: tên, ảnh bài, con số thật |
| Hàng chục nghìn chấm hoặc ảnh li ti | Vài ảnh đại diện thật to cho mỗi nhóm, chi tiết hiện dần khi phóng vào |
| Ngăn chi tiết toàn chữ nhỏ | Ba ô trả lời ở đầu, số lớn cạnh biểu đồ, phần còn lại gom nhóm |
| Lưới lẻ thẻ, hụt một ô | Số thẻ chia hết cho số cột, hoặc một thẻ lớn lấp chỗ hụt |

Màn toàn chữ, danh sách dài hoặc bảng số: đọc thêm `references/man-toan-chu.md` (dấu hiệu màn thô, bố cục theo loại nội dung, biến số thành thanh, danh sách hàng nghìn dòng, bẫy).

## Gu đã chốt qua lời chê và khen
Rút từ hơn năm mươi lượt góp ý thật. Lời của người dùng trong việc đang làm luôn thắng danh sách này.

**Bị chê, đừng làm lại**
- Thẻ viền màu, vạch màu bên cạnh hay dưới chân thẻ ("mấy cái card border màu AI").
- Đám mây chấm, ảnh li ti rải kín, khách hàng thành chấm tròn chảy.
- Lưới thẻ bằng nhau. Đổi biểu tượng mà vẫn là lưới bằng nhau thì vẫn bị chê lần nữa.
- Chữ cái trong vòng tròn thay cho logo thật.
- Ảnh đại diện to lấn việc cần xem. Ảnh nhỏ, cùng hàng với tên.
- Quẹt để duyệt. Quẹt chỉ để xem trước, sau; việc có hậu quả thì phải bấm nút.
- Nút đi nơi khác đặt cạnh con số. Logo cạnh số luôn bị đọc là nguồn của số.
- Khối trông bấm được mà không bấm được, ví dụ biểu đồ trong bộ lọc.
- Nội dung sát mép khung: chừa ít nhất 7 px, lề do khung chung quyết định.
- Ngoài đẹp, bấm vào trong thô.

**Được khen, làm thêm**
- Tương tác cho thấy quan hệ: chạm một shop thì các shop liên quan sáng lên, bản đồ nối chủ đề với mẫu và shop.
- Chuyển động tỉ mỉ, sạch, gọn, có nghĩa.

**Luôn có**
- Hình là phần chính, kèm nút Hình và Bảng, ô tìm kiếm, bấm vào ra ngăn chi tiết.
- Miếng thêu chỉ ở nơi giúp phân biệt. Người dùng đã nhắc hai lần là đừng lạm dụng.
- Tab con của một trang dài là chỗ nhảy tới, dính trên đầu khi cuộn, không ẩn bớt khối.
- Danh sách dài có trần chiều cao và cuộn trong, cả app một kiểu thanh cuộn mảnh.
- Bộ lọc số: kéo trên biểu đồ, mốc nhanh kèm số dòng còn lại, nhập tay được, chân ghi "Còn X trên Y".
- Tin tiếng nước ngoài hiện theo ngôn ngữ đang chọn, có dấu dịch máy và xem lại được bản gốc.

## Màn trên điện thoại
- Một lớp thẻ trắng trên nền nhạt, không thẻ lồng thẻ. Biểu tượng màu trước tiêu đề. Ô số hai cột, có mũi tên so kỳ trước; chưa có kỳ trước thì không vẽ mũi tên.
- Thanh dưới: nút dùng nhiều nhất ở giữa, to và nhô lên, không sát mép.
- Bảng thành thẻ, không cắt cột. Hình ngang thì vẽ lại theo chiều dọc và giữ đường nối, đừng thu nhỏ.
- Nút quyết định ghim ở đáy. Đếm số mục thấy được ở màn đầu trước và sau khi sửa.
- Máy tính bảng là cỡ riêng, soi ở 768, 820 và 1024. Làm sâu hơn: skill `inkica-dien-thoai-may-tinh-bang`.

## Không giật
- Dữ liệu tự về không được đẩy thứ đang đọc: tin mới chờ sau một nút, chỉ ô có tin đổi, số không chạy lại hiệu ứng.
- Không chèn khối nào trước nội dung sau khi trang đã hiện.
- Điện thoại: không `will-change`, không hiệu ứng theo cuộn hay chạy mãi trên từng thẻ. Nhiều lớp hình quá thì mất từng mảng màn hình khi mở cửa sổ.
- Mở, đóng mười lần liên tiếp và để yên 40 giây khi có tin về. Màn phải đứng yên.

## Quy tắc cố định
- Màu thương hiệu xanh `#1E40FF`, `#0EA5E9`, `#06B6D4`, lấy từ biến của app, không viết cứng. Màu khác chỉ dùng khi có nghĩa. Nền sáng phải có màu và tương phản, không trắng bệch.
- Thang chữ đợt này: 13, 14, 15, 18, 20 px. Không nhảy cỡ đột ngột, không đoạn chữ nhỏ dày đặc. Rất ít emoji.
- Tab, lọc, nút trên một hàng. Chọn một trong nhiều dùng danh sách thả xuống. Chữ nút không xuống dòng. Nút quan trọng có chữ.
- Trên màn rộng, tab không tự gấp thành danh sách thả xuống. Thứ hay phải là tab chính, không giấu trong cửa sổ.
- Mọi nguồn, nền tảng, công cụ hiện logo thật, không dùng chữ cái thay. Cờ đứng trước tên nước, tên nước viết đủ.
- Tên người đứng trước rồi tới ảnh đại diện, thẳng một cột; nhân sự luôn có chân dung.
- Ngăn kéo rộng tới sát thanh bên, nền phủ tối và mờ, nút quay lại nằm giữa khoảng còn lộ.
- Mỗi con số có nguồn, đường dẫn, giờ đọc. Mức tin cậy: "Chắc", "Khá chắc", "Mới là dấu hiệu". Cùng một chỉ số thì mọi chỗ tính một cách.
- Câu kỹ thuật và viết tắt tiếng Anh nói lại bằng tiếng Việt thường. Viết "Shop" hoặc "Công cụ AI khác", không viết "đối thủ".
- Trống, chờ, lỗi đều nói rõ: vì sao, còn dùng được gì, làm gì tiếp.

## Chuyển động
Chuyển động để giải thích điều vừa xảy ra. Thẻ nổi: giữ một thẻ và cho nó trượt, không dựng lại, không nhận con trỏ. Ô sáng ở menu gắn vào chính mục được chọn. Tôn trọng chế độ giảm chuyển động.
Muốn làm tương tác lớn thì xem skill `inkica-tuong-tac-gay-choang`.

## Kiểm bằng máy
```bash
node scripts/chup-va-do.cjs <url|tệp.html> anh/ --widths=390,768,1280,1440
node scripts/chup-va-do.cjs <url|tệp.html> anh/ --widths=1440 --dark
```
In lỗi trang, tràn ngang, nút xuống dòng, hàng nút rớt, chữ bị cắt, vùng chạm nhỏ; lưu ảnh và JSON. Cần `playwright` và Chrome.
Trong trình duyệt đang đăng nhập, dán nội dung `scripts/audit.js` vào bảng điều khiển: chỉ đọc trang, trả về JSON.

## Tự chấm bằng mắt
- [ ] 3 giây có biết điều quan trọng nhất không?
- [ ] 360, 390, 768, 1280, 1440, 1920; sáng và tối
- [ ] 0 mục, 1 mục và rất nhiều mục: ngày đầu app thật thường gần như trống
- [ ] Dữ liệu gấp ba hiện tại, và số nào lạ thì soi lại phép tính trước khi làm đẹp
- [ ] Bấm vào trong: ngăn chi tiết, cửa sổ, bộ lọc có đẹp bằng bên ngoài không?
- [ ] Rê chuột chậm, đổi tab nhanh, cuộn, phóng to
- [ ] Tên rất dài, danh sách trống, dữ liệu cũ, mất mạng
- [ ] Chỗ nào trông rẻ hoặc giống mẫu có sẵn thì làm lại
- [ ] Vẫn trong ngân sách dung lượng của màn

## Dựng app với dữ liệu thử để chụp
Kho `INKICA-MARKETING` có sẵn `scripts/layout-check.mjs`: tự bật Postgres tạm, bơm dữ liệu thử, chụp mọi màn, không cần đăng nhập.
```bash
cd web && npx vite build && cd ..
node scripts/layout-check.mjs . --only=launches,flows --widths=1440,390 --tabs=1 --shots=<thư mục>
```
Chạy bằng người dùng không phải root, vì Postgres từ chối root. Kho khác thì viết một trang thử nhập thành phần thật với dữ liệu giả, theo `ma-mau/__scale.tsx`. Danh sách lớn thì đo thêm lúc mở và lúc gõ tìm:
```bash
node scripts/do-mo-va-go.cjs <url> --mo="Xem tất cả" --go="tuoi tre" --anh=ra.png
```

## Giao
**Chụp bản trước ngay khi mở màn, trước khi sửa dòng đầu tiên**, vì sửa xong là không lấy lại được: 44 trên 78 ca trong bộ tư liệu thiếu ảnh trước. Hai ảnh cùng cỡ, cùng dữ liệu, ghép cạnh nhau rồi tự mở ra xem. Có màn mới là gửi hình ngay, đừng gom chờ. Không kịp chụp bản trước thì gửi bản sau và nói rõ, không dựng ảnh trước giả. Người dùng đã giao quyền thẩm mỹ: tự quyết, không bắt họ chọn mẫu, trừ khi họ hỏi. Nói rõ ảnh dùng dữ liệu thử hay thật, đã lên app hay chưa.

Xong một màn thì thêm một dòng vào `references/ca-truoc-sau.md`: trước xấu ở đâu, lời chê, sửa gì, bài học.
