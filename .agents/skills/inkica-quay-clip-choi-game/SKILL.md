---
name: inkica-quay-clip-choi-game
description: "Dùng khi quay clip trò chơi trong văn phòng 3D (pickleball, cầu lông, bóng rổ, bi-a) hoặc khi clip bị chê cùi: trắng, đứng hình, giật, người nhỏ xíu, một góc máy."
---
# Quay clip chơi game cho ra phim

**Phương châm của chủ dự án (26/12/2026): phát triển liên tục, không ngừng, đột phá sáng tạo, không giới hạn.** Cách làm dưới đây là điểm xuất phát, không phải trần; các việc phải hỏi trước vẫn hỏi.

Một clip đạt: mở lên là đang chơi, thấy rõ mặt và cú đánh, đổi góc theo nhịp bóng, chậm lại đúng cú quyết định, có tiếng khớp, kết ở người ăn mừng. Một pha dài 8 tới 15 giây; phim highlight ghép nhiều pha thì 30 tới 60 giây.

## Chủ dự án muốn (26/12, 15:56 tới 16:01)
- "video sau này nó xuất Mp4. độ nét cao". Chỉ gửi mp4 H.264, từ 1920 px trở lên, không gửi webm.
- "Xuất lại cho tôi các video highlight trò chơi dài hơn và ở dạng MP4 cực nét."
- "Tất cả các animation hiệu ứng đẹp mắt của các trò chơi highlight quay phim hết cho tôi. Góc nhìn thứ nhất."
- 17:21: "video quay cuối cùng thì sẽ là video điện thoại, không có chơi máy tính nha, UI điện thoại nét. Và trước khi chơi các highlight thì sẽ quay cảnh quay điện ảnh của các sân. Đầu tiên quay hết tất cả các sân xong rồi mới vào chơi highlight."
- 17:22: sân nắng sáng, có robot Inkica ngồi ghế trọng tài.

Phim tổng có hai hồi. Hồi một: máy bay chậm qua từng sân, nắng sáng, có robot trọng tài, không có giao diện. Hồi hai: highlight từng trò trên giao diện điện thoại nằm ngang.

Vậy phim chính là **góc nhìn thứ nhất** (`quay-tay.mjs`, mặc định đã là góc này): thấy tay, vợt, nút, hiệu ứng. Cảnh từ bảy góc máy (`quay-tran.mjs`) chỉ để mở đầu, quay chậm cú quyết định và ăn mừng. Mỗi trò một phim, đủ mọi cú và mọi hiệu ứng của trò đó.

## Vì sao clip cũ cùi (đo ngày 26/12/2026)
| Bệnh | Số đo được | Gốc | Chữa |
|---|---|---|---|
| Mở đầu trắng rồi đen | Clip bóng rổ 60 giây: 15,9 giây trắng, 6,9 giây đen | `recordVideo` của Playwright ghi từ lúc mở trình duyệt, gồm cả lúc tải | Không dùng `recordVideo`. Chỉ lấy hình khi đã vào trận |
| Đứng hình, giật | 27 giây đứng hình; 13 tới 15 hình mới mỗi giây | Ghi theo giờ thật trong khi máy vẽ không kịp | Bước đồng hồ của trang bằng tay, mỗi bước chụp một hình |
| Người nhỏ xíu | Đối thủ bé và tối sau lưới, vợt bị cắt | Chỉ quay từ mắt người chơi | Bảy góc máy, người chính cao ít nhất 35% khung |
| Nhạt | Không đổi góc lần nào, hết pha thì đứng yên | Quay đại một đoạn | Chơi thử nhiều pha, chọn pha hay, dàn cảnh trước khi quay |

Xem `anh/clip-tot.mp4` (12 giây, làm bằng đúng kịch bản này) và tấm gom `anh/tam-gom-tot.jpg` để thấy một clip đạt trông ra sao.

