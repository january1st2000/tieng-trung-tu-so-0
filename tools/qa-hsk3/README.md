# Kiểm định độc lập cho chặng chuyển HSK 1–3

## Chạy nghiệm thu theo phiên bản

Dùng Node 22 trở lên, thư mục mã nguồn đầy đủ và tin cậy. Cài các phụ thuộc phát triển trong bản đích, Playwright và ba trình duyệt trên máy QA. Cần hệ âm thanh hoạt động cho test ghi, có thể dùng thiết bị ảo. Thư mục QA và các bài kiểm thử của bản đích đều cần tìm được Playwright. Chạy từ gốc nhánh QA.

```sh
node tools/qa-hsk3/run-all.js --target ../pr9 --baseline ../main --simulate --report
```

- Mặc định chạy A, B, C. Chọn --group A hoặc B hoặc C. Có thể ghép bằng dấu phẩy. UNIT chạy tự kiểm, dữ liệu, audit, đối chiếu chặng và npm test. QUOTA chạy tương thích nghe chép và giới hạn lưu trữ. UI chạy trang thường và preview. AUDIO chạy thu và phát lại. E2E chạy bộ Chromium của dự án. --browser firefox,webkit chỉ giới hạn các bước trình duyệt.
- --stage 1 là mặc định. --simulate chỉ dùng ở chặng 1. Chặng 2 dùng --stage 2, bỏ --simulate. Chặng 3 dùng --stage 3. Xem NEXT.md cho chặng 3–5. Tự kiểm audit.test.js dùng bố cục chặng 1. Chặng 2 thử dictation.js trực tiếp với bài đã chuyển, không chèn dữ liệu giả vào mã bài.
- Báo cáo có dấu thời gian trong tools/qa-hsk3/reports hoặc đường dẫn --out DIR. Dùng --sha và --base-sha với bản giải nén đã xác minh SHA. Khi dùng Git, kiểm tra mỗi thư mục là bản sạch trước khi chạy. Lệnh chạy riêng từng nhóm chỉ kết luận trong nhóm đã chọn. Không cộng dồn các lượt chạy trùng.
- Ca bắt buộc trượt hoặc bỏ qua cho mã thoát khác 0. Bản ghi lỗi chứa lệnh và đầu ra chẩn đoán. Đọc cả các mục review trong JSON. Thống kê cũ của audit.js là ước lượng từ thẻ. Đối chiếu có xét nghĩa và bài giảng nằm ở academic.js. Lỗi direction được gắn vào dữ liệu gốc. Không sửa kiểm thử để công nhận ví dụ sai.
- Nếu máy quá tải khi chạy đồng thời, giữ báo cáo lỗi ban đầu và chạy lại từng ca bằng CHI với biểu thức chính quy khớp chính xác tên ca của tests/e2e.js hoặc tests/e2e-speech.js ở bản đích. Không coi lượt không chọn được ca nào là đạt. Bản preview được đóng gói vào thư mục tạm và dọn sau khi chạy.
- playback.js dùng luồng thử lấy từ phát âm ba1, kiểm micro đã tắt, bấm nghe so sánh và đợi sự kiện hết bản ghi. recorder.js kiểm thêm đường ghi, giải mã và phát lại luồng im lặng. WebKit Playwright trên Linux khác WebKitGTK và Safari.

## Công cụ kiểm tra riêng


Dùng Node 22 trở lên và các gói phát triển của dự án. Chạy từ thư mục gốc trên hai bản mã nguồn tin cậy. Các lệnh chỉ đọc bài học. Báo cáo mặc định là Markdown, thêm `--json` để lọc theo mã. Lỗi trả mã 1. Cảnh báo cần người kiểm tra chỉ trả mã 1 khi dùng `--strict`.

