# QA chặng 2 • 25/12/2026

Đích 4ed044c6ce5f991bd50d21a2c55ffb95db5a8566. Hai mốc d87b4441a715557cbd0207d49607a4bf2f30fe3f và 69fdc19ef3aea7cdee36d3218972c5c46de467e5. Các phép thử dùng bản tách riêng, hồ sơ giả. Kết quả chỉ áp dụng các SHA trên.

## Chấm câu

Trong giao diện xếp câu, dictation.js chuyển dãy thẻ vào TT.checkOrder. Với cùng tập thẻ, phép thử gọi thẳng hàm đó ở js/core.js dòng 127–132. Chín bộ gồm câu gốc, biến thể giữ nghĩa và câu đảo sai. 9/9 câu gốc được nhận, 9/9 câu đảo sai bị từ chối, 2/9 biến thể được nhận. Bảy biến thể đúng còn bị từ chối như sau.

| Bài | Câu nguồn | Câu cần nhận |
|---|---|---|
| 22 | 明年我想去中国。 | 我明年想去中国。 |
| 22 | 你明年做什么？ | 明年你做什么？ |
| 22 | 星期天我们不上课。 | 我们星期天不上课。 |
| 22 | 他二零二零年来中国。 | 二零二零年他来中国。 |
| 13 | 我七点吃早饭。 | 七点我吃早饭。 |
| 13 | 我晚上十一点睡。 | 晚上十一点我睡。 |
| 13 | 我早上八点二十分吃早饭。 | 早上八点二十分我吃早饭。 |

Đề nghị nhận diện cả cụm giờ, ngày trong tuần và năm trước khi chuẩn hóa vị trí với chủ ngữ. Giữ nguyên thứ tự chữ số, đơn vị thời gian và vị trí phủ định. Không áp dụng phép hoán đổi cho yêu cầu nghe chép nguyên văn.

## Ngữ pháp

Đã đối chiếu 70 mục cấp 1, 166 liên kết giảng, 91 liên kết bài tập, 6 bảng phân biệt. Bảng nguồn ghi cả 70 đã giảng. Đây là kết quả kiểm tra dẫn chứng, chưa phải xác nhận chuyên môn.

| Phát hiện | Nguồn tại SHA đích | Đề nghị |
|---|---|---|
| 5 mục sai cấp luyện | tools/hsk3/grammar.tsv dòng 17, 32, 33, 34, 49. Mục 16 → hsk2-4/1, 31 → hsk3-13/1, 32 → hsk2-5/1, 33 → hsk2-14/1, 48 → hsk3-2/2 | Bổ sung hoặc dẫn câu luyện trong HSK 1 về 都, cụm chủ vị, cụm số lượng, cụm giới từ và câu hỏi đặc chỉ. Kiểm cả cấu trúc đáp án. |
| 2 mục thiếu dẫn chứng cụ thể | Cùng tệp dòng 10 và 12. Trong các phần được dẫn của mục 9 thiếu 您, mục 11 thiếu 七 | Đã có thẻ ở bài 1 và bài 4. Bổ sung liên kết thay vì tạo thẻ trùng. |
| 1 bảng thiếu hàng | js/content-compare.js dòng 16, bài 21 nêu 好看, 好听, 好吃, 好玩儿 nhưng thiếu hàng 好吃 | Thêm mẫu, cách dùng và ví dụ nói về món ăn. |

Kiểm tự động dựa vào tham chiếu và chữ xuất hiện trong lời giảng. Một chữ có mặt trong từ ghép chưa chứng minh đúng cách dùng. Cần giáo viên kiểm ngữ nghĩa. Không trừ thẳng các phát hiện trên khỏi số mục đã giảng.

## Bảo toàn dữ liệu

