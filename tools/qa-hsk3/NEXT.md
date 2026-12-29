# Nghiệm thu chặng 2 đến 5

Dùng một thư mục riêng cho mỗi bản phát hành. Lặp lệnh trong README với từng bản cũ và giữ cả mã thoát lẫn tệp báo cáo. Không chạy mô phỏng thay cho chặng thật. Mỗi báo cáo chỉ kết luận cho đúng cặp phiên bản đã chạy. Nếu bài hoặc ngân hàng đề đổi, kiểm cả RELEASED, đề cũ chỉ có seed và đề đã lưu câu hỏi. Không lấy danh sách ngoại lệ từ nhánh đang cần duyệt.

| Chặng | Điều kiện chạy tự động | Phải rà riêng trước khi ký |
|---|---|---|
| 2 | Dùng --stage 2 với d87b444. Đủ mã cũ, đúng 61 đích, 76 thẻ mới, 28 thẻ bù, 只 zhī ở bài 15 qua lời giảng. 300 từ, 70 mục đúng cấp | Xác nhận đích đã duyệt, đủ nghĩa, mỗi câu luyện đúng cấu trúc, miễn tập phải có lý do. Đọc trọn các bài mới và kiểm âm thanh từng câu |
| 3 | Dùng --stage 3 với chặng 2 hoặc d87b444. Đúng 30 hoặc 91 thẻ chuyển. Giữ cấp 1, đủ 500 từ cộng dồn, 78 mục cấp 2 và đúng 78/22 chữ có thẻ hoặc chưa có thẻ. | So 100 chữ với bản gốc, nét, bài luyện, hai dạng viết, đáp án thay thế và lời giải thích chấm |
| 4 | Dùng --stage 4 với chặng 3. Đủ 1.000 từ, thêm 96 mục ngữ pháp cấp 3 | Kiểm riêng từng đợt, cộng dồn 250 chữ gồm 16 chữ chưa có trên thẻ. Mỗi ký tự cần lộ trình viết và kiểm bằng mắt |
| 5 | Dùng --stage 5. So số câu, tổng thời gian gồm soát và điểm tối đa theo kế hoạch | Kiểm đề mẫu chính thức, ngưỡng đỗ và nhãn phiên bản đề. Kiểm thi nói HSK 3 hoặc thông báo chưa có. Chạy lại xếp cấp ở các giá trị biên |

Công cụ hiện giữ chặt vị trí thẻ nếu chưa có danh sách chuyển được duyệt. Chặng 3 dùng moves-3.tsv đã chốt. Khi mở chặng 4, bổ sung tập ngoại lệ đã duyệt và ca âm trước, giữ báo lỗi khi chuyển ngoài danh sách. Mốc đếm 165, 310, 626 và 79, 38, 55, 21, 51 chỉ áp dụng chặng 1. Các bộ script của ứng dụng có số cũ cố định cũng cần được chủ ứng dụng đánh giá trước khi đổi. Không sửa mốc để hợp thức hóa kết quả.

## Kịch bản đang tạm giữ

- PR 4. Giữ điểm cũ đề 2.0 và lượt tạm dừng trước khi đổi. Tiếp tục làm từng phần, nộp sát giờ và khi hết giờ, so lịch sử sau tải lại, nhập lặp và ghi khi thiếu chỗ. Đề 3.0 theo kế hoạch có số câu nghe/đọc/viết lần lượt 20/20/0, 25/25/10, 30/30/10. Kiểm biên 34/35, 54/55, 77/78 phút, điểm 119/120 và 179/180. Không trộn thang điểm và không hiện cùng nhãn. Giữ app.js, mock.js và build-preview.js tương thích khi ghép.
- PR 7. Tách lệ thuộc PR 4 trước khi thử. Kiểm mốc 300, 500, 1.000, 2.000, 3.600, 5.400 tại N−1, N, N+1. Kiểm bảng INFO đủ phần tử thứ ba, HSK3, SENSES và bộ lọc tv-hsk3 với 站, 长, 给, 只. Tắt mạng giữa lúc nạp bài, tải lại, so hồ sơ trước/sau. Nội dung HSK 4–6 chưa mở thì không báo đã hoàn thành.
- Cả hai. Chạy bản thường và preview, kiểm tra dữ liệu gốc còn nguyên sau khi thử. Chưa tích hợp hoặc nghiệm thu hai PR này.

## Cách đọc các con số

examples đếm ví dụ trên thẻ và ví dụ ngữ pháp. drills đếm bài tập ngữ pháp trong bài, questions đếm câu hỏi nghe và đọc. senses là số bản ghi của bảng nghĩa riêng hiển thị. Đây là các thước đo khác nhau với số mục đề cương, số liên kết từ bảng ngữ pháp hoặc số câu tiếng Trung duy nhất. Kiểm tự động về lời giảng, từ khóa, phiên âm và thành phần câu là bước sàng lọc. Luôn yêu cầu thẩm định nội dung khi thay đổi nghĩa, mẫu cấu trúc, tiêu đề hay nguồn.
