---
name: inkica-tuong-tac-gay-choang
description: "Dùng khi muốn một màn web tạo cảm giác choáng ngợp: bản đồ chấm bay, đường nối sáng lên, tua thời gian, vẽ hàng chục nghìn điểm mượt, làm bản chạy thử và quay phim khoe."
---
# Làm tương tác khiến người xem há hốc

**Phương châm của chủ dự án (26/12/2026): phát triển liên tục, không ngừng, đột phá sáng tạo, không giới hạn.** Cách làm dưới đây là điểm xuất phát, không phải trần; các việc phải hỏi trước vẫn hỏi.

Đúc từ sáu tương tác làm ngày 24/12/2026 cho INKICA (dòng sóng mùa, vòng năm từ khóa, dây việc, sóng tin, mưa hàng mới, đường săn tin). Lúc ghi, cả sáu mới chạy với dữ liệu thử, chưa thử trên điện thoại thật.

## 1. Gu cần nhắm tới

Người dùng khen "rất wow" hai chỗ: bản đồ sản phẩm gom theo shop và bản đồ liên hệ. Điểm chung mình rút ra:

- Vật thể giữ nguyên danh tính khi đổi cách xếp. Cùng một chấm bay từ bản đồ sang hàng, mắt theo được.
- Chạm vào một thứ thì những gì thuộc về nó sáng lên, phần còn lại mờ đi (không biến mất).
- Một câu đầu khối đã nói xong điều quan trọng, chuyển động chỉ chứng minh câu đó.

## 2. Từ dữ liệu ra ý

1. Đọc app đang có gì trước. Tìm trong `web/src/components` và đọc chú thích đầu tệp. Người dùng từng nhắc vì đề xuất thứ đã có.
2. Mở kiểu dữ liệu của API (`web/src/lib/*.ts`), tìm trường đã có mà màn hình chưa kể. Sáu ý đều bắt đầu từ đó:

| Trường có sẵn | Câu hỏi nó trả lời | Hình |
|---|---|---|
| `curve` của chỉ số trend | Tuần nào chủ đề nào lên đầu? | Dòng sóng, đổi hạng khi kéo |
| cột `peak_months` của từ khóa | Từ nào vào mùa tháng nào? | Vòng 12 tháng |
| ngày và người làm của việc | Ai bị dồn việc? | Dây nối việc với người |
| `arrivals` (nước, phút) của tin | Tin sang nước nào nhanh nhất? | Chấm bay qua bản đồ |
| `day`, `source` của kho sản phẩm | Shop nào lên hàng bất thường? | Mưa rơi vào ngày, rồi về shop |
| `steps[].stance` của cuộc săn | Dấu hiệu nào sống sót? | Đường lên xuống theo câu trả lời |

3. Viết câu trả lời trước khi vẽ, ví dụ "Tin từ Mỹ tới Anh nhanh nhất: một nửa trong 29 phút". Không viết được câu đó thì ý chưa có gì để kể.
4. Chọn chuyển động trùng với nghĩa: thời gian thì chạy, lan thì bay, lên kệ thì rơi, bằng chứng thì nâng lên hoặc kéo xuống.

## 3. Giữ hay bỏ một ý

Giữ khi đạt đủ:

- 3 giây đầu hiểu điều chính, kể cả khi hình đứng yên.
- Trả lời một câu hỏi dẫn tới việc làm được, nhanh hơn bảng hoặc danh sách.
- Dùng dữ liệu thật app đã có; thiếu thì nói thiếu ngay dưới hình.
- Có đường vào chi tiết: bấm chấm mở đúng tin hay sản phẩm.
- Dùng được bằng ngón tay ở 390 px và có bản đứng yên cho người tắt chuyển động.

Bỏ khi chỉ đẹp, khi trùng màn đã có, khi cần số chưa có thật, hoặc khi luồng khác đang làm màn đó.

Số liệu phải thành thật:

