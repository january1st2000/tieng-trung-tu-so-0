# Đợt 4B: 9 bài HSK 3 cuối theo chuẩn HSK 3.0

Nhánh `claude/hsk-3-0-chang-4b`, tách từ 252de53 (bản đợt 4A đã được Codex kiểm phần nội dung). Soạn ngày 31/12/2026. **Chưa gộp, chưa lên trang, chưa tạo PR.** Chờ Codex nghiệm thu.

## Kết quả

| Việc | Yêu cầu | Đã làm |
|---|---|---|
| Bài mới | hsk3-41 đến hsk3-49 | 9 |
| Mục từ | 99 | 99: 98 thẻ mới, 1 nghĩa giảng trên thẻ cũ (会 “cuộc họp”, bài 48) |
| Mục ngữ pháp | 33 | 33 mục, mục nào cũng có chỗ giảng, câu mẫu và câu luyện riêng |
| Câu luyện riêng cho mục 48, 91, 93 | không bắt buộc | Có, ở bài 46, 45, 46 |
| Mục từ gặp được khi học hết HSK 3 | 1.000 | 1.000 (986 có thẻ, 14 giảng trên thẻ khác). HSK 1 giữ 300, HSK 2 giữ 500 |
| Mục ngữ pháp đã giảng | 96 | 96. HSK 1 giữ 70, HSK 2 giữ 78 |

| Bài | Tên | Thẻ mới | Phần ngữ pháp |
|---|---|---|---|
| hsk3-41 | Đi tàu cao tốc | 11 | 4 |
| hsk3-42 | Bạn là người miền nào | 12 | 3 |
| hsk3-43 | Đổi điện thoại | 12 | 3 |
| hsk3-44 | Làm sao bây giờ | 10 | 4 |
| hsk3-45 | Gọi đồ ăn về nhà | 10 | 4 |
| hsk3-46 | Thăm bạn nằm viện | 10 | 5 |
| hsk3-47 | Chuyện vợ chồng, chị em | 10 | 5 |
| hsk3-48 | Đêm hội của công ty | 10 | 4 |
| hsk3-49 | Sách giấy hay sách điện tử | 13 | 4 |

Chín bài có 60 câu thoại, 54 câu nghe, 36 câu đọc, 36 câu hỏi, 36 phần ngữ pháp. Từ và ngữ pháp từng bài theo đúng `BANG_CHANG_4.md`. Bằng chứng từng mục ở `DOI_CHIEU_TU.md` và `DOI_CHIEU_NGU_PHAP.md`.

**Đủ mục từ và ngữ pháp không có nghĩa là đủ HSK 3.0.** Còn thiếu: phần viết tay theo bản mới, đề thi thử theo cấu trúc mới, phần thi nói, và người có chuyên môn soát nội dung.

## Giữ nguyên

- `js/store.js`, `js/mock.js`, phần luyện viết, `tools/qa-hsk3`: không sửa dòng nào. `js/mock-bank.js` sinh lại ra đúng nội dung cũ.
- 86 bài của 252de53 y nguyên từng câu, từng pinyin. Chín bài mới nằm sau hsk3-40.
- 997 thẻ của 252de53: bài, cách đọc, âm Hán Việt, nghĩa, cấp và từ loại đều y nguyên. Có kiểm thử so với bản chụp từ đúng commit đó (`tests/fixtures/the-252de53.json`).
- Người đã học hết 86 bài được gợi ý hsk3-41. Lịch ôn, ghi chú, yêu thích, phiên dở còn nguyên.

## Thay đổi ngoài nội dung bài

