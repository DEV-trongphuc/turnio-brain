---
name: inkica-loi-theu
description: "Nâng chất lượng tệp thêu do máy sinh (DST, PES, JEF...) và giữ đúng cỡ: đo tệp thật, khóa cỡ gói 3.9/4.9/6.9/8.9 inch, cổng kiểm mẫu trước khi lên bản, giảm mũi ngắn và cắt chỉ. Dùng khi tệp thêu sai cỡ, khi sửa lõi số hóa thêu, hoặc khi so hai phiên bản lõi."
---

# Lõi số hóa thêu: đúng cỡ, sạch mũi, không lùi chất lượng

**Phương châm của chủ dự án (26/12/2026): phát triển liên tục, không ngừng, đột phá sáng tạo, không giới hạn.** Cách làm dưới đây là điểm xuất phát, không phải trần; các việc phải hỏi trước vẫn hỏi.

Số đo ghi ngày 24/12/2026. Mục cuối liệt kê điều chưa xác nhận: đọc trước khi nói với ai là "đã xong".
**Chưa có mẫu nào ở đây được thêu ra vải.** Mọi kết luận đến từ tệp và ảnh mô phỏng.

## 1. Luật chung
- Đo trên tệp sẽ giao cho khách, không đo trên ảnh xem trước hay con số lõi tự báo.
- Mỗi thay đổi nằm sau một công tắc mặc định tắt. Tắt công tắc phải cho tệp **giống từng byte** bản đang chạy.
- Chạy thử trên máy mình với đúng mã và đúng công tắc của bản chính; không tạo việc thử trên bản chính. Xem tệp cấu hình đang trỏ vào cơ sở dữ liệu nào trước khi bật máy chủ cục bộ.
- Đưa lên bản chính chỉ khi chủ dự án gọi, và phải có thẻ lùi trước đó. Mỗi lúc chỉ một người triển khai.

## 2. Độ chuẩn cỡ
Cạnh dài là cạnh lớn hơn của hộp bao các mũi STITCH thật, không tính bước nhảy.

| Gói | Đích | Tệp ghi được (lưới 0,1 mm) |
|---|---|---|
| 3.9" | 99,06 mm | 99,1 |
| 4.9" | 124,46 mm | 124,5 |
| 6.9" | 175,26 mm | 175,3 |
| 8.9" | 226,06 mm | 226,1 |

Đạt khi lệch không quá 0,1 mm:

    pip install pyembroidery
    python scripts/kiem_tep_theu.py mau.dst --dich 99.06 --khung 130x180

**Khóa cỡ** (`EMBROIDERY_SIZE_LOCK`; cỡ khách tự nhập: `EMBROIDERY_SIZE_LOCK_PRIMARY`):
1. Sinh mũi, đo hộp bao mũi thật.
2. Lệch không quá 2 %: co giãn đều cả hai trục để cạnh dài trúng đích. Số mũi không đổi.
3. Lệch hơn: sinh lại từ bản gốc, đừng kéo giãn vì mật độ mũi sẽ sai.
4. Ghi tệp, rồi đọc lại và đo lần nữa.

Đã đo: chưa khóa thì tệp ngắn hơn đích 0,16–0,46 mm (trung bình 0,33; 8 mẫu × 4 cỡ). Có khóa: 32/32 đúng với lõi chuẩn, 16/16 với UltraCore, 12/12 cỡ tự nhập.

## 3. Cổng kiểm mẫu
Làm theo thứ tự, trượt bước nào thì dừng ở bước đó:
1. Kiểm kiểu và bài kiểm của kho mã.
2. **Tắt công tắc:** so băm tệp với bản đang chạy, phải trùng hết.
3. **Bật công tắc, thử nhanh:** 8 mẫu × 4 cỡ, đo cỡ và số liệu bằng script.
4. **Cổng đầy đủ:** 28 mẫu chính và 20 mẫu giữ riêng. Không chỉnh tham số theo nhóm giữ riêng, nếu không nó mất tác dụng.
5. Mỗi mẫu ghi: sai màu so với ảnh gốc, cắt chỉ, số mũi, tỉ lệ mũi dưới 0,5 và dưới 1 mm, cỡ.
6. Ghép ảnh mô phỏng cũ và mới cạnh nhau trên **nền sáng**, xem bằng mắt mọi mẫu xấu đi. Trung bình tốt hơn vẫn có thể giấu một mẫu mất hẳn chi tiết.
7. Báo cáo nêu cả mẫu thua. Mẫu mất chi tiết nhận ra được (mắt, mõm, viền) phải sửa hoặc nêu rõ cho chủ dự án quyết.

So nhanh hai bản: `python scripts/kiem_tep_theu.py cu.dst moi.dst`.

## 4. Đích chất lượng: so với 268 tệp DST của thợ

| Số đo | Thợ | UltraCore | Lõi chuẩn |
|---|---|---|---|
| Mũi dưới 1 mm | 10,4 % | 34,8 % | 34,1 % |
| Mũi dưới 0,5 mm | 1,5 % | 8,4 % | 6,8 % |
| Độ dài mũi trung bình | 2,69 mm | 1,68 mm | 1,59 mm |
| Điểm kim mỗi cm² | 235 | 402 | 451 |
| Chỉ trên diện tích (mm/mm²) | 6,06 | 6,65 | 7,57 |
| Bước satin | 0,423 mm | 0,403 mm | 0,318 mm |

