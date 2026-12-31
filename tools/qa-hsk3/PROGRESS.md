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

## C • Sau B tại 518a6bb4af92ba7fd377c238a472e10e234ba775

Đã chạy trên Linux x64, Node 24.24.0, Playwright 1.62.1. Dùng bản Chromium 141.0.7390.0 riêng với đường dẫn thực thi cục bộ, Firefox 153.0 và WebKit 26.5 của Playwright, thiết bị âm thanh ảo. Tệp results-ec1c9d3.json tổng hợp các lần chạy theo nhóm, không cộng các nhóm có ca trùng nhau.

| Kiểm thử | Chromium | Firefox | WebKit Linux |
|---|---:|---:|---:|
| Nghe chép tương thích | 4/4 | 4/4 | 4/4 |
| Nghe chép, tải lại và khởi động lại | 16/16 | 16/16 | 16/16 |
| Hai tab cùng phiên khi thiếu chỗ | Trượt | Trượt | Trượt |
| UI nguồn | 17/17 | 17/17 | 17/17 |
| UI preview | 17/17 | 17/17 | 17/17 |
| Ghi và phát lại, gồm nút so sánh của ứng dụng | Đạt | Đạt | Bỏ qua, thiếu MediaRecorder |

- Mỗi lượt UI gồm trang chủ, danh sách bài, tìm và lọc chéo hai phiên bản, yêu thích, luyện tập, ôn, nghe chép, thi, lịch sử và gộp sao lưu. Kiểm 723 trang từ ở 360 px sáng qua bộ định tuyến, các luồng chính chạy thêm ở 1280 px tối. Không suy rộng thành kiểm mọi tổ hợp. Trong lúc phát triển, ca thi cần nộp đủ hai phần HSK 2. WebKit từ chối hơn 100 lượt replaceState liên tiếp, đã chia 80 từ mỗi trang. Chạy lại đủ sáu tổ hợp sau điều chỉnh.
- npm test trên PR đạt 209/209, bộ regress-browser trên Chromium đạt 27/27. Bản thường và preview ban đầu lần lượt đạt 64/90 và 63/90 khi chạy đồng thời, có lỗi tiến trình trình duyệt và chờ quá hạn. Chạy lại ca thiếu theo nhóm tối đa bốn, mỗi bản đạt đủ 90 tên ca khác nhau qua các lượt. Chưa xác nhận ổn định khi chạy đồng thời.
- Trên Firefox và WebKit chạy thêm sáu ca ứng dụng mỗi bản qua Playwright, đều đạt sau khi bỏ tham số khởi động riêng của Chromium trên WebKit. Không chạy trọn 90 ca của ứng dụng trên hai trình duyệt này. Bộ nói Chromium chạy riêng từng ca đạt 15/15. Firefox chạy thêm hai ca của ứng dụng, đạt cả hai. Không suy ra chất lượng phát âm từ luồng thử.
- Đã chạy run-all.js theo nhóm UNIT,B (238 đạt, 2 lỗi), QUOTA (60 đạt, 3 lỗi cùng nguyên nhân) và AUDIO giới hạn Firefox,WebKit (2 đạt, 2 bỏ qua). Cả ba lượt xuất Markdown và JSON, trả mã 1. UI, Chromium ghi âm và E2E chạy riêng. Chưa chạy một lượt mặc định xuyên suốt. Tất cả lệnh chính trong README. NEXT.md mô tả bước kiểm tra còn cần người thực hiện.
- Đếm đủ 3.202 tệp âm thanh cần dùng, chưa kiểm lại chất lượng tín hiệu toàn kho. Chưa thử máy thật, Safari, WebKitGTK, chữ viết tay, chưa có xác nhận của giáo viên. Chưa triển khai hoặc nghiệm thu chặng 2–5. Chưa đụng PR 4, 7, 9 và main.

## Kết luận

Giữ PR 9. Hai lỗi P0 đủ để chặn phát hành. Sửa cả bằng chứng ngữ pháp P1 và thống nhất tài liệu P2. Có thể soạn nháp ngoài nhánh, chưa chuyển dữ liệu chặng 2. Sau khi sửa, chạy lại với đúng SHA mới, đặc biệt ba ca two-tabs, atomic-answer, 2#51 và các ca nâng cấp đề. Ghi riêng chỗ chưa kiểm. Mã commit của mỗi phần nằm trong lịch sử Git của PROGRESS.md, xem bằng git log --format="%H %s" -- tools/qa-hsk3/PROGRESS.md.

## Bổ sung sau 6a8eecd • 25/12/2026

Phạm vi chỉ gồm bộ QA. Dùng lại hai bản mã nguồn độc lập ec1c9d3 và d87b444 cùng dữ liệu giả để kiểm tra khả năng bắt lỗi. Không đánh giá bản PR mới. Kết quả bên dưới thay cho số ca cũ ở các bộ đã thay đổi.