- Đặt ngưỡng tối thiểu. Dưới 3 tin thì nước đó không vào bảng; shop dưới 10 mẫu một tuần không gọi là dồn dập.
- Dùng số giữa thay cho trung bình khi đuôi dài.
- Hai nước cùng một phút thì không nói tin bắt đầu ở đâu.
- Cuộc săn còn đang hỏi thì đường dừng ở câu trả lời cuối, phần sau chỉ là nét chấm.
- Ghi dưới hình cách tính và số mục không có dữ liệu.

## 4. Chọn cách vẽ

- Dưới khoảng 100 đường: SVG. Đổi thẳng thuộc tính trong `requestAnimationFrame`, không cho React dựng lại mỗi khung.
- Vài trăm chấm: canvas 2D.
- Vài nghìn tới vài chục nghìn chấm: WebGL 2, `gl.POINTS`. Dùng `ma-mau/dotPainter.ts`: mỗi chấm có điểm đi `a`, điểm đến `b`, chỗ ở cách xếp thứ hai `c`, giờ đi và giờ tới. Card đồ họa tự tính vị trí, mỗi khung chỉ đổi vài số.

```ts
const painter = new DotPainter(canvas);          // không có WebGL 2 thì tự vẽ bằng canvas 2D
painter.resize(W, H);
painter.set({ n, a, b, c, when, tone, inOrder: true });
painter.draw({ now, gather, size: [4, 4], lift: 0.22, glow: 0.05, tail: 0.012 });
painter.light(mask);                              // 1: sáng, 0: mờ; null: sáng hết
const i = dotAt(dots, look, x, y, 11, mask);      // chấm dưới ngón tay
```

Đồng hồ chạy riêng, trang chỉ nghe khoảng 10 lần mỗi giây để đổi chữ:

```ts
useEffect(() => {
  if (!playing) return undefined;
  let frame = 0; let before = performance.now(); let told = 0;
  const run = (now: number) => {
    const next = Math.min(1, look.current.now + (now - before) / PLAY_MS);
    before = now;
    look.current = { ...look.current, now: next };
    painter.current?.draw(look.current);
    if (now - told > 100 || next === 1) { told = now; setAt(next); }
    if (next === 1) setPlaying(false); else frame = requestAnimationFrame(run);
  };
  frame = requestAnimationFrame(run);
  return () => cancelAnimationFrame(frame);
}, [playing]);
```

Vẽ xong thì dừng hẳn vòng lặp. Tự chạy một lần khi cuộn tới (`IntersectionObserver`), sau đó để người dùng bấm.

### Giữ mượt

- Xếp chấm theo giờ tới, tìm nhị phân, chỉ vẽ đuôi cho chấm đang bay. Bản đầu vẽ đuôi cho tất cả: khoảng 56.000 chấm có trung vị 50 ms mỗi khung. Sau khi sửa còn 16,7 đến 33,4 ms.
- Đo trong Chrome không có card đồ họa: 28.000 chấm giữ khoảng 60 hình mỗi giây (cuối phim p95 33 ms), 56.000 chấm còn khoảng 30 ở đoạn cuối. Máy có card đồ họa chưa đo.
- Giới hạn độ nét ở 2 lần điểm ảnh, cạnh dài không quá 4.096.
- Rê chuột qua nhiều ô thì chờ 160 ms rồi mới hỏi máy chủ lấy ảnh.
- Phần nặng tải sau, khi mở tab hoặc khi cuộn tới gần (trong INKICA là `tabPart` và `Near`).

## 5. Khớp với app

Tên thành phần dưới đây là của INKICA Marketing; app khác thì tìm bộ khung tương đương.

- Dùng lại `PanelHeader`, `SegmentedTabs`, `ModernDropdown`, `IconButton`, `Flag`, `useElementWidth`, `reducedMotion`, `pick(vi, en)`.
- Tab, bộ lọc và nút nằm một hàng. Không viết "đối thủ", dùng "Shop".
- Giảm chuyển động: hiện thẳng kết quả cuối. Bàn phím: `role="slider"`, mũi tên trái phải.
- Điện thoại có bố cục riêng: đổi chiều cao, dùng mã nước, tên nằm trên hàng.