```sh
node --test tools/qa-hsk3/audit.test.js
node tools/qa-hsk3/audit.js > /tmp/hsk-review.md
# Tùy chọn kiểm tra tín hiệu bằng Python 3, numpy và ffmpeg
node tools/audio-list.js > /tmp/hsk-list.json
python3 tools/check-audio.py /tmp/hsk-list.json /tmp/hsk-signal.json
# Chọn mốc cần giữ tương thích. Dùng thư mục tạm mới.
before=$(mktemp -d)
git archive 112ae39 js tools | tar -x -C "$before"
node tools/qa-hsk3/audit.js --baseline "$before" --quality /tmp/hsk-signal.json --json > /tmp/hsk.json
```

Tạo lại tệp tín hiệu cùng lần chạy nếu đã sửa âm thanh. Không có tham số thì chỉ kiểm tra đủ tệp có dữ liệu, bỏ qua so hai phiên bản. Đọc cả đầu ra của check-audio.py để xem tốc độ và âm lượng. Không suy ra chất lượng phát âm từ tín hiệu.

## Cách đọc

- exact đếm mục khớp cách đọc có dấu trên thẻ chính, dạy chậm nhất ở cấp đang xét. cards đếm thẻ riêng biệt. published lấy từ TT.HSK3. Các số này có thể khác nhau vì thanh nhẹ, biến thể và nhiều nghĩa. Không dùng exact thay số công bố. Đối chiếu riêng 面条儿 và 聊天儿 với dạng không có 儿.
- tone và other-reading yêu cầu xem lại cách đọc. secondary dẫn tới phần ôn. Các phép tìm từ khóa tiếng Việt cho 点, 会, 过去, 站, 花 chỉ gợi ý bằng chứng. Đặc biệt xem meaning-without-example trước khi tính đủ nghĩa. Kiểm tra pinyin toàn câu, gồm biến điệu 一 và 不, dùng lại bộ kiểm thử pinyin-pro của dự án.
- above-level, late-card và outside-list là các hướng lệch cấp của thẻ. before-lesson báo từ chưa học trong câu đã tách từ, trừ từ phụ. Một số ngoại lệ có chủ ý.
- Kiểm tra thứ tự, số dòng và bài dẫn ở ba bảng ngữ pháp. Hai phép thử riêng tìm lượng từ 包 và 给 dẫn đối tượng. Cần giáo viên xác nhận các kết luận ngữ nghĩa. multiple-in-evidence chỉ báo khi bản dịch dòng gợi ý chứa nhiều lựa chọn, kể cả khi một đáp án là chuỗi con của đáp án khác.
- So mã bài, vị trí thẻ và hai trường cũ của TT.INFO. Tạo 100 lượt mỗi cấp với một câu đã trả lời và lịch sử, tuần tự hóa rồi khôi phục, so cả đề và trạng thái. Đây là kiểm thử trong bộ nhớ, không đọc hồ sơ thật trên thiết bị. Nếu xuất hiện legacy-mock, giữ phiên bản đề cũ để khôi phục trước khi phát hành nội dung mới.

## Chạy độc lập với PR 9

Chạy lệnh từ nhánh QA. Đặt `HSK_TARGET` trỏ tới bản cần kiểm đã cài các gói phát triển. Nếu bỏ biến này, công cụ đọc bản chứa chính nó. Mốc cũ cần có cả `tools` và `js`. Không chép bản vá của PR vào nhánh QA.

```sh
before=$(mktemp -d)
git archive d87b444 js tools | tar -x -C "$before"
export HSK_TARGET=/duong/dan/toi/ban-can-kiem
node --test tools/qa-hsk3/audit.test.js
node tools/qa-hsk3/audit.js --baseline "$before" --json
node tools/qa-hsk3/audit.js --baseline "$before" --simulate --json
```

Các phép thử của công cụ dùng bố cục trước chặng 2. Kết quả của chúng chỉ cho biết công cụ bắt được lỗi giả lập. Xem riêng mã thoát và danh sách `issues` của từng lệnh kiểm định. Mặc định lỗi trả mã 1, các mục `review` cần người xem.

