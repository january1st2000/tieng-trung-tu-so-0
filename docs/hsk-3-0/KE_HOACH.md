# Kế hoạch chuyển HSK 1 đến 3 sang chuẩn HSK 3.0

Ngày 25/12/2026. **Trạng thái: chủ dự án đã duyệt cách A, năm chặng, và tạm giữ PR 4, PR 7. Chặng 1 và 1.1 đã lên trang. Chặng 2 (HSK 1) đã lên trang ngày 26/12/2026. Chặng 3 (HSK 2) đã soạn xong trên nhánh `claude/hsk-3-0-chang-3`, chờ Codex nghiệm thu, chưa lên trang.** Số liệu xét từng nghĩa và từng cách đọc. Việc đã làm: `CHANG_1_1.md`, `CHANG_2.md`, `CHANG_3.md`. Việc sắp tới: `KE_HOACH_CHANG_4.md`, chờ duyệt.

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

Sau đợt 4B, tính trên nhánh `claude/hsk-3-0-chang-4b` (chưa lên trang; sau chặng 3 là 769, 768, 9, 778; sau đợt 4A là 888, 887, 13, 901):

| Học hết | Cần | Mục có thẻ | Số thẻ riêng biệt | Mục giảng bổ sung | Đã dạy | Tỷ lệ |
|---|---|---|---|---|---|---|
| HSK 1 | 300 | 299 | 299 | 1 | 300 | 100,0% |
| HSK 2 | 500 | 496 | 495 | 4 | 500 | 100,0% |
| HSK 3 | 1.000 | 986 | 985 | 14 | 1000 | 100,0% |

Cả ba cấp không còn mục từ nào thiếu hay dạy muộn. Ở HSK 1 và HSK 2 có bốn mục được giảng mà không tạo thẻ, vì trùng chữ với thẻ đang có: 只 zhī (bai-15), 点2 “gọi món” và 过 guò “đón, đi qua” (hsk2-23), 过去1 “đi qua đó” (hsk2-20). Đợt 4A thêm bốn nghĩa giảng trên thẻ cũ ở HSK 3: 得 dé, 得 děi, 地 dì, 站2 “đứng”. Đợt 4B thêm một: 会2 “cuộc họp” (hsk3-48). Đủ mục từ không có nghĩa là đủ HSK 3.0: phần viết tay, đề thi và thi nói theo bản mới là việc riêng.

Trước chặng 2 (bản d87b444, dùng làm mốc):

| Học hết | Cần | Mục có thẻ | Số thẻ riêng biệt | Mục giảng bổ sung | Đã dạy | Tỷ lệ |
|---|---|---|---|---|---|---|
| HSK 1 | 300 | 162 | 162 | 3 | 165 | 55,0% |
| HSK 2 | 500 | 307 | 307 | 3 | 310 | 62,0% |
| HSK 3 | 1.000 | 614 | 613 | 12 | 626 | 62,6% |

Tỷ lệ này chỉ là độ phủ từ vựng. Nó không nói lên năng lực HSK 3.0.

- **386 mục từ chưa có thẻ riêng**: 77 ở HSK 1 (trong đó 6 mục đã giảng bổ sung), 80 ở HSK 2, 229 ở HSK 3. Trong đó 12 mục đã có lời giảng và câu mẫu trong bài. Có 351 mục trong số này ghép từ chữ người học đã gặp, như 上课, 下课, 男朋友, nên nhẹ hơn học từ mới hoàn toàn.
- **92 mục có thẻ nhưng dạy muộn hơn chuẩn mới, nằm trên 91 thẻ**: 61 mục (61 thẻ) phải lên HSK 1, như 晚上, 可以, 手机; 31 mục (30 thẻ) phải lên HSK 2. Lệch một vì đề cương tách 花1 “tiêu, tốn” và 花2 “hoa”, còn trang dạy cả hai nghĩa trên cùng một thẻ 花. Ảnh hưởng tới từng bài: `ANH_HUONG_CHUYEN_TU.md`.
- **110 từ nằm ngoài ba cấp**, như 名片, 职员, 干杯. Giữ lại, ghi là từ mở rộng, vì hội thoại công việc cần tới.
- Danh sách từng từ: `DOI_CHIEU_TU.md`.