## Làm nhanh
Chạy trong thư mục làm việc riêng, không phải thư mục mã đang chạy thật.
```
cd web && npx vite build --config vite.lab.config.ts && cd ..      # dựng trang thử 3D, khoảng 1 phút
export REPO=<kho mã>          # thư mục có web/
export PLAYWRIGHT=<thư mục>   # nơi có node_modules/playwright; để trống thì lấy app/test/integration
node scripts/quay-tran.mjs nhap --nhap          # bản nháp nhỏ, xem trước
node scripts/dung-phim.mjs nhap nhap.mp4 && node scripts/soi-phim.mjs nhap.mp4 nhap.jpg
node scripts/quay-tran.mjs phim                 # bản nét 1920x1080, 30 hình mỗi giây
node scripts/quay-tran.mjs phim-doc --doc       # bản dọc 9:16 cho điện thoại
node scripts/dung-phim.mjs phim phim.mp4 && node scripts/soi-phim.mjs phim.mp4 phim.jpg
```
- Máy có card hình thì để mặc định. Máy không có card thì đặt `SOFT=1`: 365 hình 1920x1080 mất 281 giây.
- `--hat=2`, `--hat=3`: ván khác. `--nguoi=a,b`: đổi hai người chơi.
- Cần `ffmpeg` và Chrome. Trình duyệt khác thì đặt `CHANNEL`.

## Bảy điều làm nên clip hay
1. **Đồng hồ bước tay.** Dừng vòng vẽ, thay `performance.now` và `Date.now` bằng giờ của phim, mỗi hình đi tới đúng 1/30 giây rồi chụp. Máy chậm tới đâu phim vẫn đủ hình. Bước mô phỏng luôn bằng nhau (1/120 giây); quay chậm là ít bước hơn mỗi hình, không phải bước ngắn hơn.
2. **Chọn pha trước khi quay.** Chép luật chơi ra một bản sao có bộ ngẫu nhiên riêng, chơi thử 2.500 pha, chấm điểm: 4 tới 9 cú, dài khoảng 8 giây, kết bằng cú mạnh từ trên cao và ăn điểm thật. Rồi cho ván thật chơi đúng pha đó.
3. **Mỗi cảnh một việc.** Toàn sân lúc giao, sau vai, cận người đỡ, cận cú dồn, cú quyết định quay chậm 0,25, bóng chạm sàn, mặt người thắng. Cắt ngay sau tiếng vợt chạm bóng. Mỗi cảnh ít nhất 1,3 giây.
4. **Người to** (cảnh từ góc máy ngoài; góc nhìn thứ nhất thì vợt, bóng và hiệu ứng phải rõ). Toàn cảnh ít nhất 35% khung, cận từ 60% trở lên. Kịch bản in ra số này cho từng cảnh; cảnh nào thấp thì kéo máy lại gần hoặc đổi ống kính.
5. **Máy quay ở cùng một phía sân.** Nhảy qua phía bên kia là người xem lạc hướng. Tránh phía có ghế trọng tài, cột, tường kính.
6. **Tiếng.** Tiếng vợt và tiếng nảy đặt đúng giây trò phát ra, to nhỏ theo lực. Không có nhạc thì đừng mượn nhạc có bản quyền.
7. **Kết bằng người.** Cận mặt ăn mừng 1,5 tới 2 giây rồi cắt. Không để hai người đứng yên.

## Quay cảnh có nút trên điện thoại
Clip khoe nút và hiệu ứng thì cần giao diện, và cần thấy ngón tay. `quay-tay.mjs` chạm thật vào nút, vẽ dấu ngón tay, và cho hiệu ứng CSS cùng `setTimeout` chạy theo giờ của phim:
```
node scripts/quay-tay.mjs tay --giay=20           # góc nhìn thứ nhất, 2110x974
node scripts/quay-tay.mjs tay --sau-lung --bam     # nhìn sau lưng; bấm dồn mười cái trước khi vào pha
```
Đã chạy với pickleball, cả hai góc nhìn, khổ điện thoại nằm ngang: thấy nút lún, ba nút đặc biệt hiện ra khi tới lượt, vòng canh nhịp khép lại. Trò khác thì sửa `GAME` và `NUT` (tên lớp của nút chính).
Clip trước sau của nút phải cùng khổ, cùng trò, cùng chuỗi chạm, đặt cạnh nhau.

