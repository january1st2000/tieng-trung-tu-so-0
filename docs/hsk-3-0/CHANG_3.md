# Chặng 3: đủ HSK 2 theo chuẩn HSK 3.0

Nhánh `claude/hsk-3-0-chang-3`, tách từ `main` 50f9bb9 sau khi gộp PR 10. Soạn ngày 26/12/2026, rà soát lại ngày 29 và 30/12/2026. Chờ Codex nghiệm thu, chưa đưa lên trang.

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

Chạy ngày 30/12/2026 trên commit 4486be5, trừ dòng ghi khác. Commit sau đó chỉ thêm tài liệu. So với eefbc7a, đợt này không đổi dòng nào trong `js/`, chỉ đổi chín file âm thanh, công cụ, kiểm thử và tài liệu.

| Bộ | Kết quả |
|---|---|
| Kiểm thử tự động của dự án | 245/245 |
| Trình duyệt Chromium, bản thường và bản đóng gói | 95/95 mỗi bản |
| Nghe, nói, thu âm trên Chromium | 15/15 |
| Hồi quy trên Chromium và Firefox | 30/30 mỗi trình duyệt |
| Hồi quy trên WebKitGTK | 30/30, chạy trọn ba lượt đều đạt |
| Bấm mọi nút nghe trên Chromium, `tests/listen-buttons.js` | 9.197 nút, 0 nút hỏng, xem dưới |
| Giải mã toàn bộ file âm thanh | 4.255/4.255, không file nào câm |
| Đề cũ của 50f9bb9 | 300/300, đúng câu, đáp án và điểm, chạy ở 6852920 |
| Đề cũ của d87b444 và 69fdc19; 9.000 đề rút gọn từ ba bản cũ | đạt hết ở c51931f. Không chạy lại, vì `js/mock-bank.js` không đổi |
| QA Codex 98fa667, `--stage 3`, mốc 50f9bb9, Chromium | UNIT 272/272, B 5/5, QUOTA 18/18 |

### Ca ghi âm 3.2 trên WebKitGTK: lỗi của bộ thử, đã sửa

Trước đây ca này trượt khoảng một phần ba số lượt. Tôi dựng một trang trống, không có dòng mã nào của trang học, và vẫn tái hiện được.

| Micro giả | Lượt ghi hỏng |
|---|---|
| Im 0,4 giây rồi phát một tiếng, đúng như bộ thử cũ | 2/12, 19/20 và 3/24 ở ba lần đo |
| Có tín hiệu liên tục | 0/88 |

Khi hỏng, WebKitGTK trả về file rỗng (829 byte) hoặc file câm. Nguyên nhân là luồng micro giả đứt quãng. Micro thật gửi tín hiệu liên tục kể cả khi không ai nói. Tôi thêm một nền trống chạy suốt vào micro giả, dùng chung một bộ phát, và giữ nguyên mọi điều kiện chấm. Sau khi sửa: 12/12 khi chạy riêng, 3/3 khi chạy trọn bộ.

Trang không có lỗi ở chỗ này nên không sửa. Khi bản ghi hỏng, trang báo chưa phân tích được và không tính điểm. Chưa thử bằng micro thật trên WebKit, vì máy này không có micro, và chưa thử trên Safari thật.

### Mọi nút nghe

`npm run test:nghe` mở mọi màn, bấm từng nút nghe, đợi trình duyệt báo đang phát đúng file của nút đó. Bộ này đi qua trang chủ, bài học, bốn kỹ năng, năm dạng nghe chép, thẻ, bài kiểm tra, từ điển, cụm từ, luyện phát âm và phần Nghe của ba đề thi thử.

- 9.197 nút khác nhau, thêm 36.153 nút lặp lại cùng câu ở cùng loại màn chỉ đếm, không bấm lại. Không nút nào hỏng, không có lỗi trang.
- Thử làm mất một file và làm hỏng một file trong bản sao: bộ này báo lỗi ở mọi màn có dùng.
- Chưa đi qua: câu hỏi trong Xếp cấp và Ôn tập (dùng chung phần câu hỏi với bài kiểm tra), nút “Nghe mẫu rồi nghe bạn”, và bộ ghép âm. Chỉ chạy trên Chromium. Bộ này kiểm nút có phát đúng file, không đánh giá đọc hay hay dở.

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

Ghép thử 61faa15 vào nhánh này trên máy: không đụng dòng nào, 250/250 kiểm thử đạt, bốn tình huống trên giữ được dữ liệu, 105 phiên học dở cho kết quả như cũ. Chưa ghép vào PR. Ngày 30/12 chủ dự án yêu cầu không sửa bộ lưu dữ liệu trong PR này, nên các lỗi trên vẫn còn cho tới khi nhánh đó được gộp riêng.

## Nội dung và âm thanh: ai đã soát

