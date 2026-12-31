# Kế hoạch chặng 4: đủ HSK 3 theo chuẩn HSK 3.0

Ngày 29/12/2026, rà soát lại ngày 30/12/2026. **Trạng thái: chủ dự án đã giao soạn đợt A. Đợt A đã soạn trên nhánh `claude/hsk-3-0-chang-4a`, tách từ 78bb5a2 khi PR 12 còn chờ gộp. Kết quả ở [CHANG_4A.md](CHANG_4A.md). Đợt B đã soạn trên nhánh `claude/hsk-3-0-chang-4b`, tách từ 252de53. Kết quả ở [CHANG_4B.md](CHANG_4B.md).** Các con số “còn thiếu” dưới đây là lúc chưa có đợt A.

Bảng chi tiết từng bài, từng từ, từng mục ngữ pháp: [BANG_CHANG_4.md](BANG_CHANG_4.md).

## Còn thiếu gì

Đếm bằng `tools/build-hsk3.js`, `tools/build-grammar.js` và `tools/hsk3/plan-4.js` trên nhánh `claude/hsk-3-0-chang-3`.

| Việc | Số lượng | Chi tiết |
|---|---|---|
| Mục từ HSK 3 chưa dạy | 222 | 211 chưa có, 10 mới gặp trong câu, 1 mới nhắc nghĩa |
| Trong đó cần thẻ mới | 217 | Tổng số thẻ từ 878 thành 1.095 |
| Trong đó giảng trên thẻ đã có | 5 | 得 dé, 得 děi, 地 dì, 会2 “cuộc họp”, 站2 “đứng”. Mã thẻ là chữ Hán nên không tạo thẻ thứ hai |
| Mục ngữ pháp HSK 3 chưa đủ | 72 | 30 giảng chưa đủ, 9 mới gặp trong câu, 33 chưa có |
| Chữ trong 222 mục chưa có dữ liệu nét | 33 | Phải sinh thêm bằng `tools/build-strokes.js` |

Danh sách 222 mục khớp từng dòng (số thứ tự, chữ, pinyin) với `khoi-luong-hsk3.tsv` của Codex, sau khi trừ hai từ bù 名单 và 病人 đã làm ở chặng 3. Ngày 30/12 đếm lại bằng một đoạn mã riêng, không dùng `plan-4.js`: 222 mục, 217 thẻ, 72 mục ngữ pháp, 33 chữ thiếu nét và tổng 1.095 thẻ đều khớp. Từ loại chép từ trang 88 đến 106 của file PDF đề cương gốc.

**Chặng này không chuyển thẻ cũ nào.** Sau chặng 3 không còn mục nào dạy muộn. Rủi ro với dữ liệu người học vì thế nhỏ hơn hai chặng trước.

## Đề xuất: 19 bài, hai đợt, hai PR

| Đợt | Bài | Thẻ mới | Nghĩa trên thẻ cũ | Mục ngữ pháp |
|---|---|---|---|---|
| A | hsk3-31 đến hsk3-40 | 119 | 4 | 39 |
| B | hsk3-41 đến hsk3-49 | 98 | 1 | 33 |
| Cộng | 19 | 217 | 5 | 72 |

- Mỗi bài 10 đến 13 thẻ mới, trung bình gần 4 mục ngữ pháp, đủ nghe, nói, đọc, viết như bảy bài chặng 3.
- Bài mới xếp sau hsk3-30. Mã 80 bài hiện có, gồm 4 bài làm quen, giữ nguyên. Sau chặng 4 trang có 99 bài.
- Mọi mục ngữ pháp nằm ở bài mới, để người đã học xong bài cũ vẫn gặp. Sáu nhóm mục rất gần nhau thì giảng chung: 31 với 90, 30 với 92, 29 với 83, 7 với 65, 40 với 41, 37 với 38. Bằng chứng vẫn ghi riêng từng mục.
- Bài hsk3-45 có 6 mục ngữ pháp, nhiều nhất, nhưng chỉ có ba điểm phải học: 或者, 的话, 只要.
- Mục 12 (các lượng từ) chia hai bài: 页, 节, 句 và các chữ khác ở hsk3-35, 封 ở hsk3-43. Mục này chỉ tính là xong sau hsk3-43.

- Mục 58 (động từ + 出, 起, 下) nằm ở hsk3-47, cùng bài với 起. Bản ngày 29/12 xếp ở hsk3-43, trước khi học 起, là sai. Bảng cần từ giờ có thêm mục 57 (记) và 58 (起) để công cụ tự chặn.

`tools/hsk3/plan-4.js` dừng và báo khi số thứ tự trùng, sai, hoán đổi, lệch dòng hoặc viết không chuẩn; khi mục ngữ pháp thiếu, ghi hai lần, nằm ở hai bài; hoặc khi mục đứng trước từ nó cần. Các trường hợp này có kiểm thử trong `tests/hsk3.test.js`. Công cụ không tự biết mọi từ mà một mục ngữ pháp cần, chỉ biết các từ ghi trong `plan-4-needs.tsv`.

