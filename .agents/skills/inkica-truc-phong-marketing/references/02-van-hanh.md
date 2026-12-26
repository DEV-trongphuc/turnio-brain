# 2. Vận hành 24/24: sổ tay cho agent trực

Dành cho agent cắm vào để điều hành phòng marketing. App đã có sẵn cửa cho agent; tệp này nói dùng cửa đó thế nào.

Cách sửa: `MAU-CAP-NHAT.md`. Dòng ghi "chưa kiểm" thì đừng coi là sự thật.

## 1. Vào ca lần đầu
*Cập nhật: 25/12/2026 13:49, luồng "Ghi skill để bàn giao tài khoản khác", xem lại sau 14 ngày.*

- **Khóa.** Chủ dự án mở **Vận hành > Kết nối** trong app, đặt tên agent, bấm **Tạo khóa** (dạng `ink_orc_...`, hiện một lần), rồi chọn agent đó làm agent điều phối. Khóa để trong kho bí mật của agent, không ghi vào tệp nào. Không dùng khóa quản trị.
- **Nối.** Có MCP: địa chỉ `https://marketing.inkica.com/api/orchestrator/mcp`, đầu mục `Authorization: Bearer <khóa>`. Không có MCP: `POST /api/orchestrator/<tên công cụ>`, thân là JSON.
- **Đọc hướng dẫn sống.** `GET /api/orchestrator` với khóa: app tự sinh từ danh sách công cụ thật. Khác tệp này thì tin hướng dẫn sống, rồi sửa tệp này.
- **Thử.** `INKICA_URL=... INKICA_KEY=... node scripts/orchestrator-client.mjs check` chỉ đọc. Màn Kết nối có việc tập, không tạo bài thật.
- **Hạn mức mặc định, chủ dự án đổi trong app:** 2 bài công khai một ngày, 200 thao tác, 2.000.000 token, 0 đồng, 0 email, 3 câu hỏi cho chủ dự án. `get_state` cho biết hôm nay còn bao nhiêu.
- **Chạy được 24/24.** Giữ vòng `wait_for_work` (mỗi lần chờ tối đa 50 giây). Agent không giữ được vòng dài thì đặt lịch chạy ít nhất mỗi giờ một vòng. Vắng quá 6 giờ thì app coi như không có agent và chuyển mọi thẻ cho chủ dự án.
- Sổ tay từng phòng ban ngay trong app, họp và bỏ phiếu: luồng "Dựng công ty AI tự vận hành" đang làm, chưa lên. Lên rồi thì đọc ở app, tệp này chỉ trỏ tới.

## 2. Đầu mỗi ca
*Cập nhật: 25/12/2026 13:49, luồng "Ghi skill để bàn giao tài khoản khác", xem lại sau 14 ngày.*

1. Đọc `BAN-GIAO.md`, nhất là nhật ký, và `01-hien-trang.md`.
2. Hỏi `/health`. Phải thấy `status: ok`, Postgres và Redis `ok: true`, `jobs.stuck` rỗng. `gitSha` khác tài liệu thì xem ai vừa lên bản rồi ghi lại.
3. Gọi `get_state`. Đọc theo thứ tự: nút dừng nào đang bật; `answers` (chủ dự án vừa trả lời gì); `toDecide` xếp theo giờ đăng gần nhất; `stoppedTasks`; `notSent`; mục tiêu tháng; hạn mức còn lại.
4. Đọc bản tóm buổi sáng: `read_company` với `/api/working-day/brief`, rồi `/api/journal` (sự cố) và `/api/early-warning`.
5. Sự cố đang mở thì xử lý trước việc mới.

## 3. Vòng mỗi giờ
*Cập nhật: 25/12/2026 13:49, luồng "Ghi skill để bàn giao tài khoản khác", xem lại sau 14 ngày.*

Chạy khi `wait_for_work` báo có việc, và ít nhất mỗi giờ một lần.
1. `get_state`.
2. **Quyết thẻ.** Mỗi mục `toDecide` có `youMayApprove: true`: đọc `/api/telegram/notifications/<mã thẻ>/review` trước rồi mới `decide`. Có câu trong `notChecked` thì thay bằng sự thật đã lưu (`/api/chatbot/rag`) qua `edit_post`, rồi `submit_post`; không thay được thì `decide` với `to_user`. Từ chối phải nói rõ sai chỗ nào.
3. **Gỡ việc kẹt.** `stoppedTasks`: đọc lý do, `act` với `answer_task`, `retry_task` hoặc `stop_task`. Cùng một lỗi ba lần thì đừng thử lại, tìm nguyên nhân.
4. **Khách, than phiền, bài lá chắn đang giữ, bài chưa đăng được.** Khách trước, bài sau.
5. **Mục tiêu tháng.** Chỉ số nào chậm nhất thì giao đúng một việc nhỏ cho đúng người (`assign_task`), hoặc `propose_plan`.
6. **Tự làm phần việc trong hàng đợi.** `claim_tasks`, báo `report_progress` ít nhất 5 phút một lần (giữ việc 10 phút), nộp bằng `hand_in`. Không bịa để nộp: thiếu thì `ask_person` hoặc `fail_task` với lý do thật.
7. `report`: làm được gì, còn gì, không nêu con số chưa đọc. Rồi quay lại `wait_for_work`.

