# Ảnh hưởng của việc chuyển từ ở chặng 2

File này do `tools/plan-moves.js` sinh ra từ danh sách ghi tay `tools/hsk3/moves-2.tsv`. **Chủ dự án duyệt phương án này ngày 25/12/2026. Nội dung đã soạn xong trên nhánh chặng 2, chưa đưa lên trang đang chạy.** Mỗi lần chạy, công cụ so nội dung thật với danh sách: thẻ nào cũng phải nằm ở đúng một bài, đúng bài đã duyệt.

Mỗi dòng của danh sách ghi mục, pinyin, cấp, nghĩa, bài cũ, bài mới. Công cụ so từng dòng theo chữ, cách đọc và nghĩa với bố cục của bản d87b444. Mốc này cố định, nên số liệu “bây giờ” bên dưới là số trước chặng 2 và không đổi khi nội dung trang thay đổi.

## Ba nhóm việc, không cộng lẫn

| Nhóm | Số lượng | Nằm ở | Việc phải làm | Lịch ôn cũ |
| --- | --- | --- | --- | --- |
| Chuyển thẻ đang có lên HSK 1 | 61 thẻ | 19 bài cũ | Đổi bài, giữ nguyên thẻ | Giữ nguyên, vì lưu theo chữ |
| Mục HSK 1 chưa có thẻ riêng | 77 mục, trong đó 6 mục đã giảng bổ sung | 10 bài mới | Soạn 76 thẻ và 1 mục giảng không tạo thẻ | Không liên quan |
| Từ HSK 2 bù cho bài bị thiếu | 28 từ | 8 bài HSK 2 | Soạn mới | Không liên quan |

- 6 mục đã có lời giảng và câu mẫu nhưng chưa có thẻ: 边 (hsk3-21), 不要 (hsk3-7), 们 (bai-12), 你们 (bai-12), 他们 (bai-12), 有点儿 (hsk3-5). 71 mục còn lại chưa có lời giảng kèm câu mẫu.
- Nếu chỉ chuyển đi mà không bù, 8 bài tụt dưới số từ mới tối thiểu: hsk2-1, hsk2-2, hsk2-3, hsk2-10, hsk2-11, hsk2-13, hsk2-15, hsk2-16.
- Đề cương HSK 2 còn 80 mục trang chưa có thẻ, đủ để bù 28 từ mà không phải bịa thêm từ.
- Vì vậy chặng 2 phải làm cả ba nhóm trong cùng một lần đưa lên trang. Giữ nguyên mức tối thiểu trong kiểm thử: 10 từ mới một bài ở HSK 1 và HSK 2, 6 ở HSK 3.

## Mục mới trùng chữ với thẻ đang có

Lịch ôn, ghi chú, lỗi sai lưu theo chữ Hán. Nếu tạo thẻ thứ hai cùng chữ, người đã học thẻ cũ bị tính là đã biết từ mới, và lịch ôn hai từ lẫn vào nhau.

| Mục mới | Nghĩa | Bài | Thẻ đang có | Cách làm |
| --- | --- | --- | --- | --- |
| 只 zhī | con, chiếc (để đếm) | bai-15 | 只 zhǐ “chỉ” ở hsk3-27 | Không chuyển thẻ cũ, không tạo thẻ mới. Giảng trong phần ngữ pháp của bai-15, có câu mẫu |

## Nhóm 1: từng bài có thẻ chuyển đi, và nhóm 3: từ bù

