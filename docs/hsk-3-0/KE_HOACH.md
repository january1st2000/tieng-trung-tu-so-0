# Kế hoạch chuyển HSK 1 đến 3 sang chuẩn HSK 3.0

Ngày 25/12/2026. **Trạng thái: chờ chủ dự án duyệt. Chưa sửa gì trên trang.**

## Mục tiêu
Học hết HSK 1, 2, 3 trên trang thì gặp đủ 300, 500, 1.000 từ của đề cương mới, học đủ ngữ pháp ba cấp, và thi thử đúng cấu trúc đề mới. Người đang học không mất tiến độ. Chưa mở sang HSK 4 đến 6.

## Đề mới khác gì
Lấy từ trang của đơn vị tổ chức thi (chinesetest.cn), xem ngày 25/12/2026. Cột “Cũ” theo tài liệu đề cũ mà phần thi thử 3.3 dẫn.

| Cấp | Cũ: nghe, đọc, viết | Mới: nghe, đọc, viết | Thời gian mới | Điểm đạt mới |
|---|---|---|---|---|
| HSK 1 | 20, 20, 0 | 20, 20, 0 | 35 phút | 120 trên 200 |
| HSK 2 | 35, 25, 0 | 25, 25, **10** | 55 phút | 180 trên 300 |
| HSK 3 | 40, 30, 10 | 30, 30, 10 | 78 phút | 180 trên 300 |

Kết quả thi có hiệu lực hai năm. HSK 2 giờ có phần viết, nên cần thêm luyện viết chữ. Đề cương đòi viết tay 100 chữ ở HSK 2 và thêm 150 chữ ở HSK 3.

## Trang đang ở đâu

| Học hết | Cần | Đã dạy | Tỷ lệ |
|---|---|---|---|
| HSK 1 | 300 | 162 | 54,0% |
| HSK 2 | 500 | 308 | 61,6% |
| HSK 3 | 1.000 | 623 | 62,3% |

- **377 từ chưa có thẻ học**: 77 ở HSK 1, 77 ở HSK 2, 223 ở HSK 3. Có 342 từ trong số này ghép từ chữ người học đã gặp, như 上课, 下课, 男朋友, nên nhẹ hơn học từ mới hoàn toàn.
- **93 từ đang dạy muộn hơn chuẩn mới**, như 晚上, 可以, 手机 phải lên HSK 1.
- **112 từ nằm ngoài ba cấp**, như 名片, 职员, 干杯. Giữ lại, ghi là từ mở rộng, vì hội thoại công việc cần tới.
- Danh sách từng từ: `DOI_CHIEU_TU.md`.

**Ngữ pháp.** Đề cương có 244 mục cho ba cấp (70, 78, 96). Nhiều mục là khái niệm cơ bản mà bài nào cũng có. Tôi mới so theo tên mục, chưa soát từng mục:
- Có dạy nhưng muộn: 有点儿 và câu hỏi A不A phải lên HSK 1; 因为…所以, 虽然…但是, 一…就…, 就要…了 phải lên HSK 2.
- Có vẻ chưa giảng ở HSK 2: lặp động từ (看看), đi ra đi vào (出去, 回来, 走进来), 什么的, số ước chừng, “không cao bằng” với 没有.
- Có vẻ chưa giảng ở HSK 3: 看起来, 对…来说, câu hỏi vặn 不是…吗, 不比, 一会儿…一会儿….

## Cách làm

| Cách | Được | Mất |
|---|---|---|
| **A. Giữ 63 bài, thêm bài bổ sung vào từng cấp (đề nghị)** | Tiến độ, lịch ôn, âm thanh cũ còn nguyên. Đưa lên trang được từng cấp | Bài cũ và bài mới phải nối cho mượt |
| B. Soạn lại từ đầu theo đề cương | Gọn nhất theo chuẩn mới | Bỏ nội dung đã kiểm thử, tiến độ cũ khó chuyển |
| C. Cho chọn HSK 2.0 hoặc 3.0 | Ai có tài liệu cũ vẫn quen | Mọi màn phải làm hai lần, người mới dễ rối |

Theo cách A, ước chừng thêm **38 bài**: khoảng 10 ở HSK 1, 9 ở HSK 2, 19 ở HSK 3, mỗi bài 11 đến 15 từ như hiện nay. Tổng thành khoảng 101 bài, 1.100 thẻ từ. Số bài có thể đổi khi soạn chi tiết.

Quy tắc giữ dữ liệu cũ:
- Không đổi mã của 63 bài, không đổi mã từ. Từ chuyển lên sớm vẫn giữ lịch ôn, bài cũ thành chỗ gặp lại.
- Người đã xong HSK 1 vẫn thấy các bài đó là xong. Bài mới hiện là “bài bổ sung theo chuẩn mới”, không kéo người học về đầu.
- Sao lưu cũ vẫn nhập được.

## Các chặng
Mỗi chặng một nhánh và một PR. Bạn duyệt rồi mới lên trang.