**Ngữ pháp.** Đề cương có 244 mục cho ba cấp (70, 78, 96). Nhiều mục là khái niệm cơ bản mà bài nào cũng có. Sau đợt 4B: 244 mục đã giảng, 0 mục giảng muộn, 0 mục giảng chưa đủ, 0 mục mới gặp trong câu, 0 mục chưa có. HSK 1 đủ 70 trên 70, HSK 2 đủ 78 trên 78, HSK 3 đủ 96 trên 96. Sau đợt 4A, HSK 3 mới đạt 63. Trước chặng 2 là 79, 38, 55, 21, 51. Bằng chứng từng mục ở `DOI_CHIEU_NGU_PHAP.md`. Vài ví dụ của lần soát trước chặng 2:
- Có dạy nhưng muộn: 有点儿 và câu hỏi A不A phải lên HSK 1; 因为…所以, 一…就…, 就要…了 phải lên HSK 2.
- Chưa giảng đủ ở HSK 2: lặp động từ (看看), đi ra đi vào (出去, 回来, 走进来), 什么的, số ước chừng, “không cao bằng” với 没有.
- Chưa có ở HSK 3: 看起来, 对…来说, câu hỏi vặn 不是…吗, 不比, 一会儿…一会儿….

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
| **1. Nói rõ và khóa chuẩn** (đã lên trang), **1.1** (đã lên trang) | Ghi trên trang là nội dung đang chuyển từ 2.0 sang 3.0. So đủ 1.000 từ và 244 mục ngữ pháp với file gốc. Từ điển ghi cấp theo chuẩn mới, vẫn cho xem cấp cũ | Mọi mục đã so với file gốc, có bảng ghi chỗ lệch. Kiểm thử cũ vẫn đạt |
| **2. HSK 1** (đã lên trang 26/12/2026) | Ba nhóm từ tách riêng: chuyển 61 thẻ từ 19 bài lên; làm nốt 77 mục HSK 1 chưa có thẻ riêng, trong đó 6 mục đã giảng bổ sung (76 thẻ mới, riêng lượng từ 只 zhī chỉ giảng, không tạo thẻ vì trùng chữ với 只 zhǐ); bù 28 từ HSK 2 cho 8 bài. Thêm ngữ pháp thiếu, khoảng 10 bài đủ nghe, nói, đọc, viết | 300 trên 300 từ, 70 trên 70 mục ngữ pháp “Đã giảng”, và tiêu chí chung ở dưới |
| **3. HSK 2 và viết chữ** (từ và ngữ pháp đã soạn, chờ nghiệm thu; phần viết 100 chữ do Codex làm riêng, chưa có) | Đưa 31 mục (30 thẻ) lên sớm, thêm 52 từ còn lại, khoảng 7 đến 9 bài. Luyện viết 100 chữ | 500 trên 500 từ, 78 trên 78 mục ngữ pháp, đủ 100 chữ viết tay, hai dạng viết của đề mới, và tiêu chí chung |
| **4. HSK 3** (đã có [kế hoạch chi tiết](KE_HOACH_CHANG_4.md), đợt 4A và 4B đã soạn trên hai nhánh riêng, chưa gộp) | Thêm 222 mục từ (217 thẻ mới, 5 nghĩa trên thẻ đã có) và 72 mục ngữ pháp, 19 bài, chia hai đợt. Luyện viết thêm 150 chữ do Codex làm riêng, trong đó 15 chữ hiện chưa có trong thẻ từ nào | 1.000 trên 1.000 từ, 96 trên 96 mục ngữ pháp, đủ 250 chữ viết tay, và tiêu chí chung |
| **5. Thi thử và xếp cấp** | Đề mô phỏng theo cấu trúc mới, xếp cấp và kiểm tra cuối cấp theo từ mới | Đúng số câu, thời gian, điểm đạt ở bảng trên. Đã xem đề mẫu chính thức. Đã rõ cấu trúc thi nói HSK 3, hoặc trang ghi rõ là chưa có |

Chặng 1 làm trước vì nhỏ, và người học cần biết ngay trang đang theo chuẩn nào. Sau chặng 2 là lúc nên cho vài người học thật dùng thử rồi mới làm tiếp.

## Tiêu chí nghiệm thu

Chặng 2, 3, 4 phải đạt đủ mọi dòng. Chưa kiểm thì ghi “chưa kiểm”, không ghi đạt.