## Đổi sang trò khác
Kịch bản viết cho pickleball. Sang cầu lông, bóng rổ, bi-a thì sửa năm chỗ, giữ nguyên phần còn lại:
1. `GAME`: mã của trò trong `hqLab.games`.
2. Chỗ đặt hai người và chỗ đứng của máy quay gốc: lấy từ tọa độ sân của trò đó.
3. Phần chọn pha: tên các trường của luật chơi (pickleball có `rally.stage`, `strokes`, `ball`, `call`). Trò không có luật chơi tách riêng thì chơi thử bằng cách bước nhanh cả cảnh với nhiều `--hat` rồi chọn.
4. Các góc máy: tính theo cỡ sân và chiều cao lưới, rổ, bàn.
5. Cú đáng quay chậm: cầu lông là cú đập trên cao và cầu cắm sàn; bóng rổ là bóng rời tay và bóng qua lưới, máy đặt dưới rổ nhìn lên; bi-a là bi cái chạm bi và bi rơi lỗ, máy đặt sát mặt bàn.

## Bẫy đã gặp
- Trang thử phải mở với `?grand=1&objects=1` và bật `hqLab.boss(true)`, không thì không có sân, không có trò.
- Người nằm ngoài khung của máy quay gốc thì app không vẽ, dù máy quay phim nhìn thấy. Dời máy quay gốc theo cảnh, trước lúc cắt nửa giây.
- Ghé sát từng người vài giây trước khi quay để khuôn mặt bản nét tải xong.
- Mới vào sân thì đối thủ là robot khởi động cùng. Chờ người được gọi tới và ván thật bắt đầu (`match.warm` hết) rồi mới quay.
- Lúc chờ vào trận thì chỉ bước mô phỏng, đừng vẽ hình: vẽ hết thì chờ rất lâu, tưởng là treo.
- Trên điện thoại app có bộ giữ nhịp riêng (`PhonePacer`) tự bước cảnh bằng giờ của nó. Để nó chạy cùng giờ phim thì thời gian nhảy lùi, máy quay quay tít, trang treo. `quay-tay.mjs` đã bỏ nó ra lúc quay.
- Máy lia theo bóng hay ra cảnh chỉ có lưới. Giữ máy vào một người.

## Trước khi gửi, bắt buộc
1. `node scripts/soi-phim.mjs clip.mp4 gom.jpg` phải đạt đủ bảy mục: khổ từ 720, dài 5 tới 60 giây, không đoạn trắng, không đoạn đen, không đứng hình, ít nhất 24 hình mới mỗi giây, ít nhất 3 lần đổi góc. Clip khoe nút thì thêm `--mot-goc`: không đòi đổi góc, các mục khác giữ nguyên.
2. Mở tấm gom ra nhìn. Tự hỏi: có thấy mặt không, có thấy cú đánh không, có cảnh nào không ai làm gì không? Có một câu "không" thì quay lại.
3. Gửi tệp mp4, không gửi webm thô. Ghi trận thật hay trận do máy tự chơi.

## Chưa kiểm
- Mới chạy thật với pickleball, trên máy mây vẽ bằng phần mềm. Chưa chạy trên Windows, chưa chạy với card hình, chưa quay cầu lông, bóng rổ, bi-a.
- Bảy góc máy là một gu, không phải giới hạn. Có góc hay hơn thì thay, miễn qua được máy chấm và mắt nhìn.
