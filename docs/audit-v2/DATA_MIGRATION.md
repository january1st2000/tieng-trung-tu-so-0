# Chuyển và lưu dữ liệu học

## Các ngăn trong trình duyệt

| Tên | Chứa gì |
| --- | --- |
| `tieng-trung-v1` | Phần có từ bản đầu: lịch ôn, bài đã xong, kết quả tốt nhất, dấu luyện nói. Giữ nguyên hình dạng |
| `tieng-trung-v2` | Phần mới: lịch sử từng từ, nhật ký ngày, lịch sử và lần kiểm tra gần nhất, lỗi sai, yêu thích, ghi chú, danh sách riêng, cài đặt, kế hoạch |
| `tieng-trung-v1-goc` | Bản gốc chụp lại một lần, lúc bản mới mở dữ liệu cũ lần đầu |
| `tieng-trung-truoc-khi-nhap` | Bản chụp trước lần khôi phục gần nhất, để hoàn tác |
| `tieng-trung-phien/…` | Bài làm dở |
| `…-hong` | Bản chép của dữ liệu không đọc được |

Vì ngăn `v1` giữ nguyên hình dạng, nếu phải quay về bản cũ của trang thì người học vẫn thấy đủ tiến độ cũ.

## Dữ liệu từ bản cũ

- Bài đã xong vẫn là đã xong. Từ trong lịch ôn giữ nguyên mức và ngày hẹn.
- Bản cũ không ghi ngày học, thời gian và lịch sử từng câu. Các số này bắt đầu từ 0, trang không tự đoán ra.
- Bản cũ ghi “đang học” ngay khi mở bài. Bản mới chỉ nhận bài có dấu học thật: đã luyện kỹ năng, đã nói hoặc đã trả lời câu hỏi.

## File sao lưu

JSON gồm tên ứng dụng, phiên bản dữ liệu (2), thời điểm tạo, toàn bộ trạng thái và các bài làm dở.

Khi khôi phục: đọc file như chữ thuần, kiểm tra khuôn từng mục, bỏ mục sai, hiện bản xem trước, rồi mới hỏi gộp hay thay. Trước khi ghi, trang chụp bản hiện có; ghi hỏng giữa chừng thì trả lại bản đó. Gộp dùng số lớn hơn và hợp các danh sách nên nhập lại bao nhiêu lần cũng không nhân đôi. Bản chép tay của ngăn `v1` cũng nhập được. File của phiên bản mới hơn thì từ chối.

## Vì sao chưa dùng IndexedDB

Giả lập ba năm học đều cho khoảng 634 đến 653 nghìn ký tự, giới hạn của localStorage thường khoảng 5 triệu. Mỗi lần ghi với dữ liệu ba năm mất khoảng 4,3 mili giây trên máy kiểm thử. localStorage đủ dùng, chuyển sang IndexedDB chỉ thêm rủi ro khi chuyển dữ liệu. Lịch sử có trần (1.500 lượt kiểm tra, 800 lỗi sai) nên không phình mãi.
