# INKICA marketing

> **Phương châm (chủ dự án, 26/12/2026 18:13):** "phát triển liên tục, không ngừng, đột phá sáng tạo, không giới hạn".
> Mỗi vòng làm việc phải để lại app tốt hơn, kèm ít nhất một ý táo bạo. Hết việc được giao thì tự tìm chỗ yếu nhất làm tiếp. Các việc phải hỏi trước vẫn hỏi.

- **Là gì:** công ty marketing ảo. Mười bảy nhân sự AI trong sáu phòng tự săn tin, chọn trend, lên ý tưởng, làm bài, kiểm, xếp lịch, đo và học, để quảng bá công cụ và hệ sinh thái INKICA. Chủ dự án chỉ xem và duyệt.
- **Trang:** https://marketing.inkica.com. Kho mã: `inkica-dev/inkica-marketing`.
- **Hiện trạng, công tắc, việc dở, luật đầy đủ:** chỉ ở tệp `BAN-GIAO.md`.
  - Trong dự án Claude "Inkica Agent MKT": `/mnt/project-files/BAN-GIAO.md` là bản gốc.
  - Trên máy của chủ dự án: thư mục `INKICA-HANDOVER`, tệp `BAN-GIAO.md` chỉ đọc, `BAN-GIAO-GHI-O-DAY.md` là chỗ ghi thêm khối ở cuối.
  - Agent không mở được cả hai: xin chủ dự án gói `BAN-GIAO-TAI-LIEU.zip`. Đừng đoán hiện trạng từ kho này.
- **Bàn giao liên tục:** bật hay tắt xem bảng ở [DOC-TRUOC.md](DOC-TRUOC.md).
- **Lên bản:** kiểm đạt là lên và bật, có sao lưu và đường lùi. Chỉ một nơi được lên bản tại một thời điểm.
- **Vào ca trực:** skill `inkica-truc-phong-marketing` (chỉ dùng cho app này).

## Luật riêng
- Quảng bá công cụ INKICA, không phải bán áo. Bài không ghi giá phôi, giá thêu, phí ship: "Không ghi số, mời đăng ký xem giá".
- Tin nào cũng hiện, không lọc tên người, chính trị, thương hiệu. Chỉ không dựng bài quảng bá trên tin chết chóc, thảm họa.
- Đang phát triển: "chưa cần connect hay đăng gì hết". Đừng nhắc chuyện nối kênh khi chưa được hỏi.
- Antigravity tự tạo hình; không đề nghị mua khóa AI trả tiền cho app.
- Không làm Affiliate, UGC, mô-đun A/B riêng. Không đọc dữ liệu Etsy; trang chặn máy đọc thì thôi.
- Màu thương hiệu xanh `#1E40FF`, `#0EA5E9`, `#06B6D4`. Các màn nền sáng; văn phòng 3D gỗ tối, thanh nút và bảng nổi nền tối.
- Văn phòng 3D và trò chơi: độ mượt trước hết. Chủ dự án rất thích pickleball. Trang phục không móp méo, người không giả, không anime.
- Mọi phần phải tự học, tự vận hành, tự nâng cấp. Đăng ra ngoài, tiền, khách, xóa dữ liệu thì đề xuất rồi chờ.
- **Tổ chức vận hành cho Antigravity / Claude điều phối trực tiếp (chủ dự án chốt 27/12/2026 11:21):**
  - Tách rõ **Phản xạ nội bộ 0-token** (Rust + Postgres tự chạy crawl, chấm điểm phát hiện, chống trùng `claims`, khóa sự thật `facts`, cập nhật bộ nhớ 3 tầng, tính KPI `< 5 ms`) với **Não điều phối ngoài** (Antigravity / Claude cắm qua MCP `/api/orchestrator`).
  - Dùng **Company Operating Graph** + 3 MCP tool siêu gọn (`get_company_digest` có `since_cursor` delta, `query_org_graph` 1-hop, `batch_orchestrate`) thay vì đọc tràn 40k ký tự hoặc gọi 8–10 vòng tool lẻ để cắt 80–90% token điều phối.
  - Chuẩn hóa Master Data phòng ban & nhân sự trong DB (`mkt_departments`, `mkt_staff_profiles`, `mkt_module_settings`, `mkt_agent_memory` 3 tầng) thay cho định nghĩa phòng ban rải rác trong code và bảng `*_settings` 1 dòng.
  - Trên máy phát triển, dùng **Graphify MCP** cục bộ (`C:\inkica-export\graphify-inkica\graphify-out\graph.json`, cập nhật AST 0-token bằng `C:\inkica-export\update-graphify.ps1`) để tra cứu phụ thuộc mã nguồn thay vì grep/đọc hàng chục file thô.
  - **Đánh giá lại kiến trúc định kỳ (chủ dự án dặn 27/12/2026 11:46):** không coi cấu trúc hay giả định hiện tại là tối ưu vĩnh viễn. Hệ thống lưu ảnh chụp kiểm định kiến trúc định kỳ (`mkt_arch_audits` + MCP `get_architecture_audit`: độ phình DB, bảng trống, lệch tải job, tỉ lệ 0-token, hiệu suất bộ nhớ và danh sách giả định cần phản biện) để mỗi khi có model mới thông minh hơn có thể tự đọc, phản biện lại chính thiết kế cũ và đề xuất tối ưu bậc cao hơn.
  - **Luật tiết kiệm token không đánh đổi chất lượng (chủ dự án chốt 27/12/2026 11:54: "cái nào không giảm thì mới làm, đánh đổi ko làm"):** chỉ áp dụng kỹ thuật lossless/tăng độ nét (Graphify, Serena LSP, TOON nén bảng không mất dữ liệu, Prefix Caching, singleflight, exact reuse, 0-token cho việc cơ học/số liệu thuần). Tuyệt đối **không** tự hạ cấp model làm bài/chiến lược, **không** cắt ngắn `maxOutputTokens` gây cụt ý, **không** nén log làm mất stack trace khi lỗi, và **không** dùng semantic cache ngưỡng lỏng gây trả lời lệch ngữ cảnh.
