# Báo cáo nghiệm thu giai đoạn 2.5

Ngày 24/12/2026. “Trước” là bản 9760fe1. “Sau” là nhánh `claude/giai-doan-2-5` đã ghép `main` (có thi thử 3.1).

## 1. Nguyên nhân gốc từng lỗi

| Lỗi | Nguyên nhân gốc |
| --- | --- |
| BUG-01 | Cả trang chỉ có một giá trị đúng hoặc sai, nên “đúng nhờ gợi ý” bị gửi sang sổ lỗi như câu sai |
| BUG-02 | Tiến độ lấy từ tổng số câu trong ngày, không biết câu thuộc bài nào |
| BUG-03 | Phiên dở có lưu nhưng trang chủ và Thống kê không đọc tới |
| BUG-04 | Mọi dạng câu hỏi dùng chung một ô đáp án, thường là chữ Hán |
| BUG-05 | Mở bài, hoặc có thẻ chưa học, cũng bị đếm là đã tiếp xúc từ |

Chi tiết: `ROOT_CAUSE_ANALYSIS.md`. Kiểm thử độc lập tìm thêm 20 lỗi, đã sửa hết: `REGRESSION_TESTS.md`.

## 2. File đã sửa

So với bản trước, không kể âm thanh và tài liệu: 51 file. Thêm 224 file âm thanh, bỏ 1. Danh sách ở cuối báo cáo.

## 3 và 4. Kiểm thử trước và sau

| Bộ | Trước | Sau: đạt | Trượt | Bỏ qua |
| --- | --- | --- | --- | --- |
| `npm test` | 84 trên 84 | 155 | 0 | 0 |
| `npm run test:e2e`, Chromium | 84 trên 84 | 87 | 0 | 0 |
| Hồi quy, Chromium, Firefox, WebKitGTK | Chưa có | 24 mỗi trình duyệt | 0 | 0 |
| Kịch bản của người kiểm thử độc lập | Chưa có | 109 | 1 | 0 |

Bộ kiểm thử cũ đạt hết mà năm lỗi vẫn có, vì khi đó chưa bài nào kiểm những chỗ này. Cả năm lỗi đã được tái hiện trên bản trước. Kịch bản không đạt và lý do: cuối `REGRESSION_TESTS.md`.

## 5 và 8. Từ vựng và độ phủ

| Học hết cấp, cộng dồn | Trước | Sau |
| --- | --- | --- |
| HSK 1 | 120 trên 150 (80,0%) | 150 trên 150 (100%) |
| HSK 2 | 264 trên 301 (87,7%) | 301 trên 301 (100%) |
| HSK 3 | 598 trên 598 (100%) | 598 trên 598 (100%) |

Số thẻ từ giữ nguyên 723. Chia theo cấp: 142, 204, 377 thành 172, 211, 340. Vì sao là 301 và 598 chứ không phải 300 và 600: `HSK_COVERAGE.md`.

## 6. Từ đã chuyển cấp hoặc chuyển bài

58 từ: 30 từ HSK 1 và 28 từ HSK 2 được đưa về đúng cấp, gồm cả 9 từ nêu trong yêu cầu. Danh sách từng từ, bài cũ, bài mới: `VOCABULARY_MAPPING.md`.

## 7. Từ còn thiếu hoặc chưa xác minh

- Còn thiếu so với danh sách đã dùng: không có.
- Chưa xác minh: danh sách lấy từ kho cộng đồng ghi là bản 2012. Trang của đơn vị tổ chức kỳ thi bị mạng làm việc chặn nên chưa đối chiếu trực tiếp.

## 9. Cụm từ giao tiếp

140 cụm, đủ 16 nhóm tình huống. Không cộng vào số từ HSK. Cả 9 cách gõ trong yêu cầu đều tìm ra 你好.

## 10. Kiểm 63 bài

Ba người soát (AI) đọc trọn 63 bài: 2 lỗi nặng đã sửa, 36 lỗi nhẹ, 8 chỗ chưa chắc. Việc đã sửa và chỗ cố ý giữ nguyên: `CONTENT_CORRECTIONS.md`. **Chưa có giáo viên bản ngữ xem.**

Âm thanh chỉ kiểm bằng máy: đo tín hiệu và nhận dạng giọng nói. Chưa có người nghe lại. Còn 11 file có khoảng 0,3 giây im lặng ở đầu và 2 file máy đánh dấu tốc độ lạ.

## 11. Chuyển dữ liệu cũ

Dữ liệu bản đầu và dữ liệu giai đoạn 2 đọc được đủ, chạy lại không đổi thêm. Thiếu lịch sử thì ghi “Chưa có dữ liệu lịch sử”. Đã thử nhập, gộp nhiều lần, gộp hai chiều, file hỏng và hoàn tác. Đây là dữ liệu do bài kiểm dựng theo dạng cũ, không phải dữ liệu của người học thật.

## Hiệu năng

Màn 390 px, mạng 4G chậm, máy chậm đi 4 lần, lấy số giữa của 5 lần mở:

| | Bản trên `main` | Nhánh này |
| --- | --- | --- |
| Hiện nội dung chính của trang chủ | 2.772 ms | 2.784 ms |

Trước giai đoạn 2.5, lần đo trước đó cho 2.580 ms: trang nặng hơn một chút vì có thêm nội dung. Khi đã trả lời 9.000 câu: dữ liệu chiếm 654 KB, mỗi lần lưu 2,7 ms, năm màn chính vẽ trong 10 đến 60 ms (không làm chậm máy).

## 12. Còn tồn tại

- Chưa thử trên iPhone, máy Mac, điện thoại Android thật, trình đọc màn hình thật.
- Chưa có giáo viên bản ngữ soát nội dung, chưa có người nghe lại âm thanh.
- Độ phủ ngữ pháp không ghi phần trăm vì chưa có danh sách đủ tin cậy.
- Nhật ký từng câu giữ 1.500 câu mới nhất; tổng số thì giữ đủ.
- Ghi nhận nhỏ, chưa đổi: giữ phím Enter khi trả lời đúng thì trang qua luôn câu sau; màn Cụm từ nhớ bộ lọc cũ; gõ liền `xinchao` không ra 你好.

## Danh sách file

`README.md` `css/style.css` `index.html` `js/app.js` `js/content-compare.js` `js/content-grammar.js` `js/content-hsk1b.js` `js/content-hsk2.js` `js/content-hsk2b.js` `js/content-hsk3.js` `js/content-hsk3b.js` `js/content-phrases.js` `js/content-review.js` `js/content.js` `js/core.js` `js/dictation.js` `js/learn.js` `js/page-mistakes.js` `js/page-phrases.js` `js/page-stats.js` `js/page-today.js` `js/page-words.js` `js/pages.js` `js/phrases.js` `js/plan.js` `js/quiz.js` `js/record.js` `js/skills-hsk2.js` `js/skills-hsk3.js` `js/skills.js` `js/store.js` `js/strokes-hsk1.js` `js/strokes-hsk2.js` `js/strokes-hsk3.js` `js/strokes.js` `package.json` `tests/content.test.js` `tests/core.test.js` `tests/e2e.js` `tests/learn.test.js` `tests/phrases.test.js` `tests/regress-browser.js` `tests/regress-m8.test.js` `tests/regress.test.js` `tools/audio-list.js` `tools/build-audio.py` `tools/build-preview.js` `tools/content-files.js` `tools/dump-lessons.js` `tools/hsk-cumulative.js` `tools/hsk-table.js`

