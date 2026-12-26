---
name: inkica-nut-va-hieu-ung-tro-choi
description: "Dùng khi làm hoặc sửa nút bấm, bố cục nút, cảm giác chạm và hiệu ứng skill của trò chơi 3D trên điện thoại; khi nút bị chê xấu, chạm không mượt."
---
# Nút, chạm và hiệu ứng trong trò chơi

**Phương châm của chủ dự án (26/12/2026): phát triển liên tục, không ngừng, đột phá sáng tạo, không giới hạn.** Cách làm dưới đây là điểm xuất phát, không phải trần; các việc phải hỏi trước vẫn hỏi.

Chuẩn để so là nút của pickleball: `web/src/office3d/player/games/StrokeRing.tsx`, `action.ts`, `games.css`, và hiệu ứng ở `pickleball/impact.ts`. Trò mới dùng lại các tệp đó trước, chỉ vẽ riêng khi trò cần thêm.

`mau/cum-nut-cau-long.html` là cụm nút cầu lông chạy được, có vòng tụ lực và vòng nộ: mở bằng điện thoại hoặc trình duyệt, bấm thử, rồi chép. Hình: `anh/cum-nut-mau.jpg`.

## Bệnh thấy ở sân cầu lông ngày 26/12
- Bốn ô vuông xám giống hệt nhau, phải đọc chữ mới biết nút nào.
- Nút Đánh tròn xanh, khác hẳn kiểu bốn nút kia.
- Ô "Nộ" chỉ để xem mà trông như nút bấm. Chữ "Tạt cầu" trôi đè lên vợt.

## Bố cục
- **Đánh** to nhất, tròn, 88 px (76 px trên máy nhỏ), góc phải dưới, cách mép phải khoảng 30 px, mép dưới khoảng 26 px, cộng vùng an toàn của máy.
- Kỹ năng tròn, nằm trên cung quanh nút Đánh, từ bên trái lên tới đỉnh. Mẫu: tâm cách tâm 120 px, góc 180, 150, 118, 86 độ; nút 56 px.
- Vùng chạm ít nhất 48 px, hai nút hở nhau ít nhất 6 px.
- Mỗi kỹ năng một hình vẽ **đường cầu bay qua lưới**: Phông vòng cao, Bỏ nhỏ rơi sát lưới, Tạt đi ngang, Đập cắm xuống. Tên chỉ hiện trong vài trận đầu.
- **Nộ và tụ lực là hai vòng tròn đồng tâm trong nút Đánh, không có thanh dài, không có nút Tuyệt kỹ riêng** (lời chủ dự án 26/12 15:58 "tròn trong nút... bỏ thanh dài", 16:46 chốt kiểu Pickleball: "style bên trái oke hơn nhé"). Vòng ngoài: tụ lực, đầy sau 0,84 giây. Vòng trong: nộ; đầy thì cả nút Đánh rực lên và cú đánh kế tiếp là tuyệt kỹ.
- **Nút là kính khói bán trong suốt**, kiểu Pickleball: nền `rgba(16,19,27,0.56 tới 0.64)`, không đặc đen, cũng không nhạt trắng đục; viền đồng vàng ấm `#e6c67c`; hình đường cầu nét đậm màu kem; tên chữ trắng bên trái từng nút. Không dùng `backdrop-filter: blur`. Màu riêng của mỗi cú chỉ hiện khi chạm và trong hiệu ứng.
- Kỹ năng không dùng được lúc này thì mờ hẳn hoặc ẩn. Pickleball ẩn luôn.
- Tên cú vừa đánh hiện gần người chơi, nảy lên rồi tan trong 0,7 tới 0,9 giây, không nằm trên vợt hay giữa đường cầu.
- Không ghi chữ "Đánh", "Giao" đè trong nút; hình là đủ.
- Vào trò nào thì ô chọn đầu tiên là Inkica Bot, chơi được ngay, không bắt chọn nhân sự. Dùng đúng hình robot thật của app (`web/src/assets/inkica-bot.webp`), không tự vẽ robot khác: 18:11 "UI gì thấy gớm đây? Cái InkicaBot avatar là này". Đánh với bot không có điểm kinh nghiệm (17:18).
- Nửa phải màn hình cũng là nút Đánh, để mắt nhìn sân mà không phải nhìn nút.

