# Độ trễ và từng trò

## Nhịp bóng pickleball
Đo 40 trận mỗi kiểu bằng luật thật `app/src/shared/court`, nhân sự AI đấu nhau. "Kỹ năng" từ 0 tới 1.

| Kiểu | Khoảng giữa hai lần chạm vợt, trung vị | Nhanh nhất 5% | Cú còn từ 0,5 giây khi trễ 0 / 50 / 100 / 150 ms |
|---|---|---|---|
| Đơn, kỹ năng 0,6 | 1,15 tới 1,32 giây | 0,49 tới 0,52 giây | 94 / 89 / 86 / 83% |
| Đơn, kỹ năng 0,9 | như trên | như trên | 97 / 95 / 94 / 91% |
| Đôi, kỹ năng 0,6 | như trên | 0,38 tới 0,46 giây | 88 / 80 / 77 / 72% |
| Đôi, kỹ năng 0,9 | như trên | như trên | 85 / 81 / 80 / 75% |

Vô lê trên lưới là chỗ khó, sau khi bóng nảy thì gần như luôn còn từ 1 giây. Vì vậy làm đơn trước, đôi sau.

Ngưỡng nên dùng: khứ hồi dưới 120 ms thì mời chơi; 120 tới 200 ms thì báo "mạng hơi chậm"; trên 200 ms thì gợi ý trò theo lượt. Đây là đề xuất, chỉnh lại sau khi thử người thật.

## Sửa pickleball để người thật đứng ở đầu nào cũng được
Hiện chỉ người số 0 là người thật, đứng phía z dương (`boss`, `strike`, `bossAt`, `yours`, `lead`, `goal`, `mark` đều nhắm số 0).
1. Trong `rally.ts`, đổi cờ một người thành danh sách ghế do người điều khiển, mặc định `[0]`. Bài kiểm cũ phải đạt nguyên.
2. Mỗi máy chỉ điều khiển ghế của mình. Ghế người thật khác nhận cú đánh từ mạng, ghế AI do máy chủ trận (người mời) tính rồi gửi.
3. Máy quay, hướng cần, vòng ngắm tính theo đầu sân của ghế mình. Không xoay thế giới.
4. `pace` và khựng khung trong `courtGame.ts`: khi chơi mạng chỉ đổi hình, không đổi đồng hồ trận.
5. Lỗi, ra ngoài, điểm: máy chủ phòng chạy cùng luật và là bên quyết. Hai máy hiện ngay lời đoán của mình, sai thì sửa êm.
6. Gói cú đánh gửi ba lần cách nhau 15 ms trên kênh không gửi lại. Mất cả ba thì máy chủ báo pha bóng đánh lại, không trừ điểm.

## Bốn cách, chọn theo trò
| Cách | Trò | Gửi gì |
|---|---|---|
| A. Theo lượt | cờ vua, ô ăn quan, phi tiêu, bi sắt, ném mũ, bóng rổ thi ném | `act(side, order)` kèm số thứ tự; bên đánh gửi kèm kết quả; ai lệch thì nhận `keep()` rồi `resume()` |
| B. Đánh qua lưới | pickleball, bóng bàn, cầu lông | cú đánh và giấu trễ như trên |
| C. Đẩy một cái rồi xem | bi-a, bowling | bi-a gửi cơ; bowling gửi kết quả và các khung vị trí của người ném |
| D. Chạm liên tục | khúc côn cầu bàn, bi lắc | bên có bóng ở nửa sân mình thì giữ bóng, gửi 30 lần một giây; qua giữa sân thì đổi chủ |
| E. Mỗi người một phần | đua xe, máy nhảy, hứng cuộn chỉ, gắp thú bông | trạng thái của mình 10 lần một giây, không chờ nhau |

Các trò trong khung `TableGame<Order>` (`three/districts/play/types.ts`) đã có `act(side, order)` không phân biệt người hay máy, có `keep`, `resume` và chỗ đưa xúc xắc vào: viết một lớp nối mạng chung, đừng sửa từng trò.

Pickleball, bi-a, bowling là lớp riêng, cần lớp nối riêng.

## Người rớt mạng
Giữ ghế 20 giây, nhân sự AI đánh thay, quay lại thì nhận ghế. Quá 20 giây thì hỏi người còn lại: chơi tiếp với AI hay nghỉ. Trận dở không tính vào thành tích.
