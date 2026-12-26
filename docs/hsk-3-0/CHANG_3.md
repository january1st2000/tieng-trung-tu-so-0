# Chặng 3: đủ HSK 2 theo chuẩn HSK 3.0

Nhánh `claude/hsk-3-0-chang-3`, tách từ `main` 50f9bb9 sau khi gộp PR 10. Ngày 26/12/2026. Chờ Codex nghiệm thu, chưa đưa lên trang.

## Kết quả

| Việc | Yêu cầu | Đã làm |
|---|---|---|
| Bài bổ sung HSK 2 | 7 | 7 (hsk2-18 đến hsk2-24) |
| Thẻ chuyển | 30 thẻ, ứng với 31 mục | 30 thẻ, 31 mục, từ 21 bài HSK 3 |
| Thẻ mới HSK 2 | 49 | 49 |
| Nghĩa giảng trên thẻ cũ | 3 | 3: 点 (gọi món), 过 guò (đón, trải qua), 过去 (đi qua đó) |
| Từ bù HSK 3 | 2 | 2: 名单 ở hsk3-1, 病人 ở hsk3-5 |
| Mục từ HSK 2 | 500 | 500 |
| Mục ngữ pháp HSK 2 | 78 | 78 đã giảng, mục nào cũng có câu luyện ở HSK 1 hoặc HSK 2 |

花 là một thẻ ứng với hai mục (hoa, và tiêu tiền) nên 30 thẻ thành 31 mục. Ba nghĩa giảng thêm không tạo thẻ, vì mã thẻ là chữ Hán và ba chữ này đã có thẻ. Phân bổ từng từ khớp với bảng `tu.tsv` của Codex ở 9f42843, không lệch dòng nào. Bảng chuyển nằm ở `tools/hsk3/moves-3.tsv`.

HSK 1 giữ 300 trên 300 mục từ và 70 trên 70 mục ngữ pháp. Học hết HSK 3 gặp 778 trên 1.000 mục. HSK 3 để dành cho chặng 4.

Bảy bài có 79 thẻ, 28 mục ngữ pháp kèm câu luyện, 23 dòng phân biệt, 42 câu thoại, 42 câu nghe, 28 câu đọc và 28 câu hỏi. Các bài HSK 2 cũ có thêm 22 mục ngữ pháp để đủ 78.

## Giữ nguyên

- 73 mã bài học, kể cả 4 bài làm quen, và thứ tự của chúng. Bảy bài mới xen sau hsk2-17.
- 827 mã từ cũ, cùng cách đọc, âm Hán Việt, nghĩa và từ loại. Thẻ chuyển nào đổi câu mẫu thì câu cũ vẫn nằm trong phần ôn của bài cũ.
- Phần luyện viết và phần thi thử: không sửa mã. Bài mới dùng phần luyện viết sẵn có. `js/mock-bank.js` chỉ được sinh lại bằng công cụ vì giáo trình đổi, `js/mock.js` không đổi. Lịch 100 chữ viết của Codex chưa làm ở đây.
- `tools/qa-hsk3` không sửa.

Số phiên giữ lại trên máy tăng từ 480 lên 520 vì có thêm bài.

Người học đang dùng trang sẽ thấy:

- Ai học lần lượt, vừa xong hsk2-17 hoặc xong hết mọi bài, thì được đề xuất hsk2-18. Các mốc khác giữ nguyên đề xuất cũ.
- Ai đang ở HSK 3 thì học tiếp HSK 3.
- Tiến độ HSK 2 đổi mẫu số từ 17 thành 24, trang có lời giải thích bảy bài này là bài bổ sung.
- Thẻ đang học dở của từ đã chuyển hiện câu mẫu mới. Từ, vị trí và kết quả không đổi.

## Kiểm thử đã chạy

