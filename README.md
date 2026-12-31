# Tiếng Trung từ số 0

Trang web dạy tiếng Trung cho người Việt chưa biết gì: 4 bài làm quen (chữ Hán, thanh điệu, phụ âm, vần), rồi 95 bài giao tiếp xếp theo cấp: HSK 1 (22 bài), HSK 2 (24 bài), HSK 3 (49 bài). Hết HSK 2 là đủ 500 từ, 70 mục ngữ pháp HSK 1 và 78 mục ngữ pháp HSK 2 của đề cương mới (HSK 3.0). Bài bổ sung là HSK 1 bài 13 đến 22, HSK 2 bài 18 đến 24 và HSK 3 bài 31 đến 49, các bài còn lại là bài gốc. Học hết là gặp đủ 598 mục từ của HSK 1–3 theo danh sách cũ (6 cấp, HSK 2.0); hết HSK 1 đủ 150 từ, hết HSK 2 đủ 301 (`docs/audit-v2.5/HSK_COVERAGE.md`). Hết HSK 3 là gặp đủ 1.000 mục từ và 96 mục ngữ pháp HSK 3 của đề cương mới. Đề thi thử còn theo bản cũ, phần viết tay và thi nói theo bản mới chưa có đủ: kế hoạch ở `docs/hsk-3-0/KE_HOACH.md`, bằng chứng từng mục ở `docs/hsk-3-0/DOI_CHIEU_TU.md` và `DOI_CHIEU_NGU_PHAP.md`. Thêm hoặc chuyển từ xong thì làm theo mục “Việc bắt buộc” trong `docs/hsk-3-0/ANH_HUONG_CHUYEN_TU.md`. Ngoài bài học có kho 140 cụm từ giao tiếp theo 16 tình huống, không tính vào số từ HSK. Mỗi bài giao tiếp có phần luyện 4 kỹ năng: nghe hiểu, nói (ghi âm so với mẫu, đóng vai), đọc hiểu, viết (xếp câu, chép câu nghe được). Có bài xếp cấp, bài kiểm tra cuối mỗi cấp, âm thanh, nét viết, trắc nghiệm và lịch ôn từ. Không cần đăng ký, tiến độ lưu trên trình duyệt của người học.

## Thi thử HSK

Mở **Của tôi → Thi thử HSK** hoặc chọn nút thi thử cuối mỗi cấp. HSK 1 có 40 câu trong 35 phút, HSK 2 có 60 câu trong 50 phút và HSK 3 có 80 câu trong 85 phút. Đề lấy ngữ liệu từ giáo trình, dùng gợi ý tiếng Việt và thay một số câu hỏi có tranh bằng chữ. Phần Viết HSK 3 cần bàn phím tiếng Trung.

Đồng hồ chạy cả khi rời trang. Trang chủ cho phép tiếp tục đề đang làm. Mỗi kỹ năng tính theo tỷ lệ đúng, quy về 100 điểm và làm tròn. Thống kê hiển thị kết quả thi thử riêng với bài kiểm tra 30 câu và các bài luyện hằng ngày. Điểm lưu ở ngăn riêng, tối đa 200 lượt mỗi cấp, màn thi hiện mười lượt gần nhất. Mỗi lượt thi giữ kèm bộ câu hỏi, nên giáo trình đổi thì lượt đang làm và điểm cũ vẫn còn.

## Luyện phát âm

Mở **Của tôi → Luyện phát âm**, hoặc phần **Nói** trong từng bài. Nghe mẫu, đọc theo, ghi âm; trang vẽ đường cao thấp của giọng bên cạnh mẫu và gợi ý chỗ nên chỉnh. Có ba phần: bốn thanh, biến điệu và thanh nhẹ, thanh mẫu và vận mẫu (phần cuối chỉ nghe đối chiếu, chưa tự chấm).

Bản ghi được xử lý ngay trên máy, không gửi đi, không lưu lại. Nhận xét chỉ là gợi ý, chưa được thử với người học thật nên không công bố độ chính xác. Cách đo, số đo và giới hạn: `docs/giai-doan-3-2/`. Mở bằng cách bấm đúp `index.html` thì trình duyệt không cho đọc file mẫu, nên phần câu không có nhận xét; hãy dùng `npm start`.