| Tiêu chí | Đạt khi | Kiểm bằng |
|---|---|---|
| Bảo toàn dữ liệu | Mở bản mới bằng dữ liệu của mọi bản đã phát hành: bài đã xong, lịch ôn, điểm thi, lượt làm dở, ghi chú còn đủ. Sao lưu cũ nhập được, nhập lại không nhân đôi. 63 mã bài cũ không đổi | `preserve.test.js`, `e2e.js`, `lesson-ids.json` |
| Phiên bản ngân hàng đề | Bản đang chạy có trong `RELEASED` của `tools/build-mock-bank.js` trước khi đổi nội dung. 100 lượt thi mỗi cấp của mọi bản cũ mở lại đúng câu hỏi, đúng điểm | `preserve.test.js`, `mock-bank-*.json` |
| Độ phủ từ | Đủ số mục của cấp. Mục nhiều nghĩa phải có bằng chứng cho từng nghĩa. Đáp án viết tay được sửa bằng tay, không sinh từ công cụ | `hsk3.test.js` |
| Độ phủ ngữ pháp | Mọi mục của cấp ở tình trạng “Đã giảng”, có lời giảng, câu mẫu và câu luyện. Mục khái niệm chung thì ghi lý do không cần câu luyện | `build-grammar.js`, `hsk3.test.js` |
| Chữ viết tay | Danh sách chữ đã so với file gốc. Mỗi chữ có nét viết, có bài luyện viết. Trang nói rõ máy chấm được gì | Kiểm thử mới ở chặng 3 |
| Số từ mỗi bài | Giữ mức tối thiểu và tối đa đang có. Không hạ mức để kiểm thử đạt | `content.test.js`, `hsk3.test.js` |
| Nghe | Mọi câu mới có file tiếng, máy nghe lại khớp chữ. Ghi rõ là giọng máy hay giọng người. Có người nghe thử thì ghi tên phần đã nghe | `check-audio.py`, bản ghi nghe lại |
| Nói | Câu mới có mẫu cao độ. Trang chỉ gợi ý, không chấm điểm giả | `speech.test.js`, `e2e-speech.js` |
| Đọc | Đoạn đọc chỉ dùng từ đã học tới bài đó. Từ khác có chú thích | `content.test.js` |
| Viết | Câu xếp và câu gõ có đáp án đúng duy nhất, hoặc nhận đủ các cách đúng | `core.test.js`, người soát |
| Nội dung | Một lượt soát độc lập đọc trọn từng bài mới. Giáo viên bản ngữ xem ít nhất chặng 2, nếu chưa có thì ghi rõ | Bản ghi soát |
| Trình duyệt | Đủ kiểm thử trên Chromium, Firefox, WebKitGTK. Bản đóng gói chạy được. Điện thoại thật: ghi rõ đã thử máy nào | `regress-browser.js`, `e2e.js` |

Riêng chặng 5:
- **Đề mẫu chính thức**: đọc đủ đề mẫu HSK 1, 2, 3 của đơn vị tổ chức thi, lập bảng so từng phần. Hiện mạng làm việc chặn địa chỉ chứa đề mẫu.
- **Thi nói HSK 3**: tìm nguồn chính thức về cấu trúc. Chưa có nguồn thì không làm đề nói và trang phải ghi là chưa có.
- **Đề cũ và điểm cũ**: điểm của đề cấu trúc cũ vẫn xem được, có nhãn riêng, không trộn với điểm đề mới vì thang điểm khác nhau.

Mỗi chặng có nội dung đều phải: người soát độc lập đọc trọn từng bài; máy nghe lại mọi câu mới; chạy đủ kiểm thử trên Chromium, Firefox, WebKitGTK; thử với dữ liệu người học cũ; không ghi “đủ HSK 3.0” khi chưa đạt đủ số.

## Chia việc với Codex

| Việc | Đề nghị |
|---|---|
| PR 4, thi thử 3.3 | Tạm giữ, chưa gộp. PR 4 và PR 7 đều sửa `js/mock.js`, chặng 1.1 cũng sửa file này, nên khi mở lại phải ghép tay và giữ ngăn điểm mới. Ghi rõ là đề HSK 2.0 và dùng cấu trúc cũ. Phần máy chạy đề dùng lại được. Codex đổi HSK 2 và 3 sang cấu trúc mới, chỉnh lại HSK 1 theo đề mẫu mới. Đây là chặng 5 |
| PR 7, khung đến HSK 6 | Tạm giữ. Khung nạp bài hữu ích, nhưng mốc 150, 300, 600, 1.200, 2.500, 5.000 phải đổi thành 300, 500, 1.000, 2.000, 3.600, 5.400. PR này đang gồm cả PR 4 nên cần tách ra trước |
| Soạn HSK 4 đến 6 | Dừng tới khi HSK 1 đến 3 xong |
| Chặng 1 đến 4 | Claude làm. Codex không sửa `js/content*.js`, `js/skills-*.js`, `js/word-info.js` trong lúc đó |

