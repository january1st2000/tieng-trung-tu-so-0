# HSK 2 · Điền chữ theo pinyin, câu 56–60

Nhánh `feature/hsk3-pinyin-fill` nối tiếp [873f170](https://github.com/january1st2000/tieng-trung-tu-so-0/commit/873f170226d0d64a2712e0a950e0bc746b3ebeed). Mở **Của tôi → Luyện viết HSK 2 → Điền chữ theo pinyin** hoặc `#luyen-viet/dien`.

## Bài luyện

[Trang HSK 2](https://www.chinesetest.cn/HSK/2?lang=cn) chia phần viết làm hai nhóm 5 câu. [Mẫu minh họa, trang in 12, trang PDF 7](https://indopanda.co.id/wp-content/uploads/2026/01/HSK-3.0-HSK-2-Model-Test.pdf#page=7) trình bày một câu có pinyin, khuyết một chữ ở phần 56–60. Bộ luyện tự soạn dùng [danh mục 100 chữ viết tay](./LUYEN_VIET_100.md). Mỗi chữ làm đáp án đúng một lần. Không thay đổi bài học, ngân hàng đề hay thi thử.

Mỗi nhóm xáo thứ tự 5 câu rồi lưu thứ tự đó. Ví dụ, trong 我今天□汉字。, âm xiě trên ô trống cho biết cần điền 写. Người học thấy đáp án, câu hoàn chỉnh, bản dịch và lời giải sau khi nộp. Ngữ cảnh giúp phân biệt 他 với 她, 的 với 地, 五 với 午, 十 với 时. Mỗi chữ đi cùng một âm khi xuống dòng. Âm nhẹ và âm theo mẫu được soạn riêng, như 过 trong 去过北京 và 字 trong 名字.

- **Viết tay** dùng chuột hoặc ngón tay. Có thể bỏ nét cuối. Khi đối chiếu, chữ mẫu hiện bên cạnh nét vừa viết. Người học tự chọn viết được hay cần luyện thêm. Trang không tự nhận dạng nét.
- **Gõ chữ** chỉ nhận một chữ Hán sau khi bỏ khoảng trắng hai đầu và chuẩn hóa NFC. Đợi kết thúc chọn chữ trong bộ gõ trước khi chấm. Chữ đồng âm khác đáp án vẫn tính sai.
- **Xem đáp án** được đánh dấu riêng. Lượt ôn gồm các câu gõ sai, tự đánh giá cần luyện thêm và câu đã xem đáp án.
- **Thống kê** phân biệt kết quả gõ, tự đánh giá và xem mẫu. Tổng số câu đã làm đếm từng câu có kết quả một lần, gồm cả câu xem đáp án. Các bộ đếm chi tiết tính cả lượt ôn. Dữ liệu này độc lập với phần tô nét, chọn mảnh, thẻ từ và điểm thi.

## Lưu và khôi phục

Ngăn `tieng-trung-dien-chu` giữ mã lượt, nhóm, thứ tự chữ, cách trả lời, ngày, thời điểm và kết quả. Mỗi ký hiệu trong `results` tương ứng một câu theo thứ tự đã lưu.

| Ký hiệu | Ý nghĩa |
| --- | --- |
| + hoặc - | Gõ đúng hoặc sai |
| Y hoặc N | Tự nhận viết được hoặc cần luyện thêm |
| ? | Xem đáp án |

Chỉ giữ nháp khi ô nhập có đúng một chữ Hán. Không lưu chuỗi tự do hoặc hình vẽ. Đổi cách trả lời sẽ xóa nháp. Rời màn hình làm mất nét chưa nộp. Nếu đã đối chiếu trước khi tải lại, **Tiếp tục** mở lại phần tự đánh giá, tránh cho nhập lại như chưa biết đáp án.

Bản sao lưu có lượt điền chữ mang số 6. Nếu chưa có lượt này, giữ quy tắc xuất phiên bản 3, 4 hoặc 5. Khi gộp cùng mã lượt, ưu tiên bản đã trả lời nhiều câu hơn, rồi bản đã xem mẫu và cuối cùng là thời điểm ghi. Hai máy làm khác nhau trên cùng một lượt sẽ chỉ giữ một bản của lượt đó. Nhập thay thế bản cũ xóa lượt mới theo chế độ thay thế, có thể hoàn tác một lần.

## Kiểm tra ngày 26/12/2026

- Bộ Node đạt 251/251 ca. Bảy kiểm thử mới bao phủ 100 câu, vị trí ô và âm, chữ đồng âm, chuẩn hóa đầu vào, viết tay, xem đáp án, lượt dở, hai tab, dữ liệu hỏng, thiếu dung lượng, gộp và hoàn tác.
- Trên bản đóng gói, Chromium 158, Firefox 153 và WebKit 26.5 đã chạy mỗi trình duyệt 100 câu qua giao diện gõ. Kịch bản bổ sung dùng chuột vẽ và bỏ nét, thao tác chạm, sự kiện IME mô phỏng, xem đáp án, ôn sai, tải lại, tải bản sao lưu và nhập hai lần sang ngữ cảnh mới. Kiểm tra bố cục ở 320, 390 và 1280 px. Cả ba trình duyệt cũng chạy lại 40 câu chọn mảnh.
- Sáu ca hồi quy Chromium về tô nét, tự viết, gõ, sao lưu và xóa tiến độ đạt. Kiểm tra axe trên Chromium không báo vi phạm tại danh sách, câu viết, câu gõ, phản hồi, kết quả và thống kê ở hai chế độ sáng, tối.
- Đã tạo dữ liệu thực từ các phiên bản Git d87b444, 69fdc19, 9376a61, aa7ec65 và 873f170. So trước và sau khi thêm 20 lượt dở, mở tab bản cũ, gộp, nhập thay thế và hoàn tác. Tiến độ bài, thẻ, ghi chú, yêu thích, lượt viết, các nhóm chọn mảnh đã có và 60 câu của đề rút gọn HSK 2 seed 554 đều giữ nguyên sau hoàn tác.
- Chưa kiểm tra thiết bị thật, Safari trên máy Apple, bộ gõ hệ điều hành thật hoặc thẩm định sư phạm bởi giáo viên.

Để chạy lại cần Node, Playwright và ba trình duyệt cùng thư viện hệ thống.

```sh
npm ci
npm test
node tools/build-preview.js ../preview
node tests/fill-e2e.js ../preview
node tests/pieces-e2e.js ../preview
```

## Hiệu chỉnh ngày 29/12/2026

- Trong 学校在左边, âm của ô 边 là bian thanh nhẹ, khớp mục từ 左边 (zuǒbian) và hai màn luyện viết còn lại.
- Khi hai tab mở cùng một câu, trước khi ghi cần đối chiếu thứ tự, chữ nháp, chế độ, trạng thái đã mở mẫu và kết quả. Nếu có thay đổi, màn cũ dừng và mời mở lại lượt. Thử lại bằng tests/pinyin-fill.test.js.
- Đã đồng bộ sửa lưu trữ, mốc 78/22 cho giáo trình chặng 3 và bản sửa chọn mảnh. Khi kiểm tra nhánh này, dùng cả tests/storage-sync.test.js và tests/storage-e2e.js.
