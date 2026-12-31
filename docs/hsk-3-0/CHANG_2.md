# Chặng 2: đủ HSK 1 theo chuẩn HSK 3.0

Nhánh `claude/hsk-3-0-chang-2`, tách từ `main` 69fdc19 sau khi gộp PR 9. Ngày 25/12/2026. Codex đã nghiệm thu đạt tại 5317e6f. Đã gộp vào `main` (50f9bb9) và lên trang ngày 26/12/2026.

## Kết quả

| Việc | Yêu cầu | Đã làm |
|---|---|---|
| Bài bổ sung HSK 1 | 10 | 10 (bai-13 đến bai-22) |
| Thẻ chuyển đúng bài đã duyệt | 61 | 61, từ 19 bài |
| Mục từ HSK 1 bổ sung | 77 | 77: 76 thẻ, riêng 只 zhī giảng trong bài mà không tạo thẻ |
| Từ bù HSK 2 | 28 | 28, ở 8 bài |
| Mục từ HSK 1 | 300 | 300 |
| Mục ngữ pháp HSK 1 | 70 | 70 đã giảng |

只 zhī (con, chiếc) không có thẻ riêng vì mã thẻ là chữ Hán, mà chữ 只 đã là thẻ 只 zhǐ (chỉ) ở hsk3-27. Tạo thẻ thứ hai sẽ làm lẫn lịch ôn cũ. Từ này được giảng ở bai-15.

Học hết HSK 2 gặp 417 trên 500 mục, học hết HSK 3 gặp 725 trên 1.000 mục. Hai cấp này chưa làm trong chặng 2.

Mười bài mới có 137 thẻ, 42 mục ngữ pháp kèm câu luyện, 3 mục phân biệt, 60 câu thoại, 98 câu nghe đọc và 40 câu hỏi.

## Giữ nguyên

- 63 mã bài cũ và thứ tự của chúng. Mười bài mới xen sau bai-12, mang mã mới.
- 723 mã từ cũ, cùng cách đọc, âm Hán Việt, nghĩa, cấp và từ loại. 16 thẻ chuyển sang bài sớm hơn được đổi câu mẫu cho vừa sức, câu cũ vẫn nằm trong phần ôn của bài cũ. Danh sách ở `ANH_HUONG_CHUYEN_TU.md`.
- Bản đang phát hành (69fdc19) đã ghi vào `RELEASED` của `tools/build-mock-bank.js` trước khi đổi nội dung. Bản dd17711 của nhánh này cũng đã được ghi, để dùng khi chuyển sang chặng 3.
- Bài được đề xuất sau khi nâng cấp phụ thuộc vào bài học gần nhất:
  - Người vừa học xong đúng 12 bài HSK 1 của bản cũ được đề xuất bài 13, là bài bổ sung đầu tiên. Người này chưa sang HSK 2.
  - Người đang học HSK 2 được đề xuất đúng bài HSK 2 kế tiếp của mình, không bị kéo về bài 13. HSK 3 cũng vậy.
  - Cả hai đều thấy tiến độ HSK 1 là 12 trên 22 bài, kèm lời giải thích rằng bài 13 đến 22 là bài bổ sung.
- `tools/qa-hsk3` không sửa.

Số phiên giữ lại trên máy tăng từ 400 lên 480 vì có thêm bài. Khi quá số này, trang chỉ bỏ phiên chưa làm gì hoặc đã làm trọn.

## Kiểm thử đã chạy

| Bộ | Kết quả |
|---|---|
| Kiểm thử tự động của dự án | 237/237 |
| Trình duyệt Chromium, bản thường và bản đóng gói | 93/93 mỗi bản |
| Nghe, nói, thu âm trên Chromium | 15/15 |
| Hồi quy trên Chromium, Firefox, WebKitGTK | 30/30 mỗi trình duyệt |
| Đề cũ của d87b444 và của 69fdc19, mở bằng nội dung thật của chặng 2 | 300/300 mỗi bản, đúng câu, đáp án và điểm |
| Dữ liệu tạo bằng mã d87b444 rồi mở bằng bản này | không mất, không đổi khóa nào |
| Đề rút gọn từ d87b444, 69fdc19 và dd17711, 1.000 seed mỗi cấp mỗi bản | 9.000/9.000 trên giáo trình hiện tại, 9.000/9.000 trên bố cục mô phỏng chặng 3 |
| QA Codex 8e2578c, `--stage 2` trên Chromium | UNIT 261, B 5, QUOTA 22 ca, không lỗi, không bỏ qua ca nào. UNIT và QUOTA chạy với cả hai mốc d87b444 và 69fdc19 |

Các số trên là kết quả chạy lại sau khi gộp 4025411 vào nhánh.

Chưa chạy được: nhóm QUOTA của Codex trên Firefox và WebKit, vì máy này không có hai trình duyệt đó theo dạng Playwright.

## Lỗi tự gây ra và đã sửa

