---
name: inkica-mieng-theu-va-logo
description: "Dùng khi màn hình toàn chữ hoặc icon nét đơn điệu và cần icon miếng thêu phong cách INKICA, hoặc khi danh sách nguồn cần logo thật thay cho chữ cái."
---
# Vẽ miếng thêu cho giao diện và gom logo thật

**Phương châm của chủ dự án (26/12/2026): phát triển liên tục, không ngừng, đột phá sáng tạo, không giới hạn.** Cách làm dưới đây là điểm xuất phát, không phải trần; các việc phải hỏi trước vẫn hỏi.

Ghi 24/12/2026 từ lần làm 101 miếng thêu và 42 logo.

Mã kèm theo trong `ma-mau/`: `ui-drawings.mjs` (101 bản vẽ), `ui-art.mjs` (dựng, `check`, bảng xem `sheet`), `PatchIcon.tsx`. `ui-art.mjs` cần `build.mjs` và `drawings.mjs` có sẵn trong `scripts/patches/` của kho INKICA-MARKETING; kho khác thì chỉ dùng được bản vẽ và cách vẽ.

## Lời người dùng cần giữ
- Icon thêu đa dạng nhưng dùng hợp lý, không nhồi nhét.
- Tất cả nguồn (nền tảng, AI, trang web) đều dùng logo thật của họ, không để chữ.

## Trình tự
1. **Xem kho có sẵn trước.** Repo INKICA-MARKETING: `scripts/patches/drawings.mjs` (bản vẽ), `build.mjs` (dựng), `web/src/components/sky/patchArt.ts` (kết quả). Chủ đề trend đã có kho riêng 474 miếng: không vẽ lại. PatchIcon chỉ cho khái niệm cố định của giao diện: màn, khả năng, bước, trạng thái, loại.
2. **Rà chỗ cần trong mã:** tìm `lucide-react`, `EmptyState`, danh sách toàn chữ. Lập bảng tệp nào, thay gì, miếng nào.
3. **Vẽ nhóm nhỏ trước** (9 miếng), chụp, nhìn, chốt kiểu, giao ngay. Rồi mới vẽ cả loạt.
4. **Dựng thử từng miếng**, in tên miếng lỗi, đừng để một miếng hỏng làm dừng cả loạt.
5. **Chụp bảng tổng hợp** ở 92, 40, 24, 20, 16 px và một bản phóng 320 px. Xem bằng mắt, sửa miếng khó nhận ra.
6. **Dựng màn minh họa** có menu, thẻ, bước, trạng thái trống để xem khi đứng cạnh chữ. Ghi rõ dữ liệu thử.
7. **Kiểm thành phần thật:** tsc strict, rồi vẽ đủ bộ trong React và đếm số miếng hiện ra.
8. **Giao kèm quy tắc dùng và bảng chỗ gắn.** Nói rõ đã gắn vào app hay chưa.

## Cách vẽ một miếng
Ô 100 x 100, mảnh đầu nằm dưới cùng. Mỗi mảnh: `[màu, hướng chỉ theo độ, đường SVG, thêm]`. `thêm`: `wide` (nét dày), `grow` (nới viền), `inside` (cắt trong hình khác), `radial` (chỉ tỏa từ tâm), `spin` (xoay).

```js
// Phong bì: ba mảnh, chỉ ngang.
mail: [
  ['#d7e8ff', 0, rr(5, 19, 90, 62, 9)],
  ['#7fb0ff', 0, 'M9 78L38 52M91 78L62 52', wide(4.4)],
  ['#3a57f5', 0, 'M5 28A9 9 0 0 1 14 19H86A9 9 0 0 1 95 28L50 60Z'],
],
```

- Tự dựng: nền vải kem, viền chỉ quấn quanh hình, vân chỉ theo hướng của từng mảnh, bóng nhẹ dưới mỗi mảnh.
- Đổi hướng chỉ giữa hai mảnh kề nhau thì khối tách ra rõ. Vật tròn dùng `radial`.
- Tối đa 11 mảnh sau khi gộp. Mảnh cùng màu, cùng hướng, không đè nhau tự gộp làm một.

### Rõ ở cỡ nhỏ
- Một hình chính chiếm khoảng 80 ô, 3 đến 6 mảnh, tương phản mạnh. Nét mảnh nhất khoảng 4; mỏng hơn sẽ mất ở 24 px.
- Từ 28 px trở lên mới vẽ vân chỉ và bóng. Dưới đó bỏ đi và làm viền dày thêm 1,6.
- Phải đoán được là gì khi che tên. Lần này sửa: túi tote giống ổ khóa, nút phát giống logo YouTube, bông vải giống que kem, máy khâu, con dấu, kim chỉ.