## Rủi ro và việc cần người thật
- **Chưa có giáo viên bản ngữ.** Khoảng 38 bài mới sẽ do AI soạn và AI soát. Nên nhờ một giáo viên xem ít nhất chặng 2.
- **Giọng đọc.** Kho giọng người thật đang có trên máy chỉ khớp khoảng 25 từ trong số còn thiếu. Có thể phần lớn từ mới phải dùng giọng máy, như các câu hiện nay.
- **Thi nói.** HSK 3 bản mới có bài nói riêng. Tôi chưa xem được cấu trúc trên trang chính thức. Đây là tiêu chí phải giải quyết ở chặng 5.
- **Đề mẫu chính thức** nằm ở một địa chỉ khác, mạng làm việc đang chặn. Cần mở trước chặng 5.
- **Bản quyền.** Chỉ dùng danh sách từ và tên mục ngữ pháp. Không chép câu ví dụ, đề mẫu hay file đề cương vào trang.

## Đã quyết và còn chờ
1. Đã duyệt: cách A, thứ tự năm chặng, tạm giữ PR 4 và PR 7, chưa mở HSK 4 đến 6.
2. Đã duyệt ngày 25/12/2026: gộp chặng 1.1, bản phân bổ từ ở `ANH_HUONG_CHUYEN_TU.md`, bắt đầu chặng 2.
3. Đã duyệt ngày 26/12/2026: gộp chặng 2 lên trang, bắt đầu chặng 3.
4. Còn chờ: Codex nghiệm thu chặng 3, rồi chủ dự án mới quyết định đưa lên trang. Phần luyện viết 100 chữ do Codex phụ trách riêng.

## Nguồn
- Cấu trúc đề: chinesetest.cn, trang [HSK 1](https://www.chinesetest.cn/HSK/1?lang=cn), [HSK 2](https://www.chinesetest.cn/HSK/2?lang=cn), [HSK 3](https://www.chinesetest.cn/HSK/3?lang=cn).
- Đề cương: [bản đầy đủ](https://hsk.cn-bj.ufileos.com/3.0/%E6%96%B0%E7%89%88HSK%E8%80%83%E8%AF%95%E5%A4%A7%E7%BA%B21219.pdf), 406 trang, tạo tháng 12/2025.
- Danh sách dạng dữ liệu để tính: `chelsea6502/hsk-2025-data`, so chéo với `uranbekanarbaev/hsk-3.0-vocabulary-dataset`, `itsyujay/hsk3-vocabulary`, `Punpuf/hsk-syllabus-vocabulary-parser` trên GitHub.
- Ngày thi chính thức đầu tiên của bản mới, 13/12/2026: lấy từ các trang luyện thi. Trang chính thức có thông báo mở thi nhưng chưa đọc được nội dung.

## Kết quả chặng 1 (25/12/2026)
Ghi lại như lúc đó. Số từ và số mục ngữ pháp của phần này đã được thay bằng số ở chặng 1.1.
- So bằng mắt đủ 1.000 mục từ và 244 mục ngữ pháp với file gốc. Từ không lệch mục nào. Ngữ pháp lệch hai chỗ nhỏ ở bản chép, đã theo file gốc.
- Đếm lại theo cách đọc: 385 mục chưa có thẻ, không phải 377 như bản kế hoạch đầu. Chữ như 只, 得, 地 có nhiều cách đọc, trang mới dạy một.
- Trang chủ báo rõ đang xếp theo bản cũ và đã được bao nhiêu từ của bản mới. Trang từng từ và bộ lọc có cả hai cấp.
- Kiểm thử: 169 kiểm thử tự động, 87 kiểm thử màn hình, 15 kiểm thử ghi âm, 25 tình huống trên mỗi trình duyệt Chromium, Firefox, WebKitGTK đều đạt. Khi chạy dồn nhiều bộ cùng lúc, ba kiểm thử ghi âm trượt; chạy riêng thì đạt.
- Chưa thử trên điện thoại thật. Bảng ngữ pháp chưa có giáo viên xem. Danh sách chữ viết tay chưa so với file gốc, sẽ làm ở chặng 3.