- **Lời giới thiệu trên trang** (trang chủ, chân trang, mô tả, README): đổi từ “HSK 3 còn theo bản cũ” thành từ vựng và ngữ pháp ba cấp theo bản mới, và nói rõ đề thi thử còn theo bản cũ, phần viết tay và thi nói chưa có đủ. Lời này chỉ đúng khi cả 4A và 4B đã lên trang.
- **Số từ có dấu chấm**: số thẻ vượt 1.000 nên trang Thống kê viết “1.095” như trang Từ vựng. Sửa một dòng ở `js/page-stats.js`. Vài chỗ khác, như “… từ trong lịch ôn”, vẫn viết liền số khi vượt 1.000.
- **Pinyin**: 不 ở giữa 分不开, 离不开, 完不成 đọc nhẹ, như 听不懂 trước đây.
- **Âm của 子**: bản thu trong kho đọc đủ thanh ba (zǐ), trong khi bài dạy là đuôi ghép đọc nhẹ. Đổi sang tiếng thứ hai của bản thu người thật 桌子.
- **Công cụ kiểm kế hoạch** giữ cố định danh sách 72 mục ngữ pháp, nên khi mọi mục đã xong vẫn báo lỗi nếu bảng bài thiếu mục.
- **Công cụ kiểm ngữ pháp**: thêm mẫu cho mục 8, 58, 65, 71. Với mục khung câu, chỉ lấy phần sau dấu hai chấm cuối, vì mục 66 có lời gọi tên đứng trước.

## Mốc cho bộ QA của Codex

- 100 chữ viết tay của HSK 2: thêm thẻ đơn 中 và 子, nên mốc là **81/19**. 19 chữ chưa có thẻ đơn: 爸儿哥工汉姐今妈么什生同文午习现以语作.
- 99 bài (4 làm quen, 95 giao tiếp), 1.095 thẻ, HSK 3 có 49 bài.

## Kiểm thử đã chạy

Máy thử Linux, 31/12/2026. Kiểm thử trình duyệt chạy ở `36de69b`. Sau đó chỉ sửa một câu giảng ở bài 39 (`587509e`), chạy lại `npm test` và phần 6 của kiểm thử Chromium.

| Việc | Kết quả |
| --- | --- |
| `npm test` | 250/250, chạy ở `587509e` |
| `tests/e2e.js`, Chromium, trang thường | 97 ca đạt. Phần 6 lần đầu trượt một ca vì phép thử chờ “1000”, trang viết “1.000”. Đã sửa phép thử, chạy lại cả phần 6 đạt ở `587509e` |
| `tests/e2e.js`, Chromium, bản đóng gói | 97 ca đạt |
| `tests/regress-browser.js` | Chromium 30/30, Firefox 30/30, WebKit trên Linux 30/30 |
| `tests/e2e-speech.js` | 15 ca đạt |
| `tests/listen-buttons.js` | Bấm 11.379 nút, nghe hết 5.390 lượt file, 0 nút hỏng, 0 lỗi trang |
| Bộ QA của Codex `98fa667`, mốc chặng 3 | B • 5 ca, đạt 5, lỗi 0, bỏ qua 0. QUOTA • 18 ca, đạt 18, lỗi 0, bỏ qua 0. UNIT • 277 ca, đạt 276, lỗi 1, bỏ qua 0. |

Một lỗi ở nhóm UNIT: bộ QA còn mốc viết của chặng 3, trong khi 4B có 81 chữ có thẻ riêng và 19 chữ chưa có. Đây là mốc cần Codex cập nhật, **chưa tính là đạt** tới khi bộ QA có mốc 4B.

**Sau khi ghép 4A và ngân hàng đề chặng 3 (`4a95956`), 31/12/2026,** chạy lại toàn bộ: `npm test` 252/252, Chromium 97 ca ở trang thường và 97 ca ở bản đóng gói, hồi quy 30/30 ở mỗi trình duyệt Chromium, Firefox, WebKit Linux, 15 ca giọng nói, 11.406 nút nghe và 5.385 lượt file không hỏng. QA `98fa667`: B 5/5, QUOTA 18/18, UNIT 278/279, vẫn trượt đúng mốc viết cũ. 18 đề thi làm dở trên bản đang phát hành `3bf6b5b` mở lại trong Chromium giữ nguyên phiên và câu đang làm.

Chưa thử trên Android, iPhone và Safari thật.

## Nội dung và âm thanh: ai đã soát