| Bộ | Kết quả |
|---|---|
| Kiểm thử tự động của dự án | 241/241 |
| Trình duyệt Chromium, bản thường và bản đóng gói | 95/95 mỗi bản |
| Nghe, nói, thu âm trên Chromium | 15/15 |
| Hồi quy trên Chromium, Firefox, WebKitGTK | 30/30 mỗi trình duyệt |
| Đề cũ của d87b444, 69fdc19 và 50f9bb9, mở bằng nội dung của chặng 3 | 300/300 mỗi bản, đúng câu, đáp án và điểm |
| Đề rút gọn từ ba bản d87b444, 69fdc19, dd17711, 1.000 seed mỗi cấp mỗi bản | 9.000/9.000 |
| Học dở ở đủ 21 bài có từ chuyển đi, tạo bằng 50f9bb9 rồi mở bằng bản này: thẻ, kiểm tra, nghe chép, viết | 84 màn, không mất khóa nào. 81 màn hiện y nguyên, 3 màn chỉ khác câu mẫu của thẻ đã chuyển |
| Ghi chú, yêu thích, đề thi đang làm và đã nộp tạo bằng 50f9bb9 | không mất, không đổi |
| QA Codex 8e2578c, `--stage 3` trên Chromium | QUOTA 18/18 với mốc d87b444 và 50f9bb9. UNIT và B còn báo lỗi, xem dưới |

Bộ nghe nói, ba trình duyệt, đề cũ, dữ liệu học dở và QA Codex chạy trước lần sửa cuối, là đổi một câu thoại ở bài 22. Kiểm thử tự động và bộ Chromium 95 ca đã chạy lại sau lần sửa đó.

### Lỗi bộ QA Codex còn báo

Không sửa `tools/qa-hsk3`. Hai loại lỗi dưới đây theo tôi là do bộ kiểm chưa cập nhật cho chặng 3:

| Báo lỗi | Bằng chứng |
|---|---|
| UNIT, `card-moved`: 30 lỗi với mốc 50f9bb9, 91 lỗi với mốc d87b444 | Bộ này chỉ đọc `moves-2.tsv` khi chạy `--stage 2`. So từng lỗi: 30 lỗi trùng khớp 30 thẻ trong `moves-3.tsv`, 61 lỗi còn lại của mốc d87b444 là 61 thẻ của chặng 2. Không có lỗi nào ngoài hai bảng |
| B, `form`: mục 62, câu 妹妹比我小三岁 | Quy tắc chỉ nhận 得多, 多了, 一点儿. Tên mục trong đề cương là “数量补语/程度补语”, nên 小三岁 (kém ba tuổi) đúng mục. Bảng `ngu-phap78.tsv` của Codex cũng lấy 他比我大两岁 làm mẫu cho mục 62 |

Bước kiểm nội dung chặng 3 (`stages.js`) không báo lỗi.

Chưa chạy được: nhóm QUOTA trên Firefox và WebKit, vì máy này không có hai trình duyệt đó theo dạng Playwright.

## Nội dung và âm thanh: ai đã soát

- Bài do Claude soạn và chính Claude đọc lại trọn từng bài. Chưa có lượt soát độc lập, chưa có giáo viên hay người bản ngữ nào đọc.
- Thêm 510 file âm thanh: 63 từ và 447 câu. 41 từ dùng bản thu người thật của Audio-CMN. 22 từ và mọi câu là giọng máy.
- Đã kiểm: đủ file, giải mã được, không cắt cụt, và cho máy nhận dạng nghe lại. Có 16 file máy nghe lại lệch chữ. Phần lớn chỉ là chữ đồng âm (的, 得, 地). Hai file có 问问 đọc chưa rõ đã được đổi giọng, sau đó máy nghe đúng. Còn năm câu nên có người nghe: 在家上网没意思。 我游了一个小时泳。 回啊！我每年都回去。 饭快做好了。 李华，我手疼，今天不能跟你们打篮球了。
- Chưa có người nghe, nên chưa thể coi là đã kiểm định phát âm.
- Đáp án xếp câu của bảy bài được ghi tay ở `tests/fixtures/viet-hsk2.json`. Ranh giới nhận và không nhận do Claude chọn.
- Chưa thử trên điện thoại thật và Safari thật.

## Đề nghị Codex kiểm

1. Đọc độc lập bảy bài mới, 22 mục ngữ pháp thêm vào bài cũ và hai từ bù. Xuất ra để đọc: `node tools/dump-lessons.js <thư mục>`.
2. Hướng 来, 去 ở bài 19, 20, 21: mỗi câu có đủ chỗ đứng của người nói hay chưa.
3. Đáp án xếp câu trong `tests/fixtures/viet-hsk2.json`.
4. Nâng dữ liệu người học từ 50f9bb9 lên nhánh này, nhất là phiên đang dở ở 21 bài có từ chuyển đi.
5. Nghe năm câu nêu trên và nghe mẫu các câu còn lại.
6. Chạy nhóm QUOTA trên Firefox và WebKit.
