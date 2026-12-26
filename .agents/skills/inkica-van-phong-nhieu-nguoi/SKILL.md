---
name: inkica-van-phong-nhieu-nguoi
description: "Dùng khi làm văn phòng 3D nhiều người thật cùng vào: tài khoản và hình người, đi chung, chat, mic, chơi game chung qua mạng, giấu độ trễ."
---
# Văn phòng 3D nhiều người

**Phương châm của chủ dự án (26/12/2026): phát triển liên tục, không ngừng, đột phá sáng tạo, không giới hạn.** Cách làm dưới đây là điểm xuất phát, không phải trần; các việc phải hỏi trước vẫn hỏi.

Kết quả cần có: hai người ở hai máy đứng cùng phòng, thấy nhau, nói chuyện bằng mic, ngồi cà phê và đánh hết một ván pickleball mà không ai thấy bóng nhảy.

Đọc theo việc:
- Trò chơi, độ trễ: `references/do-tre-va-tro-choi.md`
- Phòng, tài khoản, mic, khách ngoài: `references/phong-mic-va-khach.md`
- Mã mẫu chạy được và cách chạy: `mau/DOC-TRUOC.md`

Nếu chỉ có tệp này mà không có hai thư mục trên, các luật dưới đây vẫn đủ để làm đúng hướng.

## Bảy luật không được phá
1. **Khách ngoài không bao giờ có dòng nào trong bảng tài khoản nội bộ `mkt_users`.** Quyền `viewer` vẫn đọc được dữ liệu nội bộ (chỉ che email, số điện thoại). Khách có tên miền, bản dựng, bảng tài khoản và phòng riêng.
2. **Máy chủ phòng là một tiến trình riêng.** Không nối database, không nhận cookie của app, có trần bộ nhớ riêng. App chỉ ký vé: dùng một lần, sống 60 giây.
3. **Tiếng nói không đi qua app, không ghi âm.** Mic tắt sẵn, chỉ xin quyền khi người dùng bấm nút, lúc nào đang mở cũng phải nhìn thấy.
4. **Trò chơi gửi việc đã làm, không gửi hình.** Một cú đánh, một nước cờ, một cơ bi-a; mỗi máy tự vẽ. Đừng gửi vị trí bóng mỗi khung hình.
5. **Người thật không nằm trong `agentRuntimeMap`.** Đó là danh sách nhân sự AI, hơn 50 tệp dùng nó để giao việc, đi lại, nói. Lập danh sách người thật riêng rồi mở rộng `someone(id)` ở `store/boss.ts`.
6. **Mọi phần sau một công tắc mặc định tắt.** Tắt thì văn phòng chạy y như cũ, không mở kết nối nào, không tải thêm gói nào.
7. **Phòng hỏng thì chơi một mình vẫn được.** Mất mạng, máy chủ phòng chết hay đầy: văn phòng và trò với nhân sự AI chạy tiếp, báo một dòng.

## Kiến trúc
```
Trình duyệt ──đăng nhập, xin vé──> App
Trình duyệt ──vé, WebSocket──────> Máy chủ phòng: ai ở đâu, chữ, giữ ghế, điểm, lời bắt tay
Trình duyệt <──WebRTC thẳng──────> Trình duyệt: tiếng nói, cú đánh
```
Đường thẳng nối không được thì cú đánh đi qua máy chủ phòng, tiếng nói đi qua trạm TURN.

## Làm theo thứ tự này
1. Hai điện thoại thật, hai mạng khác nhau, một sân trống, bóng và hai người. Chưa đạt thì chưa làm gì khác.
2. Tài khoản, hình người, đi chung, chat chữ.
3. Mic.
4. Ngồi, cà phê, bắt tay, tham quan cùng nhau.
5. Trò theo lượt (cờ, ô ăn quan, phi tiêu, bi-a): dễ, độ trễ không ảnh hưởng.
6. Pickleball một đấu một, rồi đôi.
7. Trò chạm liên tục (khúc côn cầu, bi lắc): khó nhất, làm cuối.
8. Khách ngoài: chỉ khi chủ dự án đồng ý và luật sư đã xem.

