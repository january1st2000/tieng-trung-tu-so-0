# Thi thử HSK 2.0 · Mô phỏng

Vào **Thi thử HSK → Mô phỏng** ở cấp muốn thử. Có thể mở thẳng `#thi-thu/hsk1/mo-phong`, `#thi-thu/hsk2/mo-phong` hoặc `#thi-thu/hsk3/mo-phong`. Thử âm thanh, chờ nghe hết, rồi bấm **Bắt đầu thi**. Luyện tập 3.1 vẫn ở `#thi-thu/hsk1`, `#thi-thu/hsk2` và `#thi-thu/hsk3`.

## Ma trận bản 1

Các đường dẫn dưới đây dẫn tới tài liệu tham chiếu về cấu trúc. Dự án tự soạn đề và vẽ tranh. Mỗi cấp có một đề cố định. Làm lại sẽ gặp cùng câu hỏi.

| Mã và mẫu tham chiếu | Nghe | Soát | Đọc | Viết | Tổng |
| --- | --- | --- | --- | --- | --- |
| MP101 · [HSK 1](https://admin.chinesetest.cn/userfiles/file/HSK/level1/H11004.pdf) | 20 câu, 15 phút | 3 phút | 20 câu, 17 phút | — | 35 phút |
| MP201 · [HSK 2](https://admin.chinesetest.cn/userfiles/file/HSK/level2/H20901.pdf) | 35 câu, 25 phút | 3 phút | 25 câu, 22 phút | — | 50 phút |
| MP301 · [HSK 3](https://www.chinesetest.cn/userfiles/file/HSK/level3/H31001.pdf) | 40 câu, 35 phút | 5 phút | 30 câu, 30 phút | 10 câu, 15 phút | 85 phút |

| Đề | Câu nghe | Câu đọc và viết |
| --- | --- | --- |
| MP101 | 1–5 xét tranh, 6–10 nghe câu chọn tranh, 11–15 nghe hội thoại chọn tranh, 16–20 trả lời | 21–25 xét tranh, 26–30 chọn tranh, 31–35 chọn lời đáp, 36–40 điền từ |
| MP201 | 1–10 xét tranh, 11–20 chọn tranh, 21–30 nghe ngắn, 31–35 nghe dài | 36–40 chọn tranh, 41–45 điền từ, 46–50 xét nhận định, 51–60 chọn lời đáp |
| MP301 | 1–10 chọn tranh, 11–20 xét nhận định, 21–30 nghe ngắn, 31–40 nghe dài | 41–50 chọn lời đáp, 51–60 điền từ, 61–70 đọc đoạn, 71–75 xếp câu, 76–80 nhập chữ |

## Cách vận hành

- `js/papers.js` lưu mã, phiên bản, số lượt nghe, câu hỏi, loại câu, bài ôn và lời giải. Vị trí câu trong ma trận xác định kỹ năng. Đáp án trắc nghiệm đánh số từ 0. Câu Viết dùng chữ cần nhập hoặc câu mẫu chia theo từng thẻ, có thể khai báo thêm các trật tự được chấp nhận trong `alternatives`.
- `js/pictures.js` vẽ SVG tại chỗ từ mã bắt đầu bằng `@`. Phần nghe dùng bản thu của chính dự án tại `audio/cau/<TT.sentenceKey(zh)>.mp3`. Các câu nói riêng lẻ có thể quen thuộc. Hệ thống kiểm tra trùng nguyên hội thoại và trùng câu đọc đã điền đáp án. Kiểm tra này không phát hiện mọi trường hợp diễn đạt tương đương.
- `seconds` là thời lượng một lượt, tính theo tổng các bản thu rồi làm tròn lên. Mỗi câu phát hai lượt. Phần thời gian còn lại được chia đều cho các câu, gồm cả khoảng nghỉ giữa hai lượt. Hạn giờ vẫn chạy khi đổi thẻ hoặc mất mạng. Sau khi quay lại, bài chuyển đến câu theo đồng hồ. Nếu còn trong cùng câu, trình phát tiếp tục từ câu thoại chưa phát trọn. Khi không phát được, bấm **Nghe tiếp** trước khi hết thời gian của câu đó.
- Trong lúc nghe, bản đồ câu hỏi chỉ hiện tiến độ. Có thể sửa đáp án khi soát, trước khi chuyển sang Đọc. Việc nộp sớm sẽ khóa phần vừa nộp và bắt đầu tính giờ phần kế tiếp ngay.
- Lượt Mô phỏng và năm điểm gần nhất của mỗi đề nằm trong khóa riêng, ví dụ `thi-thu/hsk1/mo-phong/MP101-v1`. Tăng phiên bản khi sửa nội dung đề đã phát hành. Trang chỉ hiển thị phiên bản hiện hành. Lịch sử các phiên bản khác vẫn chịu hạn mức lưu trữ chung của trình duyệt.
- Mỗi kỹ năng lấy số câu đúng chia tổng số câu, nhân 100 và làm tròn. Mốc tham khảo là 120/200 hoặc 180/300. Bài bỏ trống và câu xếp chưa đủ thẻ tính 0. Kết quả được tính trên máy, chỉ phục vụ tự học.

## Phạm vi cần thẩm định

Đây là bản mô phỏng trên web. Câu hỏi nghe hiểu hiện bằng chữ, tranh là minh họa đơn giản và phần Viết dùng thẻ cùng bàn phím. Nhịp nghe, cách chuyển câu và công thức điểm có thể khác kỳ thi thật. HSK 1–2 có pinyin. HSK 3 chỉ cho pinyin ở dạng điền chữ. Bản dịch hội thoại và giải thích chỉ hiện sau khi nộp toàn bài.

Ưu tiên giáo viên kiểm tra MP101 trước. Với cả ba đề, cần nghe lại mạch hội thoại và giọng người nói, đối chiếu từ ngoài cấp, biến điệu, độ khó và các lựa chọn có thể cùng hợp lý. Chú ý tranh nơi làm việc MP301-06, nhận định MP301-19 và các trật tự tự nhiên khác ở MP301-71 đến MP301-75. Chưa có kết quả thử với học viên hoặc thẩm định chuyên môn.

## Kiểm tra lại

Chạy `npm test`, `node tests/e2e.js` và `node tests/regress-browser.js chromium` trong môi trường có Playwright và Chromium. Dùng `node tools/build-preview.js /tmp/build33` để tạo bản đóng gói và `CHI='mô phỏng|thi thử' node tests/e2e.js /tmp/build33` để kiểm tra lại các luồng thi trên bản đó.
