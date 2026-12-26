# Tìm và chấm shop có dữ liệu sản phẩm mở

Ghi 24/12/2026, từ một đợt mở kiểm sâu 6.844 shop và giữ được 4.090 shop. Mã ở `scripts/shop/`, cần Python và gói `requests`.

## Khi nào dùng
Cần thêm nguồn sản phẩm cho bộ đọc shop, cần kiểm một shop có đọc được không, hoặc cần lọc lại danh sách theo ngành khác.

## Quy tắc
- Shop trả 401, 402, 403, 406, 429 hoặc trang CAPTCHA thì ghi "blocked" và dừng. Không đổi IP, không giả trình duyệt để vượt. Chủ dự án đã nói: shop chặn thì thôi.
- Không dùng Etsy, eBay, Temu, shop.com.
- Chỉ lấy dữ liệu sản phẩm và dấu hiệu của shop. Không lấy email, số điện thoại, tên chủ shop hay khách.
- Ít yêu cầu mỗi shop, giãn nhịp. Chạy song song nhiều shop khác nhau, không dồn vào một shop.
- Thiếu dữ liệu thì để trống, không đoán. Chưa mở kiểm thì ghi chưa kiểm.

## Đường đọc theo nền tảng
| Nền tảng | Đường đọc | Ghi chú |
|---|---|---|
| Shopify | `/products.json?limit=250` | 6 shop đã thử đều xếp hàng mới trước. `/meta.json` cho số sản phẩm, dừng ở 25.001 |
| Haravan | `/collections/all/products.json?limit=50` | `/products.json` trả 404. Mỗi trang tối đa 50 ở các shop đã thử |
| Sapo | `/products.json` hoặc `/collections/all/products.json` | Tên nằm ở `name`, không phải `title`. Không trả ngày đăng |
| WooCommerce | `/wp-json/wc/store/v1/products?per_page=100&orderby=date` | Tổng số ở tiêu đề `X-WP-Total`. Ngày đăng không có ở đây, lấy thêm từ `/wp-json/wp/v2/product?_fields=date` nếu shop mở |

`/collections/all/products.json` chạy với cả Shopify, Haravan và Sapo, nên dùng một yêu cầu này để dò tên miền lạ. Ở Shopify nó có thể xếp theo tên chứ không theo ngày, đừng dùng để đo độ mới.

robots.txt mặc định của Shopify ghi Disallow cho `sort_by`, tức trang xếp theo bán chạy (đã xem ở một shop).

## Cách tìm tên miền, từ rẻ tới rộng
1. **Tự liệt kê** tên shop đã biết: tỉ lệ đúng ngành cao nhưng ít, và nhiều tên miền đã chết hoặc đổi chủ. Luôn mở kiểm.
2. **Danh bạ công khai** (storecensus.com): mỗi trang tối đa 50 shop. Nhãn ngành sai nhiều, phải lọc lại theo tên sản phẩm.
3. **DNS:** shop Shopify trỏ về 23.227.38.x. Tra 662.000 tên miền của bảng Tranco qua dns.google, khoảng 720 lượt mỗi giây, hơn 15 phút, ra 23.731 shop mà không gửi yêu cầu nào tới shop. Shop đứng sau Cloudflare riêng thì sót.
4. **Common Crawl** (tệp domain-ranks, 126 triệu tên miền, đọc theo dòng và lọc luôn, không cần lưu): hợp với ngành có từ khóa trong tên (embroidery, personalized) và với đuôi quốc gia như .vn.

