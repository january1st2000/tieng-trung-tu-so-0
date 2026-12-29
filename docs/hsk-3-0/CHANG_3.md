# Chặng 3: đủ HSK 2 theo chuẩn HSK 3.0

Nhánh `claude/hsk-3-0-chang-3`, tách từ `main` 50f9bb9 sau khi gộp PR 10. Soạn ngày 26/12/2026, rà soát lại ngày 29/12/2026. Chờ Codex nghiệm thu, chưa đưa lên trang.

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

Chạy lại ngày 29/12/2026 trên commit 6852920, trừ dòng ghi khác. Các commit sau đó chỉ thêm tài liệu và bảng kế hoạch chặng 4.

| Bộ | Kết quả |
|---|---|
| Kiểm thử tự động của dự án | 242/242 |
| Trình duyệt Chromium, bản thường và bản đóng gói | 95/95 mỗi bản |
| Nghe, nói, thu âm trên Chromium | 15/15 |
| Hồi quy trên Chromium và Firefox | 30/30 mỗi trình duyệt |
| Hồi quy trên WebKitGTK | 29/30, ca ghi âm “3.2” lúc đạt lúc trượt, xem dưới |
| Đề cũ của 50f9bb9 | 300/300, đúng câu, đáp án và điểm |
| Đề cũ của d87b444 và 69fdc19; 9.000 đề rút gọn từ ba bản cũ | đạt hết ở c51931f. Không chạy lại, vì sinh lại `js/mock-bank.js` ra đúng file cũ |
| QA Codex 98fa667, `--stage 3`, mốc 50f9bb9, Chromium | UNIT 269/269, B 5/5, QUOTA 18/18 |

Hai loại lỗi mà bộ QA trước (8e2578c) báo đã hết. Codex sửa bộ kiểm, trang không đổi gì cho hai lỗi đó.

**Ca ghi âm trên WebKitGTK.** Chạy riêng ca này tám lượt trên mỗi bản: c51931f trượt 2, bản này trượt 3. Đo thêm thì micro giả luôn phát đủ tiếng, nhưng đôi khi bản ghi nhận về bị câm hoặc không giải mã được. Trang báo “chưa phân tích được” và không tính điểm. Chưa rõ nguyên nhân, và chưa thử trên Safari thật.

Chưa chạy được: nhóm QUOTA trên Firefox và WebKit, vì máy này không có hai trình duyệt đó theo dạng Playwright.

## Tiến độ học cũ ở 21 bài có thẻ chuyển đi

Dữ liệu tạo bằng bản đang chạy 50f9bb9 rồi mở bằng nhánh này.

| Phép thử | Kết quả |
|---|---|
| Mở lại phiên dở: thẻ, kiểm tra, nghe chép, viết | 84 màn, không mất khóa nào. 83 màn y nguyên, 1 màn chỉ khác câu mẫu của thẻ 拿 đã chuyển. Lượt chạy trước có 3 màn như vậy, tùy thẻ nào đang mở |
| Học tiếp 105 phiên dở (5 phần mỗi bài) tới hết, một lượt bằng bản cũ, một lượt bằng bản này, bấm giống hệt nhau | Kết quả từng phần, lịch ôn, bài đã xong và điểm kiểm tra trùng nhau. Chỉ khác là có thêm thẻ 病人 và 名单, hai từ bù của chặng 3 |
| Sao lưu, nhập thay, nhập gộp hai lần, hoàn tác | 42 phiên, lịch ôn, điểm, ghi chú, yêu thích còn nguyên. Đã thành kiểm thử cố định trong `tests/preserve.test.js`. Cố ý bỏ một phiên thì kiểm thử trượt |

### Lỗi lưu trữ có từ trước, chưa sửa ở đây

Codex tìm ra một nhóm lỗi lưu trữ và sửa ở nhánh `feature/hsk3-data-safety` (61faa15). Tôi tự tái hiện được bốn tình huống. Lỗi không do chặng 3: tám ca kiểm thử của Codex trượt cả trên nhánh này lẫn trên 50f9bb9 đang chạy.

- Hai tab ghi xen vào nhau thì mất phần của một tab.
- Tải bản sao lưu ở tab này ngay khi tab kia vừa ghi thì file thiếu phần mới.
- Bản hoàn tác bị hỏng một mục vẫn được nhận, làm mất mục đó.
- Bản sao lưu chỉ có cài đặt thì không nhập lại được.

Ghép thử 61faa15 vào nhánh này trên máy: không đụng dòng nào, 250/250 kiểm thử đạt, bốn tình huống trên giữ được dữ liệu, 105 phiên học dở cho kết quả như cũ. Chưa ghép vào PR, chờ chủ dự án quyết.

## Nội dung và âm thanh: ai đã soát

