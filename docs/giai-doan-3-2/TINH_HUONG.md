# Tình huống của phần ghi âm và nhận xét

Nguyên tắc chung: không có tình huống nào tạo ra câu “sai”. Chưa đủ tín hiệu thì không ghi gì vào tiến độ. Đường tự luyện (nghe mẫu, đọc to, tự xác nhận) luôn còn.

| Tình huống | Trước 3.2 | Bây giờ | Kiểm ở |
|---|---|---|---|
| Mở màn, chưa bấm gì | Không xin micro | Không đổi | e2e-speech “chỉ xin micro sau khi bấm” |
| Không có micro | Báo, luyện tay | Không đổi | e2e, e2e-speech |
| Bị từ chối quyền | Báo, luyện tay | Không đổi | e2e, e2e-speech |
| Trình duyệt không có bộ ghi âm | Báo “không có micro” | Báo đúng là trình duyệt chưa ghi âm được | e2e-speech |
| Im lặng, tiếng rất nhỏ | Tính là đã ghi âm | “Chưa đủ tín hiệu”, không tính | speech.test, e2e-speech |
| Nhiễu, tiếng máy kêu đều | Tính là đã ghi âm | “Chưa đủ tín hiệu”, không tính | speech.test, e2e-speech |
| Ghi quá ngắn, vỡ tiếng, đọc hai lần | Tính là đã ghi âm | “Chưa đủ tín hiệu”, nói rõ vì sao | speech.test |
| Đọc khác câu mẫu | Không biết | “Bản ghi chưa khớp với câu mẫu”, vẫn tính là có ghi âm, không nhận xét thanh | e2e-speech |
| Bấm ghi hai lần liền | Một micro | Không đổi | e2e, e2e-speech |
| Đổi câu lúc đang xin quyền | Micro tắt khi quyền tới | Không đổi | e2e-speech |
| Đổi câu, đổi màn khi đang ghi | Micro tắt | Không đổi, có thêm lúc ẩn trang và đóng trang | e2e, e2e-speech |
| Mở câu mẫu khi đang ghi | Tiếng mẫu lọt vào bản ghi | Dừng ghi, báo lý do | e2e-speech |
| Quên bấm dừng | Ghi mãi | Tự dừng: 5 giây một tiếng, 12 giây câu ngắn, 40 giây câu trong bài | e2e-speech |
| Bấm ghi lại khi đang phân tích | Không có | Kết quả cũ bị bỏ | mới đọc mã `mic.js`, chưa có kiểm thử riêng |
| Trình duyệt không giải mã được bản ghi | Không có | Nói rõ, vẫn nghe lại được, vẫn tính là đã ghi âm | e2e-speech |
| Mất mạng, không tải được câu mẫu | Không có | “Chưa chắc”, không đoán | e2e-speech |
| Ghi lại, tải lại trang, hai tab | Một lượt mỗi câu mỗi ngày | Không đổi, màn mới cũng vậy | speech.test, e2e-speech, regress-browser |
