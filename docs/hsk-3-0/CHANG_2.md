# Chặng 2: đủ HSK 1 theo chuẩn HSK 3.0

Nhánh `claude/hsk-3-0-chang-2`, tách từ `main` 69fdc19 sau khi gộp PR 9. Ngày 25/12/2026. Chờ Codex nghiệm thu, chưa đưa lên trang.

## Kết quả

| Việc | Yêu cầu | Đã làm |
|---|---|---|
| Bài bổ sung HSK 1 | 10 | 10 (bai-13 đến bai-22) |
| Thẻ chuyển đúng bài đã duyệt | 61 | 61, từ 19 bài |
| Mục từ HSK 1 bổ sung | 77 | 77: 76 thẻ, riêng 只 zhī giảng trong bài mà không tạo thẻ |
| Từ bù HSK 2 | 28 | 28, ở 8 bài |
| Mục từ HSK 1 | 300 | 300 |
| Mục ngữ pháp HSK 1 | 70 | 70 đã giảng |

只 zhī (con, chiếc) không có thẻ riêng vì mã thẻ là chữ Hán, mà chữ 只 đã là thẻ 只 zhǐ (chỉ) ở hsk3-27. Tạo thẻ thứ hai sẽ làm lẫn lịch ôn cũ. Từ này được giảng ở bai-15.

Học hết HSK 2 gặp 417 trên 500 mục, học hết HSK 3 gặp 725 trên 1.000 mục. Hai cấp này chưa làm trong chặng 2.

Mười bài mới có 137 thẻ, 40 mục ngữ pháp kèm câu luyện, 3 mục phân biệt, 60 câu thoại, 98 câu nghe đọc và 40 câu hỏi.

## Giữ nguyên

- 63 mã bài cũ và thứ tự của chúng. Mười bài mới xen sau bai-12, mang mã mới.
- 723 mã từ cũ, cùng cách đọc, âm Hán Việt, nghĩa, cấp và từ loại. 16 thẻ chuyển sang bài sớm hơn được đổi câu mẫu cho vừa sức, câu cũ vẫn nằm trong phần ôn của bài cũ. Danh sách ở `ANH_HUONG_CHUYEN_TU.md`.
- Bản đang phát hành (69fdc19) đã ghi vào `RELEASED` của `tools/build-mock-bank.js` trước khi đổi nội dung.
- Người đã học xong 12 bài HSK 1 hoặc đang ở HSK 2, 3 không bị kéo về HSK 1. Trang ghi 12 trên 22 bài và nói rõ bài 13 đến 22 là bài bổ sung.
- `tools/qa-hsk3` không sửa.

Số phiên giữ lại trên máy tăng từ 400 lên 480 vì có thêm bài. Khi quá số này, trang chỉ bỏ phiên chưa làm gì hoặc đã làm trọn.

## Kiểm thử đã chạy

| Bộ | Kết quả |
|---|---|
| Kiểm thử tự động của dự án | 224/224 |
| Trình duyệt Chromium, bản thường và bản đóng gói | 92/92 mỗi bản |
| Nghe, nói, thu âm trên Chromium | 15/15 |
| Hồi quy trên Chromium, Firefox, WebKitGTK | 29/29 mỗi trình duyệt |
| Đề cũ của d87b444 và của 69fdc19, mở bằng nội dung thật của chặng 2 | 300/300 mỗi bản, đúng câu, đáp án và điểm |
| Dữ liệu tạo bằng mã d87b444 rồi mở bằng bản này | không mất, không đổi khóa nào |
| QA Codex 28de4c4, `--stage 2`, nhóm UNIT, B, QUOTA trên Chromium | không lỗi |

Bản đóng gói và ba bộ hồi quy chạy trước lần sửa từ loại của 只, 忙, 因为. Sau lần sửa đó đã chạy lại kiểm thử tự động, trình duyệt Chromium bản thường và QA Codex.

Chưa chạy được: nhóm QUOTA của Codex trên Firefox và WebKit, vì máy này không có hai trình duyệt đó theo dạng Playwright. Phần `audit.test.js` và ca chuyển giả trong bộ Codex chỉ dùng cho bản trước chặng 2, theo README của bộ đó.

## Lỗi tự gây ra và đã sửa

- Khi bổ sung từ loại, thẻ 只 zhǐ bị ghi thành lượng từ. Chế độ chặng 2 của bộ Codex bắt được. Đã trả lại phó từ và thêm kiểm thử so cả 723 thẻ cũ với bản đang phát hành.
- Cùng lúc đó tôi có đổi từ loại của 忙 (động từ thành tính từ) và 因为 (giới từ thành liên từ). Đã trả về như cũ vì ngoài phạm vi chặng này. Hai chỗ này nên sửa ở một chặng sau, nếu chủ dự án đồng ý.

## Nội dung và âm thanh: ai đã soát

- Bài do Claude soạn, và chính Claude đọc lại trọn từng bài. Đây chưa phải lượt soát độc lập như kế hoạch yêu cầu, và chưa có giáo viên hay người bản ngữ nào đọc.
- Thêm 534 file âm thanh: 93 từ và 441 câu. 67 từ dùng bản thu người thật của Audio-CMN, 26 từ và mọi câu là giọng máy.
- Đã kiểm: đủ file, giải mã được, không cắt cụt, và cho máy nhận dạng nghe lại. Máy nghe lại còn lệch ở vài câu có âm 儿 hoặc chữ đồng âm. Chưa có người nghe, nên chưa thể coi là đã kiểm định phát âm.
- Chưa thử trên điện thoại thật.

## Đề nghị Codex kiểm

1. Đọc độc lập mười bài mới và 28 từ bù. Xuất ra để đọc: `node tools/dump-lessons.js <thư mục>`.
2. Nâng dữ liệu người học từ 69fdc19 lên nhánh này, nhất là phiên đang dở ở 19 bài có từ chuyển đi.
3. Nghe mẫu các câu mới.
4. Chạy nhóm QUOTA trên Firefox và WebKit.