## Giấu trễ khi đánh bóng, bản ngắn
- Hai máy có chung đồng hồ: hỏi máy chủ vài lần, lấy lần khứ hồi ngắn nhất.
- Người đánh gửi giờ chạm vợt, vị trí, vận tốc, độ xoáy của bóng. Chính máy người đánh cũng phải bay từ số đã làm tròn trong gói.
- Gọi `t` là số giây từ lúc chạm vợt, `L` là trễ một chiều, `r(t)` đi êm từ 0 lên 1 trong 0,4 giây:
  - máy người đánh vẽ bóng tại `t - L * r(t)`: bóng chậm lại một chút, nên tin đánh trả tới đúng lúc bóng chạm vợt đối thủ;
  - máy người đỡ vẽ bóng tại `t - L * (1 - r(t - L))`: bóng rời vợt đối thủ rồi đuổi kịp giờ thật trước khi tới tay.
- Máy chủ tính lại đường bay để xét: bóng có ở đó không, với tới không, quá nhanh không, đúng lượt không.
- Phát lại chậm và khựng lúc chạm chỉ là hình, không được làm chậm giờ thật của trận.

## Kết quả đo ngày 26/12/2026
Mô phỏng 1.989 cú đánh nối nhau từ luật thật của app. "Nhảy" là quãng bóng lệch trên màn người vừa đánh khi tin đánh trả tới.

| Đường nối | Trễ một chiều | Nhảy giữa / xấu nhất 5% | Không giấu trễ | Cú khó nhất còn |
|---|---|---|---|---|
| Thẳng, wifi trong nước | 20 ms | 7 / 14 cm | 20 / 44 cm | 0,48 giây |
| Qua Singapore | 55 ms | 7 / 15 cm | 38 / 90 cm | 0,45 giây |
| Thẳng, 4G xấu | 80 ms | 8 / 31 cm | 57 / 154 cm | 0,40 giây |
| Qua máy chủ ở Mỹ | 270 ms | 6 / 21 cm | 146 / 312 cm | 0,23 giây |

Trễ ở cột hai là số giả định đưa vào mô phỏng, chưa đo trên điện thoại. Qua Mỹ thì bóng phải đuổi nhanh gấp đôi: đừng để cú đánh đi đường đó.

Máy chủ phòng mẫu: 63 MB bộ nhớ với 100 người đi lại liên tục, 3 tới 4% một nhân, mỗi người nhận 2,2 KB một giây.

## Bẫy đã gặp
- Hai trình duyệt cùng mở lời bắt tay thì kẹt. Chỉ số lớn hơn được mở lời; lời tới xử lý từng cái một.
- Chrome không cho tiếng từ xa vào WebAudio nếu không có một thẻ `audio` giữ nó.
- Trang ở nền bị hãm đồng hồ: đừng đo tiếng hay nhịp bóng bằng `setTimeout` ngắn.
- App đang cấm mic bằng `Permissions-Policy` và chỉ cho `connect-src 'self'`. Quên mở thì nút mic im lặng không báo gì. Chỉ mở khi công tắc bật.
- Đừng xoay sân 180 độ để ai cũng thấy mình ở đầu gần: 955 trên 1.989 đường bay lệch, vì ghế và tường hai đầu không giống nhau. Giữ một hệ tọa độ, đổi máy quay và hướng nút.
- `Math.sin`, `Math.pow` có thể khác nhau ở số lẻ cuối giữa các trình duyệt. Trò dùng chúng thì gửi kèm kết quả. Bi-a chỉ dùng cộng trừ nhân chia và căn nên gửi cơ là đủ.
- Trò nào gieo `Math.random` thì xúc xắc phải do một bên gieo rồi gửi, hoặc dùng chung hạt giống.
- Vé dùng một lần: nối lại phải xin vé mới, đừng thử lại vé cũ.
- Nối thẳng làm lộ địa chỉ mạng của người này cho người kia. Nội bộ thì chấp nhận được; khách ngoài thì bắt buộc đi qua trạm (`iceTransportPolicy: 'relay'`).

## Nghiệm thu
Mỗi đợt phải có: hai thiết bị thật (một wifi, một 4G), một iPhone; phim quay cả hai màn cùng lúc; số khứ hồi, tỉ lệ nối thẳng, quãng bóng nhảy; thử rớt mạng giữa chừng; tắt công tắc rồi so với bản cũ. Hai cửa sổ trên một máy không tính là đã thử mạng.

## Chưa kiểm
iPhone và Safari, điện thoại thật, 4G thật, trạm TURN, tiếng vọng khi hai người ngồi cạnh nhau, đánh đôi bốn người thật, cầu lông (mã nằm ở nhánh khác). Nhịp bóng đo từ nhân sự AI đấu với nhau, không phải người thật.