- Bài do Claude soạn và chính Claude đọc lại hai lượt. Lượt hai sửa: 以下 dịch là “trở xuống” thay vì “dưới” ở thẻ, phần giảng và bài tập; 一本朋友送我的好书 đặt số lượng trước lời tả; câu thoại “好。啊，…” ở bài 43. **Chưa có người đọc độc lập, chưa có giáo viên hay người bản ngữ.**
- Đáp án xếp câu của chín bài ghi tay ở `tests/fixtures/viet-hsk3.json`. Ranh giới nhận và không nhận do Claude chọn.
- Thêm 550 file âm thanh: 452 câu, 98 từ. 72 từ dùng bản thu người thật của Audio-CMN. 26 từ và mọi câu là giọng máy. Thư mục âm thanh tăng từ 70 lên 79 MB.
- 26 từ giọng máy: 一般来说 不一会儿 休假 关机 关注 分开 受到 外卖 姐妹 工作日 开机 怎么办 方便面 晚点 来说 检票 电子书 的话 网站 耳机 过节 邮件 邮箱 银行卡 难听 高铁.
- **Lỗi đã bắt được:** máy đọc 银行卡 thành “yín xíng kǎ”. Đã sửa thành “yín háng kǎ” ở thẻ từ và 4 câu. Sau đó so chuỗi âm đưa vào máy với pinyin của trang ở mọi câu và mọi từ (5.319 mục): không còn chỗ nào lệch.
- Dò chỗ ngắt giữa từ trên 452 câu mới: ban đầu 3 câu ngắt, 9 câu nghi, 2 câu không đo được. Đã đổi giọng và đo lại: không câu nào ngắt, không câu nào nghi. Câu 看来我明天要早一点儿去。 (edd6585c) không đo được bằng công cụ của dự án vì có 儿.
- Một số câu máy nghe ra chữ đồng âm, như 坐 thành 做, 真像 thành 真相, 纸书 thành 只书. Đây là giới hạn của máy nghe, chưa chứng minh được là đọc đúng.
- **Chưa có người nghe, nên chưa thể coi là đã kiểm định phát âm.** Nên nghe trước: 银行卡, 子 trên thẻ, 他等了半天，急坏了。, 昨天开了一天的会，晚上公司有晚会。 và câu edd6585c.

## Phải làm trước khi gộp

1. Thứ tự: PR 12, rồi 4A, rồi 4B. Nhánh này chứa 4A tới 252de53, **chưa có** hai commit sau đó của 4A (c0d1342 và 28845ec: câu luyện mục 28, 74 và phần chuẩn bị khóa ngân hàng đề). Khi 4A chốt xong thì đưa 4A mới nhất vào nhánh này. Đã ghép thử ở bản nháp: nội dung bài không xung đột. Bốn file vướng ở các dòng liền nhau, giữ cả hai bên là xong: `tools/hsk3/grammar.tsv` (lấy dòng mục 28 và 74 của 4A), `tests/fixtures/hsk3-golden.json` (thêm câu luyện mục 28 và 74 của 4A), `tests/hsk3.test.js` (thêm hai cặp thử mục 74 của 4A), `DOI_CHIEU_NGU_PHAP.md` (chạy lại `node tools/build-grammar.js`). Bản ghép thử đạt 252/252 kiểm thử tự động. Bản này chưa đẩy lên, chưa chạy trình duyệt.
2. Khóa ngân hàng đề của bản PR 12, rồi của bản có 4A, trước khi nội dung 4B lên trang. Cách làm ghi ở `CHANG_4A.md` trên nhánh 4A.
3. Đưa bản sửa hai lỗi P0 của Codex vào trước, rồi chạy lại toàn bộ kiểm thử trên bản đã ghép. Đợt này chưa thử chung với bản sửa đó.
4. Mức `KEEP` trong `js/store.js` vẫn là 520, đặt lúc trang có 80 bài. Với 99 bài, cùng tỷ lệ là khoảng 645. Không sửa ở đây theo yêu cầu. Mức cũ không xóa phiên đang dở, chỉ bỏ sớm hơn các phiên chưa làm gì hoặc đã làm trọn.

## Đề nghị Codex kiểm

1. Đọc độc lập chín bài: `node tools/dump-lessons.js <thư mục>`.
2. Các mục dễ lẫn: từ để hỏi không dùng để hỏi (bài 44), 只要 và 只有 (bài 45), 为, 为了, 因为 (bài 46), 看来, 看起来, 在…看来 (bài 48), 在…看来 và 对…来说 (bài 49).
3. Đáp án xếp câu trong `tests/fixtures/viet-hsk3.json`.
4. Mốc `handwriting-cards` 81/19 và số bài, số thẻ ở trên.
