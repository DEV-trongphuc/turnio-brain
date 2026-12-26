# Cách làm bản đồ hàng chục nghìn sản phẩm: chạm, nổi khối, tua thời gian

Ghi 24/12/2026, 21:10 giờ VN, bởi luồng "Đột phá màn sản phẩm bán chạy". Đọc sau `../SKILL.md` (gu, chọn ý, quay phim cơ bản); tệp này chỉ ghi phần mới khi vật thể lên tới 100.000.

Tình trạng lúc ghi: chạy trên màn thật của app với dữ liệu thử, tới 93.280 mẫu và 1.100 shop. Chưa chạy với dữ liệu thật, điện thoại thật hay máy có card đồ họa.

## 1. Chọn tương tác

Mỗi tương tác trả lời đúng một câu hỏi, dùng lại đúng các vật thể đang nằm trên màn, không mở tab mới:

| Câu hỏi | Tương tác |
|---|---|
| Còn ai làm mẫu này? | Chạm một mẫu: mẫu cùng họa tiết sáng, phần khác mờ, đường nối bay sang shop khác, tên shop đổi thành số mẫu họ có |
| Kho này lớn lên thế nào? | Tua 36 tháng trong 14 giây, kéo được |
| Cái nào dễ bán? | Nổi khối: chiều cao là khả năng bán chạy |
| Hai shop khác nhau ở đâu? | Nhấc tên shop này thả lên shop kia |
| Chỗ nào còn trống? | Lưới họa tiết × món, chỉ khoanh nhiều nhất 3 ô |
| Tóm lại có gì? | Chuyện 30 giây: 5 cảnh, mỗi cảnh một câu có số |

- Tương tác bằng kéo thả luôn có thêm một nút làm cùng việc: người mới không biết là kéo được.
- Bảng và lưới thì nằm phẳng. Chỉ nổi khối khi chiều cao mang nghĩa.
- Nhìn bằng mắt ở mỗi cỡ: điện thoại nhấn giữ 380 ms thay cho rê chuột, câu giải thích nằm ở chân cửa sổ chứ không ở chân bản đồ (bản đồ có thể dài hơn màn hình).
- Tắt chuyển động: hiện thẳng trạng thái cuối, thời gian là thanh kéo.

## 2. Vẽ 100.000 vật thể

Một lần gọi vẽ cho tất cả (`drawArraysInstanced`), mỗi vật thể là một ô vuông có:

- `a_from`, `a_to` (x, y, cạnh): đổi cách xếp chỉ ghi lại `a_to`, card đồ họa tự nội suy bằng `u_t`. Lệch giờ theo số thứ tự để chúng bay lần lượt.
- `a_sense` (3 byte): chiều cao, trạng thái trước, trạng thái sau. Sáng, thường, mờ là 3 mức của một byte; chuyển bằng một vòng sóng lan từ chỗ chạm, tính trong shader.
- `a_day` (2 byte): ngày lên kệ. Tua thời gian chỉ là đổi một uniform `u_time`, không gửi lại dữ liệu.

```glsl
float order = 1.0 - float(gl_InstanceID) / u_n;                  // vật thể sau đi trễ hơn: LECH khoảng 0.35
float t = clamp(u_t * (1.0 + LECH) - order * LECH, 0.0, 1.0);
vec4 p = mix(a_from, a_to, t);                                   // x, y, cạnh, độ rõ
float away = distance(p.xy, u_wave.xy);                          // vòng sóng lan từ chỗ chạm
float state = mix(a_sense.y, a_sense.z, 1.0 - smoothstep(u_wave.z - u_soft, u_wave.z, away));
float age = u_time.x - a_day;                                    // âm: chưa lên kệ, vẽ nhỏ và nhạt
```

Nổi khối: vẽ ba lượt có chiều sâu (mặt đất, bốn vách, mặt trên) bằng cùng dữ liệu, bật khử răng cưa 4 lần chỉ trong lúc nổi. JS mỗi khung hình: trung vị 0,4 đến 0,7 ms ở 93.280 mẫu. Phần của card đồ họa chưa đo.

Phép chiếu viết hai lần, một trong shader, một bằng JS cùng công thức. Bản JS dùng để: đặt tên shop (chữ HTML), vẽ đường nối (canvas 2D nằm trên), tìm vật thể dưới chuột. Lệch một dấu là tên trôi khỏi đảo, nên có bài kiểm chiếu tới rồi chiếu ngược phải ra điểm cũ.

Xoay làm một phần bản đồ ra ngoài khung: sau mỗi lần xoay, tính lại khoảng cách camera từ các điểm ngoài cùng (khoảng 64 điểm là đủ, không cần cả 100.000).

## 3. Xếp hàng nghìn shop vào một khung

Xếp xoắn ốc hoặc đẩy nhau ra đều chậm và để chỗ trống lớn (200 shop: 718 ms). Cách dùng ở đây: lưới điểm mà mỗi điểm nhớ khoảng trống quanh nó.

