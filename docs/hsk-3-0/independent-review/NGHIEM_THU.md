# Phiếu nghiệm thu chặng 3

Chạy lại trên SHA đã ghép. Ghi SHA, phiên bản trình duyệt, thiết bị, ngày, bằng chứng, kết quả thực và người xác nhận. Đánh dấu riêng các ca không chạy được. P0 là rủi ro mất dữ liệu. P1 là lỗi làm sai nội dung hoặc chặn học. P2 là bất tiện còn đường học khác.

## Kết quả trên 9f42843

- Đã chạy sáu kiểm thử riêng của nhánh này bằng Node 24. Cả sáu đạt điều kiện của mốc. Kiểm thử đo giới hạn sẽ báo thay đổi khi tính năng viết đã được bổ sung, cần chuyển kỳ vọng sang lưu đủ 100 chữ khi nghiệm thu bản thật.
- Đã kiểm 81 trạng thái liên tiếp của lộ trình giả lập 80 bài và 74 trạng thái nâng cấp từ 73 bài. Tại mỗi trạng thái coi tất cả bài trước đó đã hoàn tất. Người mới đi từ Làm quen 1 qua 22 bài HSK 1, sau đó 24 bài HSK 2, rồi tới HSK 3. Có hai điểm thay đổi trên lộ trình cũ, sau 43 và 73 bài đều gợi ý hsk2-18. Người đã xong hsk3-1 đi tiếp hsk3-2. Đã kiểm thêm xếp cấp trực tiếp và ba hồ sơ sao lưu ở mốc 43, 44, 73 bài, gồm nhập thay, nhập gộp hai lần, lịch ôn và ghi chú.
- **P0 còn tái hiện trên mốc đã xét.** Chạy riêng lệnh có `--bank` từ [hướng dẫn](README.md). Chặn mỗi lần ghi quá 2.000 ký tự, tạo phiên HSK 3 với seed 554, lưu gọn, đóng rồi mở bằng store mới. Đề 3dc17dc6 mở được trên dd17711, trả về null trong mô phỏng chuyển tiếp có bản chụp bố cục. Đây là mô phỏng giới hạn từng lần ghi. Trình duyệt thật còn áp hạn mức tổng. Phép thử tách riêng để sáu ca trên không che khuất lỗi này.
- [js/mock.js](../../../js/mock.js#L94) chọn thuật toán theo việc ngân hàng có đang chạy hay không. [tools/build-mock-bank.js](../../../tools/build-mock-bank.js#L17) lưu bố cục và dữ liệu thay đổi. Cần phiên bản cách sinh đề theo ngân hàng, gồm cả quy tắc xáo trộn và dữ liệu cần cho quy tắc đó. Khi nhánh tương thích có giao diện chính thức, cập nhật bản chụp giả trong kiểm thử theo đúng metadata do công cụ xuất, thêm kiểm thử trên ngân hàng sinh thật. Giữ nguyên đối chứng ba bản. Kết quả trên mốc này không kết luận về bản sửa của người khác.
- [js/record.js](../../../js/record.js#L96) bỏ qua chữ thiếu thẻ đơn. Đã gọi TT.wrote trực tiếp với đủ 100 chữ, 24 chữ chưa có trạng thái sau khi ghi. Đây là yêu cầu cho tính năng mới.
- Đã kiểm nguồn và cấu trúc bằng Python. Chưa có người dùng thật hay giáo viên chấm. Bảy bài trong VM có thẻ giả và mượn khung kỹ năng. Kết quả chưa bao gồm giao diện thật của chặng 3.

## Trước khi chuyển thẻ

| Mã | Cách thử trên bản tích hợp | Chấp nhận khi |
|---|---|---|
| P0-01 | Chụp bản đang phát hành, tạo lại ngân hàng từ RELEASED. Chạy 1–1.000 mỗi cấp, từng bản d87b444, 69fdc19 và SHA chặng 2 đã phát hành. Thử đủ đề nguyên và gọn, kể cả 554. | Khớp câu, thứ tự ô, chọn, cờ, hạn, vị trí, điểm và lịch sử. Không tạo phiên thay thế khi lỗi. |
| P0-02 | Học dở thẻ, luyện viết, nghe chép, kiểm tra ở 21 bài có từ chuyển đi. Ghi chữ đang gõ, chuyển bản rồi tải lại. | Mã phiên, câu, chữ, lịch ôn, yêu thích và ghi chú giữ nguyên. Từng thẻ cũ có đúng một chủ. |
| P0-03 | Thử còn 0, 2, 10, 120, 300 ký tự, ép từ chối ghi và mở hai tab cùng phiên. Giải phóng chỗ rồi thử tiếp. | Ghi gọn vẫn khôi phục được hoặc giữ nguyên đĩa, có cảnh báo và xuất được phần chưa lưu. Tab cũ không đè tab mới. |
| P0-04 | Tạo hai lượt cùng ngày cùng điểm, nhập thay và nhập gộp hai lần, hoàn tác, thử bản cũ thiếu trường chữ. | Hai mã lượt khác nhau vẫn còn đủ, không trùng lịch sử, hoàn tác trả đúng trạng thái trước nhập. |

## Trước khi phát hành nội dung

| Mã | Cách thử | Chấp nhận khi |
|---|---|---|
| P1-01 | Chạy lại đối chiếu trên bài thật và kiểm 30 thẻ chuyển, 49 thẻ mới, 2 từ bù, 3 nghĩa giảng riêng. | HSK 1 giữ 300, HSK 2 đạt 500 theo nghĩa, có chứng cứ riêng cho 花1／花2, 过 guo／guò, 点 và 过去. |
| P1-02 | Rà 70 mục cấp 1 và 78 mục cấp 2. Đọc lại đáp án, phương án nhiễu và giải thích. | Lời giảng, ví dụ, câu luyện đúng cách dùng và cấp. Ghi lý do cụ thể cho ngoại lệ được duyệt. |
| P1-03 | Đi từ bài 1 đến 24, tắt dịch và pinyin khi đọc. Mở từng từ ngoài lịch trong bài đọc và câu hỏi. | Có chú giải tại chỗ hoặc đã dạy trước. Câu hỏi có một đáp án dựa trên đoạn vừa xem. |
| P1-04 | Đổi vai, điểm nhìn và thứ tự cụm thời gian. Thử cả cách xếp sai và câu đúng khác. | Hướng 来／去 đủ ngữ cảnh. Xếp câu chấp nhận biến thể giữ nghĩa. Nghe chép phân biệt yêu cầu nghe đúng nguyên văn. |
| P1-05 | Mở từng chữ từ chỉ mục độc lập, thử vẽ, gõ IME, tải lại, nhập sao lưu, ôn khác ngày. | 100/100 chữ có âm theo mẫu, nét, lịch và kết quả riêng. Kiểm 打 và 生 có nghĩa nhưng thiếu thẻ, kiểm 爸 không có thẻ đơn. |
| P1-06 | Bài điền bộ phận dùng cùng một chữ với các mảnh đã xáo. Bài điền chữ có ngữ cảnh, pinyin, câu đồng âm và đáp án ngoài danh sách. | Chấm theo mã mảnh hoặc chữ đã duyệt. Loại câu mơ hồ. Tô nét, gõ, tự viết và tự nhận xét tách biệt. |
| P1-07 | Kiểm bản đóng gói, âm thanh, thu phát, mất mạng, hai tab, bộ lọc hai chuẩn, màn hẹp và quay lại bằng lịch sử. | So kết quả với bản nguồn, không có màn sai bài, không nhận điểm khi không có âm thanh. Ghi rõ từng trình duyệt chạy được. |
| P2-01 | Người đã học xong 17 bài, người đang ở HSK 3 và người đã hoàn tất 73 bài mở trang chủ. | Hiện số cũ đã xong trên 24 bài và giải thích bảy bài thêm. Người đang học cấp trên giữ lối tiếp tục. |

## Thử với người học

Mời người mới, người đã hoàn tất HSK 2 cũ và người đang học HSK 3 thử riêng. Trên máy thật, yêu cầu tìm bài tiếp theo, làm một câu chỉ hướng, phân biệt hai nghĩa 花, viết 爸 rồi thoát và tìm kết quả. Ghi bước phải hỏi trợ giúp, thời gian, điểm dừng và câu trả lời của người học. Nếu nhiều người cùng lẫn điểm nhìn, sửa phần minh họa trước khi đổi đáp án. Kiểm Safari trên iPhone và Chrome trên Android riêng. Không suy kết quả thiết bị thật từ mô phỏng.