## 6. Bản chạy thử và phim

1. Chỉ đọc kho của người dùng. Chép các tệp cần vào thư mục tạm, tạo git ở đó để lấy bản vá.
2. Trang thử nhập đúng các thành phần thật, chỉ dữ liệu là giả. Dữ liệu giả sinh từ một hạt giống cố định, số lượng bằng hoặc hơn thực tế. Ghi "số liệu là dữ liệu thử" ngay trên trang và nói lại khi báo cáo.
3. Gộp thành một tệp HTML mở được ngay: Vite với `assetsInlineLimit` lớn, `cssCodeSplit: false`, `format: 'iife'`, `inlineDynamicImports: true`, rồi đặt JS và CSS thẳng vào trang (đổi `</script` trong JS thành `<\/script`).
4. Chụp ảnh giữa chuyển động và lúc kết thúc, ở 1280 và 390 px, rồi nhìn bằng mắt. Lỗi bố cục hầu hết lộ ra ở bước này.
5. `scripts/do-khung-hinh.cjs` lấy trung vị và p95, ở máy thường và ở CPU giả lập chậm 4 lần. Đo một mình, không chạy cùng việc nặng khác.
6. `scripts/quay-phim.cjs` dừng đồng hồ trang, tiến từng 33 ms và chụp từng khung, nên phim mượt dù máy chậm. Vì vậy phim không chứng minh được tốc độ; tốc độ phải lấy từ bước 5.
7. Trích sáu khung mỗi phim thành một tấm để xem lại trước khi gửi.
8. Mỗi tương tác một bản vá. Áp thử lần lượt trên bản sạch rồi so lại với bản làm việc.

```bash
node scripts/do-khung-hinh.cjs thu.html
node scripts/quay-phim.cjs thu.html ra.mp4 kich-ban.cjs --phone
```
Kịch bản quay: `module.exports = async ({ wait, to, press }) => { await wait(3); await press('text=Theo shop'); await wait(2); };`
Cần `playwright`, Chrome và `ffmpeg`.

## 7. Bẫy đã gặp

- Tên biến trong shader trùng từ dành riêng của GLSL ES 3.00 (đã gặp `patch`) làm cả bản đồ biến mất, `tsc` không báo. Luôn mở màn bằng Chrome thật.
- Mất ngữ cảnh WebGL: nghe `webglcontextlost`, dựng lại khi `webglcontextrestored`. Thử cả đường lùi 2D bằng cách chặn `getContext('webgl2')`.
- `appendChild` để đổi thứ tự SVG làm hoạt ảnh CSS chạy lại. Gỡ class hoạt ảnh sau lần đầu.
- Câu tóm tắt đổi số dòng làm hình nhảy dưới ngón tay. Giữ chiều cao tối thiểu, đồng hồ không xuống dòng.
- Số trong câu lệch số trong hình khi đang kéo. Cả hai phải làm tròn theo cùng một mốc.
- `requestAnimationFrame` có thể đưa mốc giờ sớm hơn lúc bắt đầu, làm bề rộng âm. Chặn ở 0.
- Khối tới muộn đẩy danh sách bên dưới. Giữ chỗ trước, chỉ thu lại khi biết là không có gì.
- Playwright: phải `clock.pauseAt` sau khi `clock.install`, nếu không đồng hồ vẫn tự chạy.
- Phim khác cỡ phải đưa về một cỡ trước khi nối.
- Kho chép thiếu tệp sinh nhiều lỗi kiểu giả. Chỉ lọc lỗi của tệp mình sửa và nói rõ là chưa kiểm cả kho.
- Tệp trên ổ chung có thể lệch byte so với bản gốc. So luồng hình bằng MD5 thay vì so cả tệp.

## 8. Lúc giao

