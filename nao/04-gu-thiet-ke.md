# 4. Gu thiết kế

Rút từ hơn năm mươi lượt chê, khen thật. Áp cho mọi app, trừ chỗ `du-an/<tên>.md` nói khác. Bộ ảnh trước và sau: `tu-lieu-ui/`. Cách làm từng bước: skill `inkica-lam-dep-man-hinh`.

## Ba câu hỏi cho mọi màn
1. Nhìn 3 giây có biết điều quan trọng nhất không?
2. Che hết chữ đi còn đoán được từng khối nói gì không?
3. Có chỗ nào trông rẻ, hoặc giống mẫu AI làm hàng loạt không? Có thì làm lại.

## Bị chê, đừng làm lại
| Lời chê | Luật rút ra |
|---|---|
| "mấy cái card border màu AI" | Không viền màu, không vạch màu bên cạnh thẻ |
| "Tôi ko thích style vũ trụ mẫu đó" | Không đám mây chấm, không ảnh li ti rải kín. Người xem cần thấy hàng thật, to |
| "chỗ này rất xấu và thô nhé" (chín thẻ giống nhau) | Thứ bậc trước, trang trí sau: một lớn, vài vừa, còn lại nhỏ |
| "cái này cũng quá xấu thô và trống bao la" | Khoảng trống phải có chủ ý; lấy chính nội dung làm hình |
| "bên avatar to quá" | Ảnh người nhỏ, cùng hàng với tên |
| "vuốt trái phải duyệt thôi dễ nhầm thành next quá" | Việc có hậu quả thì bấm nút; quẹt chỉ để xem trước, sau |
| "người ta tưởng là nguồn tiktok á" | Logo cạnh số luôn bị đọc là nguồn của số |
| "nhìn bị trắng xác quá" | Nền sáng phải có màu và chiều sâu |
| "3 4 hàng nút ghê quá" | Tối đa hai hàng nút phía trên nội dung; một ô thời gian, một nút Bộ lọc |
| "các con số đừng to quá" | Số lớn vừa đủ, không lấn nội dung |
| "đừng chồng padding lồng quá" | Điện thoại một lớp thẻ, không thẻ lồng thẻ |
| "Cái modal UI trong đây xấu quá" | Cửa sổ, ngăn kéo, bộ lọc bên trong phải đẹp bằng bên ngoài |
| "hiệu ứng ... chứ ko 1 mảng to đùng như này" | Hiệu ứng mảnh, sáng, tan nhanh |
| "ko sài người anime nhé" | Không nhân vật anime |
| Ngăn kéo chi tiết co thành dải hẹp lề trắng hai bên | Đặt bố cục đủ rộng hoặc chia cột theo nội dung để không thừa nền trắng |
| Thẻ trống trơn thiếu ngữ cảnh hoặc avatar bot sai chất liệu | Thẻ tổng quan đủ nghĩa; linh vật Inkica Bot dùng đúng mẫu chính thức của app |
| Nút cầu lông xấu, vệt bay cũ, hoặc tự canh hồng tâm phi tiêu | Thống nhất nút kính khói bán trong suốt; vệt bay mảnh hiện đại; tự canh lực & hướng |

## Được khen, làm thêm
- Chạm một thứ thì những gì liên quan sáng lên, phần còn lại mờ đi.
- Vật giữ nguyên danh tính khi đổi cách xếp: cùng một chấm bay từ bản đồ sang hàng.
- Mỗi màn một bố cục theo nội dung của nó, nhưng chung một ngôn ngữ.
- Nút trò chơi kiểu kính khói bán trong suốt, viền đồng vàng: "style bên trái oke hơn nhé".
- Icon thêu tinh gọn đúng chỗ, bảng nhiều hàng đặt trần chiều cao + cuộn trong với tiêu đề dính (`sticky`).
- Đấu nhanh chọn sẵn ô đầu với Inkica Bot (chơi với Bot **0 XP**, thắng người thật hoặc giải mới lên điểm kinh nghiệm).

## Màu, chữ, khung
- Nền sáng có màu. Nền tối cũng phải trau chuốt như nền sáng.
- Màu thương hiệu lấy từ thiết lập, không viết cứng. Màu khác chỉ dùng khi có nghĩa.
- Chữ 13, 14, 15, 18, 20 px. Không đoạn chữ nhỏ dày đặc. Rất ít emoji.
- Nội dung cách mép khung ít nhất 7 px. Không tràn ở mọi bề rộng.
- Nét đứt chỉ dùng chỗ hợp lý. Icon thêu đúng chỗ, không lạm dụng.

## Bố trí
- Tab, bộ lọc, nút nằm một hàng; chữ nút không xuống dòng; nút quan trọng có chữ.
- Chọn một trong nhiều thì dùng danh sách thả xuống. Tab chính không tự gấp lại trên màn rộng.
- Hàng tab dính khi cuộn; bấm tab con thì cuộn tới khối, không ẩn khối khác.
- Danh sách dài có trần chiều cao và cuộn bên trong, cả app một kiểu thanh cuộn mảnh.
- Ngăn kéo rộng tới sát thanh bên, nền phủ tối và mờ, có nút quay lại để biết bấm vào là thoát.
- Có nút Hình và Bảng. Có tìm kiếm. Bấm vào ra chi tiết.
- Tên người đứng trước, ảnh đại diện cạnh tên. Kênh, báo, công cụ luôn có logo thật. Cờ đứng trước tên nước.
- Địa chỉ trang dạng `/ten-man`, không dùng `?tab=`. Bấm thông báo là tới đúng chỗ.
- Trống, chờ, lỗi đều nói rõ: vì sao, còn dùng được gì, làm gì tiếp.

## Chuyển động
- Để giải thích điều vừa xảy ra: thẻ trượt tới chỗ mới, bản đồ lướt tới nơi được chọn.
- Dữ liệu tự về không được đẩy thứ đang đọc: tin mới chờ sau một nút. Không chèn khối nào phía trước nội dung.
- Mở, đóng mười lần liên tiếp vẫn đứng yên. Tôn trọng chế độ giảm chuyển động.
- Muốn thật "wow": skill `inkica-tuong-tac-gay-choang`.

## Điện thoại
- Thiết kế cho ngón tay, không thu nhỏ bản máy tính. Thẻ, cửa sổ kéo từ dưới lên, vuốt để xem.
- Thanh dưới: nút giữa to, nổi, không sát lề, không bị bóp. Có thể biến tấu cách bày của MoMo, không chép màu và logo.
- Bảng thành thẻ, không cắt cột. Nút quyết định ghim ở đáy.
- Soi ở 360, 390, 768, 820, 1024, thử cả cỡ chữ lớn. Skill `inkica-dien-thoai-may-tinh-bang`.

## Soi trước khi giao
360, 390, 768, 1280, 1440, 1920; sáng và tối; 0 mục, 1 mục, rất nhiều mục; tên rất dài; mất mạng; rê chuột chậm; đổi tab nhanh; bấm vào mọi cửa sổ bên trong.
