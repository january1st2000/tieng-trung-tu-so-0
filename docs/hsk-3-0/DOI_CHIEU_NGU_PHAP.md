# Đối chiếu ngữ pháp với đề cương HSK 3.0, cấp 1 đến 3

File này do `tools/build-grammar.js` sinh ra từ bảng ghi tay `tools/hsk3/grammar.tsv`. Muốn sửa thì sửa bảng ghi tay rồi chạy lại.

Danh sách 244 mục (70, 78, 96) đã so bằng mắt với file gốc ngày 25/12/2026. Cột Nội dung chỉ chép chữ của file gốc (trang in 383 đến 391): tên phần, dấu hai chấm, rồi nội dung. Số nhỏ ghi cạnh chữ (了2, 呢3) là số nghĩa của đề cương. Mọi nhận xét của dự án nằm ở cột Ghi chú.

Hai chỗ cần biết khi đọc file gốc. HSK 1 mục 63: trang in 385 gọi 了2 là 动态助词, trong khi trang in 383 xếp 了2 vào 语气助词. Bảng giữ nguyên chữ của từng trang. HSK 3 mục 6: bản chép cộng đồng thừa 打开 và 看见, file gốc không có.

Tình trạng do AI đọc từng phần giảng và từng câu rồi ghi. Chưa có giáo viên xem lại. Đề cương đánh số các cách dùng của cùng một chữ (呢1, 呢2, 呢3) mà không kèm ví dụ, nên các mục đó xét theo cách hiểu thông thường.

- **Đã giảng**: mọi phần của mục có lời giảng và câu mẫu, ở đúng cấp hoặc sớm hơn.
- **Giảng muộn**: đủ lời giảng, nhưng ít nhất một phần nằm ở cấp cao hơn đề cương.
- **Giảng chưa đủ**: có lời giảng cho một phần. Ghi chú nói rõ còn thiếu gì.
- **Mới gặp**: có câu mẫu, chưa có lời giảng.
- **Chưa có**: không có lời giảng lẫn câu mẫu.

Lời giảng là phần giảng ngữ pháp, bảng phân biệt, hoặc thẻ từ khi mục chỉ là danh sách từ. Công cụ kiểm từng dòng: chỗ giảng và câu mẫu có thật, cấp của chỗ giảng khớp với tình trạng, từng từ của mục danh sách từ có thẻ hoặc phần giảng được dẫn. Mục ghi thành công thức (có dấu +) mà có bài tập thì cả câu mẫu lẫn đáp án phải đủ từng thành phần của công thức. Với mục “Chưa có”, công cụ tìm lại mẫu câu trong mọi câu của 95 bài giao tiếp và phải không thấy.

| Cấp | Số mục | Đã giảng | Giảng muộn | Mới gặp | Giảng chưa đủ | Chưa có |
| --- | --- | --- | --- | --- | --- | --- |
| HSK 1 | 70 | 70 | 0 | 0 | 0 | 0 |
| HSK 2 | 78 | 78 | 0 | 0 | 0 | 0 |
| HSK 3 | 96 | 96 | 0 | 0 | 0 | 0 |
| Cộng | 244 | 244 | 0 | 0 | 0 | 0 |

Cột Bài tập ghi đáp án đúng của câu luyện có luyện chính mục đó, do người ghi bảng chọn cho từng mục. Phần giảng có câu luyện nhưng câu ấy luyện điểm khác thì ghi “Chưa có bài tập riêng”. Mục gồm nhiều từ có thể mới luyện một vài từ. Bài tập không được nằm ở cấp cao hơn mục, trừ mục có chỗ giảng ở cấp cao hơn. “Câu hỏi về từ” nghĩa là chỉ có câu hỏi nghĩa và mặt chữ của thẻ.

## HSK 1