## Cảm giác chạm (số thật của pickleball)
| Lúc | Làm gì |
|---|---|
| Chạm | Nghe `pointerdown`, không nghe `click`. Giữ ngón bằng `setPointerCapture`. Rung `navigator.vibrate(8)`, đầy lực thì 12 |
| Lún | 70 ms, `translateY(4px) scale(0.95)` |
| Bật lại | 260 ms, `cubic-bezier(0.3, 1.9, 0.5, 1)`, nảy quá một chút rồi về |
| Hình trong nút | 220 ms, `cubic-bezier(0.3, 1.7, 0.5, 1)` |
| Kỹ năng được chọn | thu còn 0,92 |
| Giữ lấy lực | đầy sau 0,84 giây, vòng quanh nút đi từ vàng sang đỏ sang trắng, đầy thì tóe tia |
| Canh nhịp | vòng thứ hai khép dần, tới đúng lúc thì xanh lá |
| Vuốt để nhắm | 64 px là hết cỡ |

Bắt buộc:
- `touch-action: none`, tắt bôi đen chữ, tắt màu chạm mặc định, chặn thực đơn nhấn giữ.
- Mỗi ngón một mã `pointerId`: vừa giữ cần đi vừa bấm, hoặc bấm hai nút cùng lúc đều nhận. `pointercancel` và `lostpointercapture` phải nhả nút, không thì nút kẹt.
- Chạm là ghi ý định vào trò ngay. Không chờ hiệu ứng, không chờ React vẽ lại. Lực và nhịp đi qua biến CSS trong một vòng `requestAnimationFrame`.
- Trong lúc chơi chỉ đổi `transform` và `opacity`. Ánh sáng quanh nút là một lớp vẽ sẵn, đổi `opacity`. Pickleball hiện vẫn đổi `box-shadow` theo lực từng khung; chỗ này nên làm tốt hơn nó.
- Bấm dồn thì hiệu ứng chạy lại từ đầu, không xếp hàng.

## Hiệu ứng từng cú
| Cú | Cảm giác | Vẽ |
|---|---|---|
| Phông | nhẹ, cao | vệt mềm theo vòng cao |
| Bỏ nhỏ | tinh tế | vệt mảnh, vài tia chậm sát lưới |
| Tạt | nhanh, phẳng | vệt thẳng mảnh, tan rất nhanh |
| Tuyệt kỹ | bùng nổ | như Đập, vệt dày hơn một chút, nhiều tia hơn, đứng hình tới 0,075 giây; vẫn không thành một mảng to |
| Đập | nặng | gom sáng ở vợt, vệt sáng, đứng hình rất ngắn, rung nhẹ, sàn loé nơi cầu rơi |

- **Đường bay là dải khí động, không phải một vệt phẳng** (26/12 17:17: "hiện đại chứ không phải là một vệt xấu quắc như game cũ ngày xưa"): dải cong mượt theo đường cầu, sáng ở mép, mỏng dần và tan về đuôi; vung vợt đủ ba pha lấy đà, quất, thu tay. Người chơi phải luôn thấy cầu đang ở đâu và sẽ rơi chỗ nào.
- Ném phi tiêu, ném bóng: có tụ lực, nhưng không vẽ chấm canh sẵn, "để cho người chơi tự bắn tự lực và canh hướng chuẩn như bóng rổ" (16:52). Trúng hồng tâm thì bùng hiệu ứng.
- Vệt mảnh, tan mượt, xong trong 0,6 giây. Không khói dày, không chớp cả màn hình, không che cầu.
- Pickleball: dải sáng sau vợt, một vòng và 16 tia ở chỗ chạm; đứng hình 0,02 tới 0,075 giây theo lực, lúc đó trò chạy ở tốc độ 0,04.
- Mọi vật của hiệu ứng tạo một lần lúc vào sân, dùng lại. Trong lúc chơi không tạo vật mới, không tạo mảng mới.
- Tiếng phát đúng lúc vợt chạm cầu, không phải lúc chạm nút.
- Máy đặt "giảm chuyển động" thì bỏ rung màn hình và đứng hình.