- Khi bổ sung từ loại, thẻ 只 zhǐ bị ghi thành lượng từ. Chế độ chặng 2 của bộ Codex bắt được. Đã trả lại phó từ và thêm kiểm thử so cả 723 thẻ cũ với bản đang phát hành.
- Cùng lúc đó tôi có đổi từ loại của 忙 (động từ thành tính từ) và 因为 (giới từ thành liên từ). Đã trả về như cũ vì ngoài phạm vi chặng này. Hai chỗ này nên sửa ở một chặng sau, nếu chủ dự án đồng ý.

## Sửa theo lượt nghiệm thu của Codex tại 4ed044c

Cả bốn phát hiện đều tái hiện được. Cột “Trước” là kết quả chạy trên 4ed044c.

| Phát hiện | Trước | Sau |
|---|---|---|
| P1, chấm bài xếp câu | 5 trên 5 câu Codex nêu bị chấm sai | 5 trên 5 được chấm đúng |
| P1, lỗi ngược chiều, tìm thêm khi sửa | Nhận câu sai “我有一个两和哥哥个妹妹” và “我想吃中国和米饭菜” | Cả hai bị từ chối |
| P1, bài luyện ngữ pháp HSK 1 | Mục 16, 31, 32, 33, 48 dẫn sang HSK 2, 3; mục 27 chưa có câu luyện riêng | 70 trên 70 mục có câu luyện trong HSK 1 |
| P2, bảng phân biệt bài 21 | Tên bảng có 好吃, bảng không có dòng đó | Có đủ bốn dòng |
| P2, tài liệu | Viết rằng người xong 12 bài HSK 1 không được đưa về HSK 1 | Viết đúng: được đề xuất bài 13; người đang học HSK 2 tiếp tục HSK 2 |

### Bài xếp câu

- Nguyên nhân: bộ chấm cũ chỉ biết một danh sách ngắn từ chỉ thời gian và chủ ngữ, không có 明年, 星期天, năm bốn chữ số, 三天前, 弟弟 đứng với giờ. Nó cũng đổi chỗ hai chữ sát 和 thay vì hai cụm.
- Nay mỗi câu có một danh sách trật tự được nhận. Danh sách sinh từ vài quy tắc (thời gian, 和, giá tiền, 住在), cộng bảng ghi tay `TT.ORDERS` trong `js/skills-hsk1.js`. Ngoài danh sách là sai.
- Đã đọc từng câu xếp được của bài 13 đến 22 và ghi tay đáp án ở `tests/fixtures/viet-hsk1.json`. Kiểm thử thử mọi cách xếp của câu từ 7 ô trở xuống, và chỉ được nhận đúng những gì ghi tay. Câu 8, 9 ô thì so cả danh sách.
- Vẫn từ chối câu đúng ngữ pháp nhưng khác nghĩa hoặc nhấn khác lời dịch: 我去北京坐火车 cho “tôi đi tàu tới Bắc Kinh”, 面条我想吃 cho “tôi muốn ăn mì”. Ranh giới này do Claude chọn, nên có giáo viên xem.
- Bộ chấm dùng chung cho cả trang, nên bài 1 đến 12, HSK 2 và HSK 3 cũng đổi theo. Đã so mọi cách xếp của câu tới 8 ô: có 18 cách xếp bộ cũ nhận mà nay từ chối, đọc từng cách đều là câu sai. Các cấp này chưa có bảng đáp án ghi tay như bài 13 đến 22.
- Đề thi thử cũ dựng lại theo cách so cũ, giữ riêng trong `js/mock.js`, nên câu hỏi không đổi. Bài thi HSK 3 chưa nộp thì được chấm theo cách mới.

### Bài luyện ngữ pháp

- Thêm hai phần giảng có câu luyện: 都 ở bài 18, 喂 ở bài 19. Bốn mục còn lại gắn với câu luyện sẵn có của bài 10, 13, 15, 16, 17, 18.
- `tools/build-grammar.js` nay báo lỗi khi bài luyện nằm ở cấp cao hơn mục. Trả bảng về như 4ed044c thì công cụ báo đúng năm mục.
- Công cụ mới còn bắt được bốn mục HSK 2 (18, 57, 69 và 29) cùng một câu luyện thừa ở mục 52 dẫn sang HSK 3. Đã bỏ các liên kết đó, ghi rõ câu luyện nằm ở đâu. Mục 18, 57, 69 vì vậy chưa có câu luyện riêng ở HSK 2, để dành cho chặng sau.

## Sửa theo lượt nghiệm thu của Codex tại dd17711