| Mục | Nội dung | Tình trạng | Giảng ở | Câu mẫu | Bài tập | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 小—、第— | Đã giảng | bai-17: phần giảng “Thứ hai, thứ ba: 第 + số”<br>bai-18: phần giảng “Gọi thân mật: 小 + họ” | bai-17: 这是第二课。 | bai-17: 第四个字怎么读？<br>bai-18: 小王是她的男朋友。 |  |
| 2 | —们、—边 | Đã giảng | bai-12: phần giảng “Nhiều người: 们”<br>bai-14: phần giảng “Thêm 边 để chỉ phía”<br>bai-18: phần giảng “Họ, chúng nó: 他们, 她们, 它们”<br>bai-18: thẻ 们 “(chỉ nhiều người)”<br>bai-14: thẻ 边 “bên, phía” | bai-14: 他在里边看电视。 | bai-12: 他们不是中国人。<br>bai-14: 外边很冷。 | 边 với phương hướng (南边) học ở hsk3-21 |
| 3 | 方位名词：上、下、里、外、前、后 | Đã giảng | bai-14: phần giảng “Trên bàn, dưới ghế: 上, 下, 里, 外, 前, 后”<br>bai-11: thẻ 里 “trong”<br>bai-14: thẻ 外 “ngoài”<br>bai-14: thẻ 前 “trước”<br>bai-14: thẻ 后 “sau” | bai-14: 学校前有商店，学校后有医院。 | bai-14: 猫在椅子下。 | Dạng có 面 (上面, 前面) ở hsk2-14 và hsk2-18 |
| 4 | 能愿动词：会、能 | Đã giảng | bai-3: phần giảng “Nói “không” với 不”<br>bai-19: phần giảng “Biết làm và làm được: 会, 能”<br>bai-3: thẻ 会 “biết (làm gì đó nhờ học); sẽ”<br>bai-10: thẻ 能 “có khả năng, làm được” | bai-19: 今天太忙了，我不能去看电影。 | bai-19: 我今天不能去上班。 | Câu luyện dùng 不能. 会 có ở câu mẫu và chỗ hay sai |
| 5 | 能愿动词：想、要 | Đã giảng | bai-7: phần giảng “Muốn: 想 và 要” | bai-7: 我想吃苹果。 | bai-7: 妈妈不想吃米饭。 |  |
| 6 | 能愿动词：可以 | Đã giảng | bai-16: phần giảng “Xin phép và cho phép: 可以”<br>bai-16: thẻ 可以 “được phép, có thể” | bai-16: 你可以穿我的衣服。 | bai-16: 我可以看这本书吗？ |  |
| 7 | 离合词：看病、睡觉、说话、上课、下课、上班、下班、生病 | Đã giảng | bai-22: phần giảng “Từ tách đôi được: 睡觉, 上班, 生病” | bai-22: 我昨天上了十个小时班。 | bai-22: 昨天我上了两个小时课。 | Câu luyện dùng 上课 tách đôi |
| 8 | 疑问代词：多、多少、几、哪、哪儿、哪里、哪些、什么、谁、怎么、怎么样 | Đã giảng | bai-2: phần giảng “Nói tên với 叫, nói “là” với 是”<br>bai-4: phần giảng “Hỏi tuổi: 几岁 hay 多大”<br>bai-8: bảng “几 và 多少”<br>bai-9: phần giảng “Ở đâu, đi đâu”<br>bai-15: phần giảng “Những cái này, những cái nào: 些”<br>bai-3: thẻ 哪 “nào”<br>bai-11: thẻ 谁 “ai”<br>bai-9: thẻ 怎么 “thế nào, bằng cách nào; sao”<br>bai-10: thẻ 怎么样 “thế nào, ra sao”<br>bai-14: thẻ 哪里 “đâu có (đáp lời khen); ở đâu”<br>bai-15: thẻ 哪些 “những cái nào” | bai-15: 你喜欢哪些衣服？ | bai-15: 你想买哪些书？ | 多 hỏi độ dài, chiều cao (多长, 多高) giảng thêm ở hsk3-2 |
| 9 | 人称代词：我、你、您、他、她、我们、你们、他们、她们、它、它们、大家 | Đã giảng | bai-12: phần giảng “Nhiều người: 们”<br>bai-18: phần giảng “Họ, chúng nó: 他们, 她们, 它们”<br>bai-1: thẻ 您 “ông, bà, ngài (lịch sự)”<br>bai-18: thẻ 她们 “các cô ấy, các chị ấy (toàn nữ)”<br>bai-18: thẻ 它 “nó (con vật, đồ vật)”<br>bai-18: thẻ 它们 “chúng nó (vật, con vật)”<br>bai-18: thẻ 大家 “mọi người” | bai-18: 这些书很好，它们都是新的。 | bai-12: 他们不是中国人。<br>bai-18: 我家有两只猫，它们很小。 |  |
| 10 | 指示代词：这、那、这儿、那儿、这里、那里、这些、那些、有的、这个、那个、有些 | Đã giảng | bai-8: phần giảng “Lượng từ: từ dùng để đếm”<br>bai-9: phần giảng “Ở đâu, đi đâu”<br>bai-14: bảng “这里 và 这儿: hai cách nói cùng một chỗ”<br>bai-15: phần giảng “Những cái này, những cái nào: 些”<br>bai-15: phần giảng “Cái thì… cái thì…: 有的, 有些”<br>bai-8: thẻ 这 “này, đây”<br>bai-8: thẻ 那 “kia, đó; vậy thì”<br>bai-14: thẻ 这个 “cái này”<br>bai-14: thẻ 那个 “cái kia” | bai-15: 有的衣服贵，有的衣服便宜。 | bai-8: 这件衣服很贵。<br>bai-15: 有的人喝茶，有的人喝水。 |  |
| 11 | 一、二/两、三、四、五、六、七、八、九、零、十、百、半、千 | Đã giảng | bai-4: phần giảng “Ghép số từ 11 đến 99”<br>bai-4: thẻ 四 “bốn”<br>bai-4: thẻ 七 “bảy”<br>bai-4: thẻ 八 “tám”<br>bai-8: bảng “二 và 两”<br>bai-12: thẻ 零 “số 0”<br>bai-13: thẻ 半 “rưỡi, nửa”<br>bai-22: phần giảng “Số trăm, số nghìn: 百, 千” | bai-22: 我们学校有两千个学生。 | bai-4: 她四十岁。<br>bai-22: 三百零八 |  |
| 12 | 专用名量词：本、个、家、口、块、件、只、元 | Đã giảng | bai-8: phần giảng “Lượng từ: từ dùng để đếm”<br>bai-15: phần giảng “Đếm cửa hàng và con vật: 家, 只”<br>bai-15: bảng “块 và 元”<br>bai-5: thẻ 口 “miệng; người (đếm người trong nhà)”<br>bai-8: thẻ 块 “đồng, tệ (cách nói thường ngày)”<br>bai-8: thẻ 件 “cái, chiếc (đếm quần áo)”<br>bai-15: thẻ 元 “đồng, tệ (chữ viết)” | bai-15: 这里有三家书店。 | bai-8: 这件衣服很贵。<br>bai-15: 他家有三只狗。<br>bai-22: 这个手机一千五百块钱。 |  |
| 13 | 借用名量词：杯 | Đã giảng | bai-16: phần giảng “Đếm đồ uống: 杯” | bai-16: 我要一杯茶。 | bai-16: 我要一杯水和两杯茶。 | Thẻ 杯 ở hsk2-5 |
| 14 | 时量词：日、号、岁、点、分、年、天 | Đã giảng | bai-13: phần giảng “Đếm số ngày: 天”<br>bai-22: phần giảng “Đọc năm và ngày tháng đầy đủ”<br>bai-4: thẻ 岁 “tuổi”<br>bai-6: thẻ 点 “giờ (trên đồng hồ)”<br>bai-6: thẻ 分 “phút”<br>bai-6: thẻ 号 “ngày (trong tháng)”<br>bai-6: thẻ 年 “năm (mười hai tháng)”<br>bai-12: thẻ 日 “ngày (viết ngày tháng)” | bai-13: 我想休息两天。 | bai-4: 她八岁，不是九岁。<br>bai-13: 我想在北京住五天。 |  |
| 15 | 程度副词：非常、很、太、真、有（一）点儿 | Đã giảng | bai-10: phần giảng “Câu tả: 很 + tính từ”<br>bai-16: phần giảng “Hơi…: 有点儿”<br>bai-21: phần giảng “Khen, kêu lên: 真, 太…了”<br>bai-8: thẻ 太 “quá, lắm” | bai-21: 今天非常冷。 | bai-16: 今天的菜有点儿少。<br>bai-21: 雪真漂亮！ |  |
| 16 | 范围副词：都1 | Đã giảng | bai-3: thẻ 都 “đều”<br>bai-18: phần giảng “Ai cũng: 都” | bai-18: 大家都喜欢她。 | bai-18: 他们都不喝牛奶。 | Gặp lại ở hsk2-4 |
| 17 | 时间副词：在、正在 | Đã giảng | bai-11: phần giảng “Đang làm gì: 在”<br>bai-20: phần giảng “Ngay lúc này đang: 正在 … 呢” | bai-20: 我正在打电话。 | bai-11: 妈妈在买衣服。<br>bai-20: 他正在打电话呢。 |  |
| 18 | 频率副词：再1 | Đã giảng | bai-20: phần giảng “Lần nữa, lúc khác hãy: 再”<br>bai-20: thẻ 再 “rồi hãy; lại, nữa” | bai-20: 我明天再问老师。 | bai-20: 你明天再来吧。 |  |
| 19 | 关联副词：还1、也 | Đã giảng | bai-1: thẻ 也 “cũng”<br>bai-21: phần giảng “Kể thêm: … ， 还 …”<br>bai-20: thẻ 还 “còn, vẫn còn; thêm” | bai-20: 你还要什么？ | bai-21: 她有哥哥，还有妹妹。 | Phân biệt 还 và 也 ở hsk2-15 |
| 20 | 否定副词：不、没（有）、不要 | Đã giảng | bai-3: phần giảng “Nói “không” với 不”<br>bai-11: phần giảng “Hai chữ “không”: 没 và 不”<br>bai-20: phần giảng “Mời, khuyên, bảo đừng: 请, 吧, 不要”<br>bai-20: thẻ 不要 “đừng” | bai-20: 不要喝太多茶。 | bai-3: 她不会说汉语。<br>bai-11: 我昨天没打电话。<br>bai-20: 不要看我的书。 |  |
| 21 | 引出时间、处所：在 | Đã giảng | bai-9: phần giảng “Ở đâu, đi đâu”<br>bai-13: phần giảng “Vào lúc nào: 在 + thời gian” | bai-13: 我们在上午十点休息。 | bai-13: 我姐姐在晚上学习。 |  |
| 22 | 引出对象：和1、对 | Đã giảng | bai-7: thẻ 和 “và; với”<br>bai-18: phần giảng “Tốt với ai: 对” | bai-18: 老师对我们很好。 | bai-18: 男朋友对她很好。 | Phân biệt 对 và 给 ở hsk3-23 |
| 23 | 连接词语或短语：和2 | Đã giảng | bai-7: thẻ 和 “và; với” | bai-7: 我要水和苹果。 | bai-16: 我要一杯水和两杯茶。 | Câu luyện của bai-16 dùng 和 nối hai cụm: 一杯水和两杯茶 |
| 24 | 结构助词：的1 | Đã giảng | bai-5: phần giảng “Của ai: 的” | bai-5: 李华的妈妈是医生。 | bai-5: 李华的妈妈是医生。 |  |
| 25 | 动态助词：了1 | Đã giảng | bai-19: phần giảng “Việc đã làm: động từ + 了” | bai-19: 我买了一个新手机。 | bai-19: 他今天喝了三杯茶。 |  |
| 26 | 语气助词：吧1、了2、吗、呢1、呢2、呢3 | Đã giảng | bai-1: phần giảng “Đặt câu hỏi với 吗”<br>bai-1: thẻ 呢 “còn … thì sao? (hỏi ngược lại)”<br>bai-19: phần giảng “Đã khác trước: 了 ở cuối câu”<br>bai-19: phần giảng “Đâu rồi?: danh từ + 呢”<br>bai-20: phần giảng “Chỉ cần 呢 cũng là “đang””<br>bai-20: phần giảng “Mời, khuyên, bảo đừng: 请, 吧, 不要” | bai-19: 我的车呢？ | bai-1: 你们好吗？<br>bai-19: 我儿子十岁了。<br>bai-19: 我的杯子呢？<br>bai-20: 妹妹写字呢。 | Đề cương không ghi ví dụ cho 呢1, 呢2, 呢3. Trang có ba cách dùng: “còn … thì sao”, “đâu rồi”, “đang” |
| 27 | 喂 | Đã giảng | bai-11: thẻ 喂 “alô”<br>bai-19: phần giảng “Nghe điện thoại: 喂” | bai-11: 喂，你好！ | bai-19: 喂，你在家吗？ |  |
| 28 | 基本结构类型：联合短语 | Đã giảng | bai-7: thẻ 和 “và; với” | bai-7: 我要水和苹果。 | bai-16: 我要一杯水和两杯茶。 | Cụm ghép với 和 |
| 29 | 基本结构类型：偏正短语 | Đã giảng | bai-5: phần giảng “Của ai: 的”<br>bai-8: phần giảng “Lượng từ: từ dùng để đếm” | bai-5: 我的名字 | bai-5: 李华的妈妈是医生。<br>bai-8: 这件衣服很贵。 |  |
| 30 | 基本结构类型：动宾短语 | Đã giảng | bai-7: phần giảng “Muốn: 想 và 要”<br>bai-10: phần giảng “Thích làm gì: 喜欢” | bai-7: 我要喝茶。 | bai-7: 妈妈不想吃米饭。 |  |
| 31 | 基本结构类型：主谓短语 | Đã giảng | bai-10: phần giảng “Câu tả: 很 + tính từ” | bai-10: 今天很冷。 | bai-10: 衣服不贵。 |  |
| 32 | 其他结构类型：数量短语 | Đã giảng | bai-8: phần giảng “Lượng từ: từ dùng để đếm”<br>bai-16: phần giảng “Đếm đồ uống: 杯” | bai-8: 三本书 | bai-15: 妈妈给弟弟三个苹果。<br>bai-16: 我要一杯水和两杯茶。 |  |
| 33 | 其他结构类型：介宾短语 | Đã giảng | bai-9: phần giảng “Ở đâu, đi đâu”<br>bai-13: phần giảng “Vào lúc nào: 在 + thời gian”<br>bai-18: phần giảng “Tốt với ai: 对” | bai-12: 我在北京工作。 | bai-13: 我姐姐在晚上学习。<br>bai-18: 男朋友对她很好。 |  |
| 34 | 其他结构类型：方位短语 | Đã giảng | bai-14: phần giảng “Trên bàn, dưới ghế: 上, 下, 里, 外, 前, 后”<br>bai-14: phần giảng “Thêm 边 để chỉ phía” | bai-14: 我的电脑在桌子上。 | bai-14: 猫在椅子下。 |  |
| 35 | 名词、代词或名词性短语作主语 | Đã giảng | bai-2: phần giảng “Nói tên với 叫, nói “là” với 是” | bai-2: 我是学生。 | bai-5: 李华的妈妈是医生。 |  |
| 36 | 名词、代词、数词或数量短语作谓语 | Đã giảng | bai-4: phần giảng “Hỏi tuổi: 几岁 hay 多大”<br>bai-6: phần giảng “Thời gian đứng trước động từ” | bai-6: 今天五月七号，星期三。 | bai-4: 她八岁，不是九岁。 |  |
| 37 | 动词或动词性短语、形容词或形容词性短语作谓语 | Đã giảng | bai-7: phần giảng “Muốn: 想 và 要”<br>bai-10: phần giảng “Câu tả: 很 + tính từ” | bai-10: 今天很冷。 | bai-7: 妈妈不想吃米饭。<br>bai-10: 衣服不贵。 |  |
| 38 | 名词、代词或名词性短语作宾语 | Đã giảng | bai-5: phần giảng “Có và không có: 有 / 没有”<br>bai-7: phần giảng “Muốn: 想 và 要” | bai-5: 我有妹妹。 | bai-7: 妈妈不想吃米饭。 |  |
| 39 | 名词性词语、形容词性短语、数量短语作定语 | Đã giảng | bai-5: phần giảng “Của ai: 的”<br>bai-8: phần giảng “Lượng từ: từ dùng để đếm”<br>bai-18: phần giảng “Tả người, tả vật: cụm tính từ + 的” | bai-18: 她有一个很漂亮的女儿。 | bai-5: 李华的妈妈是医生。<br>bai-8: 这件衣服很贵。<br>bai-18: 那是一家很大的店。 |  |
| 40 | 副词、形容词作状语；表示时间、处所的词语作状语 | Đã giảng | bai-3: phần giảng “Nói “không” với 不”<br>bai-6: phần giảng “Thời gian đứng trước động từ”<br>bai-9: phần giảng “Ở đâu, đi đâu”<br>bai-13: phần giảng “Uống nhiều, ngủ sớm: 多, 少, 早, 晚 đứng trước” | bai-13: 你要多喝水。 | bai-3: 她不会说汉语。<br>bai-6: 我爸爸明天上午不工作。<br>bai-13: 晚上你少喝茶。 | Gồm cả từ chỉ thời gian, nơi chốn đứng trước động từ. 地 giữa tính từ và động từ là mục của HSK 2 |
| 41 | 数量补语1：动词+动量补语 | Đã giảng | bai-16: phần giảng “Làm một chút: động từ + 一下” | bai-16: 请来一下。 | bai-16: 我想休息一下。 | Đếm số lần bằng 次 ở hsk2-17 |
| 42 | 单句：主谓句1：动词谓语句 | Đã giảng | bai-7: phần giảng “Muốn: 想 và 要” | bai-7: 我要喝茶。 | bai-7: 妈妈不想吃米饭。 |  |
| 43 | 单句：主谓句2：形容词谓语句 | Đã giảng | bai-10: phần giảng “Câu tả: 很 + tính từ” | bai-10: 今天很冷。 | bai-10: 衣服不贵。 |  |
| 44 | 单句：主谓句3：名词谓语句 | Đã giảng | bai-4: phần giảng “Hỏi tuổi: 几岁 hay 多大”<br>bai-6: phần giảng “Thời gian đứng trước động từ” | bai-4: 她四十岁。 | bai-4: 她八岁，不是九岁。 |  |
| 45 | 单句：非主谓句 | Đã giảng | bai-21: phần giảng “Câu không có chủ ngữ” | bai-21: 下雪了！ | bai-21: 下雪了。 |  |
| 46 | 陈述句 | Đã giảng | bai-2: phần giảng “Nói tên với 叫, nói “là” với 是” | bai-2: 我叫阮明。 | bai-2: 阮明是学生。 |  |
| 47 | 疑问句：是非问句 | Đã giảng | bai-1: phần giảng “Đặt câu hỏi với 吗” | bai-1: 李华好吗？ | bai-1: 你们好吗？ |  |
| 48 | 疑问句：特指问句 | Đã giảng | bai-2: phần giảng “Nói tên với 叫, nói “là” với 是”<br>bai-9: phần giảng “Ở đâu, đi đâu”<br>bai-15: phần giảng “Những cái này, những cái nào: 些” | bai-9: 医院在哪儿？ | bai-15: 你想买哪些书？<br>bai-17: 第四个字怎么读？ |  |
| 49 | 疑问句：正反问句 | Đã giảng | bai-21: phần giảng “Có … không?: từ + 不 + chính từ đó” | bai-21: 你去不去电影院？ | bai-21: 你唱不唱歌？ |  |
| 50 | 祈使句 | Đã giảng | bai-20: phần giảng “Mời, khuyên, bảo đừng: 请, 吧, 不要” | bai-20: 你休息吧。 | bai-20: 不要看我的书。 |  |
| 51 | 感叹句 | Đã giảng | bai-21: phần giảng “Khen, kêu lên: 真, 太…了” | bai-21: 你唱的歌太好听了！ | bai-21: 雪真漂亮！ |  |
| 52 | “是”字句1：表示等同或类属 | Đã giảng | bai-2: phần giảng “Nói tên với 叫, nói “là” với 是” | bai-2: 我是学生。 | bai-2: 阮明是学生。 |  |
| 53 | “有”字句1：表示领有 | Đã giảng | bai-5: phần giảng “Có và không có: 有 / 没有” | bai-5: 我有妹妹。 | bai-5: 她有两个弟弟，没有妹妹。 |  |
| 54 | 存现句1：所处+是+名词 | Đã giảng | bai-14: phần giảng “Ở đó là gì: nơi chốn + 是” | bai-14: 学校后面是医院。 | bai-14: 我家后面是学校。 |  |
| 55 | 存现句1：处所+有+数量短语+名词 | Đã giảng | bai-14: phần giảng “Ở đâu có gì: nơi chốn + 有” | bai-14: 桌子上有三本书。 | bai-14: 家里有三个人。 |  |
| 56 | 连动句1：前后动作先后发生，后一动作是前一动作的目的 | Đã giảng | bai-17: phần giảng “Đi đâu để làm gì” | bai-17: 我去学校上课。 | bai-17: 我们去饭店吃饭。 |  |
| 57 | 连动句1：前一动作是后一动作的方式 | Đã giảng | bai-9: phần giảng “Ở đâu, đi đâu” | bai-9: 我坐火车去中国。 | bai-9: 我坐出租车去医院。 |  |
| 58 | 双宾语句1：主语+动词+宾语1+宾语2 | Đã giảng | bai-15: phần giảng “Cho ai cái gì: 给” | bai-15: 爸爸给我五十块钱。 | bai-15: 妈妈给弟弟三个苹果。 |  |
| 59 | 不用关联词语的复句 | Đã giảng | bai-17: phần giảng “Hai ý đặt cạnh nhau, không cần chữ nối” | bai-17: 今天没有课，我在家看书。 | bai-17: 天气冷，你多穿衣服。 |  |
| 60 | 并列复句：……，也…… | Đã giảng | bai-1: thẻ 也 “cũng”<br>bai-3: phần giảng “Nói “không” với 不”<br>bai-17: phần giảng “Cũng: … ， 也 …” | bai-17: 哥哥是大学生，姐姐也是大学生。 | bai-17: 我学中文，我妹妹也学中文。 | Phân biệt với 还 ở bai-21 và hsk2-15 |
| 61 | 并列复句：……，还…… | Đã giảng | bai-21: phần giảng “Kể thêm: … ， 还 …” | bai-21: 我买了水果，还买了牛奶。 | bai-21: 她有哥哥，还有妹妹。 |  |
| 62 | 完成态：用动态助词“了1”表示 | Đã giảng | bai-19: phần giảng “Việc đã làm: động từ + 了” | bai-19: 她昨天工作了十个小时。 | bai-19: 他今天喝了三杯茶。 |  |
| 63 | 变化态：用动态助词“了2”表示 | Đã giảng | bai-19: phần giảng “Đã khác trước: 了 ở cuối câu” | bai-19: 天气热了。 | bai-19: 我儿子十岁了。 | Trang in 385 ghi 动态助词, còn trang in 383 xếp 了2 vào 语气助词. Bảng giữ nguyên chữ của từng trang |
| 64 | 进行态：……在/正在+动词 | Đã giảng | bai-11: phần giảng “Đang làm gì: 在”<br>bai-20: phần giảng “Ngay lúc này đang: 正在 … 呢” | bai-11: 姐姐在打电话。 | bai-11: 妈妈在买衣服。<br>bai-20: 他正在打电话呢。 |  |
| 65 | 进行态：……在/正在+动词……+呢 | Đã giảng | bai-20: phần giảng “Ngay lúc này đang: 正在 … 呢” | bai-20: 他正在看书呢。 | bai-20: 他正在打电话呢。 |  |
| 66 | 进行态：……呢 | Đã giảng | bai-20: phần giảng “Chỉ cần 呢 cũng là “đang”” | bai-20: 爸爸看电视呢。 | bai-20: 妹妹写字呢。 |  |
| 67 | 钱数表示法 | Đã giảng | bai-22: phần giảng “Nói số tiền”<br>bai-15: bảng “块 và 元”<br>bai-8: thẻ 块 “đồng, tệ (cách nói thường ngày)” | bai-22: 这个电脑三千块钱。 | bai-22: 这个手机一千五百块钱。 | 角 và 毛 giảng ở hsk3-17 |
| 68 | 序数表达法1：第+数词 | Đã giảng | bai-17: phần giảng “Thứ hai, thứ ba: 第 + số” | bai-17: 第三个汉字怎么读？ | bai-17: 第四个字怎么读？ |  |
| 69 | 年、月、日、星期表示法 | Đã giảng | bai-6: phần giảng “Thời gian đứng trước động từ”<br>bai-22: phần giảng “Đọc năm và ngày tháng đầy đủ”<br>bai-6: thẻ 月 “tháng”<br>bai-6: thẻ 星期 “tuần, thứ”<br>bai-12: thẻ 日 “ngày (viết ngày tháng)” | bai-22: 二零二六年十月十号，星期六 | bai-22: 她二零二五年来北京。 |  |
| 70 | 钟点表示法 | Đã giảng | bai-6: phần giảng “Thời gian đứng trước động từ”<br>bai-13: phần giảng “Nói giờ: 点, 分, 半”<br>bai-6: thẻ 点 “giờ (trên đồng hồ)”<br>bai-6: thẻ 分 “phút”<br>bai-13: thẻ 半 “rưỡi, nửa” | bai-13: 现在七点半。 | bai-13: 晚上九点半 | 一刻 ở hsk3-24 |