## Chữ tuyệt kỹ và màn ghép trận (lời chủ dự án 26/12, 19:13 và 19:17)
- "các chữ tuyệt kỹ style đẹp mắt và nằm bên góc trái trượt bổ ra. style và hiệu ứng đẹp hơn": tên tuyệt kỹ và tốc độ cầu nằm mép trái, khoảng một phần tư chiều cao từ trên xuống; trượt từ ngoài mép vào kèm vệt sáng ngang, nền khói tan dần, số tốc độ đều nét. Không hiện giữa màn, không che cầu.
- "THÊM CÁC HIỆU ỨNG GHÉP TRẬN đẹp mắt khi bắt đầu game hiệp": hai bên trượt vào gặp nhau ở chữ VS khoảng 1,2 giây, rồi "Hiệp 1, bắt đầu" khoảng 0,6 giây. Một phần dùng chung cho mọi môn. Không chặn nút, chạm là bỏ qua được.
- Cả hai chỉ chạy bằng `transform` và `opacity`; không dùng `backdrop-filter` trong lúc chơi. Hai mục này là hướng làm, chưa có bản mẫu chạy được.

## Chuột, phím, góc nhìn, thông báo (lời chủ dự án 26/12, 21:23 và 21:30)
- Mỗi lần hiện bảng, hộp chọn hay modal thì nhả chuột ra ngay để bấm được; đóng lại thì khóa chuột như cũ.
- Phím trong trò "tuyệt đối ko trùng" với phím đổi góc nhìn (V, B, C) hay phím tham quan. Đang chơi thì tắt nhóm phím kia, thoát trò thì bật lại.
- Thoát trò hay thoát góc nhìn thì trả người chơi về đúng chỗ đứng và hướng nhìn trước khi vào, không nhảy về một vị trí cố định.
- Trò nào cũng có một nút hình đổi góc nhìn ở mép bên, cùng một chỗ.
- Trò cần lực (bắn bia, ném, đấm bao cát): bấm giữ phím cách là tụ lực, thả là ra đòn.
- Thông báo thắng, lỗi: trượt từ mép trái vào và nằm bên trái, không hiện giữa màn.
- Hộp mời người chơi trên điện thoại: việc phải làm nằm trên cùng. Nếu còn phần bên dưới thì phải nhìn ra là kéo được.

## Kiểm trước khi nói xong
1. Dán `scripts/do-cham.js` vào ô chạy JavaScript của trang, bấm mười cái, chép kết quả. Làm trên cùng một máy với cầu lông và pickleball. Cầu lông phải bằng hoặc nhanh hơn. Khung chậm nhất sau chạm dưới 34 ms.
2. Nộ đầy: nút Đánh rực lên, cú kế tiếp là tuyệt kỹ, đánh xong vòng nộ về 0.
3. Chạm bằng hai ngón cùng lúc. Kéo ngón ra khỏi nút rồi thả. Có cuộc gọi hay thông báo cắt ngang. Nút không được kẹt.
4. Chụp ở 844x390, 667x375 và 390x844: không nút nào sát mép dưới 8 px, chồng nhau, hay đè lên bảng điểm và cần đi.
5. Che hết chữ, hỏi: còn nhận ra bốn kỹ năng không?
6. Quay trước và sau cùng chuỗi mười cú chạm, theo skill `inkica-quay-clip-choi-game`, gửi kèm số đo.
7. Đạt thì mới đem sang trò khác.

## Đã kiểm và chưa kiểm
- Bản mẫu: chạm giả lập trong Chrome, hai ngón cùng lúc nhận đủ, nhả ra không kẹt, nộ đầy thì cú Đánh kế tiếp thành tuyệt kỹ rồi vòng về 0, ba cỡ màn không chồng nút, khung chậm nhất sau chạm 17 ms. Chưa thử trên điện thoại thật, chưa gắn vào sân cầu lông.
- Hiệu ứng trong bản mẫu vẽ phẳng để xem nhịp và màu. Trong trò phải làm bằng vật 3D.
- Màu, góc và số ở bảng bố cục là đề xuất. Có cách đẹp hơn thì làm, miễn qua bảy bước kiểm.
