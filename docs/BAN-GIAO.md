# Tiếng Trung từ số 0 đến HSK 6

## Nhận việc

Đọc trạng thái nhánh, pull request (PR) và commit mới nhất trên GitHub trước khi sửa. Dùng một nhánh cho từng đầu việc. Mỗi người dùng tài khoản của mình. Không ghi khóa truy cập, thông tin đăng nhập hoặc bản sao tiến độ cá nhân vào kho mã.

| Phần việc | Điểm tiếp nhận | Cần lưu ý |
| --- | --- | --- |
| 3.2 · Luyện nói | [PR 5](https://github.com/january1st2000/tieng-trung-tu-so-0/pull/5) | Đã vào `main` tại `112ae39` |
| 3.3 · Thi thử | [PR 4](https://github.com/january1st2000/tieng-trung-tu-so-0/pull/4) và [ma trận đề](HSK-MO-PHONG.md) | Cần giáo viên thẩm định, ưu tiên đề MP101 |
| 4.0 · Cấu trúc khóa học | `feature/codex-hsk-4-0` | Nền `7905b94` kết hợp `main` tại `112ae39` và 3.3 tại `0687c97` |
| 4.1 · HSK 4 | Dùng 4.0 làm nền sau khi duyệt | Soạn thử một bài, kiểm định từ và bài tập trước khi mở cả cấp |

Để xem riêng 4.0, dùng `git diff 7905b94..feature/codex-hsk-4-0`. Khi PR 4 chưa được gộp, so sánh với `main` sẽ bao gồm cả 3.3. Sau khi 3.3 vào `main`, kiểm tra nhánh đích và phần chênh lệch của PR 4.0. Nếu 3.3 được gộp thành một commit, chỉ đưa các commit riêng của 4.0 lên nền mới. Chạy lại kiểm thử trên bản kết hợp.

## Mẫu chuyển ca

Ghi vào PR hoặc cuộc trò chuyện của nhóm khi bàn giao. Việc chưa đẩy lên nhánh chỉ ở máy người thực hiện.

- Mục tiêu và người đang phụ trách
- Nhánh, commit mới nhất và liên kết PR
- Phần đã làm và lệnh kiểm thử thực tế
- Lỗi còn mở, cách tái hiện và tệp cần tránh sửa chồng
- Việc đầu tiên cho người nhận và điều kiện để hoàn thành

Gợi ý cho người tiếp nhận trong cuộc trò chuyện mới

> Hãy đọc docs/BAN-GIAO.md trong nhánh được giao của january1st2000/tieng-trung-tu-so-0. Đối chiếu commit với PR mới nhất, xác định phần chưa xong rồi tiếp tục từ đó trên nhánh riêng. Giữ mã bài và tiến độ cũ. Chạy kiểm thử, cập nhật điểm bàn giao và báo rõ phần chưa kiểm chứng.

## Cách mở cấp mới

Danh mục ở [content-map.js](../js/content-map.js) dùng chung cho trang web, kiểm thử và công cụ đóng gói. `published` quyết định cấp nào có bài. `count` là số bài dự kiến khi đang lập kế hoạch, khi phát hành phải khớp với dữ liệu. `target` là mốc số từ chuẩn cộng dồn. Số thẻ thực tế còn bao gồm từ giao tiếp ngoài danh sách.

1. Trên nhánh soạn bài, thêm tệp theo mẫu `TT.addLevel`, phần ngữ pháp và `TT.addSkills`. Khai báo các tệp nội dung theo thứ tự ở `files` và tệp kỹ năng ở `skills`. Giữ nguyên thứ tự cũ vì mã bài dùng cho tiến độ. Dùng phần gặp lại cho từ đã dạy.
2. Khi thử đủ cấp trên nhánh phát triển, bật `published` theo thứ tự HSK, cập nhật số bài và chạy `npm run course:sync`. Duyệt thay đổi ở `index.html`. Không đưa dữ liệu giả lập vào danh mục.
3. Chạy `npm run strokes` sau khi cài phụ thuộc. Chạy `node tools/build-word-info.js <thư-mục-danh-sách> <complete.json>` và `node tools/hsk-cumulative.js <thư-mục-danh-sách>` với L1.txt tới cấp cao nhất đã mở. Rà lại nhãn từ loại bằng tay.
4. Chạy `node tools/audio-list.js` để đối chiếu âm thanh. Khi thêm hoặc sửa hội thoại, cập nhật mốc âm tiết theo `tools/build-marks.py` và kiểm tra lại phần Nói. Cung cấp các bản thu có quyền sử dụng. Xác nhận tệp và lời thoại khớp trước khi phát hành. Trang chính dùng từng MP3. Bản đóng gói tải theo đoạn và dùng tối đa ba gói gần đây khi máy chủ trả nguyên gói.
5. Xếp cấp, kiểm tra cuối cấp 30 câu, tìm từ, thống kê và lộ trình lấy dữ liệu từ cấp đã mở. Thi thử cần định dạng và đề riêng. Không tự dùng đề HSK 3 cho HSK 4–6.
6. Cập nhật mô tả trang, các mốc kiểm thử số lượng và tài liệu khi có dữ liệu thật. Giữ kiểm tra mã của 63 bài đầu. Rà soát chuyên môn trước khi bật trên bản phát hành.

## Kiểm tra

- `npm test` kiểm tra đồng bộ danh mục, dữ liệu, logic và mô hình tăng tải.
- `npm run test:e2e` và `node tests/regress-browser.js chromium` cần Playwright và Chromium. Kiểm tra hai chế độ màu, màn hình nhỏ, khôi phục phiên và dữ liệu cũ.
- `node tools/build-preview.js /tmp/build4` rồi `CHI='lộ trình mở rộng|thi thử|mô phỏng' node tests/e2e.js /tmp/build4` kiểm tra bản đóng gói qua HTTP.

Ở mốc 4.0 có 63 bài và 723 thẻ từ thật. [Dữ liệu thử](../tests/scale-fixture.js) chỉ thêm bài và từ tạm trong môi trường kiểm thử để mô phỏng 268 bài, 5.123 thẻ. Bài thử dùng lại ví dụ của giáo trình để kiểm tra luồng. Kết quả này chưa đo chất lượng HSK 4–6, tổng kích thước toàn bộ giáo trình tương lai hoặc giới hạn lưu trữ trên từng thiết bị.