- Mặc định mọi thẻ cũ phải ở nguyên bài. Chạy `--simulate` trước khi chuyển thật để mô phỏng 61 thẻ trong bộ nhớ và kiểm bản phân bổ 77 mục bổ sung, 28 từ bù. Mô phỏng chỉ chuyển 61 thẻ trên khung bài 12. Chỉ các phép so với mốc cũ chạy trên bản mô phỏng. Phần ngữ pháp, từ vựng và âm thanh đọc bản gốc.
- Sau khi chuyển thật, thay `--simulate` bằng `--stage2` để yêu cầu đủ 61 lần chuyển đúng nguồn, đích, chữ, cách đọc và nghĩa. Danh sách `moves-2.tsv` lấy thẻ từ d87b444 và đích dự kiến từ a263b85, hiện là đề xuất. Khi thay đổi kế hoạch, cần soát lại mốc này độc lập. Giữ thẻ 只 zhǐ ở hsk3-27. 只 zhī là mục cần bổ sung. Bộ kiểm dùng mã thẻ theo chữ hiện hành, cần cập nhật khi dự án có mã riêng theo nghĩa.
- `legacy-mock` so câu hỏi, đáp án, cờ, vị trí, lịch sử, thời hạn và kết quả chấm. Khi ứng dụng hỗ trợ lưu đề, kiểm cả dạng có và không có `qs` trước khi mở. Cả hai phải trả lại `qs` trùng đề ban đầu.
- Hồ sơ thử có lịch ôn và ghi chú của 61 thẻ cùng 只, danh sách yêu thích và bài đã xong. Kiểm sau khi mở lại, nhập thay thế và nhập gộp hai lần. `quota-run` báo phiên đổi hoặc mất khi còn chỗ cho 56 ký tự. `same-day-score` báo không giữ riêng lượt mới trùng ngày và điểm cũ. `score-repeat` báo danh sách mã thay đổi khi ghi lại và nhập lặp.
- Với bảng mới, kiểm các dòng trong `grammar.tsv` với báo cáo, bài dẫn và câu mẫu. Các cảnh báo về 在 và 了2 cần soát bằng mắt. Có câu mẫu hoặc có bài tập trong bài dẫn chưa đủ để kết luận đã dạy trọn mục. `alias-accepted` báo bộ ghép vẫn tính đã dạy sau khi thử đổi pinyin thành cuò trên bản sao.

## Trình duyệt

Các lệnh sau cần Playwright và trình duyệt tương ứng, có thể thay chromium bằng firefox hoặc webkit. Dùng hồ sơ trình duyệt tạm. Bản cũ cho ca nghe chép cần có cả trang, gồm index.html.

```sh
node tools/qa-hsk3/dictation.js /duong/dan/toi/ban-day-du-d87b444 chromium
node tools/qa-hsk3/recorder.js chromium
```

Ca nghe chép chuyển 晚上 sang bai-6 trong bộ nhớ trước khi khởi động bản mới, kiểm cả khóa cũ và khóa có đuôi /han từ trang chủ và đường dẫn bài. Kiểm chữ đang gõ, sau đó gõ thêm, tải lại và so mã phiên, chỉ số câu, danh sách và chữ đã lưu. Dùng bản đích trước chặng 2.

Ca recorder.js thử khả năng ghi, giải mã và phát lại luồng im lặng của trình duyệt, không xin quyền micro. Mã thoát dựa trên định dạng mặc định. Trên Linux có thể cần thiết bị âm thanh ảo. WebKit của Playwright không đại diện cho Safari trên máy Apple.

## Chặng 2

Chạy từ nhánh QA với hai bản phát hành ở hai thư mục riêng. Để tiết kiệm thời gian có thể chạy B và C một lượt chung cho cùng SHA đích, sau đó lặp riêng nhóm A cho từng mốc.

```sh
node tools/qa-hsk3/run-all.js --stage 2 --target ../pr10 --baseline ../d87b444 --report
node tools/qa-hsk3/run-all.js --stage 2 --target ../pr10 --baseline ../69fdc19 --group A --report
```