Mở đầu bằng thứ người dùng xem được, mỗi tương tác một câu về điều nó giúp thấy. Nói rõ dữ liệu thử, đã lên app hay chưa, chưa thử gì. Với luồng ghép: thứ tự bản vá, tệp bị đụng, có cần đổi máy chủ hay không, phần tải thêm.

## 9. Thử bằng dữ liệu thật trước khi giao

Dữ liệu thử luôn quá đẹp. Khi chạy 2.092 nguồn RSS và 182 shop thật, sáu chỗ hỏng lộ ra:

1. Shop đổi ngày đăng của cả kho trong một ngày. Nếu tin ngay thì shop đó "lên hàng dồn dập". Cách xử lý: từ 30 mẫu và từ 70% số mẫu của tuần rơi vào một ngày thì ghi "đăng một lượt", không xếp hạng.
2. Nhịp nền gần bằng 0 cho ra hệ số vô lý (85 lần). Chỉ ghi số lần khi 23 ngày trước có từ 5 mẫu, còn lại ghi "vừa trở lại".
3. Chưa thấy hàng cũ hơn 30 ngày thì chưa biết nhịp, ghi "chưa rõ nhịp".
4. Ít tin mà vẫn kết luận "nước nhanh nhất". Chỉ gọi tên khi nước đứng đầu có từ 8 tin và có ít nhất 3 nước đủ 8 tin. Câu tiêu đề không được trái với danh sách bên cạnh.
5. Nước không có hình cờ làm lệch cột: giữ chỗ cố định cho cờ.
6. Mở chế độ theo shop rơi vào ngày trống: chọn sẵn ngày gần nhất có hàng.

RSS thật: khoảng 1% bài có giờ thiếu múi giờ hoặc không đọc được, một số bài ghi giờ ở tương lai. Bỏ những bài đó, đừng đoán giờ.
Quay phim khi ảnh lấy từ mạng: đồng hồ trang đứng yên nên phải chờ ảnh tải thật. Trong kịch bản của `scripts/quay-phim.cjs` gọi `await images()` sau mỗi bước làm hiện ảnh mới.

## 10. Khi vật thể lên tới hàng chục nghìn

Đọc `references/ban-do-lon.md`: vẽ 100.000 vật thể bằng một lần gọi, xếp hàng nghìn shop trong 0,1 giây, chặn số đánh lừa, chạy màn thật trên dữ liệu thử, kiểm shader bằng Chrome thật (`scripts/ban-do-lon/kiem-shader.mjs`). Lỗi trong chuỗi GLSL không bị tsc hay build bắt, nên bước kiểm shader là bắt buộc.

## 11. Bốn thao tác tay dùng chung cho cả app

Thẻ nở thành màn, khay chứa, nhấn giữ để ngó, kéo sợi chỉ nối hai thứ. Một bộ nghe con trỏ cho cả app, đừng viết riêng từng màn; mỗi món chỉ cần một dấu `data-*`, bản đồ canvas thì khai danh sách món trong vùng.

- Giữ 260 ms (chuột) hoặc 330 ms (ngón tay) là ngó. Nhúc nhích quá 7 tới 10 px trước đó là kéo hoặc cuộn. Ngón tay kéo trên danh sách luôn là cuộn.
- Tay đang giữ món thì chặn `touchmove` ở cửa sổ, pha capture, không thì trang vuốt sang tab khác.
- Nhả tay phải nuốt cú click theo sau và gỡ trạng thái "đang nhấn", không thì thẻ mờ mãi.
- `element.animate()` không hiểu `var(...)`: đọc giá trị thật trước. Lỗi này từng làm cả trang đổ.
- Kéo theo tay: đi đúng theo ngón, thả ra đi tiếp theo đà; quay tay lại là hủy. Ném nhanh chỉ tính khi đã đi ít nhất 62% quãng đường.
- Quẹt không được dùng để duyệt, xóa hay gửi. Việc có hậu quả luôn là nút.
- Bài kiểm tự bấm phải thử thả ở chỗ bị che và giữ ở mép màn hình.
