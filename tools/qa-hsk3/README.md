# Kiểm định độc lập cho chặng chuyển HSK 1–3

Dùng Node 22 trở lên và các gói phát triển của dự án. Chạy từ thư mục gốc trên hai bản mã nguồn tin cậy. Các lệnh chỉ đọc bài học. Báo cáo mặc định là Markdown, thêm `--json` để lọc theo mã. Lỗi trả mã 1. Cảnh báo cần người kiểm tra chỉ trả mã 1 khi dùng `--strict`.

```sh
node --test tools/qa-hsk3/audit.test.js
node tools/qa-hsk3/audit.js > /tmp/hsk-review.md
# Tùy chọn kiểm tra tín hiệu bằng Python 3, numpy và ffmpeg
node tools/audio-list.js > /tmp/hsk-list.json
python3 tools/check-audio.py /tmp/hsk-list.json /tmp/hsk-signal.json
# Chọn mốc cần giữ tương thích. Dùng thư mục tạm mới.
before=$(mktemp -d)
git archive 112ae39 js tools | tar -x -C "$before"
node tools/qa-hsk3/audit.js --baseline "$before" --quality /tmp/hsk-signal.json --json > /tmp/hsk.json
```

Tạo lại tệp tín hiệu cùng lần chạy nếu đã sửa âm thanh. Không có tham số thì chỉ kiểm tra đủ tệp có dữ liệu, bỏ qua so hai phiên bản. Đọc cả đầu ra của check-audio.py để xem tốc độ và âm lượng. Không suy ra chất lượng phát âm từ tín hiệu.

## Cách đọc

- exact đếm mục khớp cách đọc có dấu trên thẻ chính, dạy chậm nhất ở cấp đang xét. cards đếm thẻ riêng biệt. published lấy từ TT.HSK3. Các số này có thể khác nhau vì thanh nhẹ, biến thể và nhiều nghĩa. Không dùng exact thay số công bố. Đối chiếu riêng 面条儿 và 聊天儿 với dạng không có 儿.
- tone và other-reading yêu cầu xem lại cách đọc. secondary dẫn tới phần ôn. Các phép tìm từ khóa tiếng Việt cho 点, 会, 过去, 站, 花 chỉ gợi ý bằng chứng. Đặc biệt xem meaning-without-example trước khi tính đủ nghĩa. Kiểm tra pinyin toàn câu, gồm biến điệu 一 và 不, dùng lại bộ kiểm thử pinyin-pro của dự án.
- above-level, late-card và outside-list là các hướng lệch cấp của thẻ. before-lesson báo từ chưa học trong câu đã tách từ, trừ từ phụ. Một số ngoại lệ có chủ ý.
- Kiểm tra thứ tự, số dòng và bài dẫn ở ba bảng ngữ pháp. Hai phép thử riêng tìm lượng từ 包 và 给 dẫn đối tượng. Cần giáo viên xác nhận các kết luận ngữ nghĩa. multiple-in-evidence chỉ báo khi bản dịch dòng gợi ý chứa nhiều lựa chọn, kể cả khi một đáp án là chuỗi con của đáp án khác.
- So mã bài, vị trí thẻ và hai trường cũ của TT.INFO. Tạo 100 lượt mỗi cấp với một câu đã trả lời và lịch sử, tuần tự hóa rồi khôi phục, so cả đề và trạng thái. Đây là kiểm thử trong bộ nhớ, không đọc hồ sơ thật trên thiết bị. Nếu xuất hiện legacy-mock, giữ phiên bản đề cũ để khôi phục trước khi phát hành nội dung mới.