- Nhóm A thử lưu đầy đủ hoặc rút gọn và chủ động chặn ghi. Nếu lưu thành công thì đóng và mở lại phải ra đúng đề. Nếu thất bại thì giữ nguyên dữ liệu trên máy, báo cho người học, xuất bản sao mới nhất từ RAM, ghi được khi có chỗ. Có thêm 38 phiên từ 19 bài chuyển thẻ.
- Nhóm B dùng stage2.js để tra 70 mục cấp 1, phần giảng, câu mẫu, bài tập, bảng phân biệt và các câu xếp từ lấy ngay từ bài. Kiểm tra thiếu từ chỉ rà các dẫn chứng được trỏ tới, không tự suy ra thiếu thẻ trong cả khóa. Câu ghi âm chép nguyên văn là một yêu cầu khác với xếp từ. stage2.test.js đưa lỗi giả vào bản sao để kiểm bộ dò.
- Các phép so từ khóa và cấu trúc không thay thế đánh giá của giáo viên. Khi thay câu nguồn, cập nhật mẫu kiểm có căn cứ và giữ ca âm.

## Chặng 3

```sh
node tools/qa-hsk3/run-all.js --stage 3 --target ../pr12 --baseline ../main --group UNIT,B --report
node tools/qa-hsk3/run-all.js --stage 3 --target ../pr12 --baseline ../d87b444 --group UNIT,B --report
HSK_TARGET=../pr12 node tools/qa-hsk3/audit.js --stage3 --baseline ../main --json
node --test tools/qa-hsk3/stage3.test.js
```

Dùng main tại 50f9bb9 hoặc mốc trước chặng 2 như d87b444. Phép kiểm vị trí đối chiếu moves-3.tsv riêng của QA với thẻ gốc, không lấy ngoại lệ từ bản đang thử. Hoa 花 có hai nghĩa cùng một thẻ. 站1 đối chiếu thẻ 站. Với bản gốc chưa có bai-13, cộng thêm 61 lần chuyển chặng 2. Không bật cờ thì vẫn kiểm vị trí nghiêm ngặt.

C/stages kiểm danh tính 22 chữ chưa có thẻ trong 100 chữ. Đây là phép kiểm giáo trình. Trên bản tích hợp PR #11 cần chạy thêm tests/handwriting.test.js, tests/storage-sync.test.js và tests/storage-e2e.js của ứng dụng để xác minh ghi, xuất file và hoàn tác.

## Kiểm tra riêng đợt 4A

Dùng bản ghép tạm chặng 3 và 4A cùng chứa nhánh điền chữ đã sửa giao dịch. Cần Node 22 trở lên và Playwright Chromium. Lệnh sau không sửa kho đích.

```sh
node tools/qa-hsk3/run-all.js --baseline ../chang3-viet --target ../chang4a-viet --stage 4A --group 4A
```

Nhóm này kiểm tra 10 bài hsk3-31 đến hsk3-40, 119 thẻ, bốn nghĩa, 39 mục ngữ pháp, tổng 901/1.000 mục từ và 63/96 mục ngữ pháp HSK 3. Kiểm tra từng chữ trong danh sách viết 79/21, kể cả 可 ở hsk3-38. Mốc 3 vẫn yêu cầu 78/22. Mốc 4 vẫn đòi đủ cả 4B.

Ca Chromium dùng hai trang cùng nguồn. Khi A vừa kiểm tra xong khóa phiên và chuẩn bị xóa hoặc thay, một yêu cầu đồng bộ tới máy chủ thử nghiệm cục bộ giữ A lại để B lưu seed 554. Sau khi đóng cả hai tab, tab thứ ba phải đọc đúng toàn bộ phiên và xuất đúng qua sao lưu. Chạy cho cả nhập thay thế và hoàn tác. Không dùng hồ sơ thật.
