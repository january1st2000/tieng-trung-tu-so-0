# Nguyên nhân gốc của năm lỗi

Mỗi lỗi được tái hiện trên bản đang chạy (9760fe1) trước khi sửa. Kết quả tái hiện ghi ở cột “Trước”.

## BUG-01: đúng nhờ gợi ý nhưng sổ lỗi ghi “Không trả lời”

| | |
| --- | --- |
| Trước | Màn hình ghi “Đúng, nhờ gợi ý”, sổ lỗi có 1 mục “Bạn trả lời: Không trả lời”, nhật ký ngày: nghe 0 đúng trên 1 |
| Nguyên nhân gốc | Cả trang chỉ có một giá trị đúng/sai (`ok`). Phần nghe chép gộp “có dùng gợi ý” vào `ok = false`, rồi gửi sang sổ lỗi kèm câu trả lời trống. Phần viết và bảng điểm làm y như vậy |
| Cách sửa | Một mô hình kết quả chung (`js/record.js`): CORRECT, CORRECT_WITH_HINT, INCORRECT, SKIPPED, REVEALED, UNANSWERED, CORRECT_AFTER_RETRY. Mọi loại bài đều ghi qua một cửa là `TT.answer`. Thêm PRACTICED cho việc tự luyện không chấm (thẻ, luyện nói) |
| Dữ liệu cũ | Mục “Không trả lời” do lỗi này tạo ra được gỡ khi nâng dữ liệu lên phiên bản 3. Lỗi sai thật giữ nguyên |

## BUG-02: kế hoạch hôm nay đếm sai

| | |
| --- | --- |
| Trước | Làm 2 câu nghe chép bài 1 thì nhiệm vụ nghe của **bài 4** thành “Đã làm 2 trên 5”, nhiệm vụ kiểm tra cũng thành “2 trên 5” |
| Nguyên nhân gốc | Tiến độ lấy từ tổng số câu trong ngày của từng kỹ năng, không biết câu đó thuộc bài nào, dạng nào. Mục tiêu suy từ số phút, không nhìn số câu bài thật sự có |
| Cách sửa | Mỗi nhiệm vụ có mã, bài, cấp, kỹ năng, dạng bài, ngày, mục tiêu. Tiến độ đếm từ nhật ký sự kiện khớp đúng bài và dạng; một câu thuộc nhiều nhất một nhiệm vụ. Mục tiêu không vượt số câu có thật. Tổng phút luôn đúng 5, 10, 15, 30, 60 (`js/plan.js`) |

## BUG-03: không nhận ra phiên đang dở

| | |
| --- | --- |
| Trước | Đang ở câu 3 trên 6, trang chủ không nhắc gì, Thống kê ghi “Chưa có bài nào đang học dở” |
| Nguyên nhân gốc | Trang chủ và Thống kê chỉ đọc “vị trí gần nhất” của bài chưa xong. Các lượt làm dở có lưu nhưng không màn nào đọc tới. Riêng nghe chép, đổi dạng bài còn ghi đè lượt cũ |
| Cách sửa | `TT.sessions` liệt kê mọi lượt dở, xếp theo lần làm việc thật gần nhất. Mở ra xem không tính. Mỗi dạng nghe chép có lượt riêng. Trang chủ có khung “Tiếp tục phiên học gần nhất”; Thống kê tách năm nhóm |

## BUG-04: sổ lỗi hiện sai dạng đáp án

| | |
| --- | --- |
| Trước | 吗 gõ `ma1` thì ghi “Đáp án: 吗”, phần giải thích trống |
| Nguyên nhân gốc | Đáp án lấy chung một ô cho mọi dạng câu hỏi, thường là chữ Hán. Không có bước nào so câu trả lời với đáp án để gọi tên lỗi |
| Cách sửa | `TT.rightOf` trả đáp án đúng dạng câu hỏi yêu cầu, `TT.diagnose` gọi tên lỗi (thanh điệu, thanh mẫu, vận mẫu, chữ Hán, nghĩa, ngữ pháp, trật tự từ, thiếu từ, thừa từ) và viết lời giải thích |
| Kiểm | Bài kiểm chạy qua mọi câu hỏi của cả 63 bài: câu nào sai cũng có đáp án, loại lỗi và lời giải thích |

## BUG-05: số liệu cũ vô lý

| | |
| --- | --- |
| Trước | 1 bài xong, 0 ngày học, “Từ đã tiếp xúc 723 trên 723” |
| Nguyên nhân gốc | Mở bài là đánh dấu “đã xem phần từ”, và thẻ mức 0 (tạo sẵn, chưa học) cũng bị đếm là đã gặp |
| Cách sửa | Chỉ tính từ đã trả lời, đã lật thẻ, đã bấm nghe hoặc bấm xem nghĩa. Dữ liệu cũ thiếu nhật ký thì ghi “Chưa có dữ liệu lịch sử”, không tự bịa số |