| Bài | Tên | Từ mới bây giờ | Chuyển đi | Còn lại | Tối thiểu | Bù | Sau khi bù | Thẻ chuyển lên HSK 1 | Từ bù đề xuất |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hsk2-1 | Đi siêu thị | 10 | 7 | **3** | 10 | 7 | 10 | 超市 卖 便宜 给 牛奶 真 找 | 商场 门口 红茶 绿茶 奶茶 网上 本子 |
| hsk2-2 | Giờ làm việc | 14 | 11 | **3** | 10 | 7 | 10 | 早上 晚上 起床 半 休息 时间 公司 上班 下班 忙 到 | 公交车 打车 路上 出门 回来 有时 周 |
| hsk2-3 | Danh thiếp | 12 | 3 | **9** | 10 | 1 | 10 | 一下 电话 知道 | 姓名 |
| hsk2-4 | Người thân làm gì | 12 | 1 | 11 | 10 |  | 11 | 孩子 |  |
| hsk2-5 | Gọi món | 13 | 3 | 10 | 10 |  | 10 | 面条 觉得 可以 |  |
| hsk2-6 | Đi làm bằng gì | 12 | 1 | 11 | 10 |  | 11 | 开车 |  |
| hsk2-7 | Trời hôm nay | 14 | 1 | 13 | 10 |  | 13 | 雪 |  |
| hsk2-8 | Mặc gì đi làm | 13 | 2 | 11 | 10 |  | 11 | 穿 新 |  |
| hsk2-10 | Học tập và làm việc | 10 | 3 | **7** | 10 | 3 | 10 | 大学 今年 去年 | 高中 开学 从小 |
| hsk2-11 | Nói về con số | 10 | 5 | **5** | 10 | 5 | 10 | 男 女 百 千 一半 | 名 间 男孩儿 女孩儿 外国 |
| hsk2-12 | Kế hoạch nghỉ phép | 12 | 1 | 11 | 10 |  | 11 | 玩 |  |
| hsk2-13 | Trong lớp học | 14 | 5 | **9** | 10 | 1 | 10 | 课 问 问题 吧 对 | 词 |
| hsk2-14 | Hỏi đường | 14 | 2 | 12 | 10 |  | 12 | 外 再 |  |
| hsk2-15 | Đi chợ buổi sáng | 12 | 4 | **8** | 10 | 2 | 10 | 元 鸡蛋 还 非常 | 不错 手 |
| hsk2-16 | Người ấy là ai | 12 | 4 | **8** | 10 | 2 | 10 | 它 手机 房间 正在 | 小孩儿 头 |
| hsk2-17 | Chơi bóng rổ | 14 | 3 | 11 | 10 |  | 11 | 大家 小时 生病 |  |
| hsk3-8 | Mời ăn sinh nhật | 11 | 1 | 10 | 6 |  | 10 | 晚饭 |  |
| hsk3-11 | Khen và đáp lời khen | 10 | 3 | 7 | 6 |  | 7 | 哪里 做饭 中文 |  |
| hsk3-16 | Mời nhau ăn bánh | 12 | 1 | 11 | 6 |  | 11 | 面包 |  |
| Cộng | 19 bài | | 61 | | | 28 | | | |

Từ chuyển đi vẫn xuất hiện ở bài cũ trong mục gặp lại, có câu mẫu, không tạo thẻ thứ hai. Hội thoại và bài đọc cũ giữ nguyên.

61 thẻ giữ nguyên chữ, cách đọc, âm Hán Việt và nghĩa. 16 thẻ được thay câu mẫu trên thẻ, vì câu cũ dùng từ người học HSK 1 chưa gặp: 哪里 外 元 做饭 新 觉得 可以 中文 房间 到 小时 生病 知道 吧 找 去年. Câu cũ vẫn còn ở mục gặp lại của bài cũ.

## Nhóm 1 và nhóm 2: 10 bài HSK 1

Đã soạn đúng cách chia này. Riêng bai-20 đổi tên thành “Gặp bác sĩ”, vì hsk3-13 đã tên là “Đi khám bệnh”.

| Bài | Chủ đề | Từ mới của bài | Thẻ chuyển lên | Mục phải soạn |
| --- | --- | --- | --- | --- |
| bai-13 | Buổi trong ngày | 14 | 早上 晚上 晚饭 起床 半 休息 时间 | 早 晚 早饭 午饭 白天 睡 天 |
| bai-14 | Chỗ này, chỗ kia | 15 | 哪里 外 | 这个 那个 哪个 这里 那里 这儿 那儿 这边 那边 外边 边 前 后 |
| bai-15 | Đi cửa hàng | 13 | 超市 卖 便宜 元 给 | 这些 那些 哪些 一些 有些 有的 只 (zhī, chỉ giảng) 店 书店 |
| bai-16 | Bữa ăn và quần áo | 14 | 面包 面条儿 鸡蛋 牛奶 做饭 穿 新 觉得 可以 一下 | 包子 饺子 饭 有点儿 |
| bai-17 | Đi học | 15 | 课 大学 中文 | 上学 上课 下课 小学 中学 小学生 中学生 大学生 读书 学 汉字 第 |
| bai-18 | Người quanh ta | 15 | 男 女 孩子 大家 它 | 男朋友 女朋友 小朋友 家人 女士 你们 他们 她们 它们 们 |
| bai-19 | Đi làm | 14 | 公司 上班 下班 忙 电话 手机 开车 房间 到 小时 | 事 没事 车 火车 |
| bai-20 | Gặp bác sĩ | 14 | 生病 问 问题 知道 吧 对 还 再 正在 | 病 看病 请问 听见 不要 |
| bai-21 | Đi chơi | 13 | 玩 雪 非常 真 找 | 好玩儿 好看 好听 唱 歌 电影院 雨 见 |
| bai-22 | Số và năm | 10 | 百 千 一半 今年 去年 | 明年 星期日 星期天 国 你好 |
| Cộng | | 137 | 61 thẻ | 77 mục |