- Đọc lại trọn bảy bài ngày 29/12, sửa ba chỗ. Bài 19: câu 做好了饭 và 买好了票 bị ghi là sai trong khi người Trung vẫn nói được, đã thay bằng câu sai thật. Bài 19: 上 trong 椅子上坐着 và 床上坐着 ghi thanh 4, đã sửa thành thanh nhẹ. Bài 23: câu mẫu của 那么 lấy hôm nay làm mốc, trái với lời giảng, đã đổi thành 今天没有昨天那么热。
- Bài do Claude soạn và chính Claude đọc lại trọn từng bài. Chưa có lượt soát độc lập, chưa có giáo viên hay người bản ngữ nào đọc.
- Thêm 510 file âm thanh: 63 từ và 447 câu. 41 từ dùng bản thu người thật của Audio-CMN. 22 từ và mọi câu là giọng máy.
- Đã kiểm: đủ file, giải mã được, không cắt cụt, và cho máy nhận dạng nghe lại.
- **Sáu câu đã đổi giọng ngày 29/12.** 在家上网没意思。(35407039), 但我可以上网看你们打球，这样也很有意思。 và 两包牛奶多少钱？ có khoảng lặng chen vào giữa từ. Báo cáo trước chỉ ghi câu đầu là “lệch chữ đồng âm” là chưa đủ: file đó hỏng thật. Ba câu có 李华, 阮明, 五楼 thì máy nghe ra chữ khác. Sau khi đổi, máy nghe đúng cả sáu câu, riêng 在家 vẫn ra chữ đồng âm 再加.
- `tools/check-pauses.py` là công cụ mới, tìm khoảng lặng giữa một từ. Chạy trên câu mới của chặng 3: không còn chỗ nào.
- Chạy cùng công cụ trên 2.685 câu cũ đang ở trên trang: 24 câu bị nghi, 22 câu không đo được. Chưa sửa, vì nằm ngoài chặng 3. Danh sách ở cuối file.
- Ngoài sáu câu trên, còn ba câu nên có người nghe: 我游了一个小时泳。 (bài 22), 回啊！我每年都回去。 (bài 23), 饭快做好了。 (bài 24).
- Chưa có người nghe, nên chưa thể coi là đã kiểm định phát âm.
- Đáp án xếp câu của bảy bài được ghi tay ở `tests/fixtures/viet-hsk2.json`. Ranh giới nhận và không nhận do Claude chọn.
- Chưa thử trên điện thoại thật và Safari thật.

## Đề nghị Codex kiểm

1. Đọc độc lập bảy bài mới, 22 mục ngữ pháp thêm vào bài cũ và hai từ bù. Xuất ra để đọc: `node tools/dump-lessons.js <thư mục>`.
2. Hướng 来, 去 ở bài 19, 20, 21: mỗi câu có đủ chỗ đứng của người nói hay chưa.
3. Đáp án xếp câu trong `tests/fixtures/viet-hsk2.json`.
4. Nâng dữ liệu người học từ 50f9bb9 lên nhánh này, nhất là phiên đang dở ở 21 bài có từ chuyển đi.
5. Nghe sáu câu đã đổi giọng, ba câu còn ngờ, và nghe mẫu các câu còn lại.
6. Chạy nhóm QUOTA trên Firefox và WebKit.

## 24 câu cũ nghi bị ngắt giữa từ

Máy đo, chưa có người nghe. Khoảng lặng ngắn (dưới 0,15 giây) có thể là chỗ khép môi tự nhiên.

| File | Câu | Từ | Lặng (giây) |
|---|---|---|---|
| 1254c9b4 | 经理请客户吃晚饭。 | 客户 | 0,21 |
| 8ee2f8ca | 第二个很干净，价格跟第一个一样。 | 第一 | 0,21 |
| b56e4100 | 明天早一点儿起床吧！ | 一点儿 | 0,20 |
| e07b1c29 | 请给我看一下您的护照。 | 一下 | 0,19 |
| 4fe429aa | 我想吃米饭和中国菜。 | 米饭 | 0,19 |
| 169769c3 | 坐公共汽车不如坐地铁。 | 不如 | 0,18 |
| 23f65cc1 | 我每天练习说句子，晚上复习新词语。 | 练习 | 0,18 |
| c06ecb58 | 不太远，坐地铁二十分钟。你呢？ | 地铁 | 0,18 |
| 91deac17 | 我们需要跟经理开会，今天或者明天都可以。 | 明天 | 0,16 |
| 00edadca | 我们在上午十点休息。 | 上午 | 0,16 |
| 0fadc8ab | 今天上午我工作，下午不工作。 | 上午 | 0,15 |
| 6a4444f6 | 来一斤羊肉和两杯啤酒。 | 羊肉 | 0,15 |
| 7d0325e8 | 我非常喜欢吃西瓜。 | 喜欢 | 0,14 |
| 4f16a7ed | 经理，我感冒了，明天可以请假吗？ | 可以 | 0,13 |
| a3955353 | 我每天练习二十分钟。 | 练习 | 0,12 |
| ca61397d | 没问题，别忘记带钥匙。 | 忘记 | 0,12 |
| 7601734e | 旧电脑不如新电脑快。 | 不如 | 0,12 |
| 00e887cf | 我每天上网看新闻。 | 上网 | 0,12 |
| 02b06e1d | 他坐公共汽车去学校。 | 公共汽车 | 0,11 |
| 14b69a0c | 我饿了，我们去吃晚饭吧。 | 晚饭 | 0,11 |
| 32e0b8e0 | 现在十一点二十分。 | 十一 | 0,10 |
| 9ffc3f9f | 这件衣服多少钱？ | 衣服 | 0,10 |
| d19993eb | 多么有意思的聚会啊！ | 有意思 | 0,10 |
| c0244312 | 我吃了两碗米饭。 | 米饭 | 0,10 |
