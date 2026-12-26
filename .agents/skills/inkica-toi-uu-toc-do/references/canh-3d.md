# Làm mượt cảnh 3D trên web (three.js, react-three-fiber)

Rút từ tài liệu nghiên cứu 24/12/2026 (three.js, R3F, MDN, Khronos, glTF Transform, VRChat, Ready Player Me, Codrops). Chưa số nào được đo trên cảnh văn phòng của INKICA: đo mốc của mình rồi chỉnh lại. API đổi theo bản three.js, kiểm tài liệu của bản đang dùng.

## Ngân sách khởi đầu
| Chỉ số | Điện thoại tầm trung | Máy tính |
|---|---|---|
| Draw call mỗi khung | dưới 100 | dưới 300 |
| Tam giác cả cảnh | dưới 150.000 | dưới 250.000 |
| Tam giác mỗi nhân vật | khoảng 5.000 | 10.000 đến 15.000 |
| Xương mỗi nhân vật | 75 đến 90 | tới 150 |
| Lưới, vật liệu mỗi nhân vật | 1 và 1 | 1 đến 2 |
| Cạnh texture lớn nhất | 1024, atlas nhân vật 512 | 2048, atlas nhân vật 1024 |
| Pixel ratio tối đa | 1,5 | 2 |
| Đèn đổ bóng động | 0 | tối đa 1 đèn hướng |

## Đo
- `renderer.info.render.calls` và `.triangles` (tên trường khác ở WebGPURenderer).
- Bộ nhớ texture: rộng × cao × 4 × 1,333 byte cho mỗi ảnh PNG, JPEG, WebP. Một ảnh 4096 có mipmap khoảng 90 MB dù tệp nhỏ.
- Thời gian khung: thẻ Performance của Chrome, ghi 5 đến 10 giây lúc đang giật. `gltf-transform inspect tệp.glb` cho biết nặng ở lưới, texture hay số lưới.
- LCP không chắc tính canvas: đặt `performance.mark` ở khung 3D đầu tiên và lúc nhân vật cuối hiện.
- Đo trên điện thoại Android tầm trung thật. CPU chậm giả lập không giả lập GPU yếu.

## 16 bước
1. Đo mốc ban đầu trên điện thoại và máy tính.
2. `renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))` cho điện thoại, tối đa 2 cho máy tính.
3. Dừng vòng vẽ khi tab ẩn, khi ở trang khác của app, khi canvas ngoài màn hình (`visibilitychange`, `IntersectionObserver`).
4. Tắt đèn đổ bóng trừ tối đa một đèn hướng. Bóng tĩnh: `shadowMap.autoUpdate = false`, đặt `needsUpdate = true` khi có thay đổi.
5. Bỏ hậu kỳ thừa; hậu kỳ đã khử răng cưa thì tắt `antialias`.
6. `gltf-transform inspect` từng tệp glb.
7. Giảm texture về 1024 cho điện thoại, chuyển KTX2: ETC1S cho ảnh màu, UASTC cho normal và ORM.
8. Gộp nội thất tĩnh cùng vật liệu; `InstancedMesh` cho vật lặp lại; `BatchedMesh` khi khác hình mà chung vật liệu.
9. Nướng ánh sáng và ambient occlusion vào texture (cần bộ UV thứ hai); bóng nhân vật là mặt phẳng mờ dưới chân.
10. Mỗi nhân vật một lưới, một vật liệu, một atlas; chung bộ xương và clip hoạt ảnh; bỏ morph target không dùng.
11. Bản nhân vật nhẹ cho điện thoại.
12. Nén lưới bằng Meshopt. Draco không nén được morph target.
13. Tách gói 3D bằng `import()`, ảnh chờ chụp đúng camera mặc định, tải theo lớp: vỏ phòng, nội thất, nhân vật gần, khuôn mặt.
14. `renderer.compileAsync` và `renderer.initTexture` trước khi gỡ ảnh chờ.
15. Tự hạ chất lượng khi khung hình tụt, có điểm dừng để không nhảy qua lại.
16. Đo lại, so ngân sách, đặt cảnh báo khi một bản vượt mức.

## Bẫy
- WebP và AVIF chỉ làm tệp nhỏ; bộ nhớ GPU không đổi. KTX2 mới giảm (4 đến 8 lần theo Don McCurdy).
- Ảnh KTX2 có cạnh là bội của 4, nén từ PNG gốc.
- Bộ giải mã KTX2, Draco, Meshopt là tệp tải thêm: đừng để trên đường tải của khung nhìn đầu.
- `InstancedMesh` không dùng sẵn cho nhân vật có xương: 17 nhân vật là ít nhất 17 draw call.
- Vẽ theo yêu cầu: gọi vẽ thẳng trong sự kiện `change` của điều khiển camera có quán tính tạo vòng lặp vô hạn, phải dùng cờ xin khung. Quên xin khung sau khi texture tải xong thì cảnh thiếu.
- Nghe `webglcontextlost`; WebGL không cho hỏi máy còn bao nhiêu bộ nhớ đồ họa.
- Atlas nhỏ làm mờ mặt trước tiên: dành phần lớn diện tích cho khuôn mặt.
- Mẹo cho nhiều khuôn mặt: chung một lưới đầu, đổi ô trong atlas mặt. Đây là đề xuất, chưa thử trong dự án.