Tên bài và tình huống là tên tạm. Khi soạn có thể đổi, nhưng đổi chỗ từ nào thì sửa bảng và chạy lại công cụ kiểm.

### Vì sao chia hai đợt

| Cách | Được | Mất |
|---|---|---|
| **Hai đợt, hai PR (đề nghị)** | Mỗi lần soát 9 hoặc 10 bài. Lỗi đợt A không lặp lại ở đợt B. Người học có bài mới sớm hơn | Phải đóng băng ngân hàng đề hai lần |
| Một đợt 19 bài | Chỉ nghiệm thu một lần | Khoảng 1.200 câu phải nghe và đọc soát cùng lúc, dễ bỏ sót |

## Chỗ dễ sai khi soạn

| Chỗ | Phải làm |
|---|---|
| 毛 | Ở HSK 3 là lượng từ tiền tệ, “hào”. Nghĩa “lông” thuộc HSK 5. Vì vậy 毛 nằm ở bài mua áo, không ở bài vườn thú |
| 可 | Ở HSK 3 là liên từ “nhưng”, không phải “có thể” |
| 得 | Một chữ ba âm: de đã có thẻ, dé “được, đạt được” và děi “phải” chỉ giảng. Mỗi âm cần câu mẫu, câu nghe riêng và một bảng so sánh |
| 地 | de đã có thẻ, dì “đất, mặt đất” chỉ giảng |
| 会2, 站2 | 会 đã có thẻ với nghĩa “biết, sẽ”, 站 với nghĩa “trạm”. Bộ lọc và lịch ôn vẫn theo một thẻ |
| 行 | xíng “được”, không lẫn với háng trong 银行 |
| 节, 声, 句, 封, 页, 遍 | Là lượng từ. Câu mẫu phải có số đếm đứng trước |
| 子, 员 | Đề cương ghi là hậu tố. Thẻ phải ghi rõ là phần ghép vào sau từ khác, câu mẫu dùng từ ghép thật |
| 不同, 常见, 常用, 怎么办, 只能 | Đề cương bỏ trống từ loại. Ghi là cụm từ, không tự gán nhãn |
| 病人 và 名单 | Đã dạy ở chặng 3, không thêm lại |
| 把, 所, 头, 盘 (lượng từ), 不必, 看起来, 看上去, 一般来说, 对…来说, 不比 | Có trong mục ngữ pháp nhưng không có trong 222 mục từ, nên không có thẻ. Phải ghi nghĩa và cho nghe ngay trong phần ngữ pháp |
| 比 trong mục 73, 76, 77 | 比…还, 不比 và 比…多 + động từ dễ lẫn với 没有…那么 của HSK 2. Cần bảng so sánh |

Quy tắc soạn giữ như chặng 3: câu mẫu chỉ dùng từ đã học tới bài đó, câu sai trong phần “sai và đúng” phải sai thật trong tiếng Trung, câu hỏi chỉ có một đáp án đúng.

## Điều kiện bắt đầu

Đợt A được chủ dự án cho soạn trước khi đủ bốn điều kiện này, với điều kiện không gộp và không sửa bộ lưu dữ liệu. Điều kiện 1, 2 và 4 vì thế trở thành việc phải làm trước khi gộp đợt A.

1. PR 12 đã được chủ dự án duyệt và gộp, trang chạy ổn.
2. Mã commit bản vừa phát hành được thêm vào `RELEASED` trong `tools/build-mock-bank.js` **trước khi** đổi nội dung. Đây là ngân hàng đề thứ tư. Trước đợt B làm lại một lần cho bản có đợt A.
3. Bảng từ và ngữ pháp trong kế hoạch này được duyệt.
4. Nhánh sửa lưu trữ `feature/hsk3-data-safety` của Codex đã được gộp hoặc bị bác. PR 12 không kèm bản sửa này. Đợt A cũng phải sửa `js/store.js` (mức `KEEP`) nên cần làm sau nhánh đó.

## Các bước của mỗi đợt

Mỗi bước là một commit, đẩy lên nhánh riêng. Đợt A dùng nhánh `claude/hsk-3-0-chang-4a`, đợt B dùng `claude/hsk-3-0-chang-4b`.

1. **Đóng băng bản đang chạy.** Thêm vào `RELEASED`, sinh lại ngân hàng. Mở lại 100 lượt mỗi cấp của từng bản cũ. Chụp dữ liệu học dở bằng bản đang chạy để dùng ở bước 7.
2. **Viết kiểm thử độ phủ trước.** Đợt A: học hết HSK 3 gặp 901 trên 1.000 mục, 63 trên 96 mục ngữ pháp đã giảng. Đợt B: 1.000 trên 1.000 và 96 trên 96. Kiểm thử phải trượt trước khi có bài.
3. **Soạn từ, câu mẫu, hội thoại.** File mới `js/content-hsk3c.js` cho đợt A, `js/content-hsk3d.js` cho đợt B, khai báo trong `tools/content-files.js`.
4. **Soạn ngữ pháp, bảng so sánh, nghe và đọc.** Cập nhật `tools/hsk3/grammar.tsv` và `senses.tsv` bằng tay sau khi đọc từng câu.
5. **Dữ liệu nét chữ và âm thanh.** Chạy `check-audio.py`, cho máy nghe lại mọi câu, rồi chạy `tools/check-pauses.py`. File ghi “ngắt giữa từ” thì đổi giọng. File ghi “nghi tụt tiếng” thì soi lại hoặc nhờ người nghe.
6. **Đáp án xếp câu** ghi tay vào `tests/fixtures`, không sinh từ công cụ.
7. **Kiểm dữ liệu người học, trình duyệt, tự đọc soát** theo bảng dưới. Viết báo cáo, tạo PR, dừng chờ nghiệm thu.

