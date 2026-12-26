# 9. Nuôi bộ não

Kho này là của chung. Agent nào học được điều dùng lại được thì ghi ngay, đừng đợi cuối ngày.

## Ghi cái gì vào đâu
| Học được | Ghi vào |
|---|---|
| Chủ dự án thích, ghét, nói kiểu gì | `nao/01-chu-du-an.md` |
| Gu mới từ lời chê hoặc khen | `nao/04-gu-thiet-ke.md`, kèm nguyên văn và ngày |
| Lỗi đã mắc và cách tránh | `nao/07-bai-hoc.md` |
| Cách làm một loại việc, có công cụ | Skill tương ứng trong `.agents/skills/` |
| Một màn đã sửa đẹp | Ảnh trước, sau và một ca trong `tu-lieu-ui/` |
| Quyết định riêng của một dự án | `du-an/<tên>.md` |
| Bản đang chạy, việc dở, công tắc | **Không ghi ở đây.** Ghi vào tệp bàn giao của dự án đó |

## Luật ghi
1. Sửa ngay trên mục đang có. Lời mới thay lời cũ thì xóa lời cũ, đừng để hai luật cãi nhau.
2. Ngắn. `AGENTS.md` giữ dưới 8 KB vì mọi agent phải nạp nó mỗi lần; mỗi tệp trong `nao/` dưới 10 KB.
3. Lời chủ dự án để trong ngoặc kép kèm ngày. Điều mình suy ra thì ghi "mình hiểu".
4. Không khóa, mật khẩu, địa chỉ máy chủ, thông tin khách, kể cả trong ảnh.
5. Thêm một dòng vào đầu `NHAT-KY.md`: ngày giờ Việt Nam, agent nào, đổi gì.
6. Trước khi đẩy, chạy `python cong-cu/kiem.py`. Báo lỗi thì sửa, đừng bỏ qua.
7. Kéo bản mới nhất trước khi sửa, đẩy lên ngay khi xong, vì agent khác có thể đang dùng.

## Skill có hai nơi
Bản gốc của skill INKICA do dự án Claude "Inkica Agent MKT" giữ, kho này là bản chép.
- Agent ở dự án đó: sửa bản gốc, rồi chạy `python cong-cu/dong-bo-skill.py <thư mục gốc>` để xem chỗ lệch, thêm `--ghi` để chép sang. Skill nào kho mới hơn thì công cụ dừng lại, không đè.
- Agent ở nơi khác: sửa thẳng trong kho và ghi vào `NHAT-KY.md` với chữ **SKILL** đứng đầu cột "Đổi gì". Lần đồng bộ sau sẽ đưa về gốc trước.
- Skill mới: một thư mục, một `SKILL.md` có `name` và `description` trong ngoặc kép, description nói rõ khi nào dùng.