## Các bước lọc
Chạy lại được giữa chừng: kết quả ghi từng dòng, tên miền đã có thì bỏ qua. Tệp vào của `relevance` và `activity` là `tên-miền<TAB>nền-tảng`; của `verify_shops` là `tên-miền|tên|nước|ngôn-ngữ|ngành` (chỉ bắt buộc tên miền).

    cd scripts/shop
    python doh_scan.py ten-mien.txt dns 0 1 300          # tìm shop Shopify qua DNS, ra dns.0
    python triage.py dns.0 loc.jsonl                     # một yêu cầu mỗi shop, đếm từ khóa ngành
    python relevance.py shop.tsv rel1.jsonl              # tỉ lệ tên sản phẩm đúng ngành
    python verify_shops.py shop.txt r1.jsonl 3           # trang chủ, robots, logo, số sản phẩm
    python activity.py shop.tsv a1.jsonl                 # hàng mới, còn bán, liên hệ, đổi trả, tuổi tên miền
    python export_shops.py ket-qua r1.jsonl rel1.jsonl a1.jsonl

- `export_shops` nhận loại tệp theo tên: bắt đầu bằng `a` là hoạt động, `rel` hoặc `p6_` là đúng ngành, còn lại là kết quả mở kiểm. Thư mục kết quả phải có sẵn.
- Số đợt "1" và "2" dành cho shop chọn tay, được nới điều kiện đúng ngành. Danh sách dò tự động thì dùng từ 3.
- Tỉ lệ khớp từ 0,5 là đúng ngành, từ 0,25 là gần ngành. Đổi ngành thì sửa bảng từ khóa `N` ở đầu `triage.py` và `relevance.py`.
- Chưa biết nền tảng, hoặc shop Việt Nam (Haravan, Sapo): dùng `python probe6.py ten-mien.txt p6_1.jsonl 20`, tối đa hai yêu cầu mỗi tên miền, đo luôn ngành và hàng mới. `verify_shops` chưa nhận hai nền tảng này, nên muốn đưa vào bảng cuối phải tự ghép dòng kết quả.
- Lúc đo, script gửi tên trình duyệt thường. Bản trong skill đổi sang tên chung cho đúng quy tắc, nên số shop đọc được có thể khác.

## Cách chấm (0 đến 100)
- Hàng mới nhất: trong 30 ngày 40 điểm, 90 ngày 25, 1 năm 10.
- Từ 10 hàng mới trong 30 ngày 20 điểm, từ 1 hàng 10.
- Còn bán từ 70% 20 điểm, từ 40% 10.
- Từ 100 sản phẩm 10 điểm. Có chính sách đổi trả 5, có trang liên hệ 5.
- Mức 1 là từ 70 điểm và đúng ngành, mức 2 là từ 70 điểm và gần ngành, mức 3 là 40 đến 69.
- Loại: hơn 1 năm không ra hàng, tên miền dưới 6 tháng, ba sản phẩm mới nhất trùng hẳn với shop khác (giữ một shop trong nhóm).

Điểm này là dấu hiệu máy đo, không thay cho đánh giá của khách.

## Bẫy đã gặp
- Bộ phân giải DNS của máy đám mây nghẽn ở 500 lượt mỗi giây. dns.google qua HTTPS chạy ổn.
- Trang 250 sản phẩm có khi vượt 12 MB. Đọc thường xuyên thì dùng limit nhỏ.
- Tên miền cũ hay chuyển sang trang bán tên miền: so tên miền cuối cùng sau chuyển hướng.
- Một luồng lỗi có thể làm dừng cả lượt chạy: bắt lỗi từng shop và ghi từng dòng để chạy tiếp được.
- Tin nhãn ngành của danh bạ làm mình báo sai 2.097 shop "đúng ngành". Lấy mẫu 40 shop xem bằng mắt trước khi báo số.
- Dò 240 luồng cùng lúc làm hàng nghìn kết nối hỏng giả. Lượt đầu ghi 24.692 tên miền "không kết nối", thử lại chậm hơn và thêm www thì vớt được hơn 150 shop. Luôn có lượt thử lại chậm trước khi kết luận shop chết.
- Shop thêu hay đặt tên sản phẩm không có chữ "embroidery" (chỉ là tên hình), nên phải xét thêm tên miền.
- Từ khóa thêu kéo theo cả váy áo thêu Ấn Độ, Pakistan: các shop này nằm ở mức gần ngành.