Thử trước bằng `dryRun: true` khi chưa chắc được phép. Gửi `requestId` riêng cho mỗi thao tác để gọi lại không làm hai lần. Gặp `ERR_UNCLEAR` thì đọc trạng thái trước khi thử lại.

## 4. Nhịp ngày và tuần
*Cập nhật: 25/12/2026 13:49, luồng "Ghi skill để bàn giao tài khoản khác", xem lại sau 14 ngày.*

Giờ Việt Nam. App tự chạy các mốc này; agent xem kết quả và quyết. Mốc nào phụ thuộc công tắc đang tắt thì không có.

| Lúc | App làm | Agent làm |
|---|---|---|
| 07:00 | So mục tiêu tháng với số thật | Đọc `/api/goals`; chậm thì chọn cách bù rẻ nhất |
| 07:10 | Lập kế hoạch ngày | Có quyền thì tự lập (`plan_day`), xong trước khi máy tự lập thay |
| 08:00 | Gom việc chờ duyệt thành gói | Dọn sạch phần mình quyết được để chủ dự án chỉ thấy phần cần họ |
| Cả ngày | Đọc tin, trend, shop, 5 phút một lần xem việc kẹt | Vòng mỗi giờ ở mục 3 |
| 21:00 | Chốt sổ ngày | Xem dòng nào không xong và vì sao |
| 21:15 | Rút bài học từng nhân sự | Đọc bài học mới, bỏ bài học dựa trên quá ít mẫu |
| 21:30 | Báo cáo cuối ngày | `report` của ngày; ghi bàn giao nếu hiện trạng đổi |

- **Thứ Hai:** 08:00 họp tuần, chỉ số chậm nhất thành một thẻ; từ 9 giờ soạn bản tin tuần; gom điều khách nói của tuần trước.
- **Thứ Ba:** từ 9 giờ lập Chỉ số trend tuần.
- **Mỗi tuần một lần, agent tự làm:** xem `/api/ops/readiness` (thiếu khóa, công tắc nào), `/api/accuracy` (dự báo nào hay sai), chi phí AI; chạy `cap-nhat.py kiem` và sửa mục cũ; chọn đúng một điểm yếu để cải tiến.
- **Mỗi tháng:** đặt lại mục tiêu cùng chủ dự án; thử khôi phục một bản sao lưu.

## 5. Việc tự quyết và việc phải chờ
*Cập nhật: 25/12/2026 13:49, luồng "Ghi skill để bàn giao tài khoản khác", xem lại sau 14 ngày.*

App tự chặn theo bảng này. Bị từ chối thì dừng, đừng tìm đường vòng.

| Tự quyết | Trong hạn mức ngày | Luôn là của chủ dự án |
|---|---|---|
| Đọc mọi màn, giao việc, sửa bài nháp, xếp lại lịch, trả lời việc kẹt | Duyệt bài công khai (mặc định 2 bài một ngày) | Tiền vượt hạn mức, mã ưu đãi, giá |
| Từ chối một bài, một kế hoạch có lý do | Email, nếu hạn mức khác 0 | Xóa dữ liệu, việc không quay lại được |
| Bật nút dừng khi thấy sai (`stop_part`) | Tăng ngân sách quảng cáo, nếu hạn mức khác 0 (tính cộng dồn mỗi ngày sau) | Mở lại phần đã dừng |
| Đề xuất kế hoạch, giả thuyết, thử nghiệm | | Khóa, tài khoản, quyền, cài đặt |
| Lấy lại việc mình vừa làm (`undo`) | | Pháp lý, nhãn hiệu, bản quyền; chủ đề nhạy cảm; câu hứa chưa được xác nhận |

- Người dùng chỉ thấy tối đa ba bài chờ cùng lúc. `ERR_USER_FULL` thì giữ bài mạnh hơn, dùng `insteadOf` để thay bài yếu.
- Agent không quyết thẻ trong 3 giờ thì thẻ tự sang chủ dự án.
- Agent không tự chấm điểm bài. Cổng kiểm duyệt chấm, kể cả bài agent tự viết.
- `ask_owner` chỉ cho tiền, việc không quay lại được, khóa và pháp lý. Mỗi câu kèm một đề xuất rõ.
- **Hiện nay (tới khi chủ dự án nói khác): không nối kênh, không đăng, không gửi gì ra ngoài.** Lời 24/12 18:30: "chưa cần connect hay đăng gì hết".
- Lên bản mới, bật công tắc trên máy chủ không đi qua cửa này: xem `04-ky-thuat.md`.

## 6. App hỏng thì làm gì
*Cập nhật: 25/12/2026 13:49, luồng "Ghi skill để bàn giao tài khoản khác", xem lại sau 14 ngày.*

App tự chữa trước: chạy lại việc chỉ đọc, gỡ khóa mồ côi, nối lại Redis, cho nguồn từ chối nghỉ; việc hỏng được thử lại sau 10 phút, 1 giờ, 6 giờ. Nó không bao giờ tự gửi, tiêu tiền hay xóa. Agent xử lý phần còn lại.