### Chọn bộ E2E

- Đã tái hiện lệnh chỉ chạy build nhưng báo đạt 1/1 và trả mã 0. Giờ nếu yêu cầu E2E mà không có Chromium, báo cáo ghi lý do bỏ qua, lệnh trả 1. Riêng nhóm E2E lúc đó không đóng gói preview. Nếu chạy chung UI thì UI vẫn có thể dùng bản đóng gói.
- Chạy lại lệnh thật với Firefox cho 0 đạt, 1 bỏ qua, mã 1. Bốn ca tự kiểm CLI dùng chương trình giả để thử Firefox, WebKit, bộ Chromium rỗng dù build và regress thành công, và bộ có kết quả ở cả hai bản. Đã kiểm Markdown, JSON và mã thoát. Cùng bộ audit đạt 18/18. Chưa chạy lại toàn bộ E2E Chromium trong đợt này.

### P0-03 • Hoàn tác khi hết chỗ

Tạo hồ sơ bài 1, nhập thay thế bằng hồ sơ bài 2, kiểm tra canUndo() và nội dung bản hoàn tác trước khi giới hạn dung lượng. Trả lời thẻ 你 bằng TT.answer. Khi lưu thất bại, so mọi khóa và giá trị trước/sau dưới dạng chuỗi. Luôn cấp lại dung lượng và gọi undo(), đối chiếu cả hồ sơ trong RAM và hồ sơ đọc lại từ máy với bài 1 ban đầu.

| Ký tự trống | Lưu câu trả lời | Kết quả khi hoàn tác trên ec1c9d3 |
|---|---|---|
| 0, 2, 10 | Thất bại | Hai ngăn v1, v2 thay đổi, mất bản hoàn tác, không khôi phục được |
| 120, 300 | Thành công | Mất bản hoàn tác, không khôi phục được |
| Không giới hạn | Thành công | Khôi phục đúng bài 1 |

Bộ data với mô phỏng đạt 12/18. Năm ca P0-03 thiếu dung lượng và ca atomic-answer có sẵn báo lỗi. Kiểm tra hoàn tác cả khi lưu thành công vì yêu cầu khôi phục sau khi giải phóng dung lượng áp dụng cho cả năm mức.

### Hai tab

Sửa bước lấp dung lượng để không bỏ sót một ký tự và thử ghi thêm một ký tự để xác nhận đã đầy. Giữ ca hạn mức thật, thêm two-tabs-forced chỉ gây QuotaExceededError cho khóa phiên cần thử ở tab A. Cả hai kiểm lỗi ghi thật, trạng thái trên máy, cảnh báo, cùng mã phiên và cùng số lần ghi. Đợi A đọc được bản B trước khi cho ghi lại. Kiểm cả dữ liệu trên máy và ô nhập ở B sau khi tải lại. Không thử lại để che lỗi.

Chạy riêng hai ca trên Chromium, Firefox, WebKit. Lặp thêm năm lượt Chromium, cả 10 lần đều đến bước kiểm tra cuối và bắt được 你好吗 ghi đè 明天, không có lần nào hết thời gian chờ cảnh báo.

Nhóm QUOTA trả 1 với 60/66 đạt. Sáu ca trượt đều là hai phép thử ghi đè trên ba trình duyệt. Không có ca bỏ qua. Sau lượt chạy này đã tách mô tả lỗi của two-tabs-forced trong báo cáo để phân biệt với giới hạn thật.

### Chạy lại

Từ gốc nhánh QA, đặt hai biến đường dẫn tới các thư mục có đầy đủ mã nguồn. Cần Playwright với trình duyệt tương ứng. Hai lệnh thử E2E và QUOTA bên dưới dự kiến trả 1 trên bản mẫu.

```sh
export HSK_TARGET=../ec1c9d3 HSK_BASELINE=../d87b444
node --test tools/qa-hsk3/audit.test.js tools/qa-hsk3/run-all.test.js
node tools/qa-hsk3/run-all.js --target "$HSK_TARGET" --baseline "$HSK_BASELINE" --group E2E --browser firefox --report
HSK_SIMULATE=1 node --test tools/qa-hsk3/data.test.js
node tools/qa-hsk3/quota-browser.js "$HSK_BASELINE" chromium --tabs-only
node tools/qa-hsk3/run-all.js --target "$HSK_TARGET" --baseline "$HSK_BASELINE" --group QUOTA --report
```

## Chặng 2 • PR 10 tại 4ed044c • 25/12/2026

