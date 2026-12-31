# Đợt 4A: 10 bài HSK 3 bổ sung theo chuẩn HSK 3.0

Nhánh `claude/hsk-3-0-chang-4a`, tách từ 78bb5a2 (đầu PR 12). Soạn ngày 30/12/2026. **Chưa gộp, chưa lên trang, chưa tạo PR.** Chờ Codex nghiệm thu.

## Kết quả

| Việc | Yêu cầu | Đã làm |
|---|---|---|
| Bài mới | hsk3-31 đến hsk3-40 | 10 |
| Mục từ | 123 | 123: 119 thẻ mới, 4 nghĩa giảng trên thẻ cũ |
| Nghĩa giảng trên thẻ cũ | 4 | 地 dì (bài 34), 得 dé (bài 37), 得 děi và 站 “đứng” (bài 40) |
| Mục ngữ pháp | 39 | 39 mục đủ. Ngoài ra dạy trước một phần mục 12 (các lượng từ), còn thiếu 封, theo kế hoạch để ở bài 43 của đợt 4B |
| Mục từ gặp được khi học hết HSK 3 | 901 trên 1.000 | 901. HSK 1 giữ 300, HSK 2 giữ 500 |
| Mục ngữ pháp HSK 3 đã giảng | 63 trên 96 | 63. HSK 1 giữ 70, HSK 2 giữ 78 |

| Bài | Tên | Thẻ mới | Phần ngữ pháp |
|---|---|---|---|
| hsk3-31 | Lâu rồi không gặp | 13 | 4 |
| hsk3-32 | Làm khách nhà bạn | 12 | 4 |
| hsk3-33 | Đi mua áo khoác | 12 | 4 |
| hsk3-34 | Dọn vào nhà mới | 11 | 3 |
| hsk3-35 | Trong giờ học | 12 | 5 |
| hsk3-36 | Đời học sinh | 12 | 4 |
| hsk3-37 | Đại hội thể thao | 11 | 4 |
| hsk3-38 | Đi vườn thú ngày mưa | 12 | 4 |
| hsk3-39 | Bốn mùa trong ảnh | 12 | 4 |
| hsk3-40 | Qua đường an toàn | 12 | 4 |

Mười bài có 62 câu thoại, 60 câu nghe, 40 câu đọc, 40 câu hỏi, 40 phần ngữ pháp, phần nào cũng có câu luyện. Từ và ngữ pháp từng bài theo đúng `BANG_CHANG_4.md`. Bằng chứng từng mục ở `DOI_CHIEU_TU.md` và `DOI_CHIEU_NGU_PHAP.md`.

Bốn nghĩa giảng thêm không có thẻ riêng, vì mã thẻ là chữ Hán. Bài mới cho gặp lại chữ đó với đúng nghĩa và câu mẫu mới, thẻ cũ ở nguyên bài cũ.

**Chưa được ghi “đủ HSK 3.0”.** Còn 99 mục từ và 33 mục ngữ pháp ở đợt 4B.

## Giữ nguyên

- `js/store.js`, `js/mock.js`, phần luyện viết, `tools/qa-hsk3`: không sửa dòng nào. `js/mock-bank.js` sinh lại ra đúng nội dung cũ.
- Mã và thứ tự của 80 bài cũ, gồm 4 bài làm quen. Mười bài mới nằm sau hsk3-30.
- 878 thẻ của 78bb5a2: bài, cách đọc, âm Hán Việt, nghĩa, cấp và từ loại đều y nguyên. Có kiểm thử so với bản chụp từ đúng commit đó (`tests/fixtures/the-78bb5a2.json`).
- Người đã học hết 76 bài cũ được gợi ý hsk3-31. Lịch ôn, ghi chú, yêu thích, phiên dở còn nguyên. Mẫu số của HSK 3 đổi từ 30 thành 40, trang có lời giải thích đây là bài bổ sung.

## Hai lỗi có sẵn trên trang đang chạy, tìm ra trong lúc làm

Cả hai có trên `main` (50f9bb9), không do đợt này. Đã sửa ở nhánh này, nên bản đang chạy vẫn còn lỗi cho tới khi nhánh được gộp.

1. **Một câu đọc sai.** 我睡了八个小时觉。 (4a82b138.mp3), giọng máy đọc 觉 thành “jué”, đúng là “jiào”. Nguyên nhân ở công cụ tạo giọng: chữ đứng một mình thì lấy âm trong từ điển của máy, chỉ sửa thanh theo pinyin. Cũng vì vậy, 15 câu mới có 地 “dì” và 得 “děi” ban đầu bị đọc thành “de”. Máy nghe lại không bắt được 得 “děi”, vì viết ra vẫn là 得. Đã thu lại 16 câu. Công cụ giờ dừng và báo khi âm đưa vào máy khác pinyin của trang. Dò toàn bộ 3.677 câu: không còn chỗ nào khác, trừ 谁 máy đọc “shuí” trong khi trang ghi “shéi”, và 哪个 máy đọc “něige”. Hai cách đọc này đều được dùng nên giữ nguyên.
2. **Nghe cả đoạn rồi bấm một từ.** Nếu bấm đúng quãng nghỉ 0,35 giây giữa hai câu thì câu sau vẫn phát và cắt ngang từ. Sửa một dòng ở `js/app.js`. Kiểm thử mới trượt trước khi sửa, đạt sau khi sửa.