## Chạy thử

Bấm đúp vào `index.html`, hoặc:

```bash
npm start
```

rồi mở http://localhost:8080.

## Đưa lên mạng

Đây là trang tĩnh, không cần máy chủ riêng. Với GitHub Pages: vào **Settings → Pages**, chọn **Deploy from a branch**, nhánh `main`, thư mục `/ (root)`.

## Sửa và thêm bài

Nội dung nằm trong `js/content.js` (Làm quen, HSK 1) và các file `js/content-hsk….js`; thứ tự nạp ghi ở `tools/content-files.js` và `index.html`; cách viết có ghi chú trong `js/content.js`. Đoạn nghe, đoạn đọc và câu hỏi của từng bài nằm trong `js/skills-hsk….js`; bài viết tự lấy câu từ bài học. Từ cũ gặp lại ở bài sau nằm trong `js/content-review.js`, cụm từ giao tiếp trong `js/content-phrases.js`. Điều kiện dùng, câu sai hay gặp và bài luyện của từng cấu trúc ngữ pháp nằm trong `js/content-grammar.js`. Bản ghi âm của người học chỉ ở trong trình duyệt, không gửi đi đâu; trang không chấm điểm phát âm. Mã bài (`bai-1`, `hsk2-1`…) là chìa khóa lưu tiến độ của người học, đừng đổi. Nội dung do dự án tự soạn; đừng chép nguyên văn từ giáo trình có bản quyền. Sau khi thêm từ hoặc câu mới:

1. `npm install`
2. `npm run strokes` để lấy nét viết của chữ mới. Nét của trang chủ và Làm quen tải sẵn, nét của từ từng cấp tải khi cần.
3. Tạo âm thanh theo hướng dẫn trong `tools/build-audio.py`. Chưa có file thì trang dùng tạm giọng tiếng Trung của máy.
4. `npm test` để soát pinyin, chú thích, nét chữ và âm thanh. `tools/check-audio.py` đo tín hiệu từng file âm thanh (hỏng, cụt, lặng, to nhỏ), không thay được người nghe.

Kiểm tra trên trình duyệt: `npm run test:e2e` (cần Playwright). Chạy một phần: `CHI="nói|viết" npm run test:e2e`. Các tình huống từng lỗi, chạy trên ba trình duyệt: `node tests/regress-browser.js chromium` (hoặc `firefox`, `webkit`).

## Các file chính

- `js/core.js`: tạo câu hỏi, chấm, đường dẫn. `js/store.js`: lưu, sao lưu, khôi phục. `js/record.js`: cửa duy nhất ghi kết quả từng câu. `js/plan.js`: kế hoạch hôm nay, phiên đang dở. `js/learn.js`: trạng thái bài, lịch ôn, thống kê, tìm từ, chấm nghe chép. `js/phrases.js`: tìm cụm từ.
- `js/app.js`: trang chủ, bài học, ôn từ. `js/quiz.js`, `js/skills.js`, `js/dictation.js`: trắc nghiệm, bốn kỹ năng, nghe chép.
- Luyện nói: `js/pitch.js` đo cao độ, `js/speech.js` đổi số đo thành lời, `js/mic.js` giữ micro và bản ghi, `js/speech-view.js` vẽ kết quả, `js/page-speech.js` là màn Luyện phát âm, `js/speech-items.js` là nội dung màn đó. `js/speech-marks.js` sinh bằng `tools/build-marks.py`, chạy lại khi thêm hoặc sửa câu hội thoại.
- Thi thử: `js/mock.js` ra đề và chấm, `js/mock-bank.js` là bản chép các ngân hàng đề đã phát hành, sinh bằng `tools/build-mock-bank.js`. Chạy lại trước mỗi lần đổi nội dung bài.
- HSK 3.0: bảng ghi tay ở `tools/hsk3/` (từ, nghĩa, ngữ pháp, bản phân bổ từ của chặng 2 và 3), công cụ `tools/build-hsk3.js`, `tools/build-grammar.js`, `tools/plan-moves.js`.
- `js/page-*.js`: mỗi màn phụ một file. Gỡ một màn thì bỏ file, dòng `<script>` và mục trên thanh chuyển trong `index.html`.

