# Luyện viết 100 chữ HSK 2

Mở **Của tôi → Luyện viết HSK 2** hoặc đường dẫn `#luyen-viet`. Mỗi chữ có địa chỉ riêng, chẳng hạn `#luyen-viet/爸`. Có thể mở bất kỳ nhóm nào mà không phải học lại bài cũ.

## Danh mục và phạm vi

Mốc ứng dụng là [9376a61](https://github.com/january1st2000/tieng-trung-tu-so-0/commit/9376a618c9ec8137973bfdf9f69033d5a06b93c1). Danh sách 100 chữ theo bảng viết tay HSK 3.0 trang in 374, trang PDF 377. Đối chiếu qua [bảng kế hoạch](https://github.com/january1st2000/tieng-trung-tu-so-0/blob/ebe2294398165464c76ef5ec12d0a9560a6bad57/docs/hsk-3-0/stage-3-planning/chu-viet.tsv) và [bảng soát độc lập](https://github.com/january1st2000/tieng-trung-tu-so-0/blob/ebe2294398165464c76ef5ec12d0a9560a6bad57/docs/hsk-3-0/independent-review/viet100.tsv). Đợt này đã so thứ tự, số nét và vị trí âm với hai bảng, chưa đối chiếu lại từng trang PDF.

Dùng cột lịch thử sau đổi để xếp 24 nhóm luyện, mỗi nhóm 4 chữ, riêng nhóm 6, 12, 18 và 24 có 5 chữ. Đây là nhóm luyện độc lập. Số thứ tự gốc vẫn ở `TT.HANZI[zh].no`. Vị trí đích lấy lần xuất hiện đầu tiên, chẳng hạn 爸 trong 我爸爸. Âm theo mẫu, gồm 地 de trong 慢慢地走 và 过 guo trong 去过中国.

- **Tô theo nét** dùng dữ liệu Hanzi Writer hiện có. Chỉ ghi khi tô xong. Số lần thử là một cộng số lần sai nét. Giữ ngưỡng cũ dưới ba lần sai để hẹn ôn.
- **Tự viết** dùng ô vẽ trên máy. Nộp để đối chiếu với mẫu mới ghi lượt. Tự nhận xét là tùy chọn, bổ sung vào cùng lượt. Trang không nhận dạng hoặc tự cho điểm nét viết tự do.
- **Gõ chữ** chờ bộ gõ kết thúc chọn chữ, nhận một chữ Hán và so với ô đích. Gõ đúng chỉ tăng số lượt gõ đúng. Một số mẫu lặp chữ như 我爸爸 cung cấp gợi ý ngay trong mẫu.
- **Đã viết** đếm số chữ khác nhau từng tô xong hoặc nộp tự viết. Đây là số chữ đã luyện, không phải kết luận thành thạo. Lượt viết cuối mỗi ngày quyết định lịch ôn riêng. Sau các ngày liên tiếp có kết quả đạt trong lịch sử luyện của chữ, khoảng ôn tăng từ 1 lên 3 rồi 7 ngày. Nếu cần luyện thêm hoặc chưa tự nhận xét, hẹn ngày mai và bắt đầu lại chuỗi. Mỗi ngày chỉ tăng tối đa một bậc.

## Dữ liệu và khả năng quay lại

Trên chặng 3 tại c51931f có **78 chữ có thẻ và 22 chữ chưa có thẻ**. 打 có thẻ ở hsk2-22 và 时 ở hsk2-23. Các chữ chưa có thẻ là **爸 儿 哥 工 汉 姐 今 可 妈 么 什 生 同 文 午 习 现 以 语 中 子 作**. Cả 100 chữ lưu lượt độc lập. Chỉ 78 chữ cập nhật thống kê thẻ. Không tạo thẻ giả, không hồi tố lượt cũ. Trong 左边, 边 đọc nhẹ, hiển thị tách tiếng zuǒ bian theo mục từ zuǒbian.

Trên nền chặng 2 trước sửa, gọi `TT.wrote` lần lượt với 100 chữ chỉ có 76 mục từ ghi nhận. 24 chữ thiếu thẻ đơn là **爸 打 儿 哥 工 汉 姐 今 可 妈 么 什 生 时 同 文 午 习 现 以 语 中 子 作**. Trong đó 打 và 生 đã có mục tra nghĩa.

Mỗi lượt trong `state.writing` có mã riêng, chữ, ngày, thời điểm, cách luyện, số lần thử, mẫu, âm, vị trí và kết quả tương ứng. Trình duyệt lưu ở `tieng-trung-viet-chu`. Không lưu hình vẽ hay chuỗi gõ. Không tạo thẻ, ghi chú, lịch ôn từ hoặc điểm thi. Hộp nét của thẻ đơn vẫn ghi thống kê cũ. Với từ ghép, chỉ ghi lượt luyện cho chữ đang chọn nếu chữ thuộc danh mục. Lịch sử từ trước đây giữ nguyên, không tự quy đổi sang lượt luyện chữ. Những lượt bị bỏ qua trước đây không có dữ liệu để phục hồi.

Các ngăn cũ giữ định dạng cũ. Bản sao lưu chưa có lượt viết vẫn mang số 3. Khi có lượt viết, bản sao lưu mang số 4 để trang cũ từ chối nhập thay vì bỏ qua lịch sử viết. Cần giữ bản sao lưu mới trước khi quay lại phiên bản cũ. Không dùng trang cũ để sao lưu hoặc đặt lại tiến độ viết. Gộp theo mã lượt, ưu tiên bản có tự nhận xét. Nhập thay thế bằng file cũ sẽ xóa lịch viết hiện có theo đúng chế độ thay thế, có thể hoàn tác một lần.

## Kiểm tra lại

```sh
npm ci
npm test
node tools/build-preview.js ../preview
CHI='Luyện chữ HSK' node tests/e2e.js ../preview
```

Các ca trình duyệt cần Playwright và Chromium. Kiểm thử tô gửi sự kiện chuột theo trung tuyến SVG qua Hanzi Writer. Không gọi thẳng hàm báo hoàn thành. Kiểm cả trang hẹp, hủy nét, gõ IME, vị trí 生 trong 学生, tải lại, xuất file, nhập sang trình duyệt mới, gộp lần hai và danh sách đến hạn ngày hôm sau.

Đã thử thêm dữ liệu tạo từ ba bản Git thật `d87b444`, `69fdc19`, `9376a61`. Với mỗi bản, tạo tiến độ bài 1, thẻ 你, ghi chú, yêu thích, thống kê viết kiểu cũ và phiên HSK 2 rút gọn seed 554. Mở bằng bản mới, ghi 100 chữ, cho bản cũ ghi tùy chọn, gộp, nhập thay thế rồi hoàn tác. Ba bộ giữ nguyên dữ liệu đã so, gồm cả 60 câu của phiên thi. Đây là kiểm tra trên cùng giáo trình, chưa mô phỏng chuyển từ chặng 3.

Chưa kiểm tra trên thiết bị cảm ứng thật, bộ gõ hệ điều hành thật, Firefox hoặc Safari. Chưa có giáo viên duyệt từng mẫu. Phần chọn mảnh chữ còn thiếu và đổi cấu trúc thi thử nằm ngoài phạm vi luyện viết này.

### Kết quả ngày 26/12/2026

- Node 24.24.0 đạt 238/238 ca, trong đó 6 ca mới. Có thử lỗi ghi ngăn viết, giữ bản hoàn tác và gộp hai lượt ở hai tab sau khi ghi được trở lại.
- Chromium 158 đạt 95/96 ca trong lượt chung. Ca đóng vai bài 3 quá thời gian khi chạy chung và đạt khi chạy riêng. Cả 3 ca luyện chữ đạt, gồm 100 chữ tô bằng chuột mô phỏng theo dữ liệu nét. Bản đóng gói cũng đạt 3/3 ca, có thử tải file thật và nhập sang phiên trình duyệt khác.
- Kiểm tra bổ sung bằng axe trên danh sách và ba chế độ luyện không báo lỗi ở 320 px nền sáng và 1280 px nền tối.
- Bộ phát âm đạt 7/15 ca khi chạy chung, có lỗi thiết bị âm thanh của Chromium. Chạy lại 8 ca còn lại theo nhóm nhỏ với đầu ra ALSA null và dịch vụ âm thanh cùng tiến trình, cả 8 đạt. Chưa xác nhận một lượt chạy chung ổn định.

Ở đợt 4A (252de53), 可 có thẻ tại hsk3-38. Trong 100 chữ, 79 chữ gắn thẻ và 21 chữ lưu riêng. Giữ mốc 76/24 của chặng 2 và 78/22 của chặng 3.

Ở đợt 4B (b156a00), 中 và 子 có thêm thẻ riêng. Trong 100 chữ, 81 chữ gắn thẻ và 19 chữ lưu riêng.

## Ghép vào main ngày 01/01/2027

Nhánh `claude/luyen-viet` gộp cả ba phần: luyện viết, [chọn mảnh chữ](CHON_MANH_CHU.md), [điền chữ theo pinyin](DIEN_CHU_PINYIN.md), lên `main` 3bf6b5b cùng bản sửa mất phiên thi 0ca220c. Các nhánh `feature/hsk3-*` giữ nguyên. Ba nhánh đó dựng trên giáo trình cũ, nên khi ghép giữ của `main`: 520 phiên, câu giới thiệu HSK ở trang chủ, nghĩa mở rộng ở bảng tra từ.