Đích đề ra: mũi dưới 1 mm còn 10–15 %, bớt 30–40 % điểm kim, đường chỉ lệch dưới 0,1 mm.
Giới hạn: tệp thợ khoảng 5 màu và nhiều chữ, mẫu của lõi 16–20 màu và là tranh. Số về độ dài mũi và điểm kim chắc hơn số về satin.

UltraCore so với lõi trước đó: sai màu ít hơn ở 116/118 lượt, cắt chỉ giảm 44–61 %, số mũi giảm 10–16 %.

## 5. Hướng cải tiến, theo thứ tự nên thử
Thứ tự là ước lượng từ khảo sát tài liệu, chưa đo trên lõi.
1. Cắt chỉ theo đoạn nối có lộ hay không: lộ không quá 1 mm thì không cắt; tìm đường đi khuất dưới lớp sẽ phủ lên.
2. Bộ soát tệp làm cổng tự động: mật độ điểm kim trong bán kính 0,5 mm, mũi dưới 0,5 mm, đoạn nối lộ.
3. Chấm ảnh có giả lập co kéo: rút đầu mũi 0,2 và 0,4 mm trước khi so. Ảnh phẳng không thấy được hở mép.
4. Luật theo mm: satin từ 1,0; lỗ từ 0,8–1,0; khe từ 0,8. Nhỏ hơn thì nắn hoặc bỏ có chủ ý.
5. Viền mảnh thành một đường liền hai lượt; cắt lớp dưới có chừa mép chồng; nền tatami một đường liền; sắp thứ tự cả mẫu.

Chỉ xóa mũi ngắn đơn giản mới bớt được 6–10 % điểm kim: phải đổi cách sinh đường, không chỉ dọn sau.

Đã thử và loại, đừng làm lại y nguyên: gói satin (lúc đó chấm bằng ảnh phẳng, đáng thử lại sau mục 3), tăng cỡ làm việc lên 2400/3200 px, `V19_SHADE`, `ANGLE_STEADY`.

## 6. Bẫy đã gặp
- **Chấm nhỏ không co theo cỡ.** Khi đổi cỡ, quả mọng và chấm bi không được co giãn theo, làm một tệp 3.9" ra 107,3 mm. Sửa bằng `EMBROIDERY_GRADE_DOT_SCALE`. Bộ mẫu kiểm cỡ phải có mẫu nhiều chấm.
- **Web ghi một cỡ, gói giao cỡ khác.** Đổi cỡ gói thì đổi cùng lúc máy chủ, nhãn web, tên thư mục; bỏ làm tròn mm trên màn hình.
- **Đầu tệp DST** có ô kích thước riêng, phải khớp mũi thật. Script tự so; nếu lệch, xem trước có bước nhảy nào chạy ra ngoài hình không, vì phần mềm ghi tệp có thể tính cả bước nhảy.
- **Đầu tệp JEF** lưu nửa cạnh đối xứng nên 99,1 có thể thành 99,2. Mũi vẫn đúng; đừng sửa mũi để chiều đầu tệp.
- **Ảnh xem trước công khai** bị chặn ở 180 mm, đừng dùng nó để đo gói 8.9".
- **Bản nhanh hơn có thể mất chi tiết nhạt:** viền đen mảnh (mẫu bướm, cắt chỉ còn tăng 29 lên 45), vùng trắng trên nền sáng (mõm rái cá 6").
- **Hết hạn mức giữa lúc triển khai:** đọc trạng thái thật của máy chủ trước khi đẩy tiếp; không đẩy đè một bản mình không nhận ra.

## 7. Giấy phép và pháp lý
- pyembroidery (MIT) và PCGLNS (Apache-2.0) dùng được.
- Ink/Stitch là GPL-3.0: học luật rồi tự viết, không chép mã vào sản phẩm đóng. PEmbroider không cho dùng kiếm lời.
- Hai bằng sáng chế cần luật sư xem trước khi làm phần viền, satin, gỡ chồng lấn: US12651359B1 và US8095232B2.

## 8. Chưa xác nhận (24/12/2026, 20:00 giờ Việt Nam)
- Khóa cỡ và nhãn cỡ mới trên web đã chạy ở bản chính hay chưa.
- Cổng 28 + 20 mẫu trên đúng mã đang chạy; mới suy ra từ 8 mẫu cho tệp giống hệt bản đã chấm.
- Tốc độ và bộ nhớ của máy chủ khi bật UltraCore.
- Vì sao tắt UltraCore mà 13/16 mẫu vẫn khác bản cũ, tức bước 2 của cổng đang trượt.
- Cách sửa mẫu bướm và mẫu rái cá.
- Gói 3.9" có vừa khung 130 × 180 trên máy thêu thật hay không, và JEF trên máy Janome.
- Nền có nên chạy dưới viền satin hay chỉ chừa mép nhỏ: các nguồn nói khác nhau, phải thêu thử cả hai.
