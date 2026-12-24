# Kiểm thử hồi quy

## Cách chạy

| Bộ | Lệnh | Kiểm gì |
| --- | --- | --- |
| Tính toán và nội dung | `npm test` | Quy tắc chấm, nhật ký, kế hoạch, sao lưu, nội dung 63 bài, kho cụm từ, âm thanh có đủ file |
| Trình duyệt, toàn trang | `node tests/e2e.js` (chia nhỏ: `PHAN=1/4`) | Mọi màn hình, bàn phím, tiếp cận, tràn màn, mất mạng, bộ nhớ đầy |
| Tình huống 2.5 | `node tests/regress-browser.js chromium` (hoặc `firefox`, `webkit`) | 25 tình huống và BUG-01 đến 05, chạy như nhau trên ba trình duyệt |

## Tình huống nào nằm ở đâu

“U” là `tests/regress.test.js` hoặc `tests/phrases.test.js`, “T” là `tests/regress-browser.js`.

| Số | Tình huống | U | T |
| --- | --- | --- | --- |
| 1, 2 | Đúng lần đầu; đúng nhờ gợi ý (BUG-01) | có | có |
| 3, 4 | Sai rồi sửa đúng; sai nhiều lần | có | có |
| 5, 6 | Bỏ qua; xem đáp án | có | có |
| 7, 8, 9 | Tải lại trước khi chấm, sau khi chấm, giữa lượt làm lại | có | có |
| 10, 11 | Chuyển bài, chuyển cấp khi đang dở (BUG-03) | có | có |
| 12 | Nhiều tab | có | có |
| 13, 14 | Bài 1 không tăng bài 4; nghe chép không tăng kiểm tra (BUG-02) | có | có |
| 15, 16 | Học lại bài đã xong; điểm gần nhất và tốt nhất | có | có |
| 17, 18 | Xuất, nhập nhiều lần; hợp nhất hai bản sao lưu | có | có |
| 19 | Dữ liệu bản cũ (BUG-05) | có | có |
| 20, 21 | Tìm bằng các kiểu pinyin; tìm 你好 | có | có |
| 22 | Đáp án pinyin trong sổ lỗi (BUG-04) | có | có |
| 23 | Độ phủ HSK cộng dồn | có | có |
| 24 | Số trên màn hình khớp nhật ký gốc | có | có |
| 25 | Mọi đường dẫn bài học | có | có |
| | Chín cỡ màn 320 đến 1920, mười hai màn, không tràn ngang | | có |

