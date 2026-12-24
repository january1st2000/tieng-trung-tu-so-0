# Dữ liệu: một nguồn, một cách đếm

## Các ngăn trong trình duyệt (phiên bản dữ liệu 3)

| Tên | Chứa gì |
| --- | --- |
| `tieng-trung-v1` | Lịch ôn, bài đã xong, kết quả tốt nhất. Giữ nguyên hình dạng từ bản đầu |
| `tieng-trung-v2` | Bộ đếm theo ngày và theo từ, kết quả gần nhất, lịch sử kiểm tra, lỗi sai, ghi chú, cài đặt |
| `tieng-trung-ke-hoach` | **Mới (M8).** Kế hoạch hôm nay. Trang chủ tự ghi ngăn này nên phải tách khỏi dữ liệu học |
| `tieng-trung-nhat-ky` | **Mới.** Nhật ký từng câu, tối đa 1.500 sự kiện mới nhất |
| `tieng-trung-dong-ho` | **Mới.** Đồng hồ chung để hai tab không cùng cộng một giây |
| `tieng-trung-phien/…` | Các lượt làm dở. Nghe chép tách theo dạng: `bai-1/chep/py` |

Vì ngăn cũ giữ nguyên hình dạng, quay về bản cũ của trang thì người học vẫn thấy đủ tiến độ.

## Một sự kiện

`eventId, sessionId, lessonId, levelId, skill, exerciseType, questionId, wordId, userAnswer, correctAnswer, firstResult, finalResult, hintCount, attemptCount, durationMs, timestamp, day`

- `eventId` = mã lượt làm + số thứ tự câu. Tải lại trang, bấm liên tục hay gửi từ tab khác đều ra cùng mã, nên chỉ tính một lần.
- `firstResult` ghi một lần và không đổi, trừ câu bỏ qua mà sau đó quay lại trả lời. `finalResult` và `attemptCount` cập nhật khi làm lại.

## Quy tắc tính, dùng chung cho mọi màn

| Kết quả lần đầu | Tính là đúng | Vào sổ lỗi | Mức nhớ |
| --- | --- | --- | --- |
| CORRECT | Có | Không | Tăng |
| CORRECT_WITH_HINT | Có, đếm riêng | Không | Giữ mức, hẹn ôn gần hơn đúng độc lập |
| INCORRECT | Không | Có | Hạ |
| REVEALED | Không | Không | Về mức 1, hẹn ôn ngày mai |
| SKIPPED | Không tính | Không | Không đổi |
| UNANSWERED | Không tính | Không | Không đổi |

- Sửa đúng sau khi sai: lần đầu vẫn là sai, lần cuối là CORRECT_AFTER_RETRY, lịch sử lỗi giữ nguyên.
- Kết quả tốt nhất và gần nhất nằm riêng. Làm kém hơn không đè điểm tốt.
- Làm lại câu sai trong cùng lượt không đổi điểm và không đổi lịch ôn.

## Chuyển dữ liệu cũ

| Từ | Việc làm |
| --- | --- |
| Bản đầu (chỉ có v1) | Đọc đủ. Ngày học, thời gian, nhật ký để trống và ghi “Chưa có dữ liệu lịch sử” |
| Giai đoạn 2 (v1 + v2) | Giữ bộ đếm cũ. Gỡ dấu “Không trả lời” do BUG-01 tạo, trả lại số câu đúng tương ứng. Chạy hai lần không đổi thêm |
| Bài đã đổi từ mới | Bài đã xong vẫn là xong. Từ chuyển đến mà người học chưa gặp thì có mục “Học các từ này”, không tự đánh dấu là đã học |
| Lượt làm dở của bài đã đổi nội dung | Bắt đầu lại và có báo, vì câu cũ không còn khớp bài |

## Sao lưu

File xuất có số phiên bản 3. File phiên bản 2 và dữ liệu bản đầu vẫn nhập được; file mới hơn bản đang chạy thì từ chối. Gộp theo mã sự kiện, nên gộp bao nhiêu lần cũng không nhân đôi. Khi hai bên khác nhau thì theo bên trả lời sau: so ngày, cùng ngày thì so giờ trong nhật ký. Nhờ vậy gộp A vào B hay B vào A đều ra cùng tiến độ. Riêng cài đặt và kế hoạch hôm nay theo máy đang dùng. Gộp file cũ không làm sống lại lượt đã làm xong.

## Giới hạn

Nhật ký giữ 1.500 câu mới nhất. Tổng số theo ngày và theo từ giữ riêng nên không mất khi câu cũ bị bỏ, nhưng không xem lại được từng câu của những ngày rất xa.