## Dữ liệu của người học

Tất cả nằm trong trình duyệt (localStorage):

- `tieng-trung-v1`: bài đã xong, điểm kiểm tra, lịch ôn, dấu luyện nói. Bản cũ mở bằng bản mới vẫn đọc được, trường thiếu tự thêm.
- `tieng-trung-v2`: lịch sử từng từ, nhật ký ngày, lỗi sai, ghi chú, yêu thích, cài đặt.
- `tieng-trung-ke-hoach`: kế hoạch hôm nay. Nằm riêng để trang chủ ở tab này không ghi đè bài đang làm ở tab kia.
- `tieng-trung-nhat-ky`: từng câu đã trả lời, tối đa 1.500 câu mới nhất. `tieng-trung-dong-ho`: để hai tab không cùng cộng một giây học.
- `tieng-trung-v1-goc`: bản gốc chụp lại lúc chuyển từ bản cũ. `tieng-trung-truoc-khi-nhap`: bản trước lần khôi phục gần nhất, dùng để hoàn tác.
- `tieng-trung-phien/…`: bài đang làm dở, giữ khoảng 520 phiên, thiếu chỗ thì bỏ phiên chưa làm gì trước, rồi tới phiên đã làm trọn. Phiên đang dở và lượt thi thử không bị bỏ. Nội dung bài đổi thì phiên cũ vẫn làm tiếp được, trừ khi chính câu hỏi trong phiên bị sửa hoặc từ bị bỏ. Điểm và lịch ôn không mất.
- `tieng-trung-thi-thu`: điểm các lượt thi thử, tách khỏi phiên thi.
- `tieng-trung-v1-hong`: bản sao khi dữ liệu bị hỏng.

Ngưỡng đạt (80%), khoảng cách ôn (1, 2, 4, 8, 16, 35, 90 ngày) và ngưỡng xếp cấp nằm ở đầu `js/core.js`, `js/learn.js` và trong `TT.PLACE`.

## Hồ sơ kiểm định

`docs/giai-doan-3-2/` (luyện phát âm), `docs/audit-v2.5/` (sửa lỗi, đồng bộ dữ liệu), `docs/audit-v2/` (giai đoạn 2) và `docs/audit/` (giai đoạn 1): soát từng bài, độ phủ HSK, danh sách lỗi, kết quả kiểm thử. Người soát nội dung là AI; phát âm và cách dùng chưa có giáo viên bản ngữ xác nhận.

## Nguồn và giấy phép

- Cấp HSK 3.0 của từng từ: danh sách trong `tools/hsk3/words.tsv` lấy từ [hsk3-vocabulary](https://github.com/itsyujay/hsk3-vocabulary) (CC BY 4.0), đã so đủ 1.000 mục với file đề cương gốc của đơn vị tổ chức thi. Trang không chép câu ví dụ hay đề mẫu của đề cương.
- Giọng đọc từ và âm tiết: [Audio-CMN](https://github.com/hugolpz/audio-cmn/) (CC BY-SA 4.0, 2015), Chen Wang, Yue Tan, Nicolas Vion, Hugo Pierre Lopez. Đã cắt khoảng lặng và chỉnh âm lượng; các file này trong `audio/tu` và `audio/am` giữ giấy phép CC BY-SA 4.0.
- Câu và những từ không có trong Audio-CMN: tổng hợp bằng [Kokoro](https://github.com/hexgrad/kokoro) v1.1-zh (Apache 2.0).
- Từ 这个 và 吧 dùng giọng Kokoro vì bản thu gốc bị hỏng.
- “星期一” (`audio/tu/661f-671f-4e00.mp3`) ghép tay từ hai bản thu 星期 và 一 của Audio-CMN.
- Nét chữ: [Hanzi Writer](https://hanziwriter.org) (MIT), dữ liệu Arphic Public License, xem `vendor/`.
- Phông chữ: Andika và Phudu (SIL Open Font License), nằm trong `fonts/`. `pinyin*.woff2` và `phudu-pinyin.woff2` là bản rút gọn chỉ còn các chữ mang dấu thanh pinyin; bản rút từ Andika đã đổi tên bên trong file theo yêu cầu của giấy phép.