## HSK 2

| Mục | Nội dung | Tình trạng | Giảng ở | Câu mẫu | Bài tập | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 面 | Đã giảng | hsk2-19: phần giảng “Thêm 面 để chỉ phía”<br>bai-14: phần giảng “Trên bàn, dưới ghế: 上, 下, 里, 外, 前, 后” | hsk2-19: 手机在床下面。 | hsk2-19: 猫在床上面。 |  |
| 2 | 方位名词：左、右 | Đã giảng | hsk2-14: phần giảng “Đi về phía nào: 向” | hsk2-14: 向左走，超市在前面。 | hsk2-14: 出门向左走。 |  |
| 3 | 动词重叠：AA、A一A、A了A、ABAB | Đã giảng | hsk2-13: phần giảng “Xem thử, nghĩ một chút: nhắc đôi động từ” | hsk2-13: 我想一想。 | hsk2-13: 我问问老师。 | Đủ bốn dạng 看看, 想一想, 看了看, 休息休息. Câu luyện dùng AA |
| 4 | 能愿动词：可能 | Đã giảng | hsk2-7: phần giảng “Đoán việc sắp tới: 可能, 会” | hsk2-7: 他可能不会来。 | hsk2-7: 明天可能会很冷。 |  |
| 5 | 离合词：帮忙、游泳、跳舞、跑步 | Đã giảng | hsk2-22: phần giảng “Bơi một tiếng: tách đôi 游泳, 跳舞, 跑步, 帮忙” | hsk2-22: 他跳了一个小时舞。 | hsk2-22: 我跑了半个小时步。 | Mỗi từ có một câu mẫu tách đôi. Câu luyện dùng 跑步 |
| 6 | 疑问代词：为什么 | Đã giảng | hsk2-6: phần giảng “Hỏi lý do: 为什么”<br>hsk2-6: thẻ 为什么 “tại sao” | hsk2-6: 你为什么不坐地铁？ | hsk2-6: 他为什么不骑自行车？ |  |
| 7 | 人称代词：自己 | Đã giảng | hsk2-18: phần giảng “Tự mình làm: 自己”<br>hsk2-18: thẻ 自己 “tự mình, bản thân” | hsk2-18: 弟弟自己去上学。 | hsk2-18: 她自己去医院。 | Học lại ở hsk3-24 |
| 8 | 指示代词：那么、那样、这么、这样、每 | Đã giảng | hsk2-17: phần giảng “Mỗi … đều …: 每…都…”<br>hsk2-23: phần giảng “Cao bằng, không cao bằng: 有 / 没有 … 这么 / 那么”<br>hsk2-22: bảng “这样, 那样”<br>hsk2-23: bảng “这么, 那么, 这样, 那样” | hsk2-17: 每个人都有手机。 | hsk2-17: 每个周末我们都去游泳。<br>hsk2-23: 今年没有去年那么冷。 | Câu luyện dùng 每 và 那么. Câu hỏi về từ có đủ 这么, 那么, 这样, 那样 |
| 9 | 形容词重叠：AA、AABB | Đã giảng | hsk2-24: phần giảng “Nhắc đôi tính từ: 大大的, 高高兴兴” | hsk2-24: 她高高兴兴地回家了。 | hsk2-24: 孩子们高高兴兴地回家了。 |  |
| 10 | 万、好多、多 | Đã giảng | hsk2-11: phần giảng “Số lớn: đếm theo vạn”<br>hsk2-11: phần giảng “Rất nhiều và hơn: 好多, 多” | hsk2-11: 十万人 | hsk2-11: 四万人<br>hsk2-11: 公司有二十多个人。 |  |
| 11 | 专用名量词：条、位、间、名 | Đã giảng | hsk2-11: phần giảng “Chọn chữ đếm: 条, 位, 间, 名”<br>hsk2-8: thẻ 条 “cái, con (đếm vật dài: quần, váy, đường, sông)”<br>hsk2-3: thẻ 位 “vị (đếm người, lịch sự)”<br>hsk2-11: thẻ 间 “gian, phòng (đếm phòng)”<br>hsk2-11: thẻ 名 “vị, người (đếm người)” | hsk2-3: 这位是王经理。 | hsk2-11: 三位老师在喝茶。 |  |
| 12 | 借用名量词：包 | Đã giảng | hsk2-1: phần giảng “Mua theo gói: 一包” | hsk2-1: 我买了一包茶。 | hsk2-1: 她买了两包茶。 |  |
| 13 | 动量词：次 | Đã giảng | hsk2-17: phần giảng “Mấy lần: động từ + số + 次”<br>hsk2-17: phần giảng “Bao nhiêu lần, bao lâu” | hsk2-17: 我去过两次。 | hsk2-17: 这个电影我看过三次。 |  |
| 14 | 程度副词：多、好、最 | Đã giảng | hsk2-23: phần giảng “Khen: 多, 好, 最 đứng trước tính từ”<br>hsk2-8: thẻ 最 “nhất” | hsk2-8: 白的最漂亮。 | hsk2-23: 这些花多漂亮啊！ | Học lại 多么 ở hsk3-25 |
| 15 | 范围副词：一起 | Đã giảng | hsk2-9: phần giảng “Rủ nhau: 一起…吧” | hsk2-9: 我们一起喝茶吧。 | hsk2-9: 周末我们一起跑步吧。<br>hsk2-12: 弟弟跟爸爸一起看电视。 |  |
| 16 | 时间副词：还2、已经、有时（候）、快、快要、正 | Đã giảng | hsk2-24: bảng “Việc đang ở lúc nào: 还, 快, 快要, 正, 已经, 有时”<br>hsk2-15: phần giảng “Còn, thêm nữa: 还”<br>hsk2-20: phần giảng “Sắp … rồi: 要, 快要, 就要 … 了”<br>hsk2-24: phần giảng “Đúng lúc đó đang: 正 … 呢”<br>hsk2-10: thẻ 已经 “đã … rồi”<br>hsk2-2: thẻ 有时 “có lúc, đôi khi” | hsk2-10: 我已经吃了。 | hsk2-15: 爸爸还没回家。<br>hsk2-20: 车快要开了。<br>hsk2-24: 你打电话时，我正睡觉呢。 | Câu luyện dùng 还, 快要, 正 |
| 17 | 频率副词：常、经常 | Đã giảng | hsk2-22: phần giảng “Hay làm gì: 常 và 经常”<br>hsk2-9: thẻ 常常 “thường, hay”<br>hsk2-22: thẻ 经常 “thường xuyên” | hsk2-22: 她常来这儿游泳。 | hsk2-22: 她经常来这儿游泳。 |  |
| 18 | 否定副词：别 | Đã giảng | hsk2-16: phần giảng “Đừng làm: 别”<br>hsk2-16: thẻ 别 “đừng” | hsk2-16: 别看手机了！ | hsk2-16: 别在教室里看手机。 | Học lại ở hsk3-10 |
| 19 | 关联副词：再2、就1 | Đã giảng | hsk2-14: phần giảng “Xong việc này rồi hãy: 再”<br>hsk2-20: phần giảng “Xong việc này tới việc kia: 再 và 就” | hsk2-14: 先看菜单，再点菜。 | hsk2-14: 先买票，再进门。<br>hsk2-20: 我吃了饭就回去。 |  |
| 20 | 语气副词：都2、就2、还是1 | Đã giảng | hsk2-21: phần giảng “Đã … rồi đấy: 都 … 了”<br>hsk2-21: phần giảng “Khuyên chọn cách này: 还是 … 吧”<br>hsk2-21: phần giảng “Đúng cái này, ngay chỗ này: 就 để nhấn” | hsk2-21: 我就要这个。 | hsk2-21: 都十二点了，他还没起床。<br>hsk2-21: 我们还是坐地铁吧。<br>hsk2-21: 我家就在楼上。 |  |
| 21 | 引出时间、处所：从1 | Đã giảng | hsk2-2: phần giảng “Từ … đến …: 从…到…” | hsk2-2: 我从八点到五点上班。 | hsk2-2: 他每天从九点到十一点看书。 |  |
| 22 | 引出方向、路径：往 | Đã giảng | hsk2-14: phần giảng “Đi sang phải: 往 + hướng + 走”<br>hsk2-14: thẻ 往 “tới, về hướng” | hsk2-14: 往前走，银行在右边。 | hsk2-14: 到银行往左走。 |  |
| 23 | 引出方向、路径：从2 | Đã giảng | hsk2-6: phần giảng “Đi lối này: 从 chỉ chỗ đi qua” | hsk2-6: 我们从这边去学校。 | hsk2-6: 从这边去医院很近。 |  |
| 24 | 引出对象：给 | Đã giảng | hsk2-23: phần giảng “Mua hoa cho mẹ: 给 đứng trước động từ” | hsk2-23: 我给妈妈买了花。 | hsk2-23: 爷爷给我们做饭。 |  |
| 25 | 引出对象：比 | Đã giảng | hsk2-11: phần giảng “Hơn: 比” | hsk2-11: 今天比昨天冷。 | hsk2-11: 这条裙子比那条裤子贵。 |  |
| 26 | 引出对象：跟1 | Đã giảng | hsk2-12: phần giảng “Cùng với ai: 跟…一起” | hsk2-12: 我跟同学一起学习。 | hsk2-12: 弟弟跟爸爸一起看电视。 |  |
| 27 | 引出原因：因为1 | Đã giảng | hsk2-7: phần giảng “Vì công việc: 因为 + danh từ”<br>hsk2-7: thẻ 因为 “bởi vì” | hsk2-7: 因为工作，他没来。 | hsk2-7: 因为工作，她住在北京。 |  |
| 28 | 连接词或短语：跟2 | Đã giảng | hsk2-12: phần giảng “Và: 跟 nối hai danh từ” | hsk2-12: 我喜欢茶跟牛奶。 | hsk2-12: 我买了票跟水果。 |  |
| 29 | 连接分句或者句子：但、但是、那、虽然、还是2、因为2、所以 | Đã giảng | hsk2-24: phần giảng “Nhưng: 但”<br>hsk2-15: phần giảng “Nhưng: 但是”<br>hsk2-15: phần giảng “Tuy … nhưng vẫn …: 虽然 …， 但是 … 还是 …”<br>hsk2-7: phần giảng “Vì … nên …: 因为 …， 所以 …”<br>hsk2-9: phần giảng “A hay B: 还是”<br>hsk2-23: bảng “这么, 那么, 这样, 那样” | hsk2-15: 我想去旅游，但是太忙了。 | hsk2-7: 因为天气冷，所以她没来。<br>hsk2-9: 你坐地铁还是坐出租车？<br>hsk2-15: 这个宾馆很漂亮，但是很远。<br>hsk2-15: 虽然咖啡很贵，但是他还是买了。<br>hsk2-24: 这本书很贵，但很有意思。 | 那 nối ý giảng cùng 那么 ở bảng phân biệt của hsk2-23. 还是2 xét theo nghĩa “hay là” |
| 30 | 结构助词：得、地 | Đã giảng | hsk2-17: phần giảng “Làm hay, làm dở: 得”<br>hsk2-22: phần giảng “Hai chữ de quanh động từ: 地 và 得”<br>hsk2-22: thẻ 地 “(nối tính từ với động từ phía sau)” | hsk2-17: 老师说得很慢。 | hsk2-17: 哥哥唱歌唱得不好听。<br>hsk2-22: 孩子们高兴地唱歌。 |  |
| 31 | 动态助词：过 | Đã giảng | hsk2-10: phần giảng “Đã từng: 过” | hsk2-10: 你去过中国吗？ | hsk2-10: 你吃过中国菜吗？ |  |
| 32 | 动态助词：着 | Đã giảng | hsk2-16: phần giảng “Trạng thái kéo dài: 着” | hsk2-16: 他穿着黑西服。 | hsk2-16: 她坐着看书。 |  |
| 33 | 语气助词：呢4、吧2、的2、啊1 | Đã giảng | hsk2-23: phần giảng “Chữ nhỏ cuối câu đổi giọng nói: 啊, 呢, 吧, 的”<br>hsk2-9: phần giảng “Rủ nhau: 一起…吧”<br>hsk2-10: phần giảng “Nhấn vào thời điểm: 是…的” | hsk2-23: 时间还早呢。 | hsk2-23: 您是老师吧？ | Câu luyện dùng 吧 |
| 34 | 基本结构类型：动补短语1 | Đã giảng | hsk2-13: phần giảng “Làm xong: 完” | hsk2-13: 我吃完了。 | hsk2-13: 她喝完茶了。 |  |
| 35 | 其他结构类型：“的”字短语 | Đã giảng | hsk2-5: phần giảng “Nói gọn “cái …” với 的” | hsk2-5: 我要辣的。 | hsk2-5: 我不要贵的。 |  |
| 36 | 其他结构类型：连谓短语 | Đã giảng | bai-9: phần giảng “Ở đâu, đi đâu”<br>bai-17: phần giảng “Đi đâu để làm gì”<br>hsk2-16: phần giảng “Trạng thái kéo dài: 着” | bai-9: 我坐出租车去医院。 | bai-9: 我坐出租车去医院。<br>bai-17: 我们去饭店吃饭。<br>hsk2-16: 她坐着看书。 |  |
| 37 | 其他结构类型：兼语短语 | Đã giảng | hsk2-18: phần giảng “Mời, bảo, để ai làm gì: 请, 叫, 让” | hsk2-18: 妈妈叫弟弟买水果。 | hsk2-18: 老师让我写汉字。 |  |
| 38 | 名词性短语 | Đã giảng | bai-5: phần giảng “Của ai: 的”<br>hsk2-8: phần giảng “Màu đứng trước đồ vật” | hsk2-8: 那条红裙子很漂亮。 | bai-5: 李华的妈妈是医生。<br>hsk2-8: 这条黑裤子很贵。 |  |
| 39 | 动词性短语 | Đã giảng | hsk2-13: phần giảng “Làm xong: 完” | hsk2-13: 她喝完茶了。 | hsk2-13: 她喝完茶了。 |  |
| 40 | 形容词性短语 | Đã giảng | bai-10: phần giảng “Câu tả: 很 + tính từ”<br>hsk2-4: phần giảng “Tất cả đều: 都” | hsk2-4: 他们都很忙。 | bai-10: 衣服不贵。 |  |
| 41 | 其他：什么的 | Đã giảng | hsk2-5: phần giảng “Vân vân: … 什么的” | hsk2-5: 我买了苹果、鸡蛋什么的。 | hsk2-5: 我想买菜、水果什么的。 |  |
| 42 | 还是……吧 | Đã giảng | hsk2-21: phần giảng “Khuyên chọn cách này: 还是 … 吧” | hsk2-21: 外面下雨了，你还是坐车吧。 | hsk2-21: 我们还是坐地铁吧。 |  |
| 43 | 要/快要/就要……了 | Đã giảng | hsk2-20: phần giảng “Sắp … rồi: 要, 快要, 就要 … 了” | hsk2-20: 火车快要到了。 | hsk2-20: 车快要开了。 |  |
| 44 | 都……了 | Đã giảng | hsk2-21: phần giảng “Đã … rồi đấy: 都 … 了” | hsk2-21: 都九点了，你快起来！ | hsk2-21: 都十二点了，他还没起床。 |  |
| 45 | 受事主语 | Đã giảng | hsk2-19: phần giảng “Cơm nấu xong rồi: đưa đồ vật lên đầu câu” | hsk2-19: 饭做好了。 | hsk2-19: 票买好了。 |  |
| 46 | 名词性短语作谓语 | Đã giảng | hsk2-1: phần giảng “Hỏi giá theo cân” | hsk2-1: 苹果五块钱一斤。 | hsk2-1: 苹果五块钱一斤。 |  |
| 47 | 动词或动词性短语、主谓短语作定语 | Đã giảng | hsk2-18: phần giảng “Bức tranh tôi vẽ: cả cụm đứng trước 的”<br>bai-10: bảng “Lời tả + 的 + người, vật”<br>hsk2-16: bảng “Tả rõ là người nào: … + 的 + người” | hsk2-18: 我画的画很好看。 | hsk2-18: 我买的书很好看。 |  |
| 48 | 结果补语1：动词+错/懂/好/会/完 | Đã giảng | hsk2-13: phần giảng “Làm xong: 完”<br>hsk2-13: phần giảng “Làm rồi ra sao: động từ + 错, 懂, 好, 会, 完” | hsk2-13: 你做完工作了吗？ | hsk2-13: 她喝完茶了。<br>hsk2-13: 我学会做饭了。 | Đủ 错, 懂, 好, 会, 完, mỗi chữ một câu mẫu |
| 49 | 趋向补语1：简单趋向补语的趋向意义用法：动词+来/去 | Đã giảng | hsk2-19: phần giảng “Lại gần hay ra xa người nói: động từ + 来 / 去”<br>hsk2-19: bảng “Một cánh cửa, bốn cách gọi: 进来, 进去, 出来, 出去” | hsk2-19: 外面很冷，你快进来吧。 | hsk2-19: 外面冷，你进来吧。 |  |
| 50 | 趋向补语1：简单趋向补语的趋向意义用法：动词+上/下/进/出/过/回 | Đã giảng | hsk2-20: phần giảng “Đi vào, đi ra, đi qua: động từ + 上, 下, 进, 出, 过, 回” | hsk2-20: 他走进教室。 | hsk2-20: 他走出车站。 | Mỗi chữ 上, 下, 进, 出, 过, 回 có một câu mẫu |
| 51 | 趋向补语1：复合趋向补语的趋向意义用法：动词+出来/出去/过来/过去/回来/回去/进来/进去/起来/上来/上去/下来/下去 | Đã giảng | hsk2-21: phần giảng “Cầm lên đây, đi xuống đó: hướng ghép với 来, 去”<br>hsk2-21: bảng “Động từ + hướng + 来, 去: đủ mười ba hướng” | hsk2-21: 他从楼上走下来了。 | hsk2-21: 那本书请帮我拿上来。 | Bảng ở hsk2-21 có đủ mười ba hướng, mỗi hướng một câu |
| 52 | 状态补语1：动词+得+形容词性短语 | Đã giảng | hsk2-17: phần giảng “Làm hay, làm dở: 得” | hsk2-17: 他唱歌唱得很好听。 | hsk2-17: 哥哥唱歌唱得不好听。 |  |
| 53 | 数量补语2：表示动作持续的时间 | Đã giảng | hsk2-6: phần giảng “Mất bao lâu”<br>hsk2-17: phần giảng “Bao nhiêu lần, bao lâu” | hsk2-17: 我们玩了两个小时。 | hsk2-17: 我们休息了一个小时。 |  |
| 54 | 数量补语2：形容词+数量补语 | Đã giảng | hsk2-11: phần giảng “Hơn: 比”<br>hsk2-22: phần giảng “Hơn bao nhiêu: 比 … 两岁, 得多, 一点儿” | hsk2-11: 姐姐比我大三岁。 | hsk2-22: 妹妹比我小三岁。 |  |
| 55 | 单句：主谓句4：主谓谓语句 | Đã giảng | hsk2-24: phần giảng “Tôi đau đầu: người trước, chỗ đau sau” | hsk2-24: 他头疼。 | hsk2-24: 他手有点儿疼。 | Học lại ở hsk3-13 |
| 56 | 疑问句：用“还是”连接的选择问句 | Đã giảng | hsk2-9: phần giảng “A hay B: 还是” | hsk2-9: 你今天去还是明天去？ | hsk2-9: 你坐地铁还是坐出租车？ |  |
| 57 | 用“别”的祈使句 | Đã giảng | hsk2-16: phần giảng “Đừng làm: 别”<br>hsk2-16: thẻ 别 “đừng” | hsk2-16: 别看手机了！ | hsk2-16: 别在教室里看手机。 | Học lại ở hsk3-10 |
| 58 | “是”字句2：表示说明或特征 | Đã giảng | hsk2-8: phần giảng “Cái này màu đỏ: 是 + tính từ + 的” | hsk2-8: 这件衣服是红的。 | hsk2-8: 她的裙子是白的。 |  |
| 59 | “有”字句2：表示达到 | Đã giảng | hsk2-23: phần giảng “Tới mức nào: 有 + con số” | hsk2-23: 他有十岁了吗？ | hsk2-23: 这个西瓜有五斤。 |  |
| 60 | 存现句2：处所+动词+着(+数量短语)+名词 | Đã giảng | hsk2-19: phần giảng “Ở đâu có gì đang ngồi, đang viết: nơi chốn + động từ + 着” | hsk2-19: 门口坐着一个人。 | hsk2-19: 床上坐着一个孩子。 |  |
| 61 | 比较句1：A比B+形容词 | Đã giảng | hsk2-11: phần giảng “Hơn: 比” | hsk2-11: 今天比昨天冷。 | hsk2-11: 这条裙子比那条裤子贵。 |  |
| 62 | 比较句1：A比B+形容词+数量补语/程度补语 | Đã giảng | hsk2-11: phần giảng “Hơn: 比”<br>hsk2-22: phần giảng “Hơn bao nhiêu: 比 … 两岁, 得多, 一点儿” | hsk2-22: 哥哥比我高得多。 | hsk2-22: 妹妹比我小三岁。 |  |
| 63 | 比较句1：A有/没有B（+这么/那么）+形容词 | Đã giảng | hsk2-23: phần giảng “Cao bằng, không cao bằng: 有 / 没有 … 这么 / 那么”<br>hsk2-11: phần giảng “Hơn: 比” | hsk2-23: 你有他那么高吗？ | hsk2-23: 今年没有去年那么冷。 |  |
| 64 | 比较句1：A比B+动词+得+形容词/A+动词+得+比+B+形容词 | Đã giảng | hsk2-17: phần giảng “Ai làm nhanh hơn: 比 đi cùng 得” | hsk2-17: 我比他走得快。 | hsk2-17: 弟弟吃得比我快。 | Giảng cả hai cách đặt 比. Câu luyện dùng cách thứ hai |
| 65 | “是……的”句1：强调时间、地点、方式、动作者 | Đã giảng | hsk2-10: phần giảng “Nhấn vào thời điểm: 是…的” | hsk2-10: 你是怎么来的？ | hsk2-10: 他是坐火车来的。 |  |
| 66 | 兼语句1：表使令：主语+请/叫/让……+宾语1+动词+宾语2 | Đã giảng | hsk2-18: phần giảng “Mời, bảo, để ai làm gì: 请, 叫, 让” | hsk2-18: 老师请我写名字。 | hsk2-18: 老师让我写汉字。 |  |
| 67 | 双宾语句2：主语+动词+给+宾语1+宾语2 | Đã giảng | hsk2-5: phần giảng “Tặng ai, bán cho ai: động từ + 给” | hsk2-5: 我送给妈妈一本书。 | hsk2-5: 爸爸送给我一个电脑。 |  |
| 68 | 选择复句：（是）……，还是…… | Đã giảng | hsk2-9: phần giảng “A hay B: 还是” | hsk2-9: 你坐地铁还是坐出租车？ | hsk2-9: 你坐地铁还是坐出租车？ |  |
| 69 | 转折复句：虽然……，但是…… | Đã giảng | hsk2-15: phần giảng “Tuy … nhưng vẫn …: 虽然 …， 但是 … 还是 …”<br>hsk2-15: phần giảng “Nhưng: 但是”<br>hsk2-15: thẻ 虽然 “tuy, mặc dù (không phải “tuy nhiên”)” | hsk2-15: 虽然很忙，但是他还是来了。 | hsk2-15: 虽然咖啡很贵，但是他还是买了。 | Học lại ở hsk3-27 |
| 70 | 因果复句：因为……，所以…… | Đã giảng | hsk2-7: phần giảng “Vì … nên …: 因为 …， 所以 …” | hsk2-7: 因为下雨，所以我没去。 | hsk2-7: 因为天气冷，所以她没来。 | Học lại ở hsk3-4 |
| 71 | 紧缩复句：一……就…… | Đã giảng | hsk2-20: phần giảng “Cứ … là … ngay: 一 … 就 …” | hsk2-20: 他一下班就回家。 | hsk2-20: 我一到酒店就睡觉。 | Học lại ở hsk3-18 |
| 72 | 持续态：动词+着：表示状态的持续 | Đã giảng | hsk2-16: phần giảng “Trạng thái kéo dài: 着” | hsk2-16: 门开着。 | hsk2-16: 她坐着看书。 |  |
| 73 | 持续态：动词+着：表示动作的持续 | Đã giảng | hsk2-16: phần giảng “Mưa đang rơi, miệng đang hát: 着 với việc đang kéo dài” | hsk2-16: 外边下着雨。 | hsk2-16: 他们唱着歌。 |  |
| 74 | 经历态：用动态助词“过”表示 | Đã giảng | hsk2-10: phần giảng “Đã từng: 过” | hsk2-10: 你去过中国吗？ | hsk2-10: 你吃过中国菜吗？ |  |
| 75 | 序数表示法2：数词+量词 | Đã giảng | hsk2-2: phần giảng “Tầng mấy, lớp mấy: số đứng thẳng trước 楼” | hsk2-2: 我的公司在三楼。 | hsk2-2: 他的公司在二楼。 |  |
| 76 | 概数表达法1：用“几”表示概数 | Đã giảng | hsk2-3: phần giảng “Vài: 几 trong câu kể” | hsk2-3: 我有几本书。 | hsk2-3: 她买了几个苹果。 |  |
| 77 | 概数表达法1：数词+多+量词 | Đã giảng | hsk2-11: phần giảng “Rất nhiều và hơn: 好多, 多” | hsk2-11: 这里有三十多个人。 | hsk2-11: 公司有二十多个人。 |  |
| 78 | 概数表达法1：数词+量词+多 | Đã giảng | hsk2-11: phần giảng “Hơn hai tiếng: 多 đứng sau lượng từ” | hsk2-11: 我学了两个多小时。 | hsk2-11: 她等了三个多小时。 |  |

