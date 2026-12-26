---
name: inkica-dien-thoai-may-tinh-bang
description: "Dùng khi thiết kế hoặc sửa giao diện web trên điện thoại và máy tính bảng, bảng bị cắt, tab gấp mất chữ, nút khó bấm, hoặc cần chụp kiểm ở 360 đến 1024 px."
---
# Giao diện điện thoại và máy tính bảng

**Phương châm của chủ dự án (26/12/2026): phát triển liên tục, không ngừng, đột phá sáng tạo, không giới hạn.** Cách làm dưới đây là điểm xuất phát, không phải trần; các việc phải hỏi trước vẫn hỏi.

Nguyên tắc: thiết kế riêng cho ngón tay, không thu nhỏ bản máy tính.

## Mốc bề rộng đã dùng
- Điện thoại: dưới 640 px.
- Máy tính bảng: 640 đến 1023 px, hoặc tới 1400 px khi màn hình là cảm ứng (`pointer: coarse`).
- Danh sách và chi tiết đứng cạnh nhau: từ 1280 px; riêng hộp thư từ 768 px.
Đặt mốc vào một chỗ dùng chung, đừng rải trong từng màn.

```ts
export const useMedia = (query: string): boolean =>
  useSyncExternalStore(
    useCallback((tell) => { const m = window.matchMedia(query); m.addEventListener('change', tell); return () => m.removeEventListener('change', tell); }, [query]),
    () => window.matchMedia(query).matches,
  );
```

## Trình tự
0. Lấy bản mã mới nhất và xem nhánh nào đang sửa cùng màn. Đã có lần suýt sửa trên nền cũ 5 nhánh.
1. Chụp mọi màn, mọi tab ở 390 và 768 trước khi sửa. Dùng dữ liệu thử có tên rất dài. Xếp theo mức hại: không biết mình đang duyệt cái gì, nút nằm ngoài màn, chữ bị cắt, tốn chỗ, chưa đẹp.
2. Tìm bộ phận điện thoại app đã có (thanh dưới, cửa sổ kéo từ dưới, bảng thành thẻ, vuốt để duyệt). Chỗ thô thường là bảng và bố cục viết tay không đi qua các bộ này.
3. Sửa theo bảng dưới. Mọi thay đổi khóa sau mốc bề rộng để bản máy tính giữ nguyên.
4. Chụp lại đúng chỗ cũ, mở cả cửa sổ và bước tiếp theo, so, chạy kiểm ở 360, 390, 768, 1024, 1280.

## Các phép sửa
| Thấy | Đổi thành |
|---|---|
| Bảng rộng bị cắt bên phải | Hàng thẻ: tên, cờ, 1 con số chính, một dòng phụ "3 lần ghé · 9 trang · 10:40 phút" |
| Danh sách trong hộp cuộn thấp | Danh sách là cả màn hình; bấm một mục mở cửa sổ kéo từ dưới lên |
| Nút Duyệt, Từ chối nằm cuối nội dung dài | Thanh nút cố định dưới cửa sổ, có mũi tên sang mục trước và sau |
| Hàng tab gấp thành danh sách thả xuống thứ hai | Tab giữ chữ và trượt ngang |
| Thẻ ảnh to, một màn hình thấy 2 bài | Hàng gọn: ảnh nhỏ 84 px, logo kênh đè góc, thấy 5 đến 6 bài |
| Thông báo nổi đè thanh công cụ | Hiện ngay trên thanh dưới, ẩn khi đang mở cửa sổ |
| Máy tính bảng ẩn menu sau nút ba gạch | Cột bên 84 px luôn hiện: hình, tên ngắn, số việc |
| Máy tính bảng dọc: hai cột chật | Chi tiết mở trong ngăn kéo bên phải; nằm ngang mới chia đôi |
| Thẻ chỉ ghi "Tạm dừng nhóm lỗ, -15%" | Ghi tên chiến dịch và lý do trước, rồi mới tới con số; nút duyệt cố định ở đáy |
| Bản đồ, sơ đồ không vừa màn hẹp | Đổi cách vẽ, giữ ý nghĩa (nhánh cây vẫn có nét liền, nét đứt, độ đậm); đừng hạ xuống danh sách chữ |
| Ba nút cạnh tên làm tên còn một nửa | Bấm tên để mở, chỉ giữ một nút |
| Cảnh báo lặp ở nhiều tab | Một dòng, bấm mới xem đủ |
| Chữ số đè nhau quanh 1024 px | Xếp hai cột tới 1536 px |

Trên thẻ cắt hai dòng, trong cửa sổ hiện đủ; trước nút duyệt không được cắt chữ. Mã kỹ thuật dài để trong cửa sổ chi tiết. Chia đôi màn khi mỗi bên còn từ 270 px.

Vùng chạm tối thiểu 40 px trên màn cảm ứng. Không để thao tác nào chỉ có khi rê chuột.

## Chụp và kiểm
Kho `INKICA-MARKETING`:
```bash
node scripts/layout-check.mjs . --widths=390 --tabs=1 --shots=<thư mục> --all=1 --tall=2400
```
Lần đo 24/12: khoảng 3,5 phút cho 123 hình. Chạy bằng người dùng không phải root.
Trang bất kỳ: dùng `scripts/chup-va-do.cjs` trong skill `inkica-lam-dep-man-hinh`.

## Bẫy
- Cửa sổ tự mở lúc vào app che cả màn khi chụp: chặn API của nó trong kịch bản.
- Thẻ thông báo che nút: bấm bằng `el.click()` trong trang.
- Đổi thành phần dùng chung (hàng tab, thanh công cụ) thì phải kiểm lại mọi màn, không chỉ màn đang sửa.
- Màn đang chạy có thể nằm ở tệp khác tệp trùng tên: lần theo đường dẫn từ khung app trước khi sửa.
- 360 px lòi ra lỗi mà 390 không có, thường là giờ hoặc chuỗi mã dài.
- Giả lập không thay được máy thật: bàn phím ảo, vuốt, vùng an toàn của iPhone. Chưa thử thì nói là chưa thử.
- `layout-check` không mở cửa sổ khi có `--tabs=1` và không giả cảm ứng: phải tự mở và chụp thêm.
- Ô cao cố định 36 px ôm nút 44 px làm nút mất đáy. Máy không báo, phải nhìn.
- Hàng tab trượt phải tính lại vị trí khi xoay máy hoặc khi nút bên cạnh hiện ra.
- Kiểm báo lỗi chưa chắc app lỗi, có khi dữ liệu thử sai loại. Lỗi chỉ hiện một lần lúc máy bận thì chạy riêng lại.
- Hình trước và sau phải cùng nền mã, cùng dữ liệu, cùng cỡ.