## Nghĩa của các mục phải soạn

105 mục của nhóm 2 và nhóm 3 đều đã ghi nghĩa. **Nghĩa do AI soạn, chưa có giáo viên duyệt.** 95 nghĩa bổ sung sau cùng đã so từng dòng với bộ từ điển mở complete-hsk-vocabulary (lấy nghĩa từ CC-CEDICT), trừ năm mục bộ đó không có: 这个, 那个, 哪个, 没事, 你好. Nghĩa in trên thẻ có thể ngắn hơn bảng này. Câu mẫu, lời giảng cũng do AI soạn. Âm thanh từ đơn lấy từ kho người đọc khi kho có, còn lại là giọng máy.

| Nhóm | Mục | Pinyin | Cấp | Nghĩa | Bài |
| --- | --- | --- | --- | --- | --- |
| 2, soạn thẻ | 早 | zǎo | 1 | sớm | bai-13 |
| 2, soạn thẻ | 晚 | wǎn | 1 | muộn | bai-13 |
| 2, soạn thẻ | 早饭 | zǎofàn | 1 | bữa sáng | bai-13 |
| 2, soạn thẻ | 午饭 | wǔfàn | 1 | bữa trưa | bai-13 |
| 2, soạn thẻ | 白天 | báitiān | 1 | ban ngày | bai-13 |
| 2, soạn thẻ | 睡 | shuì | 1 | ngủ | bai-13 |
| 2, soạn thẻ | 天 | tiān | 1 | ngày | bai-13 |
| 2, soạn thẻ | 这个 | zhège | 1 | cái này | bai-14 |
| 2, soạn thẻ | 那个 | nàge | 1 | cái kia | bai-14 |
| 2, soạn thẻ | 哪个 | nǎge | 1 | cái nào | bai-14 |
| 2, soạn thẻ | 这里 | zhèlǐ | 1 | ở đây, chỗ này | bai-14 |
| 2, soạn thẻ | 那里 | nàlǐ | 1 | ở kia, chỗ kia | bai-14 |
| 2, soạn thẻ | 这儿 | zhèr | 1 | ở đây (khẩu ngữ) | bai-14 |
| 2, soạn thẻ | 那儿 | nàr | 1 | ở kia (khẩu ngữ) | bai-14 |
| 2, soạn thẻ | 这边 | zhèbiān | 1 | bên này | bai-14 |
| 2, soạn thẻ | 那边 | nàbiān | 1 | bên kia | bai-14 |
| 2, soạn thẻ | 外边 | wàibian | 1 | bên ngoài | bai-14 |
| 2, soạn thẻ | 边 | biān | 1 | bên, phía | bai-14 |
| 2, soạn thẻ | 前 | qián | 1 | trước | bai-14 |
| 2, soạn thẻ | 后 | hòu | 1 | sau | bai-14 |
| 2, soạn thẻ | 这些 | zhèxiē | 1 | những cái này | bai-15 |
| 2, soạn thẻ | 那些 | nàxiē | 1 | những cái kia | bai-15 |
| 2, soạn thẻ | 哪些 | nǎxiē | 1 | những cái nào | bai-15 |
| 2, soạn thẻ | 一些 | yìxiē | 1 | một ít, một vài | bai-15 |
| 2, soạn thẻ | 有些 | yǒuxiē | 1 | có những | bai-15 |
| 2, soạn thẻ | 有的 | yǒude | 1 | có (người, cái) thì | bai-15 |
| 2, chỉ giảng | 只 | zhī | 1 | con, chiếc (để đếm) | bai-15 |
| 2, soạn thẻ | 店 | diàn | 1 | cửa hàng, tiệm | bai-15 |
| 2, soạn thẻ | 书店 | shūdiàn | 1 | hiệu sách | bai-15 |
| 2, soạn thẻ | 包子 | bāozi | 1 | bánh bao | bai-16 |
| 2, soạn thẻ | 饺子 | jiǎozi | 1 | sủi cảo | bai-16 |
| 2, soạn thẻ | 饭 | fàn | 1 | cơm; bữa ăn | bai-16 |
| 2, soạn thẻ | 有点儿 | yǒudiǎnr | 1 | hơi (điều không vừa ý) | bai-16 |
| 2, soạn thẻ | 上学 | shàngxué | 1 | đi học | bai-17 |
| 2, soạn thẻ | 上课 | shàngkè | 1 | vào học, lên lớp | bai-17 |
| 2, soạn thẻ | 下课 | xiàkè | 1 | tan học, hết tiết | bai-17 |
| 2, soạn thẻ | 小学 | xiǎoxué | 1 | trường tiểu học | bai-17 |
| 2, soạn thẻ | 中学 | zhōngxué | 1 | trường trung học | bai-17 |
| 2, soạn thẻ | 小学生 | xiǎoxuéshēng | 1 | học sinh tiểu học | bai-17 |
| 2, soạn thẻ | 中学生 | zhōngxuéshēng | 1 | học sinh trung học | bai-17 |
| 2, soạn thẻ | 大学生 | dàxuéshēng | 1 | sinh viên | bai-17 |
| 2, soạn thẻ | 读书 | dúshū | 1 | đọc sách; đi học | bai-17 |
| 2, soạn thẻ | 学 | xué | 1 | học | bai-17 |
| 2, soạn thẻ | 汉字 | Hànzì | 1 | chữ Hán | bai-17 |
| 2, soạn thẻ | 第 | dì | 1 | thứ (đứng trước số) | bai-17 |
| 2, soạn thẻ | 男朋友 | nánpéngyou | 1 | bạn trai (người yêu) | bai-18 |
| 2, soạn thẻ | 女朋友 | nǚpéngyou | 1 | bạn gái (người yêu) | bai-18 |
| 2, soạn thẻ | 小朋友 | xiǎopéngyǒu | 1 | em nhỏ, bạn nhỏ | bai-18 |
| 2, soạn thẻ | 家人 | jiārén | 1 | người nhà | bai-18 |
| 2, soạn thẻ | 女士 | nǚshì | 1 | bà, cô (lịch sự) | bai-18 |
| 2, soạn thẻ | 你们 | nǐmen | 1 | các bạn | bai-18 |
| 2, soạn thẻ | 他们 | tāmen | 1 | họ | bai-18 |
| 2, soạn thẻ | 她们 | tāmen | 1 | họ (toàn nữ) | bai-18 |
| 2, soạn thẻ | 它们 | tāmen | 1 | chúng nó (vật, con vật) | bai-18 |
| 2, soạn thẻ | 们 | men | 1 | (chỉ nhiều người) | bai-18 |
| 2, soạn thẻ | 事 | shì | 1 | việc, chuyện | bai-19 |
| 2, soạn thẻ | 没事 | méishì | 1 | không sao; rảnh | bai-19 |
| 2, soạn thẻ | 车 | chē | 1 | xe | bai-19 |
| 2, soạn thẻ | 火车 | huǒchē | 1 | tàu hỏa | bai-19 |
| 2, soạn thẻ | 病 | bìng | 1 | bệnh; ốm | bai-20 |
| 2, soạn thẻ | 看病 | kànbìng | 1 | đi khám bệnh | bai-20 |
| 2, soạn thẻ | 请问 | qǐngwèn | 1 | cho hỏi, xin hỏi | bai-20 |
| 2, soạn thẻ | 听见 | tīngjiàn | 1 | nghe thấy | bai-20 |
| 2, soạn thẻ | 不要 | búyào | 1 | đừng | bai-20 |
| 2, soạn thẻ | 好玩儿 | hǎowánr | 1 | vui, thú vị | bai-21 |
| 2, soạn thẻ | 好看 | hǎokàn | 1 | đẹp; hay (phim, sách) | bai-21 |
| 2, soạn thẻ | 好听 | hǎotīng | 1 | hay, êm tai | bai-21 |
| 2, soạn thẻ | 唱 | chàng | 1 | hát | bai-21 |
| 2, soạn thẻ | 歌 | gē | 1 | bài hát | bai-21 |
| 2, soạn thẻ | 电影院 | diànyǐngyuàn | 1 | rạp chiếu phim | bai-21 |
| 2, soạn thẻ | 雨 | yǔ | 1 | mưa | bai-21 |
| 2, soạn thẻ | 见 | jiàn | 1 | gặp; thấy | bai-21 |
| 2, soạn thẻ | 明年 | míngnián | 1 | sang năm | bai-22 |
| 2, soạn thẻ | 星期日 | xīngqīrì | 1 | Chủ nhật | bai-22 |
| 2, soạn thẻ | 星期天 | xīngqītiān | 1 | Chủ nhật (khẩu ngữ) | bai-22 |
| 2, soạn thẻ | 国 | guó | 1 | nước, quốc gia | bai-22 |
| 2, soạn thẻ | 你好 | nǐ hǎo | 1 | xin chào | bai-22 |
| 3, từ bù | 商场 | shāngchǎng | 2 | trung tâm mua sắm | hsk2-1 |
| 3, từ bù | 门口 | ménkǒu | 2 | cửa ra vào, trước cửa | hsk2-1 |
| 3, từ bù | 红茶 | hóngchá | 2 | hồng trà, trà đen | hsk2-1 |
| 3, từ bù | 绿茶 | lǜchá | 2 | trà xanh | hsk2-1 |
| 3, từ bù | 奶茶 | nǎichá | 2 | trà sữa | hsk2-1 |
| 3, từ bù | 网上 | wǎngshang | 2 | trên mạng | hsk2-1 |
| 3, từ bù | 本子 | běnzi | 2 | quyển vở | hsk2-1 |
| 3, từ bù | 公交车 | gōngjiāochē | 2 | xe buýt | hsk2-2 |
| 3, từ bù | 打车 | dǎchē | 2 | bắt taxi, gọi xe | hsk2-2 |
| 3, từ bù | 路上 | lùshang | 2 | trên đường | hsk2-2 |
| 3, từ bù | 出门 | chūmén | 2 | ra khỏi nhà | hsk2-2 |
| 3, từ bù | 回来 | huílái | 2 | về, quay lại (phía người nói) | hsk2-2 |
| 3, từ bù | 有时 | yǒushí | 2 | có lúc, đôi khi | hsk2-2 |
| 3, từ bù | 周 | zhōu | 2 | tuần | hsk2-2 |
| 3, từ bù | 姓名 | xìngmíng | 2 | họ tên | hsk2-3 |
| 3, từ bù | 高中 | gāozhōng | 2 | trường cấp ba | hsk2-10 |
| 3, từ bù | 开学 | kāixué | 2 | khai giảng, vào năm học | hsk2-10 |
| 3, từ bù | 从小 | cóngxiǎo | 2 | từ nhỏ | hsk2-10 |
| 3, từ bù | 名 | míng | 2 | vị, người (đếm người) | hsk2-11 |
| 3, từ bù | 间 | jiān | 2 | gian, phòng (đếm phòng) | hsk2-11 |
| 3, từ bù | 男孩儿 | nánháir | 2 | bé trai | hsk2-11 |
| 3, từ bù | 女孩儿 | nǚháir | 2 | bé gái | hsk2-11 |
| 3, từ bù | 外国 | wàiguó | 2 | nước ngoài | hsk2-11 |
| 3, từ bù | 词 | cí | 2 | từ (trong câu) | hsk2-13 |
| 3, từ bù | 不错 | búcuò | 2 | khá tốt, không tệ | hsk2-15 |
| 3, từ bù | 手 | shǒu | 2 | tay, bàn tay | hsk2-15 |
| 3, từ bù | 小孩儿 | xiǎoháir | 2 | trẻ con | hsk2-16 |
| 3, từ bù | 头 | tóu | 2 | đầu | hsk2-16 |