## HSK 3

| Mục | Nội dung | Tình trạng | Giảng ở | Câu mẫu | Bài tập | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 老— | Đã giảng | hsk3-31: phần giảng “Gọi thân mật người quen: 老 + họ” | hsk3-31: 老李，你也在这儿啊！ | hsk3-31: 老王来了吗？ |  |
| 2 | —家、—子、—员 | Đã giảng | hsk3-48: phần giảng “Đuôi ghép: 家, 员, 子”<br>hsk3-48: thẻ 员 “người làm một việc (đuôi ghép)”<br>hsk3-48: thẻ 子 “đuôi ghép của danh từ, đọc nhẹ” | hsk3-48: 她的爱人是画家。 | hsk3-48: 她丈夫是银行职员。 |  |
| 3 | 方位名词：东、南、西、北、北方、东方、南方、西方、中间 | Đã giảng | hsk3-21: phần giảng “Ở phía nào: phương hướng + 边”<br>hsk3-21: phần giảng “Ở giữa hai nơi”<br>hsk3-21: thẻ 北方 “miền bắc, phía bắc (北 là “bắc”)”<br>hsk3-42: phần giảng “Bốn phương tám hướng”<br>hsk3-42: thẻ 东方 “phía đông; phương Đông”<br>hsk3-42: thẻ 南方 “miền Nam, phía nam”<br>hsk3-42: thẻ 西方 “phía tây; phương Tây” | hsk3-42: 她喜欢东方音乐，也喜欢西方音乐。 | hsk3-21: 饭馆在公园西边。<br>hsk3-21: 我坐在爸爸和妈妈中间。<br>hsk3-42: 她是南方人。 |  |
| 4 | 能愿动词：需要、该、应该、愿意、得 | Đã giảng | hsk3-5: thẻ 应该 “nên”<br>hsk3-25: thẻ 愿意 “sẵn lòng, bằng lòng”<br>hsk3-27: bảng “想, 要, 需要, 必须”<br>hsk3-40: phần giảng “Phải, nên: 得 (děi) và 该” | hsk3-40: 我得先回家。 | hsk3-40: 明天我得六点起床。 |  |
| 5 | 动宾式离合词：放假、见面、结婚、洗澡 | Đã giảng | hsk3-36: phần giảng “Nghỉ ba ngày, gặp một lần: tách đôi 放假, 见面, 结婚, 洗澡” | hsk3-36: 我们放了三天假。 | hsk3-36: 这个星期我们放两天假。 |  |
| 6 | 动补式离合词：离开、完成、分开 | Đã giảng | hsk3-47: phần giảng “Động từ tách đôi: 分开, 离开, 完成” | hsk3-47: 她们姐妹分不开。 | hsk3-47: 孩子离不开妈妈。 |  |
| 7 | 疑问代词：怎样 | Đã giảng | hsk3-44: phần giảng “Hỏi cách làm: 怎样 + động từ”<br>hsk3-44: thẻ 怎样 “thế nào, bằng cách nào” | hsk3-44: 你是怎样学汉语的？ | hsk3-44: 这个词怎样查？ |  |
| 8 | 疑问代词的非疑问用法：任指用法：①疑问代词+都…… ②疑问代词+疑问代词 | Đã giảng | hsk3-44: phần giảng “Ai cũng, gì cũng, đâu cũng: 谁都, 什么都”<br>hsk3-44: phần giảng “Ai … thì người ấy …: 谁…谁…” | hsk3-44: 这件事谁都知道。 | hsk3-44: 我什么都不想吃。<br>hsk3-44: 哪个便宜，我就买哪个。 |  |
| 9 | 疑问代词的非疑问用法：不定指用法 | Đã giảng | hsk3-44: phần giảng “Gì đó, đâu đó, lúc nào đó”<br>hsk3-44: bảng “Bốn cách dùng 什么” | hsk3-44: 你想喝什么吗？ | hsk3-44: 咱们什么时候一起吃饭吧。 |  |
| 10 | 人称代词：别人、咱们 | Đã giảng | hsk3-25: thẻ 别人 “người khác”<br>hsk3-31: phần giảng “Chúng ta, có cả bạn: 咱们” | hsk3-31: 咱们一块儿去吧。 | hsk3-31: 咱们明天一块儿去吧。 |  |
| 11 | 指示代词：别的、其他 | Đã giảng | hsk3-25: thẻ 其他 “khác, còn lại”<br>hsk3-33: phần giảng “Cái khác: 别的”<br>hsk3-33: bảng “别的, 其他 và 别人” | hsk3-33: 我想看看别的颜色。 | hsk3-33: 还有别的颜色吗？ |  |
| 12 | 专用名量词：把、双、张、种、层、封、页、辆、节、所、班、段、头、句、公斤、斤、角、毛、刻、米 | Đã giảng | hsk3-17: thẻ 双 “đôi (để đếm)”<br>hsk2-15: thẻ 张 “tờ, tấm (để đếm)”<br>hsk3-2: thẻ 种 “loại”<br>hsk3-15: thẻ 层 “tầng”<br>hsk3-22: thẻ 辆 “chiếc (đếm xe)”<br>hsk3-29: thẻ 段 “đoạn, quãng”<br>hsk2-1: thẻ 斤 “nửa ký (cân Trung Quốc)”<br>hsk2-15: thẻ 公斤 “ki-lô-gam”<br>hsk3-17: phần giảng “Đọc giá: 元 và 角”<br>hsk3-24: thẻ 刻 “khắc (15 phút)”<br>hsk3-22: phần giảng “Nói chiều cao, chiều dài”<br>hsk3-35: phần giảng “Đếm trang, tiết, câu và đồ vật: 页, 节, 句, 把, 所, 头, 班”<br>hsk3-35: thẻ 节 “tiết (học)”<br>hsk3-35: thẻ 句 “câu (để đếm)”<br>hsk3-35: thẻ 页 “trang (sách)”<br>hsk3-43: phần giảng “Đếm thư: 封”<br>hsk3-43: thẻ 封 “lá, bức (đếm thư)” | hsk3-22: 这条路长三百米。 | hsk3-17: 葡萄八元五角一斤。<br>hsk3-22: 我妹妹一米六。<br>hsk3-35: 屋子里只有一把椅子。<br>hsk3-43: 她给我发了一封邮件。 |  |
| 13 | 借用名量词：碗、盘 | Đã giảng | hsk3-30: thẻ 碗 “cái bát, chén”<br>hsk3-32: phần giảng “Đếm bằng đồ đựng: 碗, 盘” | hsk3-32: 我们点了三盘菜。 | hsk3-32: 他想吃一盘饺子。 |  |
| 14 | 动量词：口、回、遍、声 | Đã giảng | hsk3-35: phần giảng “Làm mấy lượt: 遍, 回, 口, 声” | hsk3-35: 这课课文我读了三遍。 | hsk3-35: 老师，请您再说一遍。 |  |
| 15 | 量词重叠：个个、张张 | Đã giảng | hsk3-35: phần giảng “Ai cũng, ngày nào cũng: 个个, 张张, 天天” | hsk3-35: 我们班的学生个个都很认真。 | hsk3-35: 他的孩子个个都很聪明。 |  |
| 16 | 程度副词：比较、还3、更、特别、挺、有些、越、极 | Đã giảng | hsk3-3: thẻ 比较 “khá, tương đối; so sánh”<br>hsk3-3: thẻ 更 “càng, còn … hơn”<br>hsk3-13: thẻ 特别 “đặc biệt”<br>hsk3-28: phần giảng “Càng … càng …: 越…越…”<br>hsk3-13: phần giảng “Cực kỳ: 极了”<br>hsk3-33: phần giảng “Khá, hơi, còn hơn: 挺, 有些, 还” | hsk3-33: 这件上衣挺舒服的。 | hsk3-28: 他越走越慢。<br>hsk3-33: 这双鞋挺好看的。 |  |
| 17 | 范围副词：就3、一块儿、一共、只、到处、只是 | Đã giảng | hsk2-1: thẻ 一共 “tổng cộng”<br>hsk3-27: thẻ 只 “chỉ”<br>hsk3-34: phần giảng “Chỉ, khắp nơi, cùng nhau: 就, 只是, 到处, 一块儿” | hsk3-34: 小区里到处都是花。 | hsk3-34: 地上到处都是水。 |  |
| 18 | 时间副词：才1、马上、先、一会儿、刚、刚刚、一直 | Đã giảng | hsk3-4: phần giảng “Muộn hay sớm: 才 và 就”<br>hsk3-13: thẻ 马上 “ngay, lập tức”<br>hsk2-12: thẻ 先 “trước tiên”<br>hsk3-24: phần giảng “Một lát: 一会儿”<br>hsk3-28: phần giảng “Suốt, vẫn luôn: 一直”<br>hsk3-31: phần giảng “Vừa mới: 刚 và 刚刚” | hsk3-31: 我刚下班。 | hsk3-24: 我一会儿给你打电话。<br>hsk3-28: 他一直没给我打电话。<br>hsk3-31: 我刚到办公室。 |  |
| 19 | 频率副词：总、总是、又、常常 | Đã giảng | hsk3-10: thẻ 总是 “lúc nào cũng”<br>hsk2-14: bảng “再 và 又”<br>hsk2-9: thẻ 常常 “thường, hay”<br>hsk3-47: phần giảng “Lúc nào cũng, cứ: 总”<br>hsk3-47: thẻ 总 “lúc nào cũng, cứ” | hsk3-47: 他总说自己很忙。 | hsk3-47: 她总说没关系。 |  |
| 20 | 关联副词：一边 | Đã giảng | hsk3-23: phần giảng “Vừa … vừa …: 一边…一边…” | hsk3-23: 我们一边喝茶一边说话。 | hsk3-23: 他一边开车一边唱歌。 |  |
| 21 | 情态副词：大概、必须、差不多、一定、好像、几乎 | Đã giảng | hsk3-27: bảng “想, 要, 需要, 必须”<br>hsk2-11: thẻ 差不多 “gần như, xấp xỉ”<br>hsk3-6: thẻ 一定 “nhất định”<br>hsk3-28: thẻ 几乎 “hầu như, gần như”<br>hsk3-41: phần giảng “Đoán, chưa chắc: 好像, 大概”<br>hsk3-41: thẻ 大概 “khoảng; chắc là”<br>hsk3-41: thẻ 好像 “hình như; giống như” | hsk3-41: 他好像感冒了。 | hsk3-41: 她好像不喜欢咖啡。 |  |
| 22 | 语气副词：当然、其实、终于、才2、才3、就4 | Đã giảng | hsk3-27: thẻ 当然 “đương nhiên”<br>hsk3-26: phần giảng “Tưởng nhầm: 以为”<br>hsk3-28: thẻ 终于 “cuối cùng cũng”<br>hsk3-4: phần giảng “Muộn hay sớm: 才 và 就”<br>hsk3-47: phần giảng “Nhấn mạnh: 才 và 就” | hsk3-47: 这才是我想要的生活。 | hsk3-26: 我以为他是医生，其实他是老师。<br>hsk3-47: 她就是我姐姐。 |  |
| 23 | 否定副词：不必、不用 | Đã giảng | hsk3-27: bảng “想, 要, 需要, 必须”<br>hsk3-40: phần giảng “Không cần phải: 不必” | hsk3-40: 不必着急，时间还早。 | hsk3-40: 路很近，不必坐车。 |  |
| 24 | 引出对象：为1、向1、关于 | Đã giảng | hsk2-17: thẻ 为 “cho, vì (ai)”<br>hsk3-23: thẻ 关于 “về (chủ đề gì)”<br>hsk3-40: phần giảng “Hướng về ai: 向” | hsk3-40: 我们要向他学习。 | hsk3-40: 他向老师问了一个问题。 |  |
| 25 | 引出方向、路径：向2 | Đã giảng | hsk2-14: phần giảng “Đi về phía nào: 向” | hsk2-14: 到学校向右走。 | hsk2-14: 出门向左走。 |  |
| 26 | 引出目的、原因：为了、为2 | Đã giảng | hsk3-12: thẻ 为了 “vì, để (mục đích)”<br>hsk3-46: phần giảng “Lo cho ai, vui vì chuyện gì: 为”<br>hsk3-46: phần giảng “Để …: 为了…，…” | hsk3-46: 妈妈为我担心。 | hsk3-46: 爸爸妈妈为孩子担心。<br>hsk3-46: 为了不迟到，她六点起床。 |  |
| 27 | 引出施事、受事：把、被 | Đã giảng | hsk3-30: phần giảng “Xử lý một vật: 把”<br>hsk3-30: phần giảng “Bị, được: 被” | hsk3-30: 苹果被孩子吃完了。 | hsk3-30: 他把护照放在行李箱里了。<br>hsk3-30: 果汁被妹妹喝完了。 |  |
| 28 | 引出凭借、依据：根据 | Đã giảng | hsk3-29: thẻ 根据 “dựa theo, căn cứ”<br>hsk3-29: phần giảng “Dựa theo: 根据” | hsk3-29: 根据客户的意见，我们改了产品。 | hsk3-29: 根据客户的要求，我们改了颜色。 |  |
| 29 | 连接词或者短语：或、或者 | Đã giảng | hsk3-27: phần giảng “Hai chữ “hay, hoặc””<br>hsk3-45: phần giảng “Hoặc: 或, 或者…或者…”<br>hsk3-45: thẻ 或 “hoặc” | hsk3-45: 可以用银行卡或手机买单。 | hsk3-27: 周末我游泳或者跑步。<br>hsk3-45: 晚上我或者做饭，或者点外卖。 |  |
| 30 | 连接分句或句子：只有、只要、不但、而且、如果、可1、可是、然后 | Đã giảng | hsk3-9: thẻ 只有 “chỉ có, chỉ khi (hay đi với 才: chỉ có … mới …)”<br>hsk3-27: phần giảng “Không những … mà còn …: 不但…而且…”<br>hsk3-7: phần giảng “Nếu … thì …: 如果…就…”<br>hsk2-15: phần giảng “Nhưng: 但是”<br>hsk2-12: phần giảng “Trước … sau đó …: 先…然后…”<br>hsk3-45: phần giảng “Chỉ cần … là …: 只要…，就…”<br>hsk3-45: phần giảng “Phải … thì mới …: 只有…，才…”<br>hsk3-45: thẻ 只要 “chỉ cần”<br>hsk3-38: thẻ 可 “nhưng” | hsk3-7: 如果你忙，我们就明天去吧。 | hsk2-12: 我们先看电影，然后回家。<br>hsk3-7: 如果不忙，我就跟你一起去。<br>hsk3-27: 这个菜不但好吃，而且很便宜。<br>hsk3-45: 只要多练习，就会进步。<br>hsk3-45: 只有买票，才能进去。 |  |
| 31 | 其他助词：的话 | Đã giảng | hsk3-45: phần giảng “Nếu … thì …: …的话，就…”<br>hsk3-45: thẻ 的话 “nếu (đứng cuối vế điều kiện)” | hsk3-45: 不喜欢的话，可以换。 | hsk3-45: 太贵的话，我就不买了。 |  |
| 32 | 其他结构类型：同位短语 | Đã giảng | hsk3-36: phần giảng “Nói rõ đó là ai: 我的同学阮明” | hsk3-36: 我的同学阮明是越南人。 | hsk3-36: 我的老师王先生会说三种外语。 |  |
| 33 | 其他结构类型：动补短语2 | Đã giảng | hsk3-6: phần giảng “Kết quả của việc làm: 错, 到”<br>hsk3-16: phần giảng “Ăn no, làm xong: 饱, 好” | hsk3-6: 我找到钥匙了。 | hsk3-19: 这本书我看不懂。 |  |
| 34 | 其他结构类型：数量重叠：数词+量词+数词+量词 | Đã giảng | hsk3-35: phần giảng “Từng cái một: 一句一句” | hsk3-35: 这本书我一页一页地看。 | hsk3-35: 字要一个一个地写。 |  |
| 35 | 四字格：不A 不 B | Đã giảng | hsk3-20: phần giảng “Không … cũng không …”<br>hsk3-33: phần giảng “Vừa phải: 不大不小” | hsk3-33: 这条裤子不长不短。 | hsk3-33: 这双鞋不大不小，很合适。 |  |
| 36 | 其他：不一会儿 | Đã giảng | hsk3-41: phần giảng “Chẳng mấy chốc: 不一会儿” | hsk3-41: 孩子太累了，不一会儿就睡了。 | hsk3-41: 不一会儿就下雨了。 |  |
| 37 | 其他：看来 | Đã giảng | hsk3-48: phần giảng “Xem ra: 看来”<br>hsk3-48: thẻ 看来 “xem ra” | hsk3-48: 看来今天要下雨。 | hsk3-48: 看来他忘了。 |  |
| 38 | 其他：在……看来 | Đã giảng | hsk3-48: phần giảng “Theo ai thấy: 在…看来” | hsk3-48: 在我看来，这个办法最好。 | hsk3-48: 在妈妈看来，身体最重要。 |  |
| 39 | 其他：越来越 | Đã giảng | hsk2-7: phần giảng “Càng ngày càng: 越来越” | hsk2-7: 天气越来越热了。 | hsk2-7: 我姐姐越来越忙了。 |  |
| 40 | 其他：看起来 | Đã giảng | hsk3-39: phần giảng “Trông có vẻ, xem ra: 看起来” | hsk3-39: 你看起来很累。 | hsk3-39: 这张照片看起来很旧。 |  |
| 41 | 其他：看上去 | Đã giảng | hsk3-39: phần giảng “Nhìn bề ngoài: 看上去” | hsk3-39: 爷爷看上去很年轻。 | hsk3-39: 她看上去只有二十岁。 |  |
| 42 | 其他：一般来说 | Đã giảng | hsk3-42: phần giảng “Nói chung: 一般来说” | hsk3-42: 一般来说，夏天的水果更便宜。 | hsk3-42: 一般来说，南方的夏天更热。 |  |
| 43 | 其他：不怎么样 | Đã giảng | hsk3-33: phần giảng “Chẳng ra sao: 不怎么样” | hsk3-33: 这家饭店的菜不怎么样。 | hsk3-33: 这个箱子的质量不怎么样。 |  |
| 44 | 除了 ……（以外），……还/也/都…… | Đã giảng | hsk3-29: phần giảng “Ngoài … ra: 除了” | hsk3-29: 除了茶，我也喜欢咖啡。 | hsk3-29: 除了阮明，大家都同意。 |  |
| 45 | 从……起 | Đã giảng | hsk3-47: phần giảng “Từ … trở đi: 从…起” | hsk3-47: 从明天起，我每天跑步。 | hsk3-47: 从今天起，我要努力学习。 |  |
| 46 | 对……来说 | Đã giảng | hsk3-49: phần giảng “Đối với ai: 对…来说” | hsk3-49: 对我来说，汉语不难。 | hsk3-49: 对她来说，家人最重要。 |  |
| 47 | 一……也/都+不/没…… | Đã giảng | hsk3-5: bảng “有点儿 và 一点儿”<br>hsk3-32: phần giảng “Không … nào cả: 一 … 也 / 都 + 不 / 没” | hsk3-32: 冰箱里一个鸡蛋也没有。 | hsk3-32: 他今天一杯水也没喝。 |  |
| 48 | 一点儿也不 | Đã giảng | hsk3-5: bảng “有点儿 và 一点儿”<br>hsk3-46: phần giảng “Không … chút nào: 一点儿也不” | hsk3-46: 我的牙一点儿也不疼了。 | hsk3-46: 这个房间一点儿也不吵。 |  |
| 49 | 越……越…… | Đã giảng | hsk3-28: phần giảng “Càng … càng …: 越…越…” | hsk3-28: 他越跑越快。 | hsk3-28: 他越走越慢。 |  |
| 50 | （在）……以前/以后/前/后 | Đã giảng | hsk2-13: phần giảng “Trước khi, sau khi”<br>bai-14: phần giảng “Trên bàn, dưới ghế: 上, 下, 里, 外, 前, 后” | hsk2-13: 考试以前我很忙。 | hsk2-13: 睡觉以前我喝牛奶。 | Dạng rút gọn 前, 后 (三天前, 两天后) ở bai-14 |
| 51 | X什么(啊) | Đã giảng | hsk3-32: phần giảng “… gì mà …: X什么啊” | hsk3-32: 贵什么啊，才十块钱。 | hsk3-32: 好什么啊，我还差得很。 |  |
| 52 | 该……了 | Đã giảng | hsk3-40: phần giảng “Đến lúc … rồi: 该 … 了” | hsk3-40: 九点了，该上班了。 | hsk3-40: 太晚了，孩子该睡觉了。 |  |
| 53 | 在……上/下/中 | Đã giảng | hsk3-15: phần giảng “Đặt ở đâu: động từ + 在”<br>hsk3-42: phần giảng “Nhờ có …, trong khi …: 在 … 下, 在 … 中”<br>hsk3-42: bảng “上, 下, 中 sau 在: nơi chốn và nghĩa rộng” | hsk3-42: 在老师的帮助下，我进步很大。 | hsk3-42: 在大家的努力下，表演非常成功。 |  |
| 54 | 动词或动词性短语、形容词或形容词性短语作主语 | Đã giảng | hsk3-36: phần giảng “Làm việc gì thì thế nào: việc làm đứng đầu câu” | hsk3-36: 学语言要多听多说。 | hsk3-36: 看书是一个好习惯。 |  |
| 55 | 主谓短语作主语 | Đã giảng | hsk3-36: phần giảng “Ai làm gì thì thế nào: cả một câu đứng đầu” | hsk3-36: 他不来没关系。 | hsk3-36: 你学外语是好事。 |  |
| 56 | 多项定语 | Đã giảng | hsk2-8: phần giảng “Màu đứng trước đồ vật”<br>hsk2-16: bảng “Tả rõ là người nào: … + 的 + người”<br>hsk3-49: phần giảng “Nhiều lời tả trước một danh từ” | hsk3-49: 她买了一件很漂亮的红色大衣。 | hsk2-8: 这条黑裤子很贵。<br>hsk3-49: 这是一本朋友送我的好书。 |  |
| 57 | 结果补语2：动词+到/住/走/上 | Đã giảng | hsk3-6: phần giảng “Kết quả của việc làm: 错, 到”<br>hsk3-30: phần giảng “Xử lý một vật: 把”<br>hsk3-35: phần giảng “Nhớ kỹ, lấy đi, tìm thấy: 住, 走, 到, 上” | hsk3-35: 这些词我都记住了。 | hsk3-35: 这个字我记住了。 |  |
| 58 | 趋向补语2：趋向补语的引申用法：表示结果意义：动词+出/起/下 | Đã giảng | hsk3-47: phần giảng “Nhắc đến, nghĩ ra, giữ lại: động từ + 起, 出, 下” | hsk3-47: 说起小时候的事，妈妈就笑了。 | hsk3-47: 我突然想起了他的名字。 |  |
| 59 | 趋向补语2：趋向补语的引申用法：表示动作行为的开始：动词+上/起来 | Đã giảng | hsk3-26: bảng “Động từ + 来, 去, 起来”<br>hsk3-38: phần giảng “Bắt đầu từ lúc này: 爱上, 笑起来” | hsk3-38: 他爱上了这个城市。 | hsk3-38: 他爱上了运动。 |  |
| 60 | 趋向补语2：趋向补语的引申用法：表示动作行为的持续：动词+下去/下来 | Đã giảng | hsk3-37: phần giảng “Cứ thế làm tiếp: 下去, 下来” | hsk3-37: 汉语很难，可是我想学下去。 | hsk3-37: 你说下去吧。 | 下来, 下去 ở hsk2-21 chỉ hướng, không phải nghĩa kéo dài |
| 61 | 可能补语1：动词+得/不+动词/形容词 | Đã giảng | hsk3-19: phần giảng “Được hay không được: 听得懂, 听不懂”<br>hsk3-19: bảng “Ba kiểu bổ ngữ” | hsk3-19: 你听得懂吗？ | hsk3-19: 这本书我看不懂。 |  |
| 62 | 程度补语1：形容词+得很 | Đã giảng | hsk3-32: phần giảng “Lắm: tính từ + 得很” | hsk3-32: 今天热得很。 | hsk3-32: 这个菜辣得很。 |  |
| 63 | 程度补语1：形容词/动词+极了/坏了 | Đã giảng | hsk3-13: phần giảng “Cực kỳ: 极了”<br>hsk3-46: phần giảng “Mệt lử, đói lả: …坏了, …极了” | hsk3-46: 我今天累坏了。 | hsk3-13: 我累极了。<br>hsk3-46: 孩子们饿坏了。 |  |
| 64 | 数量补语3：表示动作结束到某个时间点的间隔时间 | Đã giảng | hsk3-31: phần giảng “Đã bao lâu kể từ đó: 毕业三年了” | hsk3-31: 我们毕业三年了。 | hsk3-31: 他们结婚五年了。 |  |
| 65 | 疑问句：“怎样+动词”的特指问句 | Đã giảng | hsk3-44: phần giảng “Hỏi cách làm: 怎样 + động từ” | hsk3-44: 这个问题怎样解决？ | hsk3-44: 这个词怎样查？ |  |
| 66 | 反问句1：用反问句表示强调：不是……吗？ | Đã giảng | hsk3-48: phần giảng “Chẳng phải … sao?: 不是…吗？” | hsk3-48: 你不是去过北京吗？ | hsk3-48: 他不是回国了吗？ |  |
| 67 | “把”字句1：主语+把+宾语+动词+在/到+处所 | Đã giảng | hsk3-30: phần giảng “Xử lý một vật: 把” | hsk3-30: 请把书放在桌子上。 | hsk3-30: 他把护照放在行李箱里了。 | Chưa có câu với 到 |
| 68 | “把”字句1：主语+把+宾语1+动词（+给）+宾语2 | Đã giảng | hsk3-34: phần giảng “Đưa đồ cho ai: 把 … 给 …” | hsk3-34: 他把旧沙发送给邻居了。 | hsk3-34: 姐姐把旧手机送给我了。 |  |
| 69 | “把”字句1：主语+把+宾语+动词+结果补语/趋向补语/状态补语 | Đã giảng | hsk3-30: phần giảng “Xử lý một vật: 把”<br>hsk3-34: phần giảng “Quét cho sạch, khiêng vào đây: phần đứng sau động từ” | hsk3-34: 你把地扫干净吧。 | hsk3-34: 他把沙发搬进来了。 |  |
| 70 | 被动句1：主语+被+宾语+动词+其他成分 | Đã giảng | hsk3-30: phần giảng “Bị, được: 被” | hsk3-30: 我的自行车被他借走了。 | hsk3-30: 果汁被妹妹喝完了。 |  |
| 71 | 被动句1：主语+被+动词+其他成分 | Đã giảng | hsk3-30: phần giảng “Bị, được: 被”<br>hsk3-43: phần giảng “Bị …, không nói ai làm: 被 + động từ” | hsk3-43: 蛋糕被吃完了。 | hsk3-43: 果汁被喝完了。 |  |
| 72 | 连动句2：“着”表示动作的伴随：动词1+着+动词2 | Đã giảng | hsk2-16: phần giảng “Trạng thái kéo dài: 着” | hsk2-16: 她坐着看书。 | hsk2-16: 她坐着看书。 |  |
| 73 | 比较句2：A比B+更/还+形容词 | Đã giảng | hsk3-3: thẻ 更 “càng, còn … hơn”<br>hsk3-37: phần giảng “Còn … hơn: 比 … 还 / 更” | hsk3-37: 弟弟比哥哥还高。 | hsk3-37: 网球比羽毛球还难。 |  |
| 74 | 比较句2：A跟B一样 | Đã giảng | hsk3-3: phần giảng “Bằng nhau: 跟…一样”<br>hsk3-3: phần giảng “Giống hay khác: 跟…一样, 跟…不一样” | hsk3-3: 我的手机跟你的一样。 | hsk3-3: 她的手机跟我的一样。 |  |
| 75 | 比较句2：A跟B一样+形容词 | Đã giảng | hsk3-3: phần giảng “Bằng nhau: 跟…一样” | hsk3-3: 弟弟跟我一样高。 | hsk3-3: 今天跟昨天一样热。 |  |
| 76 | 比较句2：A不比B+形容词 | Đã giảng | hsk3-37: phần giảng “Không hơn đâu: 不比” | hsk3-37: 他不比我高。 | hsk3-37: 坐地铁不比开车慢。 |  |
| 77 | 比较句2：A比B+多/少/早/晚+动词+数量短语 | Đã giảng | hsk3-37: phần giảng “Hơn mấy phút, sớm hơn bao lâu: 比 … 多, 少, 早, 晚” | hsk3-37: 他比我早到十分钟。 | hsk3-37: 我比你多跑五分钟。 |  |
| 78 | 存现句3：表示出现：处所词+动词+趋向补语/结果补语+动态助词（了）+数量短语+人/物 | Đã giảng | hsk3-38: phần giảng “Có ai, có gì vừa xuất hiện” | hsk3-38: 树后面跑出来了一只小狗。 | hsk3-38: 山上跑下来了一只羊。 |  |
| 79 | 存现句3：表示消失：处所词+动词+结果补语+动态助词（了）+数量短语+人/物 | Đã giảng | hsk3-38: phần giảng “Có ai, có gì vừa mất đi” | hsk3-38: 树上飞走了一只鸟。 | hsk3-38: 树上飞走了两只鸟。 |  |
| 80 | “是……的”句2：强调说话人的看法或态度 | Đã giảng | hsk3-39: phần giảng “Nêu ý kiến chắc chắn: 是 … 的” | hsk3-39: 学外语是很有意思的。 | hsk3-39: 你说的是对的。 | hsk2-10 giảng kiểu nhấn thời điểm, không phải kiểu này |
| 81 | 重动句：主语+动词+宾语+动词+补语 | Đã giảng | hsk2-17: phần giảng “Làm hay, làm dở: 得”<br>hsk3-11: phần giảng “Nhận xét cách làm: 得” | hsk3-11: 他做饭做得很好吃。 | hsk2-17: 哥哥唱歌唱得不好听。 |  |
| 82 | 承接复句：先……，再/然后…… | Đã giảng | hsk2-12: phần giảng “Trước … sau đó …: 先…然后…”<br>hsk3-19: phần giảng “Trước … rồi …: 先…再…” | hsk3-19: 先复习，再做作业。 | hsk2-12: 我们先看电影，然后回家。<br>hsk3-19: 先问经理，再改文件。 |  |
| 83 | 选择复句：或者……，或者…… | Đã giảng | hsk3-27: phần giảng “Hai chữ “hay, hoặc””<br>hsk3-45: phần giảng “Hoặc: 或, 或者…或者…” | hsk3-45: 周末我或者看书，或者听音乐。 | hsk3-45: 晚上我或者做饭，或者点外卖。 |  |
| 84 | 并列复句：一会儿……，一会儿…… | Đã giảng | hsk3-46: phần giảng “Lúc thì … lúc thì …: 一会儿…一会儿…” | hsk3-46: 孩子一会儿哭，一会儿笑。 | hsk3-46: 她一会儿想去，一会儿不想去。 |  |
| 85 | 并列复句：又……，又…… | Đã giảng | hsk3-1: phần giảng “Vừa … vừa …: 又…又…” | hsk3-1: 苹果又便宜又好吃。 | hsk3-1: 公共汽车又慢又热。 |  |
| 86 | 并列复句：一边……，一边…… | Đã giảng | hsk3-23: phần giảng “Vừa … vừa …: 一边…一边…” | hsk3-23: 他一边开车一边唱歌。 | hsk3-23: 他一边开车一边唱歌。 |  |
| 87 | 递进复句：不但……，而且…… | Đã giảng | hsk3-27: phần giảng “Không những … mà còn …: 不但…而且…” | hsk3-27: 这个房子不但大，而且很便宜。 | hsk3-27: 这个菜不但好吃，而且很便宜。 |  |
| 88 | 转折复句：虽然……，可是…… | Đã giảng | hsk3-27: phần giảng “Tuy … nhưng …: 虽然…但是…”<br>hsk3-38: phần giảng “Tuy … nhưng …: 虽然…，可是…” | hsk3-38: 虽然山很高，可是大家都爬上去了。 | hsk3-38: 虽然很累，可是孩子们很开心。 |  |
| 89 | 假设复句：如果……，就…… | Đã giảng | hsk3-7: phần giảng “Nếu … thì …: 如果…就…” | hsk3-7: 如果太贵，我就不买。 | hsk3-7: 如果不忙，我就跟你一起去。 |  |
| 90 | 假设复句：……的话，就…… | Đã giảng | hsk3-45: phần giảng “Nếu … thì …: …的话，就…” | hsk3-45: 下雨的话，我们就不去了。 | hsk3-45: 太贵的话，我就不买了。 |  |
| 91 | 条件复句：只有……，才…… | Đã giảng | hsk3-9: thẻ 只有 “chỉ có, chỉ khi (hay đi với 才: chỉ có … mới …)”<br>hsk3-45: phần giảng “Phải … thì mới …: 只有…，才…” | hsk3-45: 只有多听，才能听懂。 | hsk3-45: 只有买票，才能进去。 |  |
| 92 | 条件复句：只要……，就…… | Đã giảng | hsk3-45: phần giảng “Chỉ cần … là …: 只要…，就…” | hsk3-45: 只要有时间，我就去运动。 | hsk3-45: 只要多练习，就会进步。 |  |
| 93 | 目的复句：为了……，…… | Đã giảng | hsk3-12: thẻ 为了 “vì, để (mục đích)”<br>hsk3-46: phần giảng “Để …: 为了…，…” | hsk3-46: 为了健康，他每天跑步。 | hsk3-46: 为了不迟到，她六点起床。 |  |
| 94 | 紧缩复句：……了……（就）…… | Đã giảng | hsk2-20: phần giảng “Xong việc này tới việc kia: 再 và 就”<br>hsk3-39: phần giảng “Xong là …: động từ + 了 … (就) …” | hsk3-39: 到了春天就开花。 | hsk2-20: 我吃了饭就回去。<br>hsk3-39: 天气变冷了就要多穿衣服。 |  |
| 95 | 概数表达法2：用“大概”表示概数 | Đã giảng | hsk3-41: phần giảng “Khoảng bao nhiêu: 大概 + con số” | hsk3-41: 我们大概十点到。 | hsk3-41: 高铁票大概五百块。 |  |
| 96 | 概数表达法2：相邻数词连用表示概数 | Đã giảng | hsk3-41: phần giảng “Ba bốn, năm sáu: hai số liền nhau” | hsk3-41: 我去过三四次上海。 | hsk3-41: 他每天工作七八个小时。 |  |
