# Tiến độ giai đoạn 2.5

Nhánh làm việc: `claude/giai-doan-2-5`, tách từ 9760fe1. Trang đang chạy (`main`) chưa bị đụng tới.

| Mốc | Trạng thái | Bằng chứng | Commit |
| --- | --- | --- | --- |
| M1 Nguyên nhân gốc | Xong | `ROOT_CAUSE_ANALYSIS.md` | (tài liệu) |
| M2 Kiểm thử tái hiện | Xong | `tests/regress.test.js`, chạy lại từng lỗi trên bản đang chạy | d934fd1 |
| M3 Chuẩn hóa dữ liệu | Xong | `DATA_CONSISTENCY.md`, `js/record.js` | d934fd1 |
| M4 Sửa BUG-01 đến 05 | Xong | `REGRESSION_TESTS.md` | d934fd1 |
| M5 Từ vựng HSK | Xong | `HSK_COVERAGE.md`, `VOCABULARY_MAPPING.md` | 0d77bae |
| M6 Cụm từ giao tiếp | Xong | `js/content-phrases.js`, `tests/phrases.test.js` | fe40ff4 |
| M7 Soát chéo 63 bài | Xong phần AI soát được, chưa có giáo viên bản ngữ | `CONTENT_CORRECTIONS.md` | 4835e69 |
| M8 Kiểm thử toàn diện | Đang làm: người kiểm thử độc lập đang chạy | `REGRESSION_TESTS.md` | |
| M9 Hiệu năng, giao diện | Đã đo | `FINAL_REPORT.md` mục hiệu năng | |
| M10 Báo cáo nghiệm thu | Chưa | `FINAL_REPORT.md` | |

M5 làm trước M2 đến M4 về thứ tự commit vì hai việc chạy song song; kiểm thử tái hiện viết trước khi sửa.

## Việc tiếp theo nếu phải dừng

1. Đọc kết quả của người kiểm thử độc lập, viết kiểm thử cho từng lỗi rồi sửa.
2. Chạy lại `npm test`, `tests/e2e.js`, `tests/regress-browser.js` trên ba trình duyệt.
3. Viết `FINAL_REPORT.md`, cập nhật bản xem trước, xin phép chủ dự án trước khi đưa lên `main`.
