# Luyện viết HSK 2

## Nguồn và phạm vi

[Trang kỳ thi của đơn vị tổ chức](https://www.chinesetest.cn/HSK/2?lang=cn) ghi 60 câu trong 55 phút. Nghe 25 câu khoảng 17 phút, tô đáp án nghe 3 phút, đọc 25 câu trong 25 phút, viết hai nhóm 5 câu trong 10 phút. [Đề cương](https://hsk.cn-bj.ufileos.com/3.0/%E6%96%B0%E7%89%88HSK%E8%80%83%E8%AF%95%E5%A4%A7%E7%BA%B21219.pdf) trang in 374, trang PDF 377 quy định chung 100 chữ viết tay cho hai cấp đầu. [Bảng kiểm](chu-viet.tsv) có từng số, trang và chữ.

Đã xem hình ở trang in 12, trang PDF 7 của [bản lưu mẫu HSK 2](https://indopanda.co.id/wp-content/uploads/2026/01/HSK-3.0-HSK-2-Model-Test.pdf#page=7). [Gói mẫu trên máy chủ do trang chính thức liên kết](https://hsk-sample-1409982902.cos.ap-beijing.myqcloud.com/HSK3.0.zip) chưa tải được để so bản gốc. Chưa xác minh mọi biến thể đề, cách phân điểm từng câu hay quy tắc dùng lại lựa chọn. Cần đối chiếu gói chính thức trước khi chốt đề thi. Hai dạng dưới đây phục vụ tập viết. Việc đổi đề thi thử thuộc chặng 5.

## Hai dạng luyện

**51–55 · Chọn phần còn thiếu trong chữ.** Hình mẫu cho thấy một chữ trong từ có pinyin bị khuyết một bộ phận. Học viên chọn mảnh thích hợp trong nhóm A–F. Thiết kế mỗi mục có mã, từ đầy đủ, âm từng tiếng, vị trí chữ, nhóm chỉ số nét bị che, mã mảnh đúng và nhóm phương án. Lưu hình từng mảnh trong hệ tọa độ của chữ, dựng bằng cùng dữ liệu vector để tránh khác phông. Chẳng hạn thử che phần 亻 của 他 và giữ phần 也. Phần bị che có thể gồm nhiều nét. Người soạn phải đánh dấu và duyệt thủ công, tránh phương án khác cũng khớp hoặc mảnh lộ đáp án qua kích thước. Khi xáo trộn, chấm theo mã mảnh rồi mới hiện chữ hoàn chỉnh. Cho chọn bằng phím và chạm, không bắt buộc kéo thả.

**56–60 · Viết một chữ còn thiếu trong câu có pinyin.** Gắn âm theo từng tiếng và vị trí ô trống, có ngữ cảnh đủ loại chữ đồng âm. Ví dụ tự soạn “我今天去学（　）。” với âm cuối xiào sẽ bị bộ kiểm loại vì 校 nằm ngoài 100 chữ. Thay bằng “我今天（　）汉字。” với pinyin “Wǒ jīntiān xiě Hànzì.” và đáp án 写. Kiểm đúng một ô, chữ đích thuộc bảng, có âm đúng ngữ cảnh, người duyệt xác nhận tính duy nhất. Dùng bàn phím để nhập một chữ khi cần, chờ kết thúc IME trước khi nhận đáp án. Gõ đúng ghi nhận riêng với viết tay.

**Giới hạn chấm.** Dạng chọn có thể chấm đúng mã, dạng gõ so chữ sau chuẩn hóa Unicode NFC và bỏ khoảng trắng ngoài. Nếu nhiều đáp án hợp lệ, sửa ngữ cảnh hoặc duyệt danh sách trước khi phát hành. Với ô viết tự do, cho xem mẫu sau khi nộp và tự đối chiếu. Không dùng chế độ tô theo chữ đích để suy ra người học tự nhớ chữ, không quy đổi số nét đúng hay tự đánh giá thành điểm thi.

## Tái sử dụng và chỗ phải bổ sung

- PR hiện có Hanzi Writer ở js/app.js khoảng dòng 302–330 và bộ nạp TT.needStrokes trong js/street.js. Đã kiểm đủ 100 bộ có đường SVG cùng số trục nét, mỗi trục có ít nhất hai điểm hữu hạn. Có 27 trong strokes.js, 68 trong strokes-hsk1.js, 5 trong strokes-hsk2.js. Chưa kiểm bằng mắt hình từng nét. Giữ giấy phép Arphic cho dữ liệu nét.
- Hộp viết hiện đọc TT.GLOSS[word].py. 22/100 chữ không có mục tra đơn. TT.wrote trong js/record.js dòng 96 bỏ qua chữ không có thẻ từ, tái hiện 24/100 tại PR. Có thể mở hộp từ ghép nhưng chưa có đường ghi tiến độ cho riêng từng chữ. Dùng chỉ mục chữ độc lập và âm theo từ ví dụ, kiểm trường hợp 还、长、地 nhiều âm. Không tạo thẻ từ giả để mở hộp.
- Chia 100 chữ theo lịch 24 bài, 4 chữ mỗi bài và 5 chữ ở bài 6, 12, 18, 24. Thứ tự gốc dùng để truy vết. Khi soạn, chọn từ mang chữ đã biết, giới thiệu trước âm và nghĩa nếu cần. Với người học hết 17 bài trước đó, mở danh sách luyện độc lập, không buộc làm lại bài cũ. Có thể đổi lịch sau rà soát sư phạm nếu vẫn đủ 100 chữ đúng một lần giới thiệu.
- Mỗi chữ có hoạt động xem thứ tự, viết theo hướng dẫn, viết khi đã ẩn mẫu rồi tự so, ôn lại sau 1, 3 và 7 ngày theo đề xuất ban đầu. Hanzi Writer chỉ gợi ý độ khớp nét và thứ tự trong bài có đích. Phân biệt tập có trợ giúp, viết tự do, nhận dạng bộ phận và gõ chữ. Hiện rõ số lần dùng gợi ý và cách người học tự nhận xét.

## Lưu trữ và thử nghiệm khi triển khai

Đề xuất trường có phiên bản riêng trong bản sao lưu, khóa theo chữ. Chỉ giữ trạng thái đã xem, số lần tập theo chế độ, thời điểm gần nhất, ngày ôn và mã lượt để gộp lặp không nhân đôi. Không lưu quỹ đạo ngón tay thường xuyên. Không lấy điểm viết mới để tự tăng cấp SRS từ. Khi thiếu trường trong bản cũ, khởi tạo trống và giữ lịch từ, trạng thái bài, điểm thi. Cần nâng cấp đồng bộ đọc, ghi, làm sạch, đóng gói, nhập thay, gộp, hoàn tác và đồng bộ giữa hai tab. Nếu ghi thất bại, giữ bản bền cuối cùng và khả năng hoàn tác, báo rõ dữ liệu mới chỉ còn trong phiên. Không lưu hình ảnh vào localStorage.

| Phép thử | Tiêu chí trước khi nghiệm thu |
|---|---|
| Nội dung | Mở đủ 100 chữ độc lập, đúng thứ tự nét đã được duyệt, tra được khi học từ ghép, ghi lại được sau tải lại |
| Hai dạng | Chạy nhóm 5 + 5, kiểm toàn bộ đáp án đúng, nhiễu, chữ ngoài bảng, âm đa nghĩa, gõ IME, đổi thứ tự phương án, bỏ trống và làm lại |
| Dữ liệu | Nhập hai mốc cũ và bản phát hành chặng 2, gộp hai lần, hoàn tác, thử đầy bộ nhớ 0/2/10/120/300 ký tự, hai tab và đóng trang khi đang viết |
| Giao diện | Tải chậm hoặc lỗi tệp nét, đổi chữ giữa chừng, đổi hướng màn hình, bút, ngón tay, chuột, bàn phím, tương phản cao, thông báo đọc được và không lộ đáp án |
| Thiết bị | Chromium, Firefox, WebKitGTK, Safari iPhone và Android thật, bản đóng gói, kiểm vẽ cạnh màn hình và cuộn ngoài ô |

Đây là điều kiện thử cho giai đoạn làm thật. Chưa có màn hình, dữ liệu viết mới hay bộ đề mới để nghiệm thu.