- Đọc lại trọn bảy bài ngày 29/12, sửa ba chỗ. Bài 19: câu 做好了饭 và 买好了票 bị ghi là sai trong khi người Trung vẫn nói được, đã thay bằng câu sai thật. Bài 19: 上 trong 椅子上坐着 và 床上坐着 ghi thanh 4, đã sửa thành thanh nhẹ. Bài 23: câu mẫu của 那么 lấy hôm nay làm mốc, trái với lời giảng, đã đổi thành 今天没有昨天那么热。
- Bài do Claude soạn và chính Claude đọc lại trọn từng bài. Chưa có lượt soát độc lập, chưa có giáo viên hay người bản ngữ nào đọc.
- Thêm 510 file âm thanh: 63 từ và 447 câu. 41 từ dùng bản thu người thật của Audio-CMN. 22 từ và mọi câu là giọng máy.
- Đã kiểm: đủ file, giải mã được, không cắt cụt, và cho máy nhận dạng nghe lại.
- **35407039.mp3 và fe7a7d20.mp3 đã đổi giọng lần nữa ngày 30/12.** Bản ngày 29/12 vẫn hỏng, kết luận “không còn chỗ ngắt” khi đó là sai. Giữa 上 và 网, tiếng tụt 24 dB ở file đầu và 40 dB ở file sau, trong khi bản thu người thật của 上网 tụt khoảng 6 dB. Công cụ dò bỏ sót vì hai lý do: chỗ đứt ngắn hơn 0,1 giây, và nó tách nhầm shàngwǎng thành ba tiếng. Cả hai lỗi của công cụ đã sửa.
- Đã thử 100 giọng cho mỗi câu, rồi soi sóng âm và cao độ của các bản tốt nhất. Bản mới tụt 12 dB và 17 dB, cao độ liền từ 上 sang 网. Máy nghe đúng cả câu, riêng 在家 vẫn ra chữ đồng âm 再加.
- Bảy câu mới khác của chặng 3 cũng tụt từ 26 đến 50 dB giữa từ và đã đổi giọng: 8eaba420, 86b12b9b, 40d90409, aa07bccd, 8a1dd2a6, 131da78d, 2a52af39. Quét lại đủ 447 câu mới: không còn chỗ nào bị nghi.
- Bốn câu đổi giọng ngày 29/12 và giữ nguyên: 两包牛奶多少钱？ và ba câu có 李华, 阮明, 五楼.
- `tools/check-pauses.py` chỉ là máy đo. Ở 151 chỗ tương tự trong từ do người thật đọc, 17 chỗ cũng tụt từ 20 dB, nên công cụ ghi loại này là “nghi”, không ghi là lỗi.
- Quét 2.685 câu cũ đang ở trên trang: 23 câu ngắt rõ, 85 câu nghi, 22 câu không đo được. Chưa sửa, vì nằm ngoài chặng 3. Danh sách ở cuối file.
- Câu nên có người nghe trước: chín câu vừa đổi giọng, bốn câu đổi ngày 29/12, và 我游了一个小时泳。 (bài 22), 回啊！我每年都回去。 (bài 23), 饭快做好了。 (bài 24).
- Chưa có người nghe, nên chưa thể coi là đã kiểm định phát âm.
- Đáp án xếp câu của bảy bài được ghi tay ở `tests/fixtures/viet-hsk2.json`. Ranh giới nhận và không nhận do Claude chọn.
- Chưa thử trên điện thoại thật và Safari thật.

## Đề nghị Codex kiểm

1. Đọc độc lập bảy bài mới, 22 mục ngữ pháp thêm vào bài cũ và hai từ bù. Xuất ra để đọc: `node tools/dump-lessons.js <thư mục>`.
2. Hướng 来, 去 ở bài 19, 20, 21: mỗi câu có đủ chỗ đứng của người nói hay chưa.
3. Đáp án xếp câu trong `tests/fixtures/viet-hsk2.json`.
4. Nâng dữ liệu người học từ 50f9bb9 lên nhánh này, nhất là phiên đang dở ở 21 bài có từ chuyển đi.
5. Nghe các câu nêu ở mục âm thanh, và nghe mẫu các câu còn lại.
6. Chạy nhóm QUOTA trên Firefox và WebKit.

## Câu cũ nghi bị ngắt giữa từ

Máy đo ngày 30/12, chưa có người nghe. Bảng này thay bảng 24 câu của ngày 29/12.

### 23 câu có khoảng lặng giữa từ