Lời nhắn commit 83c3cc3 ghi “14 câu đọc sai”. Số đúng là 16.

## Kiểm thử đã chạy

Chạy ngày 30/12/2026 ở 35d7ea5. Commit sau đó chỉ thêm tài liệu.

| Bộ | Kết quả |
|---|---|
| Kiểm thử tự động của dự án | 248/248 |
| Trình duyệt Chromium, bản thường và bản đóng gói | 97/97 mỗi bản |
| Nghe, nói, thu âm trên Chromium | 15/15 |
| Hồi quy trên Chromium, Firefox, WebKitGTK | 30/30 mỗi trình duyệt |
| Bấm mọi nút nghe trên Chromium | 10.392 nút khác nhau, 0 nút hỏng, 0 lỗi trang |
| Giải mã toàn bộ file âm thanh | 4.932/4.932, không file nào câm |
| QA Codex 98fa667, `--stage 3`, mốc 50f9bb9, Chromium | B 5/5, QUOTA 18/18, UNIT 274 đạt, **1 trượt** |

- **Ca UNIT trượt** là `handwriting-cards`. Bộ QA ghi cứng mốc 78/22 của chặng 3: trong 100 chữ viết tay của HSK 2, 78 chữ có thẻ đơn và 22 chữ chưa có, trong đó có 可. Đợt này thêm thẻ 可 “nhưng” theo đề cương nên mốc đúng là **79/21**. 21 chữ chưa có thẻ đơn: 爸儿哥工汉姐今妈么什生同文午习现以语中子作. Bản đầu của báo cáo ghi 25 và 24 là đếm sai. Đây là mốc của bộ QA, không phải lỗi trang. Tôi không sửa bộ QA.
- Bộ QA này chưa có mốc cho đợt 4A nên tôi chạy ở mốc chặng 3. Phần đếm độc lập của nó ra 300, 500, 901 mục và 888 mục có thẻ, khớp với công cụ của trang.
- Bản đóng gói có một lượt trượt 32 ca khi tôi mở 36 trang cùng lúc: 31 ca quá giờ vì máy nghẽn, 1 ca là lỗi bấm từ ở trên. Chạy lại với 18 trang cùng lúc, sau khi sửa lỗi đó, thì đạt 97/97.
- Chưa chạy: QUOTA trên Firefox và WebKit, điện thoại thật, Safari thật.

## Nội dung và âm thanh: ai đã soát

- Bài do Claude soạn và chính Claude đọc lại hai lượt. Lượt hai sửa thêm: 上 sau danh từ (沙发上, 草地上, 树上, 街上, 山上, 地上) đổi thành thanh nhẹ cho khớp các bài cũ; 一个大树 sai lượng từ nên bỏ; một câu luyện tập có 每天 đặt chưa tự nhiên; bài 38 và 32 thiếu câu ngắn cho phần nghe rồi chép. **Chưa có người đọc độc lập, chưa có giáo viên hay người bản ngữ.**
- Đáp án xếp câu của mười bài ghi tay ở `tests/fixtures/viet-hsk3.json`. Ranh giới nhận và không nhận do Claude chọn.
- Thêm 677 file âm thanh: 129 từ, 545 câu, 3 âm tiết. 103 từ và 3 âm tiết dùng bản thu người thật của Audio-CMN. 26 từ và mọi câu là giọng máy. Thư mục âm thanh tăng từ 59 lên 70 MB.
- 26 từ giọng máy: 冰激凌 矿泉水 短裤 搬家 卫生间 小区 班级 男生 女生 得分 身高 大熊猫 开花 相机 红绿灯 路边 聊聊 尝尝 个个 张张 天天 爱上 看上去 红灯 星期五 绿灯.
- Dò chỗ ngắt giữa từ trên 545 câu mới: ban đầu 6 câu ngắt, 14 câu nghi, đã đổi giọng cả 20. Đo lại: không câu nào ngắt, còn 2 câu nghi là 虽然他怕狗，可是他很喜爱猫。 (51d1a622) và 你看，前面走过来了一只大熊猫！ (1c350322). Bốn câu có 儿 không đo được.
- **Chưa có người nghe, nên chưa thể coi là đã kiểm định phát âm.** Nên nghe trước: hai câu nghi ở trên, các câu có 地 “dì” và 得 “děi” ở bài 34 và 40, và ba từ 爱上, 开花, 个个 vì máy nghe ra chữ khác.

## Bổ sung ngày 31/12/2026, sau khi Codex kiểm phần nội dung

Hai commit c0d1342 và 28845ec, làm trên 252de53. Không sửa `js/store.js`, `js/mock.js`, phần luyện viết, `tools/qa-hsk3`.