## Số thẻ từng cấp

| Cấp | Bài bây giờ | Thẻ bây giờ | Chuyển đi hoặc đến | Thẻ soạn mới | Bài sau chặng 2 | Thẻ sau chặng 2 |
| --- | --- | --- | --- | --- | --- | --- |
| HSK 1 | 12 | 172 | +61 | 76 | 22 | 309 |
| HSK 2 | 17 | 211 | -56 | 28 | 17 | 183 |
| HSK 3 | 30 | 340 | -5 |  | 30 | 335 |

HSK 2 còn 52 mục để lại cho chặng 3.


## Mã bài: chỗ dễ hỏng nhất

`TT.addLevel` trong `js/content.js` không đọc mã bài từ nội dung. Nó đếm số bài đã có của cấp rồi đánh số tiếp: `bai-13`, `bai-14`... Tiến độ, điểm kiểm tra và phiên học dở đều lưu theo mã này. Vì vậy:

- **Thêm bài ở cuối cấp**: 63 mã cũ giữ nguyên. Đây là cách phải dùng.
- **Chèn bài vào giữa, xóa bài, đổi chỗ bài**: mọi mã phía sau bị lệch, điểm của bài này thành điểm của bài khác. Cấm.
- Bài HSK 1 mới nằm ở file riêng, nạp ngay sau `content-hsk1b.js` và trước `content-hsk2.js`, để thứ tự học vẫn đúng.
- `tests/fixtures/lesson-ids.json` khóa cặp mã và tên của 63 bài. Bài nào đổi mã thì kiểm thử báo ngay.