| File | Câu | Từ | Lặng (giây) |
|---|---|---|---|
| 1254c9b4 | 经理请客户吃晚饭。 | 客户 | 0,21 |
| 8ee2f8ca | 第二个很干净，价格跟第一个一样。 | 第一 | 0,21 |
| b56e4100 | 明天早一点儿起床吧！ | 一点儿 | 0,20 |
| 4fe429aa | 我想吃米饭和中国菜。 | 米饭 | 0,19 |
| e07b1c29 | 请给我看一下您的护照。 | 一下 | 0,19 |
| c06ecb58 | 不太远，坐地铁二十分钟。你呢？ | 地铁 | 0,18 |
| 23f65cc1 | 我每天练习说句子，晚上复习新词语。 | 练习 | 0,18 |
| 169769c3 | 坐公共汽车不如坐地铁。 | 不如 | 0,18 |
| 00edadca | 我们在上午十点休息。 | 上午 | 0,16 |
| 0fadc8ab | 今天上午我工作，下午不工作。 | 上午 | 0,15 |
| 6a4444f6 | 来一斤羊肉和两杯啤酒。 | 羊肉 | 0,15 |
| ad5125b8 | 从星期一到星期六 | 星期一 | 0,14 |
| 54cb6427 | 喂，你好！李华在家吗？ | 李华 | 0,14 |
| 7d0325e8 | 我非常喜欢吃西瓜。 | 喜欢 | 0,14 |
| 4f16a7ed | 经理，我感冒了，明天可以请假吗？ | 可以 | 0,13 |
| 7601734e | 旧电脑不如新电脑快。 | 不如 | 0,12 |
| a3955353 | 我每天练习二十分钟。 | 练习 | 0,12 |
| 00e887cf | 我每天上网看新闻。 | 上网 | 0,12 |
| 14b69a0c | 我饿了，我们去吃晚饭吧。 | 晚饭 | 0,11 |
| 32e0b8e0 | 现在十一点二十分。 | 十一 | 0,10 |
| 9ffc3f9f | 这件衣服多少钱？ | 衣服 | 0,10 |
| d19993eb | 多么有意思的聚会啊！ | 有意思 | 0,10 |
| c0244312 | 我吃了两碗米饭。 | 米饭 | 0,10 |

### 85 câu nghi, tiếng tụt sâu giữa từ