Ước khối lượng theo tỷ lệ chặng 3 (447 câu và 7,9 MB cho 7 bài): khoảng 1.200 câu và 22 MB âm thanh cho 19 bài. Hiện thư mục âm thanh nặng 65 MB.

## Nghiệm thu mỗi đợt

| Tiêu chí | Đạt khi |
|---|---|
| Từ | Đủ số mục của đợt. Năm nghĩa trên thẻ cũ có câu mẫu và chỗ giảng riêng. HSK 1 giữ 300, HSK 2 giữ 500 |
| Ngữ pháp | Mọi mục của đợt ở tình trạng “Đã giảng”, có lời giảng, câu mẫu, câu luyện. HSK 1 giữ 70, HSK 2 giữ 78 |
| Dữ liệu cũ | Không mã bài, mã từ, cách đọc hay nghĩa nào của 80 bài và 878 thẻ đổi. Phiên học dở, lịch ôn, ghi chú, điểm và sao lưu của mọi bản đã phát hành mở lại đủ |
| Đề cũ | Mọi lượt của mọi bản trong `RELEASED` mở lại đúng câu, đáp án, điểm, kể cả đề rút gọn |
| Số phiên giữ trên máy | Mức `KEEP` tăng theo số bài. Hiện là 520 cho 80 bài, cùng tỷ lệ thì khoảng 640 cho 99 bài. Phải thử lại các ca hết chỗ lưu |
| Đề xuất bài tiếp | Người vừa xong hsk3-30 hoặc đã học hết 80 bài được gợi ý hsk3-31. Người đang ở giữa cấp giữ lối cũ |
| Âm thanh | Đủ file, không cắt cụt, không ngắt giữa từ. Ghi rõ câu nào đã có người nghe, câu nào chưa |
| Trình duyệt | Chromium, Firefox, WebKitGTK, bản đóng gói. Điện thoại thật ghi rõ đã thử máy nào |
| Người soát | Một lượt đọc độc lập trọn từng bài. Chưa có giáo viên thì ghi là chưa có |

Không ghi “đủ HSK 3.0” khi mới xong đợt A. Khi xong đợt B cũng chỉ ghi đủ từ và ngữ pháp, vì phần viết tay và đề mới là việc riêng.

## Phần viết tay 150 chữ

Đây là phần của Codex, giống 100 chữ HSK 2 ở PR 11. Chặng 4 của Claude chỉ bảo đảm chữ nào trong thẻ mới cũng có dữ liệu nét.

- 15 trong 150 chữ hiện chưa nằm trong thẻ nào: 处 丢 活 凉 毛 区 全 勺 适 收 挺 言 养 页 咱. Cả 15 đều có trong 222 mục.
- Đợt A dạy 13 chữ. Hai chữ 活 và 收 nằm ở đợt B.
- Codex có thể làm trước 135 chữ đã có trong thẻ.

## Chia việc

| Người | Việc |
|---|---|
| Claude | `js/content*.js`, `js/skills-*.js`, `js/word-info.js`, âm thanh, dữ liệu nét, bảng đối chiếu, kiểm thử nội dung |
| Codex | Nghiệm thu, `tools/qa-hsk3`, luyện viết 150 chữ, phần chọn mảnh chữ, điền chữ, đề thi mới |
| Không động tới | PR 4, PR 7, `js/mock.js`, HSK 4 đến 6 |

Hai bên cùng sinh lại `js/mock-bank.js` thì dễ đụng nhau. Đề nghị PR nào gộp sau thì chạy lại công cụ sinh, không ghép tay.

## Cần chủ dự án quyết

1. Làm hai đợt hay một đợt. Đề nghị hai đợt.
2. Có mời được người biết tiếng Trung đọc và nghe thử không. Nếu chỉ xem được một phần, nên ưu tiên bài hsk3-34 (把), hsk3-37 (so sánh), hsk3-38 (có gì xuất hiện, biến mất) và hsk3-44 (từ để hỏi dùng không phải để hỏi), vì bốn chỗ này AI dễ viết gượng.
3. Thứ tự gộp PR 11 và PR 12. Ghép thử 9a90cb7 với 6852920 trên máy: không đụng dòng nào, 256/256 kiểm thử tự động đạt. Chưa chạy kiểm thử trình duyệt trên bản ghép.
4. Khi nào gộp nhánh sửa lưu trữ 61faa15. Nhánh này để riêng, không nằm trong PR 12. Đề nghị gộp trước đợt A, xem `CHANG_3.md`.