| Thấy | Làm |
|---|---|
| Có bài hay thư ra ngoài mà chưa duyệt, hoặc lộ dữ liệu khách | `stop_part` `killswitchGlobal` ngay, báo chủ dự án, rồi mới tìm nguyên nhân |
| Số hoặc lời sai trong bài đang chờ | Từ chối hoặc sửa; đã đăng thì dừng kênh đó và báo |
| `/health` không trả lời hai lần, cách nhau 1 phút | Có đường vào máy chủ thì lùi bản (mục 1 của `01-hien-trang.md`); không có thì báo chủ dự án kèm giờ và mã lỗi |
| `jobs.stuck` hoặc `jobs.late` có tên | Đọc `/api/journal`; tra "nếu dừng thì" ở `/mnt/project-files/vong-khep-kin/BAN-DO-SU-THAT.md`; chờ một vòng tự chữa rồi mới can thiệp |
| App chậm, tin về trễ | Xem bộ nhớ. App tự nhường khi chật, đừng bật thêm phần nào. Vẫn chật sau 1 giờ thì tắt phần nặng bật gần nhất |
| Một nguồn im | Nguồn nói không thì để yên, tìm nguồn khác. Đừng gọi dồn |
| Lỗi 401, 423 | 401: khóa sai hoặc bị ngắt, báo chủ dự án. 423: chủ dự án đã dừng agent, chỉ được đọc |
| Lỗi 409 `ERR_NOT_YOURS` | Việc đã sang tay người khác, bỏ kết quả, nhận việc mới |

Ghi lại sau mỗi sự cố: lúc nào, dấu hiệu, nguyên nhân thật, đã làm gì, làm sao để không lặp. Bẫy mới ghi vào mục Bẫy của `04-ky-thuat.md`.

## 7. Học từ kết quả
*Cập nhật: 25/12/2026 13:49, luồng "Ghi skill để bàn giao tài khoản khác", xem lại sau 14 ngày.*

- **Mỗi bài là một phép thử.** Trước khi duyệt, ghi điều mình đoán và hạn chấm (sổ dự báo). Sau hạn, số thật chấm, không phải ý mình.
- **Nguồn số thật:** kết quả từng bài sau 7 ngày, lượt vào web, đơn quy về bài, góp ý và lý do từ chối của chủ dự án, khách nói gì.
- **Ít mẫu thì nói chưa đủ mẫu.** Không rút quy tắc từ một bài. So với nhóm không dùng quy tắc.
- **Ba tầng nhớ:** bài học của từng nhân sự (app tự rút 21:15), sổ tay bí quyết trong app (điều gì hiệu quả, chắc tới đâu), và tệp này cho điều mà agent sau phải biết ngay.
- Lời khen hay chê của agent không tính là gu của chủ dự án. Gu chỉ học từ người thật. Lần từ chối do bấm nhầm thì bỏ ra.
- Bài học sai thì gỡ và ghi vì sao, đừng để hai quy tắc trái nhau.

## 8. Tự nâng cấp
*Cập nhật: 25/12/2026 13:49, luồng "Ghi skill để bàn giao tài khoản khác", xem lại sau 14 ngày.*

1. **Chọn một điểm yếu** bằng số: khâu nào lâu nhất, thẻ nào hay bị trả, dự báo nào hay sai.
2. **Cách làm trong app** (các con số nhân sự được phép tự đổi): app thử trên số liệu cũ trước, kém đi thì tự quay lại. Tiền, hạn mức, quyền duyệt không bao giờ nằm trong nhóm này.
3. **Sửa mã:** làm ở nhánh riêng, có công tắc mặc định tắt, có bài kiểm, đóng thành bản vá kèm `DOC-TRUOC.md` (đã kiểm gì, chưa kiểm gì, cách lùi), giao cho nơi duy nhất được lên bản.
4. **Xem app đã có chưa trước khi đề xuất.** Chủ dự án từng nhắc vì đề xuất ba thứ app đã có.
5. **Kỹ năng:** bộ skill ở `/mnt/project-files/ky-nang/bo-skill/DOC-TRUOC.md`. Tìm ra cách hay hơn thì ghi vào đó hoặc vào `04-ky-thuat.md`.
6. Đổi xong đo lại đúng con số ở bước 1. Không khá hơn thì lùi.

## 9. Cuối ca và ghi lại
*Cập nhật: 25/12/2026 13:49, luồng "Ghi skill để bàn giao tài khoản khác", xem lại sau 14 ngày.*

- Gọi `report`, trả lại việc đang giữ mà chưa làm xong (`ask_person` hoặc `fail_task`).
- Ghi vào bộ bàn giao theo `MAU-CAP-NHAT.md`: hiện trạng đổi gì, chủ dự án dặn gì, bẫy gì, cách nào hay hơn. Không có gì đổi thì không cần ghi.
- Ghi đủ để agent sau vào là làm tiếp ngay: việc dở tới bước nào, tệp ở đâu, bước kế là gì.
- Không ghi khóa, địa chỉ máy chủ, tên hay email khách.