1. Chia khung thành khoảng 24.000 điểm. Mỗi điểm nhớ bán kính lớn nhất đặt được ở đó.
2. Shop lớn trước: lấy điểm gần tâm nhất còn đủ chỗ, đặt, rồi chỉ cập nhật các điểm quanh đó.
3. Không đủ chỗ thì giảm mọi bán kính 3% và làm lại. Bắt đầu từ cỡ phủ 70% khung.

1.100 shop: 92 ms, một lần khi đổi cách bày. Từ 35 shop trở lên mới dùng cách này; ít hơn thì mỗi đảo có tên riêng.

Khi quá đông để ghi tên: chỉ ghi 5 shop lớn nhất, đảo dưới chuột, và đảo đủ rộng sau khi phóng to. Bấm một đảo là bay tới, bấm lần nữa mới mở sản phẩm. Hạt dưới 5 px thì chọn ảnh lớn nhất ở gần chuột thay vì hạt nằm đúng dưới chuột.

## 4. Số không được đánh lừa

- Shop đăng lại cả kho trong một ngày: từ 30 mẫu và từ 40% số mẫu có ngày rơi vào một ngày thì các mẫu đó không tính vào tháng nào, và màn hình ghi số mẫu bị để ngoài.
- Shop chỉ đọc được phần hàng mới: biểu đồ tháng luôn dựng đứng ở cuối. Hơn 20% hàng của ba tháng cuối đến từ shop không có mẫu nào trong nửa năm đầu thì nói thẳng là chưa so được các tháng.
- So "bán gấp mấy lần" với mức bán của chính shop đó, bỏ shop tốt nhất ra rồi mới nói chắc hay không.
- Số ít thì không nói số lần. Ngưỡng ghi hết ở một chỗ để sau này chỉnh.
- Thiếu dữ liệu cho một cảnh của câu chuyện thì bỏ cảnh đó, không viết câu chung chung.

## 5. Chạy màn thật trên dữ liệu thử

1. Đọc `import` để chép đúng các tệp màn cần (khoảng 110 tệp), không chép cả kho.
2. esbuild gói màn thật; phần không cần (3D, hồ sơ chủ đề) thay bằng thành phần rỗng.
3. Dữ liệu thử đi qua đúng khuôn gói của máy chủ và dùng đúng công thức xếp hạng của app, hạt giống cố định.
4. Có ít nhất bốn cỡ kho: nhỏ đẹp, 240 shop, cỡ trần, và **đúng tình trạng lúc mới bật** (20 shop có thứ tự bán, 500 shop chỉ có 100 mẫu mới nhất). Cỡ cuối lộ ra nhiều nhất.
5. Thử đúng bề rộng thật của app: 1280 px trừ thanh bên còn khoảng 1.016 px; máy tính bảng dọc còn 684 px và là cảm ứng.
6. Chụp từng bước, ghép thành tấm lớn, nhìn hết một lượt.

Công cụ (`../scripts/ban-do-lon/`, cần playwright và esbuild, đã chạy thử cả hai):

- `kiem-shader.mjs <tệp vẽ.ts>`: biên dịch shader trong Chrome thật.
- `chup-tung-buoc.mjs <tên> <rộng> <cao> bam="Theo shop" cho=2400 re=0.5,0.45 chup=a`: bấm, rê, nhấn giữ rồi chụp.

## 6. Kiểm shader

tsc, build và kiểm thử Node đều không thấy lỗi nằm trong chuỗi GLSL. Đặt tên biến là `patch` làm cả bản đồ biến mất trong Chrome mà mọi bài kiểm vẫn xanh. Hai lớp chặn:

- Bài kiểm Node đọc shader, dò mọi từ dành riêng của GLSL ES 3.00 (`patch`, `sample`, `filter`, `input`, `output`, `common`, `active`...).
- Biên dịch một lần bằng Chrome thật trước khi giao.

Khi không vẽ được, màn hình phải nói ra và ghi lỗi của trình biên dịch, đừng `return null`.

## 7. Bẫy đã gặp

- Phần tử nằm trên canvas (thẻ, tên) nuốt sự kiện chuột: đang rê thì ánh sáng tắt. Đặt `pointer-events: none` cho thứ không bấm.
- `useEffect` trả về Promise (ví dụ trả thẳng kết quả `scrollIntoView`) làm React sập lúc dọn.
- Nút chỉ hiện ở một cách bày mà trạng thái giữ sang cách bày khác: người dùng không tắt được nữa. Thử mọi cặp trạng thái và cách bày.
- Nút nổi và nút zoom đè nhau ở 684 px: cho chung một khung biết xuống dòng, dùng `@container` thay vì `@media`.
- Hạ khối xuống phải bay về đúng camera trước lúc nổi, đừng tính lại bằng công thức khác.
- Quay phim bằng đồng hồ giả: hoạt ảnh CSS không theo đồng hồ đó, phải tự đặt `currentTime` cho từng cái trong `document.getAnimations()`.
- Hai luồng sửa cùng tệp: trước khi giao phải xem lại giờ sửa trên máy. Lần này bản nền đổi hai lần trong một giờ; ghép ba phía bằng `git merge-file` rồi chạy lại mọi tương tác, vì hai lỗi chỉ lộ ra sau khi ghép.