Tiếp nối QA 28de4c4. Xem [STAGE2.md](STAGE2.md) cho các mốc, lỗi và kết quả chạy lại. Đã sửa phép kiểm dung lượng, thêm 38 phiên cho 19 bài, kiểm xếp câu và 70 mục ngữ pháp. Chạy theo nhóm UNIT, B, QUOTA, UI, E2E, AUDIO với --stage 2, các ca bổ sung chạy trực tiếp. Mỗi mốc d87b444 và 69fdc19 đạt 21/21 ca dữ liệu và 300/300 đề cũ. Còn 7 đáp án đúng bị từ chối, 5 tham chiếu bài luyện sai cấp, 2 chỗ thiếu dẫn chứng và 1 bảng thiếu dòng. Chưa xác nhận toàn bộ WebKit. Không thay dữ liệu ứng dụng.

## Kiểm lại PR 10 tại dd17711 • 25/12/2026

So với a513e26 chỉ khác báo cáo CHANG_2.md. Mở [STAGE2.md](STAGE2.md) để phân biệt lần chạy đầu và các lần chạy riêng. Cả hai mốc cũ đạt 22/22 ca dữ liệu sau khi thêm đề 554. Bài 13 và 22 đạt 33/33 phép chấm. Đã sửa 13/15 phát hiện trước, còn thiếu dẫn chứng 您 và 七. WebKit trượt điều hướng nhanh, thiếu MediaRecorder. Phép thử chặng 3 độc lập tái hiện rủi ro khi lưu ngân hàng PR mà không khóa phiên bản thuật toán sinh đề. Chưa đề nghị nghiệm thu toàn bộ.

## Chặng 3 • 29/12/2026

- Bật --stage3 trong audit khi run-all nhận --stage 3. Đóng băng 30 thẻ từ bản 50f9bb9, đối chiếu 31 dòng chuyển trong c51931f, gộp hai nghĩa 花. Thử sai đích, thiếu, trùng, đổi âm và chạy khi không bật ngoại lệ.
- Quy tắc 2#62 nhận 妹妹比我小三岁 và 他比我大两岁, vẫn từ chối thiếu vế hoặc thiếu lượng tuổi.
- Chạy UNIT,B với đích c51931f từ 50f9bb9 và d87b444, mỗi lượt đạt 272/272, không bỏ qua. Hai lượt dùng chung các bộ kiểm thử ứng dụng. Sau đó thêm kiểm tra 78/22 và chạy riêng C/stages trên cả hai mốc, không có lỗi. Phép thử đổi 时 lấy 生 giữ nguyên số lượng vẫn phát hiện sai.
- Tự kiểm công cụ đạt 21 ca audit, run-all và stage3. Hai ca stage2 cần đặt HSK_TARGET về 50f9bb9 vì nền nhánh QA thiếu grammar.tsv. Cả hai đạt khi dùng đúng nền.
- Chưa nghiệm thu nội dung thủ công, phát âm, bàn phím trên máy thật hoặc thi thử theo cấu trúc mới.
- Trên nhánh sửa dữ liệu 61faa15 chạy lại nhóm UNIT,B từ 50f9bb9 đạt 281/281, gồm phép kiểm mới và tám ca lưu trữ. Nhóm QUOTA từ d87b444 đạt 54/54, mỗi trình duyệt 18 ca trên Chromium, Firefox và WebKit. Không cộng số ca chạy lặp thành số tình huống khác nhau.

## Kiểm tra lại ngày 30/12/2026

Đã siết mẫu ngữ pháp 2#62, thêm phép đối chiếu bản sao lưu v3–v6 và 1.000 seed mỗi cấp. Xem [báo cáo trước và sau](RECHECK_2026-12-30.md) cho các mốc ứng dụng, kết quả chạy trên bản ghép eefbc7a, cách chạy lại và giới hạn.

## 31/12/2026 · Phiên ghi muộn và mốc 4A

- Trên 34f2531, phép thử Chromium tự dựng chặn thao tác xóa sau khi kiểm tra. B lưu seed 554 thành công nhưng tab mới không đọc được phiên.
- Nhánh dữ liệu 77e58eb và bản ghép tạm 252de53 với phần thay đổi từ 9376a61 đến 6f3cd01 giữ nguyên phiên khi nhập hoặc hoàn tác, cả xóa và ghi đè. Cây Git bản ghép là 61b92f14fbd478bb50e7a2001b7c133070a191e1. Không gộp các nhánh viết chồng lên nhau.
- Nhóm 4A đạt 17/17 trên Chromium 158 và Node 24. Bộ tự kiểm QA đạt 22/22. Mốc 4A là 79/21. Giữ nguyên 78/22 và 76/24.
- Trong phép thử đồng bộ cùng tiến trình, giao dịch phát hiện xung đột và hoàn nguyên. Với hai trang Chromium, A có thể báo thành công trước khi thấy bản ghi riêng của B. Sau khi đóng cả hai, tab thứ ba và file sao lưu đều phải có đúng dữ liệu B.
- Hai tệp late.test.cjs và chromium-late.cjs của nhóm nghiệm thu chưa có trong phiên làm việc. Các ca trong tests/recheck.test.js và late-browser.cjs do Codex tự dựng. Chưa dùng kết quả này để nghiệm thu thay hai tệp gốc.
