# HSK 2 · Chọn mảnh chữ còn thiếu

Nhánh `feature/hsk3-missing-pieces` tiếp nối [aa7ec65 của PR #11](https://github.com/january1st2000/tieng-trung-tu-so-0/pull/11). Mở **Của tôi → Luyện viết HSK 2 → Chọn mảnh chữ còn thiếu**, hoặc đi thẳng tới `#luyen-viet/manh`.

## Hiệu chỉnh sau nghiệm thu

Lượt đủ năm câu ghi số 51–55. Lượt ôn ngắn đánh số riêng. Trong 左边, 边 đọc nhẹ. Khi hai tab cùng mở một câu, tab đã cũ phải mở lại nếu lựa chọn, thứ tự hoặc tiến độ đã đổi. Trường times lưu thời điểm chấm từng câu để khi tiếp tục một lượt cũ, kết quả của chữ khác không bị đẩy lên mới nhất. Bản v5 cũ chưa có trường này dùng thời điểm chung của lượt.

## Cách luyện

[Trang HSK 2 của đơn vị tổ chức](https://www.chinesetest.cn/HSK/2?lang=cn) chia phần viết làm hai nhóm, mỗi nhóm 5 câu. [Trang in 12 của bản lưu mẫu, trang PDF 7](https://indopanda.co.id/wp-content/uploads/2026/01/HSK-3.0-HSK-2-Model-Test.pdf#page=7) minh họa câu 51–55 bằng ô chữ, pinyin từng tiếng và các lựa chọn A–F. Bản luyện có thêm nghĩa tiếng Việt, phản hồi từng câu và ôn câu sai. Chưa xác minh mọi quy tắc chấm của đề thi thật.

Chọn 40 chữ có thể tách mảnh rõ trong danh mục 100 chữ viết tay. Mỗi lượt đầy đủ xáo 5 câu và 6 mảnh, giữ nguyên thứ tự A–F trong lượt đó. Chọn bằng chạm, chuột hoặc Tab và Enter. Có thể đổi lựa chọn trước khi bấm **Kiểm tra**. Đáp án được chấm bằng mã mảnh. Mảnh đúng được ghép trở lại bằng chính các đường nét đã che, kèm vị trí, thứ tự nét và mẹo nhận mặt chữ. Trên điện thoại, sau khi chấm chỉ giữ mảnh đã chọn và mảnh đúng để còn chỗ đọc lời giải.

| Nhóm | Các cặp chữ và đáp án trước khi xáo |
| --- | --- |
| 1. Bên trái | 他–亻, 打–扌, 地–土, 汉–氵, 吗–口 |
| 2. Bên phải | 什–十, 妈–马, 对–寸, 和–口, 姐–且 |
| 3. Phía trên | 字–宀, 爸–父, 茶–艹, 分–八, 岁–山 |
| 4. Phía dưới | 学–子, 点–灬, 男–力, 要–女, 名–口 |
| 5. Phân biệt bên trái | 语–讠, 时–日, 现–王, 很–彳, 她–女 |
| 6. Phân biệt bên phải | 们–门, 你–尔, 好–子, 作–乍, 说–兑 |
| 7. Trong và ngoài | 国–玉, 间–日, 可–口, 过–寸, 还–不 |
| 8. Tổng hợp | 这–文, 会–云, 在–土, 有–月, 边–辶 |

**Thống kê.** Đã luyện đếm chữ khác nhau đã chấm. Tỉ lệ đúng lấy số lần đúng chia cho số câu đã chấm, tính cả ôn lại. Mỗi nhóm có số lượt xong, kết quả từng chữ và danh sách chữ sai ở lần gần nhất. Làm lại câu sai tạo lượt mới, giữ kết quả gốc. Chọn mảnh không tăng số chữ đã viết tay hoặc thay đổi lịch ôn thẻ từ.

## Dữ liệu

Ngăn `tieng-trung-manh-chu` lưu lượt theo mã riêng, nhóm, thứ tự chữ, mã mảnh theo thứ tự A–F, các lựa chọn đã chấm, lựa chọn tạm, ngày và thời điểm. Sau khi tải lại, bấm **Tiếp tục** ở nhóm đang làm. Nếu đã chấm câu cuối, bấm **Xem kết quả**.

Bản sao lưu có lượt chọn mảnh mang số 5 để phiên bản cũ từ chối nhập. Không có lượt này thì giữ quy tắc xuất phiên bản 3 hoặc 4 của aa7ec65. Gộp theo mã lượt, ưu tiên bản đã chấm nhiều câu hơn, rồi đến thời điểm cập nhật. Nếu cùng một lượt được làm khác nhau trên hai máy thì chỉ giữ một bản theo quy tắc này. Nhập thay thế bản cũ xóa lượt chọn mảnh đang có, có thể hoàn tác một lần.

## Kiểm chứng ngày 26/12/2026

- Node 24.24.0 đạt 244/244 kiểm thử. Sáu ca mới kiểm tra mã đáp án ở mọi vị trí, từng phương án sai, hai tab, câu dở, nhập lặp, phiên bản 3–5, file hỏng và lỗi ghi do đầy bộ nhớ.
- Chromium 158, Firefox 153 và WebKit 26.5 chạy bản đóng gói. Mỗi trình duyệt làm 40 câu và ôn lại một câu sai, kiểm chính xác một nút khớp các đường SVG bị che, thử bàn phím, chạm, tải lại, tải file, nhập thay thế và gộp vào ngữ cảnh trình duyệt mới. Kiểm tra tràn ngang ở 320, 390 và 1280 px.
- Đã xem hình tách nét của 40 chữ. Kiểm tra axe trên Chromium ở danh sách, câu hỏi, phản hồi, kết quả và thống kê với hai nền sáng tối. Sáu ca hồi quy Chromium về viết tay, sao lưu và xóa tiến độ đã chạy riêng.
- Dữ liệu tạo bằng d87b444, 69fdc19, 9376a61 và aa7ec65 giữ nguyên thẻ 你, ghi chú, yêu thích, tiến độ bài 1, thống kê viết, các lượt viết cũ và 60 câu của phiên HSK 2 rút gọn seed 554 sau khi thêm lượt chọn mảnh, gộp, thay thế và hoàn tác.
- Chưa kiểm tra thiết bị thật, Safari của Apple hoặc duyệt sư phạm bởi giáo viên. Không đổi nội dung bài học, ngân hàng đề hay thi thử.

Để chạy lại, dùng Node, Playwright có ba trình duyệt cùng các thư viện hệ thống cần thiết.

```sh
npm ci
npm test
node tools/build-preview.js ../preview
node tests/pieces-e2e.js ../preview
```
