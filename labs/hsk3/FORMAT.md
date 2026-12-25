# Chặng 5.0 · Đề luyện HSK 3.0 cấp 1–3

Đặc tả độc lập với đề HSK 2.0. Ngày đối chiếu 25/12/2026. Dùng cho chế độ mô phỏng làm bài có thời gian chuyển đáp án. Chưa xác nhận mọi khác biệt giữa hình thức thi giấy và thi máy.

## Thời gian và điểm theo đơn vị tổ chức

| Bài thi | Nghe | Chuyển đáp án | Đọc | Viết | Câu | Phút | Đạt |
|---|---:|---:|---:|---:|---:|---:|---:|
| [HSK 1](https://www.chinesetest.cn/HSK/1?type=1) | 12 | 3 | 20 | — | 40 | 35 | 120/200 |
| [HSK 2](https://www.chinesetest.cn/HSK/2?lang=cn) | 17 | 3 | 25 | 10 | 60 | 55 | 180/300 |
| [HSK 3](https://www.chinesetest.cn/HSK/3?lang=cn) | 23 | 5 | 30 | 20 | 70 | 78 | 180/300 |

Các cột kỹ năng tính bằng phút. Phần nghe có thời lượng xấp xỉ. Ứng dụng lấy mốc cố định cho đồng hồ. Chuyển đáp án chỉ cho sửa câu nghe. Không cộng thêm thời gian làm thủ tục.

[Bài nói HSK 3](https://www.chinesetest.cn/HSKK/1?lang=cn) có 15 câu trong khoảng 15 phút, gồm 6 phút chuẩn bị. Câu 1–8 nghe nhắc lại, 9–13 nhìn tranh nói, 14–15 trả lời câu hỏi. Đạt từ 60/100. Lưu bài riêng, không cộng vào 300 điểm. Chưa chia thời gian chuẩn bị theo từng câu khi chưa xác nhận lịch phát. Chưa triển khai thu âm và chấm nói.

## Ma trận ngân hàng đề viết và nghe

Số phần và số câu lấy theo các trang trên. Đối chiếu dạng bài với đề luyện của CLI cho [cấp 1](https://studycli.org/chinese-tools/hsk-1-practice-test/), [cấp 2](https://studycli.org/chinese-tools/hsk-2-practice-test/) và [cấp 3](https://studycli.org/chinese-tools/hsk-3-practice-test/). Các dạng và số lượt phát dưới đây là lựa chọn mô phỏng. Cần duyệt lại bằng [gói đề mẫu của đơn vị tổ chức](https://www.chinesetest.cn/hsk?lang=cn) trước khi phát hành.

| Cấp | Kỹ năng | Phần 1 | Phần 2 | Phần 3 | Phần 4 |
|---|---|---|---|---|---|
| 1 | Nghe | 1–5 nghe chọn tranh | 6–10 chọn lời đáp | 11–15 ghép hội thoại với tranh | 16–20 nghe câu rồi trả lời |
| 1 | Đọc | 21–25 ghép câu với tranh | 26–30 ghép hỏi đáp | 31–35 điền từ | 36–40 đọc hiểu |
| 2 | Nghe | 1–5 nghe chọn tranh | 6–15 ghép hội thoại với tranh | 16–25 hỏi đáp về hội thoại | — |
| 2 | Đọc | 26–30 ghép câu với tranh | 31–35 điền từ | 36–45 ghép câu | 46–50 đọc hiểu |
| 2 | Viết | 51–55 chọn bộ phận chữ còn thiếu | 56–60 viết chữ theo pinyin | — | — |
| 3 | Nghe | 1–10 ghép hội thoại với tranh | 11–20 hỏi đáp về hội thoại | 21–30 nghe đoạn nói rồi trả lời | — |
| 3 | Đọc | 31–40 ghép câu | 41–50 điền từ | 51–60 đọc hiểu | — |
| 3 | Viết | 61–65 viết chữ theo pinyin | 66–70 dùng từ đặt câu theo tranh | — | — |

## Quy ước dữ liệu

- `formats.mjs` xuất `formats` và `blueprint(level)`. Mỗi đề đã duyệt là một bản JSON có `id`, `version`, `level` và mảng `questions` đúng thứ tự. Mỗi lần sửa đề hoặc tài nguyên phải tăng phiên bản và giữ tệp cũ cho lượt đang thi. Chọn giữa các đề hoàn chỉnh, không sinh lại từ bài học hay xáo trộn nhóm dùng chung.
- Mỗi câu có `id` ổn định trong đề, `kind` theo ma trận, `prompt` và `explanation` bằng lời của người biên soạn. Có thể thêm `pinyin`, `group` và `lesson`. Với nhóm ghép, giữ cùng thứ tự lựa chọn trong nhóm năm câu. Mỗi `group` chỉ dùng cho một nhóm. Phần hiển thị phải ẩn lời giải và khóa đáp án đến lúc nộp.
- Câu chọn dùng `options` là mảng chuỗi và `key` là chỉ số từ 0. Dạng tranh dùng đường dẫn ảnh của dự án cho từng lựa chọn. Câu bộ phận chữ cần `image` hiển thị chữ khuyết. Câu viết chữ dùng `pinyin` và `accepted` gồm các chữ được chấp nhận. Câu đặt câu cần `image`, `word` và mẫu tham khảo trong lời giải. Để người chấm xem từ bắt buộc, nội dung tranh và ngữ pháp.
- Câu nghe có `audio` gồm `src`, `atMs` tính từ đầu phần nghe, `durationMs` mỗi lượt và `gapMs` giữa hai lượt. Kiểm tra lịch không đè nhau và không tràn sang thời gian chuyển đáp án. Tệp có sẵn được cấp quyền sử dụng, đường dẫn tương đối. Kiểm tra bản quyền, pinyin, tốc độ, độ rõ và mức âm khi duyệt từng đề.
- Mỗi kỹ năng tối đa 100 điểm. Điểm luyện tập ước tính theo tỉ lệ đúng trong kỹ năng, làm tròn đến đơn vị. Câu bỏ trống tính 0. Câu mở có bài làm chờ người chấm, chưa kết luận đạt khi còn chờ. Không dùng công thức này để dự đoán điểm chuẩn hóa chính thức.
- Mỗi lượt có mã riêng, lưu mốc thời gian, đề và đáp án tách khỏi dữ liệu cũ. Kiểm thử tải lại giữa hai lượt phát, tab ngủ qua nhiều phần, thay đổi ngân hàng, hết dung lượng, hai tab cùng sửa và nộp lặp. Không tự xóa lượt lỗi.

Điều kiện đưa vào trang học gồm đề thật do nhóm tự biên soạn và duyệt, tài nguyên có quyền sử dụng, đối chiếu đề mẫu, kiểm tra thiết bị thật và thử khôi phục dữ liệu cũ. Chưa bật trong trang học hoặc thay thế PR 4.
