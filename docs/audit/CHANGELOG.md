# Thay đổi

## Nhánh claude/kiem-dinh-toan-dien (chưa đưa lên trang đang chạy)

### Thêm

- Bảng kết quả đủ số liệu, trạng thái từng bài, làm nốt câu bỏ qua, giải thích cả đáp án đã chọn sai.
- Lưu bài làm dở ở mọi loại bài, mở lại đúng câu.
- Luyện nói theo từng câu: đã xem, đã nghe mẫu, đã tự luyện, đã ghi âm, đã nghe lại.
- Mỗi cấu trúc ngữ pháp có điều kiện dùng, câu sai người Việt hay nói kèm câu đúng, một bài luyện.
- Bài xếp cấp có câu đọc, câu nghe, pinyin và gợi ý bài bắt đầu.
- Mức ôn 35 và 90 ngày, danh sách từ hay quên, chia lượt 20 từ.

### Đổi

- Bài chỉ tính là xong khi làm hết câu và đúng từ 80%.
- 302 chỗ trong nội dung bài học, liệt kê trước và sau ở CURRICULUM_AUDIT.md.
- Nét chữ tách theo cấp, phông chữ nằm trong trang, trang chủ nhẹ hơn khoảng ba lần.
- Đọc lại các câu máy nghe không rõ, thay bản thu hỏng của từ 吧.

### Sửa

- 37 lỗi chức năng, giao diện, âm thanh, liệt kê ở BUG_REPORT.md.

### Dữ liệu của người học

- Khóa lưu `tieng-trung-v1` và mã bài giữ nguyên. Tiến độ cũ đọc được, bài đã xong vẫn là đã xong.
- Quay về bản cũ: bản cũ đọc được tiến độ nhưng bỏ các trường mới (điểm từng phần, dấu luyện nói), và từ ở mức 35 hoặc 90 ngày sẽ mất lịch ôn. Người học mới dùng vài tuần thì chưa có từ nào tới mức đó.

### Quay lại bản cũ

Bản đang chạy là commit d600d3b trên `main`. Sau khi gộp, dùng `git revert` cho commit gộp là trang trở lại như trước.
