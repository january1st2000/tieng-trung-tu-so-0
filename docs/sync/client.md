# SYNC-5 · Bàn giao web 5.0 cho #14

Nền main 50f9bb92a1b4ae4235c8eb6caf429e20871db461. Kế hoạch 1.0 tại PR #15, 3db538e. Chưa chốt đặc tả 5.2. Không phát hành.

## Chạy và tắt

Dùng Node 24 và Playwright với ba trình duyệt đã cài, trong hồ sơ trống chỉ có dữ liệu giả. Từ gốc kho chạy các lệnh sau.

```sh
npm ci
npm test
node --test tests/sync/*.test.cjs
node tests/sync/browser.cjs
node tests/sync/demo.cjs
```

Mở http://127.0.0.1:4179/ ở hai tab. Chọn A, đăng nhập giả, xem số liệu và chọn nhập bài 15. Tắt tự động, hoàn thành bài 16 rồi tải lại và đăng nhập A. Thử B với OTP thử 123456. B không nhận hàng đợi A. Bản demo dùng Web Locks, không gửi email, không gọi Supabase. Trình duyệt thử độc lập dùng máy chủ giả trong tiến trình Node để kiểm tra hai chiều. Phiên mở thủ công chia sẻ kho giả trong cùng origin.

Trang chính và bản đóng gói không nạp mô-đun thử. Không có cấu hình hoặc khóa. Dừng máy chủ bằng Ctrl+C và đóng các tab thử để tắt. Không xóa localStorage khi còn hàng đợi. Khi cần phục hồi, lấy nguyên chuỗi JSON ở sync5.before.A hoặc sync5.before.B trong hồ sơ thử, lưu thành tệp UTF-8. Mở trang ở hồ sơ cô lập, vào Cài đặt, chọn tệp, đối chiếu bản xem trước, khôi phục rồi xuất lại. Kiểm tra ID lượt, điểm và lịch ôn trước khi dùng. Bản trước nhập chỉ có dữ liệu khách. Để giữ phần tài khoản chưa gửi cần lưu riêng nguyên khóa sync5.demo.A hoặc sync5.demo.B theo đúng tài khoản. Không nhập khóa này bằng trình nhập backup v3.

## Ranh giới và quy tắc thử

Đã đối chiếu js/store.js, js/app.js, DATA_MIGRATION.md và DATA_CONSISTENCY.md. Chặng 4B cùng sửa index.html, js/app.js, js/store.js, package.json và kiểm thử hiện có. PR này chỉ thêm js/sync, tests/sync và tài liệu này. Không thay giao diện đang phục vụ. Client thật cần móc vào cả lưu trạng thái và lưu phiên sau khi chốt API.

- adapter.js sao chép các khóa học vào RAM trước khi mở store để không ghi ngược khi store di chuyển điểm. Dùng pack/check và đọc lại bản sao trước khi đồng ý. Nếu bản sao trước khác dữ liệu mới, dừng và giữ cả hai để rà soát.
- auth.js mô phỏng A/B, mã một lần và hết hạn. Không dùng làm cơ chế xác thực. Chỉ chấp nhận URL và publishable key khi tích hợp thật.
- client.js lưu bản cục bộ, hàng đợi, cursor và mốc thành công trong một lần ghi theo tài khoản. Khóa theo tài khoản giữa các tab. Thử lại cùng UUID. Chỉ bỏ ID đã gửi và được xác nhận. Đổi tài khoản hủy tín hiệu và kiểm tra lại phiên trước khi ghi. Mẫu chỉ dùng ảnh chụp phản hồi toàn phần. Chưa hỗ trợ phân trang.
- v1 giữ bài, điểm và lịch ôn. v2 giữ lịch sử và ghi chú. Dùng TT.merge để gộp nhật ký theo eventId và điểm theo ID lượt. Giữ biến thể ghi chú, kế hoạch theo ngày và hai nhánh phiên để tránh chọn theo giờ thiết bị. Chỉ có UI chọn ghi chú và phiên. Đánh dấu xóa mới thử với ghi chú. Không đồng bộ khóa đồng hồ hoặc bản hoàn tác.
- Ranh giới này chỉ phục vụ mô phỏng. Dữ liệu cục bộ cùng origin không có bảo mật giữa những người cùng truy cập DevTools. Không dùng dữ liệu thật. Chờ Claude bàn giao contract.md, mẫu JSON, SQL, RLS, môi trường test và quy tắc xóa, xung đột, ngày học, cursor, ID thao tác.

## Bằng chứng trước và sau

Trước thay đổi, npm test đạt 237/237, không bỏ qua. Bản thử đạt 7/7 ca Node. Chromium 158.0.8127.0 ở 1280 px, WebKit 26.5 ở 390 px và Firefox 153.0 ở 360 px trên Linux. Các trình duyệt chia vai trong cùng kịch bản. Không suy rộng thành từng ca đã chạy riêng trên cả ba. SHA và đầu ra ở PR. Chưa thử Android và iPhone thật.

| P0 | Kết quả trong phạm vi thử | Bằng chứng và phần còn thiếu |
|---|---|---|
| 01 | Đạt | legacy.test.cjs đọc v1, thay và gộp v3 hai lần, giữ 1 log, điểm 150, lịch ôn và phiên 554 |
| 02 | Đạt | browser.cjs từ chối ở WebKit, máy trống Firefox không tạo thêm thao tác |
| 03 | Đạt | Chromium gửi bài 15, WebKit trả bài 16 trên máy chủ giả |
| 04 | Chưa chạy đủ | Hai tab giữ bài 2 và 3. client.test.cjs giữ nhánh phiên và ghi chú khi thời gian đảo. Chưa kiểm đủ sự kiện hai máy lệch giờ |
| 05 | Đạt | client.test.cjs mất phản hồi, tạo lại client, chỉ một ID được nhận |
| 06 | Chưa chạy đủ | WebKit mất mạng rồi kết nối lại, Node mô phỏng hết phiên. Chưa thử Supabase thật |
| 07 | Đạt | client.test.cjs chặn sao lưu, ghi bài và ghi xác nhận. Hàng đợi cũ còn nguyên |
| 08 | Đạt | Firefox đổi A sang B rồi tải lại A. Node trả phản hồi A sau khi chuyển B |
| 09 | Bị chặn | Chờ Claude bàn giao RLS và RPC để kiểm thử chéo |
| 10 | Đạt | Hai trình duyệt hiển thị nguyên văn thẻ img, không sinh phần tử ảnh |
| 11 | Chưa chạy đủ | client.test.cjs chặn hồi sinh ghi chú, chưa thử xóa các loại khác |
| 12 | Bị chặn | Google và OTP giả, thử sai mã và hết hạn. Chưa có OAuth và redirect GitHub Pages thật |
| 13 | Chưa chạy đủ | legacy.test.cjs phục hồi và dựng lại đề 554. Chưa có công tắc dịch vụ thật để kiểm tra rollback phát hành |

Chặn phát hành tới khi đủ bằng chứng cho tất cả P0 và có phê duyệt của chủ dự án.
