# QA độc lập HSK 3.0 • 25/12/2026

Nhánh feature/codex-hsk3-qa từ be1677568f164d020860a615284706e7cffb6793. Chỉ dùng hồ sơ giả. Đối chiếu d87b444 với PR 9 tại ec1c9d3299ec4d725b6af8ecf2bd113318f8d53f. Mỗi bản ở một thư mục riêng. Các lệnh sau chạy từ gốc nhánh QA, đặt HSK_TARGET và HSK_BASELINE thành đường dẫn tuyệt đối tới hai bản.

## A • Đã chạy, còn hai lỗi P0

- node --test tools/qa-hsk3/audit.test.js đạt 13/13. audit.js --baseline "$HSK_BASELINE" --json chạy thường và thêm --simulate đều khôi phục đủ 100 đề mỗi cấp. JSON a263b85 và TSV 5669785, ec1c9d3 cùng cho 61 thẻ, 19 bài nguồn, 77 mục, 76 thẻ mới, bù 28 từ cho 8 bài. 95 dòng thêm/bù chưa ghi nghĩa.
- HSK_SIMULATE=1 node --test tools/qa-hsk3/data.test.js đạt 11/12 (5669785 đạt 5/12). Sáu ca nâng cấp đề hết chỗ đã hết lỗi. Kiểm tra hồ sơ 62 chữ, thứ tự nhập, nhập lặp, tệp hỏng, hết chỗ đầu và giữa lần nhập. Hai lịch sử cũ trùng ngày, điểm và không có mã hay ngữ cảnh phân biệt có thể là một lượt hoặc hai lượt. Không thể phục dựng chính xác chỉ từ hai trường này.
- node tools/qa-hsk3/quota-browser.js "$HSK_BASELINE" chromium rồi firefox và webkit. Mỗi trình duyệt đạt 16/17. Tám ca vào trang và tải lại, tám ca khởi động lại tiến trình bằng storageState. Đây là phục hồi ảnh dữ liệu, chưa thử hồ sơ trình duyệt vật lý. Lần đầu Chromium đọc cảnh báo quá sớm, chờ hiển thị rồi chạy lại tái hiện đúng lỗi như hai máy còn lại.
- P0 atomic-answer tại js/store.js 167–185. Còn 2 ký tự, ghi sai 晚上, update báo thất bại nhưng SRS đổi, mất phiên đã đóng bai-2/the, thiếu log và sổ lỗi. Cần chụp các ngăn trước lần ghi đầu, gỡ phần ghi dở và khôi phục cả phiên đã tạm bỏ cùng bộ nhớ đệm khi thất bại.
- P0 two-tabs tại js/store.js 339, 370. Cùng phiên n=2, A gõ 你好吗 khi đầy, B ghi 明天 sau đó. Khi giải phóng chỗ và chuyển trang A, cả hai cùng n=3, tải lại B thấy 你好吗. Cần đối chiếu phiên bản đĩa gốc trước khi ghi bù, không ghi đè nếu tab khác đã cập nhật, xử lý xung đột ngay cả khi n bằng nhau.

Tiếp theo kiểm định B, sau đó giao diện và công cụ C. Chưa đủ điều kiện phát hành.

## B • Sau A tại 823d5387febb2aa031e2bb13ba9092daaa0e348f

- HSK_TARGET=/path/to/pr9 node tools/qa-hsk3/academic.js trả 1 do lỗi bên dưới. Tự kiểm tra bộ QA đạt 14/14. Mốc từ và tên ngữ pháp dùng dấu vân tay dữ liệu ec1c9d3 để báo thay đổi, không chứng minh đề cương gốc đúng từng chữ.
- Đối chiếu 1.000 dòng. Cộng dồn cả cấp yêu cầu lẫn cấp dạy là 165, 310, 626. Có 614 mục trên 613 thẻ vì 花 có hai nghĩa với hai ví dụ. 12 mục giảng thêm, 92 mục trên 91 thẻ muộn. 41 mục chỉ trong câu không tính vào đã dạy. Đã đọc thẻ và đối chiếu 只 得 地 过 还 长 会 点 花 站. Đứng (站) mới nhắc, 只 zhī chưa được tính. Kiểm hai SAME cả âm đúng, thêm r và cuò, sáu PINYIN. OTHER không còn trong bộ ghép, chuyển qua bảng nghĩa. Hai âm thêm r sai được chấp nhận ở 5669785, đã bị từ chối tại ec1c9d3.
- 244 mục, 323 tham chiếu, 193 câu mẫu, 152 liên kết luyện tập cho 118 mục. 79 đã giảng, 38 muộn, 55 chưa đủ, 21 mới gặp, 51 thiếu. Đã rà danh sách đáp án gắn mục, có 44 bài tập dùng nhiều lần, không mặc định dùng lại là sai. Công cụ kiểm liên kết, lời giảng, dấu hiệu cấu trúc và cặp không tương thích đã biết. Phải có người dạy xác nhận ngữ nghĩa và tính đầy đủ của từng lời giảng.
- Đã so các phần tên tiếng Trung tách theo dấu với văn bản trích trang in 383–391 và đọc các chỗ ngắt dòng. Mục 1#21 mới giảng nơi chốn trong bai-9, thiếu thời gian. Trang 385 đúng là 用动态助词“了2”表示. Mục 1#55 không còn gắn bài tập thiếu số lượng. 1#58 và 2#66 cũng đã sửa so với 5669785.
- P1 tools/hsk3/grammar.tsv dòng 122 và 208, js/content-compare.js dòng 94. 孩子突然哭起来了 minh họa bắt đầu hành động ở 3#59, không thể làm bằng chứng chỉ hướng ở 2#51. Lời giảng có 站起来 nhưng cần một câu mẫu chỉ hướng thật trong bài, liên kết đúng và sinh lại báo cáo. Không tự động đổi hết trạng thái chỉ vì sai câu.

Tiếp theo C. Chưa có giáo viên xác nhận, chưa so đầy đủ danh sách chữ viết tay.