Nếu sau này cần xếp lại thứ tự học, phải cho bài mang mã ghi sẵn trước, rồi mới đổi thứ tự.

## Dữ liệu của người học

| Dữ liệu | Lưu theo | Khi chuyển từ | Kiểm thử |
| --- | --- | --- | --- |
| Lịch ôn, trạng thái từ, ghi chú, yêu thích | Chữ Hán | Không đổi. Từ đã học giữ nguyên lịch | `preserve.test.js` |
| Bài đã xong, điểm kiểm tra bài | Mã bài | Không đổi nếu giữ quy tắc mã bài | `preserve.test.js` |
| Điểm thi thử | Ngăn riêng `tieng-trung-thi-thu` | Không đổi | `preserve.test.js`, `e2e.js` |
| Lượt thi, lượt làm bài đang dở | Bộ câu hỏi lưu kèm | Mở lại và làm tiếp được | `preserve.test.js`, `e2e.js` |
| Sao lưu cũ | File của người học | Nhập được, gộp không nhân đôi | `preserve.test.js` |
| Lượt luyện nói đang dở | Lời hội thoại | Giữ, vì hội thoại cũ không đổi | `e2e-speech.js` |

Người đã xong 12 bài HSK 1 sẽ thấy “Xong 12 trên 22 bài”. Trang phải nói rõ mười bài kia là bài bổ sung theo chuẩn mới. Người đang ở HSK 2 vẫn được dẫn tới bài HSK 2 kế tiếp, không bị kéo về HSK 1.