- Cả hai mốc đều mở được 100 đề mỗi cấp, tổng 600 lượt, kiểm dạng có sẵn câu hỏi và dạng dựng lại khi được hỗ trợ. So câu, cờ, vị trí, đáp án, thời hạn, lịch sử và điểm.
- Với 69fdc19, đề thu gọn có thể ghi khi còn 0 ký tự. Nếu thành công, kiểm lại sau khởi tạo kho mới. Nếu thất bại, so từng khóa, cảnh báo, RAM, xuất nhập và ghi lại sau cấp dung lượng. Chặn ghi riêng khóa đề để luôn thử được nhánh thất bại.
- Mỗi mốc đạt 21/21 ca data.test.js gồm sao lưu, nhập lặp, hoàn tác, SRS, lịch ôn và 38 phiên ở 19 bài nguồn. Ca thứ 21 chạy bổ sung sau lượt UNIT. Nhóm UNIT lúc đó có 20 ca dữ liệu, 224 kiểm thử ứng dụng, 1 phép so phiên bản và 1 phép đối chiếu chặng, đạt 246/246 mỗi mốc.
- QUOTA đạt 54/54 mỗi mốc trên ba trình duyệt. Sau khi bật nghe chép theo đích chuyển thật, chạy riêng thêm 4 ca mỗi trình duyệt mỗi mốc, đủ 24/24. Đã thử khóa cũ và mới, từ trang chủ và bài học. Không dùng máy người học thật.

## Trình duyệt

Linux x64, Node 24.24.0, Playwright, Chromium 141.0.7390.0, Firefox 153.0 và WebKit 26.5. Các bài chỉ đọc đích được chạy chung cho cả hai mốc. Bộ hồi quy của dự án dùng trình điều khiển Playwright. Để thử Firefox và WebKit, bộ nạp ngoài kho chọn đúng engine thay cho mặc định Chromium. Không dùng Safari hoặc WebKitGTK.

| Kiểm tra | Kết quả |
|---|---|
| UI của QA | Mỗi trình duyệt 17/17 nguồn và 17/17 preview, tổng 102/102 và 1 lần build thành công |
| E2E Chromium | Nguồn đạt 90/92, preview 47/92 ở lần đầu. 2 và 45 ca trượt do chờ quá hạn hoặc trình duyệt đóng đã chạy lại theo tên, mỗi lượt tối đa 3 ca, đều đạt. Tổng hợp 92/92 tên ca mỗi bản, chưa ổn định khi chạy đồng thời |
| Ghi âm | Ghi, giải mã, phát lại và nút nghe so sánh đạt trên Chromium và Firefox. Nhóm speech Chromium đạt 7/15 lần đầu, 8 ca còn lại đạt khi chạy riêng từng ca. WebKit thiếu MediaRecorder, bỏ qua 2 ca QA |
| Hồi quy dự án | Chromium 29/29, Firefox 29/29, WebKit 27/29. WebKit không chạy được ca thu âm, ca 25 duyệt nhanh 636 đường dẫn trượt cả khi chạy riêng, tiêu đề không cập nhật theo đường dẫn |

Chưa kiểm tra thiết bị thật, chất lượng thu bằng micro thật hoặc nghe lại toàn bộ tệp tiếng. Tách riêng số lần chạy lại, không xem đó là một lần chạy xanh liên tục.

## Phạm vi quyết định

Dữ liệu giả qua hai đời phiên bản chưa cho thấy lỗi mất tiến độ trong các phép thử trên. Còn 15 phát hiện từ kiểm tra chặng 2. Đề nghị xử lý các ca chấm câu và bằng chứng ngữ pháp, chạy lại trên SHA sau sửa và xác nhận phạm vi WebKit trước khi nghiệm thu. Đây là kết quả QA cho người duyệt dự án.

Kiểm tra bổ sung cho lỗi WebKit số 25 bằng script tạm độc lập, tối đa 60 đường dẫn mỗi trang, chờ sự kiện hashchange, đối chiếu URL và tiêu đề. 636/636 đường dẫn đúng. Kết quả này không thay thế ca gốc, vốn đổi trang liên tục sau 12 ms và còn kiểm lịch sử học. Cần phân biệt giới hạn tốc độ điều hướng với lỗi nội dung.