| Chặng | Việc | Xong khi |
|---|---|---|
| **1. Nói rõ và khóa chuẩn** | Ghi trên trang là nội dung đang chuyển từ 2.0 sang 3.0. So đủ 1.000 từ và 244 mục ngữ pháp với file gốc. Từ điển ghi cấp theo chuẩn mới, vẫn cho xem cấp cũ | Mọi mục đã so với file gốc, có bảng ghi chỗ lệch. Kiểm thử cũ vẫn đạt |
| **2. HSK 1** | Đưa 61 từ lên sớm, thêm 77 từ, ngữ pháp thiếu, khoảng 10 bài đủ nghe, nói, đọc, viết | 300 trên 300 từ. Mỗi mục ngữ pháp có bài dạy. Dữ liệu cũ không mất |
| **3. HSK 2 và viết chữ** | Đưa 32 từ lên sớm, thêm 77 từ, khoảng 9 bài. Luyện viết 100 chữ | 500 trên 500 từ. Có hai dạng viết của đề mới |
| **4. HSK 3** | Thêm 223 từ, khoảng 19 bài, chia hai đợt. Luyện viết thêm 150 chữ, trong đó 16 chữ hiện chưa có trong thẻ từ nào | 1.000 trên 1.000 từ |
| **5. Thi thử và xếp cấp** | Đề mô phỏng theo cấu trúc mới, xếp cấp và kiểm tra cuối cấp theo từ mới | Đúng số câu, thời gian, điểm đạt ở bảng trên |

Chặng 1 làm trước vì nhỏ, và người học cần biết ngay trang đang theo chuẩn nào. Sau chặng 2 là lúc nên cho vài người học thật dùng thử rồi mới làm tiếp.

Mỗi chặng có nội dung đều phải: người soát độc lập đọc trọn từng bài; máy nghe lại mọi câu mới; chạy đủ kiểm thử trên Chromium, Firefox, WebKitGTK; thử với dữ liệu người học cũ; không ghi “đủ HSK 3.0” khi chưa đạt đủ số.

## Chia việc với Codex

| Việc | Đề nghị |
|---|---|
| PR 4, thi thử 3.3 | Tạm giữ, chưa gộp. Ghi rõ là đề HSK 2.0 và dùng cấu trúc cũ. Phần máy chạy đề dùng lại được. Codex đổi HSK 2 và 3 sang cấu trúc mới, chỉnh lại HSK 1 theo đề mẫu mới. Đây là chặng 5 |
| PR 7, khung đến HSK 6 | Tạm giữ. Khung nạp bài hữu ích, nhưng mốc 150, 300, 600, 1.200, 2.500, 5.000 phải đổi thành 300, 500, 1.000, 2.000, 3.600, 5.400. PR này đang gồm cả PR 4 nên cần tách ra trước |
| Soạn HSK 4 đến 6 | Dừng tới khi HSK 1 đến 3 xong |
| Chặng 1 đến 4 | Claude làm. Codex không sửa `js/content*.js`, `js/skills-*.js`, `js/word-info.js` trong lúc đó |

## Rủi ro và việc cần người thật
- **Chưa có giáo viên bản ngữ.** Khoảng 38 bài mới sẽ do AI soạn và AI soát. Nên nhờ một giáo viên xem ít nhất chặng 2.
- **Giọng đọc.** Kho giọng người thật đang có trên máy chỉ khớp 25 trên 377 từ thiếu. Có thể phần lớn từ mới phải dùng giọng máy, như các câu hiện nay.
- **Thi nói.** HSK 3 bản mới có bài nói riêng. Tôi chưa xem được cấu trúc trên trang chính thức nên chưa đưa vào kế hoạch.
- **Đề mẫu chính thức** nằm ở một địa chỉ khác, mạng làm việc đang chặn. Cần mở trước chặng 5.
- **Bản quyền.** Chỉ dùng danh sách từ và tên mục ngữ pháp. Không chép câu ví dụ, đề mẫu hay file đề cương vào trang.

## Cần bạn quyết
1. Đồng ý cách A và thứ tự năm chặng?
2. Đồng ý tạm giữ PR 4 và PR 7 cho tới khi đổi sang chuẩn mới?

## Nguồn
- Cấu trúc đề: chinesetest.cn, trang [HSK 1](https://www.chinesetest.cn/HSK/1?lang=cn), [HSK 2](https://www.chinesetest.cn/HSK/2?lang=cn), [HSK 3](https://www.chinesetest.cn/HSK/3?lang=cn).
- Đề cương: [bản đầy đủ](https://hsk.cn-bj.ufileos.com/3.0/%E6%96%B0%E7%89%88HSK%E8%80%83%E8%AF%95%E5%A4%A7%E7%BA%B21219.pdf), 406 trang, tạo tháng 12/2025.
- Danh sách dạng dữ liệu để tính: `chelsea6502/hsk-2025-data`, so chéo với `uranbekanarbaev/hsk-3.0-vocabulary-dataset`, `itsyujay/hsk3-vocabulary`, `Punpuf/hsk-syllabus-vocabulary-parser` trên GitHub.
- Ngày thi chính thức đầu tiên của bản mới, 13/12/2026: lấy từ các trang luyện thi. Trang chính thức có thông báo mở thi nhưng chưa đọc được nội dung.