1. **Bài tập cho mục ngữ pháp 28 và 74.** Trước đó hai mục này có chỗ giảng nhưng câu luyện của phần giảng ấy luyện điểm khác.
   - Mục 28 (引出凭借、依据：根据): thêm phần giảng “Dựa theo: 根据” ở hsk3-29, câu luyện 根据客户的要求，我们改了颜色。
   - Mục 74 (A跟B一样): thêm phần giảng “Giống hay khác” ở hsk3-3, câu luyện 她的手机跟我的一样。
   - Hai đáp án này khóa trong bảng viết tay `tests/fixtures/hsk3-golden.json`. Thêm 8 câu âm thanh, đều là giọng máy, chưa có người nghe.
   - Ba mục 48, 91, 93 vẫn chưa có câu luyện riêng ở đợt này. Đợt 4B bổ sung.
2. **Mốc chữ viết tay** sửa thành 79/21, kèm danh sách 21 chữ.
3. **Khóa ngân hàng đề chặng 3.** `RELEASED` hiện vẫn có 3 bản, `js/mock-bank.js` chưa đổi, vì PR 12 chưa gộp.
   - `tools/build-mock-bank.js --them <SHA>` tự thêm bản thứ tư. Lệnh chỉ nhận commit gộp nằm trên `main`. Đã thử 78bb5a2, dd17711, 0a22df4 và một chuỗi không phải SHA: đều bị từ chối.
   - `tests/preserve.test.js` có sẵn chỗ ghi 7 ký tự đầu của SHA đó (`REV4`). Thêm bản thứ tư mà chưa ghi `REV4` thì kiểm thử trượt.
   - Thử trước với nội dung 78bb5a2: 3.000 đề (1.000 mỗi cấp) mở lại đúng câu, đúng điểm. Bỏ bản thứ tư đi thì cả 100 đề HSK 3 đem thử đều không mở lại được. Vậy bước này là bắt buộc.
   - Việc làm sau khi PR 12 gộp: `git fetch origin main`, chạy `node tools/build-mock-bank.js --them <SHA gộp>`, ghi `REV4`, chạy `npm test`, rồi commit.

### Kiểm thử sau phần bổ sung

Máy thử Linux, 31/12/2026. Kiểm thử trình duyệt chạy ở `28845ec`. Sau đó chỉ sửa một câu giảng ở bài 39 và chạy lại `npm test`, chưa chạy lại kiểm thử trình duyệt.

| Kiểm thử | Kết quả |
| --- | --- |
| `npm test`, sau khi sửa câu giảng | 250/250 |
| `tests/e2e.js`, Chromium, trang thường và bản đóng gói | 97 ca đạt ở mỗi bản |
| `tests/regress-browser.js` | Chromium 30/30, Firefox 30/30, WebKit trên Linux 30/30 |
| `tests/e2e-speech.js` | 15 ca đạt |
| `tests/listen-buttons.js` | Bấm 10.370 nút, nghe hết 4.919 lượt file, 0 nút hỏng, 0 lỗi trang. Chỉ xác nhận phát được, chưa ai nghe kiểm phát âm |
| Bộ QA của Codex `98fa667`, mốc chặng 3 | B 5/5, QUOTA 18/18, UNIT 276/277 |

Một lỗi ở nhóm UNIT: bộ QA còn mốc viết của chặng 3, trong khi 4A là 79/21. Cần Codex cập nhật mốc, **chưa tính là đạt** tới lúc đó. Chưa thử trên Android, iPhone và Safari thật.

## Phải làm trước khi gộp

1. Gộp PR 12 trước. Nhánh này chứa toàn bộ PR 12.
2. Thêm commit phát hành của PR 12 vào `RELEASED` trong `tools/build-mock-bank.js` rồi chạy công cụ đó, trước khi đợt này lên trang. Nếu bỏ bước này, đề HSK 3 làm trên bản PR 12 có thể không mở lại đúng câu. Chưa làm được bây giờ vì chưa có commit phát hành. Mọi thứ khác đã chuẩn bị, cách làm ở mục “Khóa ngân hàng đề chặng 3” phía trên.
3. Đưa bản sửa hai lỗi P0 của Codex vào trước, rồi chạy lại toàn bộ kiểm thử trên bản đã ghép. Đợt này chưa thử chung với bản sửa đó.
4. Mức `KEEP` trong `js/store.js` vẫn là 520 cho 80 bài. Giờ có 90 bài, cùng tỷ lệ là khoảng 585. Không sửa ở đây theo yêu cầu. Mức cũ không xóa phiên đang dở, chỉ bỏ sớm hơn các phiên chưa làm gì hoặc đã làm trọn.

## Đề nghị Codex kiểm

1. Đọc độc lập mười bài: `node tools/dump-lessons.js <thư mục>`.
2. Bốn nghĩa trên thẻ cũ, nhất là 得 ba âm de, dé, děi và 地 hai âm de, dì.
3. Các mục dễ lẫn: 不比, 比…还, 比…多 (bài 37), 下去 và 起来 nghĩa mở rộng, câu có người hay vật xuất hiện hoặc biến mất (bài 38).
4. Đáp án xếp câu trong `tests/fixtures/viet-hsk3.json`.
5. Cập nhật mốc `handwriting-cards` và mốc bài, thẻ cho đợt 4A.
