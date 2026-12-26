# turnio-brain: bộ não chung

Một nơi duy nhất ghi cách làm việc với chủ kho này, để đổi giữa Claude, Antigravity, ChatGPT hay agent nào sau này cũng làm tiếp được ngay, không phải dạy lại.

## Dùng thế nào
| Agent | Cách nạp |
|---|---|
| **Claude Code** | Mở kho này là tự đọc `CLAUDE.md` và các skill. Làm kho khác thì cài một lần, xem dưới |
| **Antigravity** | Mở kho này là tự đọc `AGENTS.md` và `.agents/skills/`. Làm kho khác thì cài một lần |
| **Codex** | Như Antigravity |
| **ChatGPT, hoặc agent chỉ chat** | Dán khối trong [DAN-VAO-CHATGPT.md](DAN-VAO-CHATGPT.md) |

Câu mở đầu cho agent mới: **"Đọc AGENTS.md trong kho turnio-brain, rồi thẻ dự án trong du-an/, rồi làm tiếp."**

Cài vào máy, để mở dự án nào cũng có phong cách này:
```
git clone https://github.com/dev-trongphuc/turnio-brain
cd turnio-brain
python cong-cu/cai-dat.py
python cong-cu/cai-dat.py --lam
```
Lệnh đầu chỉ cho xem sẽ làm gì, lệnh sau mới làm thật. Kho đổi thì `git pull` rồi chạy lại dòng cuối.

## Trong kho có gì
| Chỗ | Nội dung |
|---|---|
| [AGENTS.md](AGENTS.md) | Bản cốt lõi, mọi agent đọc trước |
| [nao/01-chu-du-an.md](nao/01-chu-du-an.md) | Chủ dự án muốn gì, nói kiểu gì, khen gì, khó chịu vì gì |
| [nao/02-cach-lam-viec.md](nao/02-cach-lam-viec.md) | Tự do sáng tạo, chia luồng, lên bản, bàn giao |
| [nao/03-bao-cao.md](nao/03-bao-cao.md) | Nhịp báo cáo, mẫu tin thật, ảnh trước và sau, clip |
| [nao/04-gu-thiet-ke.md](nao/04-gu-thiet-ke.md) | Gu giao diện, kèm lời chê và khen nguyên văn |
| [nao/05-quyen-va-hoi.md](nao/05-quyen-va-hoi.md) | Việc nào tự làm, việc nào phải hỏi |
| [nao/06-kiem-va-trung-thuc.md](nao/06-kiem-va-trung-thuc.md) | Kiểm gì trước khi nói xong, nói thật về số và lỗi |
| [nao/07-bai-hoc.md](nao/07-bai-hoc.md) | Lỗi đã mắc và cách tránh |
| [nao/08-noi-dung.md](nao/08-noi-dung.md) | Bài đăng, story, hook, email |
| [nao/09-cach-nuoi-bo-nao.md](nao/09-cach-nuoi-bo-nao.md) | Học được gì thì ghi vào đâu |
| [du-an/](du-an/DOC-TRUOC.md) | Thẻ từng dự án và nơi ghi hiện trạng |
| [tu-lieu-ui/](tu-lieu-ui/LOG-UI-TRUOC-SAU.md) | 78 ca giao diện, 334 ảnh; 34 ca đủ cả trước và sau |
| `clip-mau/` | Clip và cụm nút trò chơi đạt chuẩn |
| [goc/](goc/SO-TAY-24-12-2026.md) | Sổ tay gốc, nguyên văn |
| [NHAT-KY.md](NHAT-KY.md) | Ai đổi gì, lúc nào |

## Skill
| Skill | Dùng khi | Phạm vi |
|---|---|---|
| inkica-dieu-phoi-nhieu-luong | Nhận dự án, chia luồng, giao việc, ghép, lên bản, bàn giao | Mọi dự án |
| inkica-lam-dep-man-hinh | Màn thô, toàn chữ, cần thiết kế lại và chấm | Mọi dự án |
| inkica-tuong-tac-gay-choang | Cần tương tác lớn, hàng chục nghìn điểm mượt | Mọi dự án |
| inkica-dien-thoai-may-tinh-bang | Giao diện 360 tới 1024 px | Mọi dự án |
| inkica-toi-uu-toc-do | Web mở chậm, giật, cảnh 3D nặng | Mọi dự án |
| inkica-kho-du-lieu-lon | Dữ liệu lớn trên máy nhỏ, Postgres | Mọi dự án |
| inkica-san-nguon-du-lieu | Tìm và ghép nguồn tin, trend, shop | Mọi dự án |
| inkica-mieng-theu-va-logo | Icon thêu, logo thật của nguồn | Mọi dự án |
| inkica-quay-clip-choi-game | Quay clip trò chơi 3D | Trò chơi 3D |
| inkica-nut-va-hieu-ung-tro-choi | Nút, cảm giác chạm, hiệu ứng | Trò chơi 3D |
| inkica-van-phong-nhieu-nguoi | Nhiều người thật cùng vào văn phòng 3D | Trò chơi 3D |
| inkica-loi-theu | Tệp thêu đúng cỡ, chất lượng mũi | INKICA AI tools |
| inkica-truc-phong-marketing | Trực ca phòng marketing ảo | Chỉ INKICA marketing |

## Không có trong kho
Khóa, mật khẩu, địa chỉ máy chủ, thông tin khách, mã nguồn các app và hiện trạng từng ngày. Hiện trạng nằm ở tệp bàn giao của mỗi dự án, đường tới ghi trong `du-an/`.