| File | Câu | Từ | Tụt (dB) |
|---|---|---|---|
| 233aaae5 | 我们早上八点上课，中午十二点下课。 | 十二 | 42 |
| 92248e6a | 学校星期六有中国文化表演，你去吗？ | 星期六 | 41 |
| 91df3d6f | 走吧，我们去饭馆吃晚饭。请帮我关一下灯！ | 饭馆 | 40 |
| 1137524f | 饭馆在哪里？在这边吗？ | 饭馆 | 40 |
| e5d4a45c | 这个宾馆不如那个干净。 | 不如 | 39 |
| 49a41c46 | 太好了！星期六我们一起去游泳吧！ | 星期六 | 39 |
| a43ed0ca | 休息，从十二点到一点。 | 十二 | 39 |
| c735edb9 | 奶茶十五块钱一杯。 | 十五 | 38 |
| 150c8309 | 没有，我下午去医院。 | 下午 | 37 |
| 9daddbd7 | 一年有十二个月。 | 十二 | 37 |
| 8100c92f | 我是去年毕业的。 | 去年 | 37 |
| 2887e5ed | 弟弟喜欢打篮球。 | 打篮球 | 36 |
| 3d720751 | 孩子不应该吃太多糖，所以蛋糕不太甜。 | 蛋糕 | 36 |
| 78a148b3 | 现在下午三点十分。 | 下午 | 35 |
| ab1b0875 | 你的猫多么可爱啊！ | 可爱 | 35 |
| ab0fc2b5 | 这种药作用很大。 | 作用 | 35 |
| f5856685 | 今天是十二月二号。 | 十二 | 34 |
| cfe8dab2 | 生日蛋糕很大。 | 蛋糕 | 34 |
| 18625b6f | 他的女儿很漂亮。 | 女儿 | 34 |
| b339e319 | 我从十二点到一点休息。 | 十二 | 33 |
| b0b12ef7 | 晚安！ | 晚安！ | 33 |
| e5d4a45c | 这个宾馆不如那个干净。 | 宾馆 | 32 |
| 67eae6a2 | 今天下午下雨吗？ | 下午 | 31 |
| 080361d0 | 他每天从九点到十一点看书。 | 十一 | 31 |
| abaf8c70 | 这个孩子多么可爱啊！ | 可爱 | 30 |
| bff27210 | 我希望星期六不下雨。 | 星期六 | 30 |
| eb20db56 | 今天办公室的空调坏了。 | 办公室 | 30 |
| 1e9807d9 | 办公室里面没有人。 | 办公室 | 30 |
| dc4c6bc6 | 今天是女儿的生日，我做了一个蛋糕。 | 女儿 | 30 |
| ac598325 | 在前面，经理办公室的旁边。 | 办公室 | 29 |
| edd6bb1c | 今年六月我毕业。 | 毕业 | 29 |
| 7dee5921 | 然后我查字典，看词语的意思。 | 词语 | 29 |
| d0faac66 | 公司要举行新年聚会，你愿意表演节目吗？ | 表演 | 29 |
| 9c0b750c | 天气越来越热了。 | 越来越 | 28 |
| 1c8291ed | 欢迎你！你的桌子在经理旁边。 | 经理 | 28 |
| d4fe19bc | 这个蛋糕甜不甜？ | 蛋糕 | 28 |
| fc744256 | 我一边上网一边听音乐。 | 上网 | 27 |
| 71a7640e | 休息，从十二点到两点。 | 十二 | 27 |
| af4532a7 | 我们办公室来了一位新同事。 | 办公室 | 27 |
| b1550b66 | 我女儿六岁了，很多事情都自己做。 | 女儿 | 27 |
| 242f83af | 老师让我们写作业。 | 我们 | 27 |
| 6584dc29 | 饭馆在公园西边。 | 饭馆 | 26 |
| 7eacd80d | 明天中午十二点见！ | 十二 | 26 |
| e4c9a281 | 中午我和同学去饭馆吃面条。 | 饭馆 | 26 |
| 403224ae | 我女儿是学生。 | 女儿 | 25 |
| 884de73a | 好！什么电影？ | 什么 | 25 |
| 1d8c96e8 | 太好了！我也想走路上班。 | 走路 | 25 |
| e5550829 | 你打篮球打得很好！ | 打篮球 | 25 |
| 8252c398 | 这个办公室又小又热。 | 办公室 | 25 |
| d74d8f2c | 他们的女儿今年五岁。 | 女儿 | 24 |
| 4ca932b9 | 蛋糕上面有新鲜的葡萄和香蕉。 | 蛋糕 | 24 |
| a06a0711 | 校长在办公室里。 | 办公室 | 24 |
| 67f097f3 | 去年我去看了熊猫，熊猫又胖又可爱。 | 可爱 | 24 |
| 978006a8 | 恭喜你的饭馆开业！ | 饭馆 | 24 |
| f9c324ff | 我考得很差，很难过。 | 难过 | 24 |
| 0816c8e5 | 这个蛋糕越吃越好吃。 | 蛋糕 | 24 |
| f51917cb | 好！你喜欢看什么电影？ | 什么 | 24 |
| d80dc8c4 | 我也是。办公室的空调又坏了。 | 办公室 | 24 |
| a75a599e | 老师的女儿三岁。 | 女儿 | 23 |
| e2a8b06e | 他生病了，不能去打篮球。 | 打篮球 | 23 |
| cd9fe948 | 我女儿上三年级。 | 女儿 | 23 |
| 3165d527 | 她有一个很漂亮的女儿。 | 女儿 | 23 |
| f348a9fd | 宾馆离火车站很近。 | 宾馆 | 23 |
| 78cb9c9d | 别难过。老师生气了吗？ | 难过 | 23 |
| 6ab0fca5 | 蛋糕被弟弟吃了。 | 蛋糕 | 23 |
| f12c4eba | 办公室在十层。 | 办公室 | 23 |
| 83ff9500 | 都在。我家的两只猫也在，它们在椅子下。 | 它们 | 22 |
| f908c2fd | 我可以看一下菜单吗？ | 可以 | 22 |
| 8c8737e0 | 经理在办公室吗？ | 办公室 | 22 |
| 78585585 | 她对小朋友很好。 | 小朋友 | 22 |
| 0f8bdde3 | 太好了！去安静的地方吧，办公室太吵了。 | 办公室 | 22 |
| 609b5fe0 | 除了工作，我们也经常说自己的爱好。 | 除了 | 22 |
| 65558280 | 你在饭馆等了我一个小时，我觉得很不好意思。 | 饭馆 | 22 |
| 083e6c9e | 今天冷死了。 | 死了 | 21 |
| 597277ce | 别难过，还有机会。 | 难过， | 21 |
| 35e744ba | 小王是她的男朋友。 | 男朋友 | 21 |
| d9bd9b53 | 这个星期我每天加班，累死了！ | 死了！ | 21 |
| 42d91a61 | 我走路去超市。 | 走路 | 21 |
| 357ee9cd | 这个宾馆很漂亮，但是很远。 | 宾馆 | 21 |
| 3a461490 | 看新闻，写电子邮件。你呢？ | 电子邮件 | 21 |
| 0df67853 | 好，两点电影院见！ | 电影院 | 21 |
| 759a71d1 | 不客气。多亏你，我们的合作才这么顺利。 | 这么 | 20 |
| 3db6429e | 学校后面有一个饭馆，你想去吗？ | 饭馆， | 20 |
| 662857cd | 宾馆的房间很大。 | 宾馆 | 20 |
| 96f5ecd6 | 这个宾馆很干净。 | 宾馆 | 20 |
