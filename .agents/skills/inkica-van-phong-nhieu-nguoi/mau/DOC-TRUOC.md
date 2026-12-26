# Mã mẫu, chạy được

Mẫu để chép ý và chép hàm, chưa phải mã đưa lên web. Cần Node 22 trở lên.

```bash
cd mau && npm ci
# Luật sân lấy từ chính app, không chép tay (GOC là thư mục mã app):
npx -p typescript@5 tsc --outDir court --module esnext --target es2022 --moduleResolution bundler --skipLibCheck $GOC/app/src/shared/court/*.ts
node try-ball.mjs     # giấu trễ bóng, trọng tài, hai máy có trùng nhau không
node try-room.mjs     # vé vào phòng, hai vòng tách nhau, vị trí, lời bắt tay
node load.mjs         # bộ nhớ và CPU với 20, 60, 100 người
PLAYWRIGHT=<đường tới playwright> node try-voice.mjs   # ba trang Chrome nói chuyện bằng mic giả
node flight.mjs       # đo nhịp bóng, chừng 100 giây
```

| Tệp | Dùng cho |
|---|---|
| `ball-link.mjs` | gói cú đánh 52 byte, đường bay tính sẵn, giấu trễ `ballTime`, đồng hồ chung `offsetOf`, trọng tài `refuse` |
| `places.mjs` | gói vị trí 11 byte một người, vẽ mượt `smoothAt` |
| `room-server.mjs` | máy chủ phòng: vé, phòng, vị trí, chữ, lời bắt tay, chuyển cú đánh |
| `voice.mjs` | lớp `Circle`: nối thẳng, mic, xa nhỏ gần to, tắt tiếng một người, kênh `ball` |

Mẫu còn thiếu, bản thật phải có:
- Lời mời và lời nhận trước khi vào trận (mẫu cho mở trận ngay).
- Điểm số do máy chủ giữ. Mẫu cho cú số 1 mở lại pha bóng mà không hỏi ai.
- Sân đặt tại gốc phòng; bản thật phải trừ vị trí sân.
- Rớt mạng thì vào lại đúng chỗ, đúng trận. Vé dùng một lần nên mỗi lần nối lại phải xin vé mới.