| Phát hiện | Trước | Sau |
|---|---|---|
| Mục 9 của bảng ngữ pháp | Có 您 trong danh sách, không dẫn nơi dạy | Dẫn tới thẻ 您 ở bài 1 |
| Mục 11 của bảng ngữ pháp | Có 七, không dẫn nơi dạy. 四 và 八 cũng vậy, chỉ xuất hiện trong câu luyện | Dẫn tới thẻ 四, 七, 八 ở bài 4 |
| Ghi lại địa chỉ khi không đổi | Mở thẳng nghe, nói, đọc, viết: ghi lại 1 lần. Nghe chép: 2 lần, có lúc đổi sang `/chep` rồi đổi ngược lại | Không ghi lần nào |

- `tools/build-grammar.js` nay kiểm từng từ của mục danh sách từ ở cả ba cấp: mục đã nhận là giảng đủ mà có từ chưa dẫn nơi dạy thì báo lỗi. Bỏ các chỗ dẫn vừa thêm thì công cụ báo đúng 您, 四, 七, 八. Ngoài hai mục này không còn mục nào thiếu.
- Lỗi địa chỉ gây hậu quả thật trên WebKit: trình duyệt này chỉ cho ghi địa chỉ 100 lần trong một khoảng ngắn. Trên dd17711, mở liên tục 130 phần rồi bấm từ Nghe sang Viết thì địa chỉ vẫn là Nghe, nên tải lại sẽ vào nhầm phần. Chromium và Firefox không bị.
- Sửa ở `js/app.js` (chỗ Codex nêu và chỗ ghi địa chỉ của màn ôn tập) và `js/skills.js` (nghe chép tự ghi địa chỉ kèm dạng bài, không ghi hai lần).
- Ca hồi quy mới chạy trên cả ba trình duyệt: đếm số lần ghi, mở 130 phần rồi đổi phần, tải lại, nút quay lại và nút tiến. Ca này trượt trên dd17711 và đạt sau khi sửa.
- WebKit ở đây là WebKitGTK trên Linux. Chưa thử trên Safari thật.

## Gộp 4025411 của Codex: giữ đề thi rút gọn khi đổi giáo trình

Commit `4025411` ở nhánh `feature/hsk3-bank-compat` do Codex viết, gộp bằng merge commit nên giữ nguyên mã. Không có xung đột, bảy file của commit giữ nguyên từng chữ. Chi tiết ở `BANK_COMPAT.md`.

- Lỗi được sửa: máy hết chỗ thì lượt thi được lưu gọn, không kèm câu hỏi, và khi mở lại phải dựng đề từ seed. Cách chấm mới của chặng 2 làm hai đề HSK 3 có thứ tự ô khác với cách dựng cũ. Sau khi đổi giáo trình ở chặng 3, hai đề đó sẽ không mở lại được.
- Nay mỗi ngân hàng đề ghi kèm phiên bản cách sinh đề. Thêm ngân hàng 3 lấy từ dd17711.
- Claude đã chạy lại độc lập: trên 9376a61 với ngân hàng 3 chỉ có bố cục, HSK 3 mở được 998/1.000 đề, hỏng đúng seed 554 và 943. Sau khi gộp mở được đủ 1.000. Mô phỏng chặng 3 đạt 9/9.
- Sinh lại ngân hàng bằng công cụ cho ra đúng file đã gộp. Nội dung bài không đổi từ dd17711 tới nay nên ngân hàng 3 vẫn khớp với bản này.
- Mọi thao tác chuyển thẻ chỉ diễn ra trong bản sao tạm. Chưa có thẻ nào của chặng 3 được chuyển.
- Công cụ sinh ngân hàng đọc trực tiếp commit dd17711 từ Git. Khi gộp PR 10 nên dùng merge commit như các PR trước, không dùng squash, để commit này còn trong lịch sử của `main`.

## Nội dung và âm thanh: ai đã soát

- Bài do Claude soạn, và chính Claude đọc lại trọn từng bài. Đây chưa phải lượt soát độc lập như kế hoạch yêu cầu, và chưa có giáo viên hay người bản ngữ nào đọc.
- Thêm 542 file âm thanh: 93 từ và 449 câu. 67 từ dùng bản thu người thật của Audio-CMN, 26 từ và mọi câu là giọng máy.
- Đã kiểm: đủ file, giải mã được, không cắt cụt, và cho máy nhận dạng nghe lại. Máy nghe lại còn lệch ở vài câu có âm 儿 hoặc chữ đồng âm. Chưa có người nghe, nên chưa thể coi là đã kiểm định phát âm.
- Chưa thử trên điện thoại thật.

## Đề nghị Codex kiểm

1. Xem ranh giới nhận và không nhận của bài xếp câu trong `tests/fixtures/viet-hsk1.json`.
2. Đọc độc lập mười bài mới và 28 từ bù. Xuất ra để đọc: `node tools/dump-lessons.js <thư mục>`.
3. Nâng dữ liệu người học từ 69fdc19 lên nhánh này, nhất là phiên đang dở ở 19 bài có từ chuyển đi.
4. Nghe mẫu các câu mới.
5. Chạy nhóm QUOTA trên Firefox và WebKit.
