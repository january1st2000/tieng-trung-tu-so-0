# Lỗi tìm thấy ở giai đoạn 2

Mức: P1 làm sai kết quả hoặc mất dữ liệu; P2 gây hiểu nhầm hoặc khó dùng; P3 nhỏ. Không ghi nhận lỗi P0.

| Mã | Mức | Chỗ | Lỗi | Cách sửa | Kiểm lại |
| --- | --- | --- | --- | --- | --- |
| V2-01 | P1 | HSK 3 bài 5 | Quy tắc 一点儿 trái với ví dụ ở bài 14 | Bảng sáu dòng cho 有点儿 và 一点儿 | Soát chéo |
| V2-02 | P1 | Bảy điểm ngữ pháp khác | Quy tắc trái với câu ở bài khác | Xem `CONTENT_CORRECTIONS.md` | Soát chéo |
| V2-03 | P1 | Trang chủ | “Đang học HSK 3, đã xong 1 bài” trong khi bài xong thuộc HSK 1 | Số riêng cho từng cấp, dùng chung một hàm đếm ở mọi màn | Đạt |
| V2-04 | P1 | Trạng thái bài | Chỉ mở bài ra xem đã thành “Đang học” | Chỉ tính khi có việc học thật | Đạt |
| V2-05 | P1 | Lịch ôn | Làm xong bài kiểm tra thì mọi từ của bài đều coi như đã nhớ, kể cả từ chưa hỏi | Từ chưa hỏi hẹn hỏi thử vào hôm sau | Đạt |
| V2-06 | P2 | Bài kiểm tra | Không thấy kết quả lần gần nhất khi đã có kết quả tốt hơn | Lưu riêng gần nhất và tốt nhất | Đạt |
| V2-07 | P2 | Mất tiếng | Nút “Bỏ qua hết câu nghe” không hiện ngay khi mất tiếng ở câu đang mở (có từ giai đoạn 1) | Hiện nút ngay lúc phát lỗi | Đạt |
| V2-08 | P2 | Bảng phân biệt ngữ pháp (bản đang làm) | Chữ bị ép vào cột hẹp ở màn lớn | Sửa quy tắc bố cục | Đạt, dò mọi màn |
| V2-09 | P2 | Nghe chép (bản đang làm) | Tải lại trang thì mất bài dở nếu đã chọn một dạng riêng | Mở lại đúng dạng còn dở | Đạt |
| V2-10 | P2 | Gộp hai bản lưu (bản đang làm) | Vài con số thành “không phải số” | Sửa hàm gộp | Đạt |
| V2-11 | P2 | Khôi phục (bản đang làm) | Bản chỉ có yêu thích bị coi là rỗng, hoàn tác sẽ mất | Tính cả yêu thích, ghi chú | Đạt |
| V2-12 | P2 | Màn Ôn từ (bản đang làm) | Từ chưa hỏi không được đếm; cột 40 và 46 dài bằng nhau | Dùng chung cách xếp mức với Thống kê, chia lại cột | Đạt |
| V2-13 | P2 | Từ vựng trên điện thoại (bản đang làm) | Hàng từ lệch chỗ | Đặt lại vị trí từng phần | Đã xem ảnh chụp và dò mọi màn |
| V2-14 | P3 | Thanh chuyển trên máy 320px | Số từ cần ôn có ba chữ số bị cắt | Trên 99 hiện 99+ | Đạt |

## Còn tồn tại

- Mở lại trang khi mất mạng hoàn toàn thì chưa được: trang chưa có chế độ ngoại tuyến. Trang đã mở sẵn thì vẫn học, chấm và lưu.
- Điểm tốc độ trên điện thoại chậm giảm từ 93 xuống 87 vì thêm mã cho các màn mới.
