
## Mã bài: chỗ dễ hỏng nhất

`TT.addLevel` trong `js/content.js` không đọc mã bài từ nội dung. Nó đếm số bài đã có của cấp rồi đánh số tiếp: `bai-13`, `bai-14`... Tiến độ, điểm kiểm tra và phiên học dở đều lưu theo mã này. Vì vậy:

- **Thêm bài ở cuối cấp**: 63 mã cũ giữ nguyên. Đây là cách phải dùng.
- **Chèn bài vào giữa, xóa bài, đổi chỗ bài**: mọi mã phía sau bị lệch, điểm của bài này thành điểm của bài khác. Cấm.
- Bài HSK 1 mới nằm ở file riêng, nạp ngay sau `content-hsk1b.js` và trước `content-hsk2.js`, để thứ tự học vẫn đúng.
- `tests/fixtures/lesson-ids.json` khóa cặp mã và tên của 63 bài. Bài nào đổi mã thì kiểm thử báo ngay.

Nếu sau này cần xếp lại thứ tự học, phải cho bài mang mã ghi sẵn trước, rồi mới đổi thứ tự.

## Dữ liệu của người học

| Dữ liệu | Lưu theo | Khi chuyển từ | Kiểm thử |
| --- | --- | --- | --- |
| Lịch ôn, trạng thái từ, ghi chú, yêu thích | Chữ Hán | Không đổi. Từ đã học giữ nguyên lịch | `preserve.test.js` |
| Bài đã xong, điểm kiểm tra bài | Mã bài | Không đổi nếu giữ quy tắc mã bài | `preserve.test.js` |
| Điểm thi thử | Ngăn riêng `tieng-trung-thi-thu` | Không đổi | `preserve.test.js`, `e2e.js` |
| Lượt thi, lượt làm bài đang dở | Bộ câu hỏi lưu kèm | Mở lại và làm tiếp được | `preserve.test.js`, `e2e.js` |
| Sao lưu cũ | File của người học | Nhập được, gộp không nhân đôi | `preserve.test.js` |
| Lượt luyện nói đang dở | Lời hội thoại | Giữ, vì hội thoại cũ không đổi | `e2e-speech.js` |

Người đã xong 12 bài HSK 1 sẽ thấy “Xong 12 trên 22 bài”. Trang phải nói rõ mười bài kia là bài bổ sung theo chuẩn mới. Người đang ở HSK 2 vẫn được dẫn tới bài HSK 2 kế tiếp, không bị kéo về HSK 1.

## Việc bắt buộc khi làm chặng 2

1. Làm cả ba nhóm của `moves-2.tsv` (chuyển 61 thẻ, tạo thẻ hoặc giảng 77 mục chưa có thẻ riêng, bù 28 từ) và đưa lên trang trong cùng một PR. So từng mục theo chữ, cách đọc và nghĩa, không theo chữ đơn thuần.
2. Sửa `tools/hsk3/senses.tsv` và `tests/fixtures/hsk3-golden.json` bằng tay cho các từ đổi bài, rồi chạy `node tools/build-hsk3.js`, `node tools/build-grammar.js`, `node tools/plan-moves.js`.
3. Thêm bản đang chạy vào `RELEASED` của `tools/build-mock-bank.js` rồi chạy lại, để lượt thi của bản đó luôn mở được.
4. Chạy bộ kiểm định của Codex (`tools/qa-hsk3`, nhánh `feature/codex-hsk3-qa`, do Codex phụ trách) trước và sau khi đổi nội dung, lấy bản đang chạy làm mốc. Không lượt thi cũ nào được hỏng.
5. Giữ nguyên mức tối thiểu ở `tests/content.test.js`. Thiếu từ thì bù từ, không hạ mức.
6. Từ bù phải có câu mẫu, phát âm và chữ viết như mọi từ khác.