### Bảng màu đã dùng
Xanh `#3a57f5` `#1b56dd` `#7fb0ff` `#d7e8ff`, lục `#1fae78` `#078a62`, vàng cam `#ffbe2e` `#ff9f1c`, đỏ `#e23b4e`, hồng `#e24a9d`, tím `#5b2bc4`, tối `#27203f`, xám `#8d9fc2` `#a9bbdc`, vải `#fffaf0`. Viền mặc định là xanh thương hiệu, lấy từ màu chữ của thẻ cha.

## Giữ nhẹ
- SVG thuần, không WebGL cho từng icon. Hoa văn chỉ và bộ lọc bóng chỉ đặt trong trang một lần.
- Tách hai tệp: nhóm menu, trạng thái, mức chắc nằm trong lần mở đầu (23 miếng, nén 16 KB); phần còn lại (87 miếng, nén 53 KB) tải bằng `import()` khi có miếng đầu tiên cần. Trong lúc chờ giữ ô trống đúng cỡ để chữ không nhảy.

```tsx
<span className="text-[#1E40FF]"><PatchIcon name="ai_edit" size={44} /></span>
```

## Dùng đúng chỗ
- Nên có: thẻ khả năng, menu, bước quy trình, trạng thái trống, mức chắc, loại sản phẩm trong bộ lọc.
- Giữ icon nét: đóng, tìm, mũi tên, sắp xếp, sửa, xóa, tải.
- Không gắn: bảng số liệu, biểu đồ, dòng tin đã có ảnh, ô nhập, tab con, cửa sổ xác nhận.
- Mỗi thẻ một miếng, mỗi dòng nhiều nhất một miếng, tối đa 12 miếng trong một khung nhìn không tính menu. Không đứng cùng ô với ảnh thật, logo hay chân dung.
- Cỡ: menu và đầu dòng 28 đến 32, thẻ 40 đến 44, trạng thái trống 80 đến 96, nhỏ nhất 24. Các con số này là lựa chọn thẩm mỹ của mình, không phải lời người dùng.

## Lấy logo nguồn
`python3 -I scripts/lay-logo.py <thư-mục-ra> <danh-sách.txt>`, mỗi dòng `ten-mien|Tên|https://trang-chu/`. Cần `curl` và Pillow.
1. Đọc trang chủ chính thức, lấy thẻ `<link rel="icon">`. Ưu tiên SVG, rồi cỡ lớn nhất, rồi apple-touch-icon, cuối cùng là favicon.ico.
2. Bỏ SVG có `<script`. PNG thu về tối đa 256 px, bỏ tệp nhỏ hơn 32 px.
3. Tệp lưu theo tên miền, kèm `logos.json` (tên, trang, địa chỉ đã tải).
4. Chụp bảng logo và nhìn từng cái: favicon có thể là hình của khung web chứ không phải logo.
5. Trang chặn tải tự động thì ghi là chưa có, không lách. Lần này: Redbubble, TeePublic, Spreadshirt, Leonardo, Gelato.
6. Logo giữ nguyên màu và hình, không thêu hóa, chỉ dùng để chỉ nguồn. Trong app logo đi qua một thành phần duy nhất (SourceMark).

## Bẫy đã gặp
- **`Cannot destructure property 'points' of 'knots(...)'`:** không tính được đường viền, vì các mảnh nằm rời nhau. Thêm một tấm nền phía sau.
- **Vân chỉ không hiện:** `<use>` không đè được `fill` đã ghi trên hình gốc. Đặt hình trong `<defs>` không màu, rồi dùng hai lần: một lần màu, một lần vân chỉ. Lỗi này chỉ thấy khi phóng to.
- **`its edge leaves the square`:** hình ra quá mép; giữ trong khoảng 5 đến 95.
- **Ảnh chụp mới là bằng chứng.** Dựng không lỗi vẫn có miếng khó nhận ra.

## Kiểm trước khi giao
- [ ] `node scripts/patches/ui-art.mjs check` báo PASS
- [ ] tsc strict sạch, số miếng vẽ ra bằng số tên
- [ ] Đã nhìn ở 24 px, 44 px và 320 px, nền sáng
- [ ] Quy tắc dùng và bảng chỗ gắn đi kèm
- [ ] Nói rõ phần nào chưa chạy trong app

## Chưa kiểm lúc ghi
Chưa xem trên màn thật của app, chưa đo ngân sách tải trong repo, chưa xem nền tối. Vị trí gắn rút từ mã.
