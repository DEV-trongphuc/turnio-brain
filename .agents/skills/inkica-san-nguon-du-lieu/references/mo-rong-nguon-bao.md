# Tìm, kiểm và xếp hạng đầu báo cho tình báo

Ghi 24/12/2026: từ 0 lên 4.804 nguồn, 174 nước. Mã ở `scripts/bao/`, cần `requests beautifulsoup4 lxml pillow`:

    cd scripts/bao
    python hoi-wikidata.py ung-vien.json --nuoc VN          # bỏ --nuoc để hỏi cả thế giới
    THREADS=14 python kiem-bao.py ket-qua.jsonl ung-vien.json
    python loc-va-chia-nhip.py ket-qua.jsonl nguon-bao.csv

`kiem-bao.py` là bộ đã dùng thật, chỉ đổi tên gửi kèm sang tên máy đọc chung, nên có thể mất thêm vài trang. Hai tệp kia viết gọn lại từ bộ gốc và mới thử trên một nước. Các bước ở mục 4, 5, 6 không kèm mã.

## 1. Tìm ứng viên
- Viết tay các báo lớn, trang ngành vào một tệp .txt, mỗi dòng `tên | nước | ngôn ngữ | loại | trang chủ | RSS nếu biết`. Tỉ lệ đạt cao với báo lớn, thấp với blog ngành (106 trên 226).
- Wikidata cho số lượng: `hoi-wikidata.py` hỏi mọi mục là báo, trang tin, hãng tin, tạp chí, đài và có trang chủ chính thức. Nó bỏ luôn mục trùng, trang con, mạng xã hội, mục không rõ nước. Được 6.968 báo và 6.002 tạp chí, đài.
- Nước và ngôn ngữ trên Wikidata có thể sai với tạp chí quốc tế. Đã thấy runnersworld.com bị ghi là Brazil.

## 2. Mở kiểm (`kiem-bao.py`)
Mỗi nguồn: mở trang chủ, đọc robots.txt, thử RSS đã biết, rồi thẻ `<link>` trong trang, rồi đường phổ biến (`/feed/`, `/rss`), cuối cùng sitemap tin. Logo: apple-touch-icon hoặc SVG, tải về đo kích thước thật.
- Chạy lại được: kết quả ghi từng dòng vào tệp, lần sau bỏ qua dòng đã có.
- 14 đến 32 luồng là vừa. 40 luồng cùng lúc với việc khác làm lỗi tạm thời: 96 RSS báo hỏng, thử lại chậm hơn thì chỉ 4 cái hỏng thật.
- Lỗi mạng, hết giờ, 429: thử lại một lượt riêng, ít luồng. 402, 403: bỏ qua, không tìm cách lách.
- Gửi tên thật của máy đọc (`NewsFeedReader/1.0 (automated RSS reader)`), không ghi tên hay email ai, không giả trình duyệt. Kiểm lại 4.433 RSS bằng tên trung thực thì 4.332 vẫn mở được. Báo từ chối (401, 402, 403, 406) thì đánh dấu, xóa RSS khỏi lô, không thử cách khác.
- Kiểm lại định kỳ thì chạy thưa: 10 luồng, mỗi luồng nghỉ nửa giây, khoảng 9 phút cho 4.433 đường.

## 3. Lọc (`loc-va-chia-nhip.py`)
Chỉ nhận khi đủ: RSS https có bài trong 30 ngày, logo vuông từ 64 px, tên khớp với tiêu đề trang hoặc tên miền. Bước khớp tên loại được tên miền đã đổi chủ. Trang chủ chuyển sang báo khác thì bỏ.
- "Mở được" khác với "còn sống". Lần đầu mình đếm cả RSS không ghi ngày và mục lục sitemap, phải đính chính từ 992 xuống 944.
- Chia lô 400 nguồn, báo ra nhiều tin và nước còn mỏng đứng trước.

## 4. RSS chuyên mục
Được 2.093 đường của 261 báo sau khi bỏ báo từ chối, để ở tệp riêng vì bộ nạp nhận một RSS cho một tên miền. Bài trùng với RSS chính rất nhiều, phải khử trùng theo đường dẫn bài.

## 5. Chủ sở hữu và truyền thông nhà nước
Thứ tự tin cậy:
1. State Media Monitor Global Dataset 2026 (CC BY 4.0, doi.org/10.5281/zenodo.23863495): 588 tổ chức, có trang riêng làm đường dẫn nguồn. Khi hiện dữ liệu phải ghi tên nguồn.
2. Wikidata: chủ sở hữu (P127), công ty mẹ (P749), nhà xuất bản (P123).
3. DBpedia cho ô thông tin của Wikipedia tiếng Anh. Gọi thẳng API Wikipedia bị 429 liên tục, DBpedia trả cả lượt trong khoảng một phút.

Cách ghi:
- `state_of` chỉ điền khi nhóm là SC hoặc CaPu (nhà nước kiểm soát hoặc chi phối). Nhóm khác xem `state_class`.
- `state_checked`: `da_tra_nha_nuoc`, `da_tra_bao_cong_doc_lap` (BBC, NHK), `da_tra_tu_nhan_bi_chi_phoi`, `khong_thay_dau_hieu` (có chủ, không thấy dấu hiệu nhà nước), `chua_tra`.
- Không có trong bộ dữ liệu KHÔNG có nghĩa là không phải nhà nước. Để `chua_tra`.
- Khớp tên máy sai khoảng một phần mười: "news agency", "chiapas", "canberra" kéo nhầm báo khác. In hết ra đọc bằng mắt.
- Wikidata có chủ đã cũ. Đừng coi là hiện trạng pháp lý.

## 6. Báo nào đưa tin sớm
- Đọc cùng một nhóm RSS nhiều vòng, 7 phút một vòng, ghi lúc thấy bài lần đầu.
- Gom bài cùng chuyện theo từng ngôn ngữ bằng độ giống của tiêu đề, trong 12 giờ. Chỉ tính chuyện có từ 3 nhóm báo trở lên.
- Báo cùng tập đoàn đăng chung một bài sẽ cùng "đứng đầu" giả. Bài trùng tiêu đề được gộp thành một nhóm; cột `syndicate_group` ghi báo nào hay dùng chung bài.
- Giờ trong RSS là do báo tự khai. Bài vừa hiện mà ghi giờ cũ hơn 45 phút thì đánh dấu `pubdate_suspect`, không xếp là báo sớm. Bỏ bài không có múi giờ.
- Một buổi đo chỉ là dấu hiệu. Cần đo lại nhiều ngày, nhiều khung giờ.

## 7. Chia nhịp
Theo số bài mỗi giờ: từ 4 bài đọc 10 phút một lần, từ 1 bài 20 phút, từ 6 bài một ngày 60 phút, từ 1 bài một ngày 4 giờ, ít hơn 12 giờ. Báo hay đưa sớm được đẩy lên một bậc, nhanh nhất 5 phút.
Trước khi bật, cộng số yêu cầu mỗi phút (script in ra) và đo bộ nhớ theo từng lô. Dùng ETag và If-Modified-Since để đỡ tải. 429 thì theo Retry-After.

## 8. Chưa làm
- Chưa chấm độ tin cậy từng báo. Tin nóng cần thêm nguồn khác xác nhận.
- Chưa đọc điều khoản từng báo (`rss_terms` là `unread`). `robots_note` ghi báo nào chặn máy đọc hoặc bot AI. Báo có robots.txt chặn mọi máy đọc (48 báo) thì loại ngay ở bước lọc, không nạp, để người dùng quyết.
- Chưa chạy trên máy chủ thật của app.
