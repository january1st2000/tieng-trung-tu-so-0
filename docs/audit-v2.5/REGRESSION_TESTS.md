# Kiểm thử hồi quy

## Cách chạy

| Bộ | Lệnh | Kiểm gì |
| --- | --- | --- |
| Tính toán và nội dung | `npm test` | Quy tắc chấm, nhật ký, kế hoạch, sao lưu, nội dung 63 bài, kho cụm từ, âm thanh có đủ file |
| Trình duyệt, toàn trang | `node tests/e2e.js` (chia nhỏ: `PHAN=1/4`) | Mọi màn hình, bàn phím, tiếp cận, tràn màn, mất mạng, bộ nhớ đầy |
| Tình huống 2.5 | `node tests/regress-browser.js chromium` (hoặc `firefox`, `webkit`) | 25 tình huống và BUG-01 đến 05, chạy như nhau trên ba trình duyệt |

## Tình huống nào nằm ở đâu

“U” là `tests/regress.test.js`, `tests/regress-m8.test.js` hoặc `tests/phrases.test.js`, “T” là `tests/regress-browser.js`.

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


## 20 lỗi do kiểm thử độc lập tìm ra (M8)

Một người kiểm thử độc lập (AI, không đọc lời giải của người sửa) chạy 96 kịch bản trên Chromium: 66 đạt, 30 không đạt, gom thành 20 lỗi. Cả 20 đã sửa. Số lỗi trùng với số trong tên bài kiểm ở `tests/regress-m8.test.js`; lỗi thuộc màn hình có bài kiểm ở `tests/regress-browser.js` hoặc trong kịch bản của người kiểm thử.

| Số | Mức | Lỗi | Sau khi sửa |
| --- | --- | --- | --- |
| 1 | Nặng | Hai tab: trang chủ ở tab kia ghi đè, mất câu đầu tiên | Kế hoạch có ngăn riêng, chỉ ghi ngăn thật sự đổi |
| 2 | Nặng | Thi cuối cấp: câu nghe, đọc làm sai biến khỏi sổ lỗi khi tải lại | Lưu đủ nghĩa, còn đủ mọi câu |
| 3 | Nặng | Làm hết bài kiểm tra mà chưa bấm “Xem kết quả” thì mất điểm | Ghi điểm ngay ở câu cuối |
| 4 | Nặng | Làm lại cùng một câu cũng làm nhiệm vụ thành “Đã xong” | Đếm theo câu và theo lượt |
| 5 | Vừa | Luyện nói lại hôm sau không được ghi | Mỗi ngày ghi riêng |
| 6 | Vừa | Câu nghe bỏ qua vẫn thành từ đã tiếp xúc | Không tính |
| 7 | Vừa | Gộp file cùng ngày xóa dấu quên từ | Theo lần trả lời sau |
| 8 | Vừa | Gộp hai máy ra kết quả khác nhau tùy chiều | Hai chiều như nhau |
| 9 | Vừa | Luyện lỗi sai không theo bộ lọc vừa chọn | Theo đúng bộ lọc |
| 10 | Vừa | Luyện lại thì hiện kết quả lượt cũ | Mở lượt mới |
| 11 | Vừa | Bấm gợi ý làm lộ kết quả của chữ chưa chấm | Chỉ hiện kết quả của chữ đã chấm |
| 12 | Vừa | Chữ nhập có dấu nháy, dấu nhọn bị mất khi tải lại | Giữ nguyên văn |
| 13 | Vừa | Gộp file cũ làm sống lại lượt đã xong | Không |
| 14 | Vừa | Đổi số phút làm mất việc đã xong | Kế hoạch lập lại, việc đã làm hiện ở dòng “Hôm nay bạn còn làm” |
| 15 | Nhẹ | Lật thẻ mà “Kết quả từng câu” ghi như câu hỏi | Thẻ tự chấm nằm riêng |
| 16 | Nhẹ | Một câu đếm ở hai nhóm | Mỗi câu một nhóm |
| 17 | Nhẹ | Pinyin dài làm sổ lỗi tràn ngang ở 320 px | Tự xuống dòng |
| 18 | Nhẹ | Mở qua nửa đêm, kế hoạch vẫn của hôm trước | Tự sang ngày mới |
| 19 | Nhẹ | Gõ chữ Hán vào ô pinyin bị ghi “Sai nghĩa” | Nói đúng là sai dạng |
| 20 | Nhẹ | Trình duyệt chặn lưu thì không thấy phiên dở | Vẫn thấy trong cùng lần mở |

## Kết quả lượt cuối

Ngày 24/12/2026, trên bản đã ghép `main` (có thi thử 3.1). Máy ảo Ubuntu 24.04, Node 22.24.

| Bộ | Môi trường | Đạt | Trượt | Bỏ qua |
| --- | --- | --- | --- | --- |
| `npm test` | Node | 155 | 0 | 0 |
| `npm run test:e2e` | Chromium 159 | 87 | 0 | 0 |
| `regress-browser.js` | Chromium 159 | 24 | 0 | 0 |
| `regress-browser.js` | Firefox 162 | 24 | 0 | 0 |
| `regress-browser.js` | WebKitGTK 2.52.6, không phải Safari | 24 | 0 | 0 |
| Kịch bản của người kiểm thử độc lập | Chromium 159 | 109 | 1 | 0 |

- Kịch bản không đạt đòi nhiệm vụ đã xong nằm nguyên trong danh sách sau khi đổi số phút. Lỗi 14 được sửa theo cách khác, đã xem tận màn hình: việc đó hiện ở dòng “Hôm nay bạn còn làm”.
- Lượt đầu của `test:e2e` có một bài trượt ở phần xếp cấp. Nguyên nhân nằm ở bài kiểm: nó tìm đáp án trước khi màn hình kịp vẽ, trang cần tới 48 ms. Bản trên `main` cũng trượt như vậy. Đã cho bài kiểm chờ rồi chạy lại đủ 87.