## Việc bắt buộc khi làm chặng 2

1. Làm cả ba nhóm của `moves-2.tsv` (chuyển 61 thẻ, tạo thẻ hoặc giảng 77 mục chưa có thẻ riêng, bù 28 từ) và đưa lên trang trong cùng một PR. So từng mục theo chữ, cách đọc và nghĩa, không theo chữ đơn thuần.
2. Sửa `tools/hsk3/senses.tsv` và `tests/fixtures/hsk3-golden.json` bằng tay cho các từ đổi bài, rồi chạy `node tools/build-hsk3.js`, `node tools/build-grammar.js`, `node tools/plan-moves.js`.
3. Thêm bản đang chạy vào `RELEASED` của `tools/build-mock-bank.js` rồi chạy lại, để lượt thi của bản đó luôn mở được.
4. Chạy bộ kiểm định của Codex (`tools/qa-hsk3`, nhánh `feature/codex-hsk3-qa`, do Codex phụ trách) trước và sau khi đổi nội dung, lấy bản đang chạy làm mốc. Không lượt thi cũ nào được hỏng.
5. Giữ nguyên mức tối thiểu ở `tests/content.test.js`. Thiếu từ thì bù từ, không hạ mức.
6. Từ bù phải có câu mẫu, phát âm và chữ viết như mọi từ khác.
