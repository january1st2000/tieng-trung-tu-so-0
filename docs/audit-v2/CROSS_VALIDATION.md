# Kiểm định chéo

Sinh tự động bởi `tools/cross-check.js`. Phần nhận định của người soát nằm ở CONTENT_CORRECTIONS.md.

## Số liệu trích từ mã nguồn

| Cấp độ | Bài học | Lượt thẻ từ | Câu luyện ngữ pháp | Câu tiếng Trung |
| --- | --- | --- | --- | --- |
| Làm quen | 4 |  |  |  |
| HSK 1 | 12 | 142 | 17 | 395 |
| HSK 2 | 17 | 204 | 33 | 598 |
| HSK 3 | 30 | 377 | 59 | 1086 |
| Tổng | 63 | 723 | 109 | 2079 |

Từ duy nhất 723, từ chỉ có chú thích 66, câu hỏi soạn sẵn 365. Từ loại của từng từ nằm ở js/word-info.js.

## Kết quả dò

| Phép dò | Còn phải xét | Đã xét, giữ nguyên |
| --- | --- | --- |
| 1. Một từ, nhiều pinyin trong câu | 0 | 6 |
| 2. Từ dạy và chú thích lệch nghĩa hoặc pinyin | 0 | 0 |
| 3. Cùng câu, khác bản dịch hoặc pinyin | 0 | 16 |
| 4. Câu ghi là sai nhưng là câu đúng ở chỗ khác | 0 | 2 |
| 5. Quy tắc viết theo lối tuyệt đối | 0 | 141 |
| 6. Từ dùng trước bài dạy | 0 | 33 |
| 7. Chữ đa âm: các cách đọc trên trang | 0 | 36 |
| 8. Pinyin câu khác thư viện độc lập | 0 | 13 |
| 9. Câu hỏi trùng lựa chọn hoặc hai đáp án giống nghĩa | 0 | 0 |
| 10. Hai từ khác nhau có cùng nghĩa tiếng Việt | 0 | 2 |
| 11. Từ không có nghĩa khi bấm vào | 0 | 0 |
| 12. File âm thanh thiếu | 0 | 0 |

### 1. Một từ, nhiều pinyin trong câu

So pinyin từng từ trong mọi câu với chú thích của từ đó.

Không còn mục nào phải xét.

Đã xét:

| Mục |  |  |  |  |
| --- | --- | --- | --- | --- |
| 不/bú | chuẩn bù | 51 chỗ: bai-3, bai-4, bai-10, bai-12, hsk2-2, hsk2-5 | 我不是老师。 | Biến điệu hoặc thanh nhẹ đúng quy tắc, có giảng ở bài Làm quen. |
| 不/bu | chuẩn bù | 12 chỗ: hsk3-2, hsk3-16, hsk3-19 | 质量好吗？贵不贵？ | Biến điệu hoặc thanh nhẹ đúng quy tắc, có giảng ở bài Làm quen. |
| 一/yí | chuẩn yī | 72 chỗ: bai-4, bai-5, bai-7, bai-8, bai-12, hsk2-1 | 一个人 | Biến điệu hoặc thanh nhẹ đúng quy tắc, có giảng ở bài Làm quen. |
| 一/yì | chuẩn yī | 43 chỗ: bai-8, hsk2-1, hsk2-2, hsk2-5, hsk2-8, hsk2-10 | 一本书 | Biến điệu hoặc thanh nhẹ đúng quy tắc, có giảng ở bài Làm quen. |
| 里/li | chuẩn lǐ | 32 chỗ: bai-11, hsk2-13, hsk2-15, hsk2-16, hsk3-4, hsk3-14 | 书在家里。 | Đứng sau danh từ hoặc động từ thì đọc nhẹ. |
| 上/shang | chuẩn shàng | 10 chỗ: hsk2-3, hsk3-15, hsk3-18, hsk3-20, hsk3-22, hsk3-30 | 名片上有他的名字和电话。 | Đứng sau danh từ hoặc động từ thì đọc nhẹ. |

### 2. Từ dạy và chú thích lệch nghĩa hoặc pinyin

So thẻ từ với bảng chú thích dùng khi bấm vào từ.

Không còn mục nào phải xét.

### 3. Cùng câu, khác bản dịch hoặc pinyin

Gom các câu có chữ Hán giống hệt nhau.

Không còn mục nào phải xét.

Đã xét:

| Mục |  |  |  |
| --- | --- | --- | --- |
| 您好 | bai-1: Chào ông, chào bà! / bai-1: Chào ông! |  | Cùng nghĩa, chỉ khác cách xưng hô hoặc câu chữ theo ngữ cảnh. |
| 谢谢您 | bai-1: Cảm ơn ông, cảm ơn bà! / hsk2-14: Cảm ơn anh! |  | Cùng nghĩa, chỉ khác cách xưng hô hoặc câu chữ theo ngữ cảnh. |
| 谢谢你再见 | bai-1: Cảm ơn bạn, tạm biệt! / bai-11: Cảm ơn em! Chào em! |  | Cùng nghĩa, chỉ khác cách xưng hô hoặc câu chữ theo ngữ cảnh. |
| 现在几点 | bai-6: Bây giờ là mấy giờ? / bai-6: Bây giờ là mấy giờ? / bai-6: Bây giờ mấy giờ? |  | Cùng nghĩa, chỉ khác cách xưng hô hoặc câu chữ theo ngữ cảnh. |
| 九十九块 | bai-8: Chín mươi chín tệ. / hsk3-17: Chín mươi chín tệ ạ. |  | Cùng nghĩa, chỉ khác cách xưng hô hoặc câu chữ theo ngữ cảnh. |
| 他是谁 | bai-11: Anh ấy là ai? / bai-12: Anh ấy là ai vậy? |  | Cùng nghĩa, chỉ khác cách xưng hô hoặc câu chữ theo ngữ cảnh. |
| 你在做什么 | bai-11: Bạn đang làm gì? / hsk3-23: Bạn đang làm gì đấy? |  | Cùng nghĩa, chỉ khác cách xưng hô hoặc câu chữ theo ngữ cảnh. |
| 您贵姓 | hsk2-3: Xin hỏi ông, bà họ gì ạ? / hsk2-3: Xin hỏi ông, bà họ gì? |  | Cùng nghĩa, chỉ khác cách xưng hô hoặc câu chữ theo ngữ cảnh. |
| 你们有孩子吗 | hsk2-4: Hai người có con chưa? / hsk2-4: Anh chị có con không? |  | Cùng nghĩa, chỉ khác cách xưng hô hoặc câu chữ theo ngữ cảnh. |
| 你爸爸妈妈住在哪儿 | hsk2-4: Bố mẹ bạn sống ở đâu? / hsk2-4: Bố mẹ anh sống ở đâu? |  | Cùng nghĩa, chỉ khác cách xưng hô hoặc câu chữ theo ngữ cảnh. |
| 你们公司有多少人 | hsk2-11: Công ty các bạn có bao nhiêu người? / hsk2-11: Công ty bạn có bao nhiêu người? |  | Cùng nghĩa, chỉ khác cách xưng hô hoặc câu chữ theo ngữ cảnh. |
| 我去过两次北京 | hsk2-17: Tôi đã đến Bắc Kinh hai lần. / hsk2-17: Tôi đã đi Bắc Kinh hai lần. |  | Cùng nghĩa, chỉ khác cách xưng hô hoặc câu chữ theo ngữ cảnh. |
| 你今天怎么迟到了 | hsk3-4: Sao hôm nay bạn đến muộn vậy? / hsk3-4: Sao hôm nay bạn đi muộn? |  | Cùng nghĩa, chỉ khác cách xưng hô hoặc câu chữ theo ngữ cảnh. |
| 你怎么了 | hsk3-5: Bạn làm sao vậy? / hsk3-10: Bạn sao thế? |  | Cùng nghĩa, chỉ khác cách xưng hô hoặc câu chữ theo ngữ cảnh. |
| 你有什么建议 | hsk3-7: Bạn có góp ý gì? / hsk3-7: Bạn có đề xuất gì? |  | Cùng nghĩa, chỉ khác cách xưng hô hoặc câu chữ theo ngữ cảnh. |
| 我以为今天是星期六 | hsk3-26: Tôi tưởng hôm nay là thứ Bảy. / hsk3-26: Tôi cứ tưởng hôm nay là thứ Bảy. |  | Cùng nghĩa, chỉ khác cách xưng hô hoặc câu chữ theo ngữ cảnh. |

### 4. Câu ghi là sai nhưng là câu đúng ở chỗ khác

Đáp án sai có thể đúng ngữ pháp mà sai nghĩa; phải đọc từng câu hỏi.

Không còn mục nào phải xét.

Đã xét:

| Mục |  |  |  |  |
| --- | --- | --- | --- | --- |
| 这条裤子太长了 | hsk3-2, đáp án sai | câu hỏi: Câu nào có nghĩa “Cái quần này dài bao nhiêu?” | đúng ở hsk3-1, ví dụ của 长 | Câu đúng ngữ pháp, dùng làm đáp án nhiễu vì khác nghĩa. Câu hỏi hỏi về nghĩa nên không mâu thuẫn. |
| 这件衣服很便宜 | hsk3-5, đáp án sai | câu hỏi: Câu nào có nghĩa “Cái áo này hơi đắt”? | đúng ở hsk2-1, ví dụ của 便宜 | Câu đúng ngữ pháp, dùng làm đáp án nhiễu vì khác nghĩa. Câu hỏi hỏi về nghĩa nên không mâu thuẫn. |

### 5. Quy tắc viết theo lối tuyệt đối

Mọi câu giảng có chữ chỉ, luôn, phải, không dùng… để người đọc so với ví dụ ở các bài khác.

Không còn mục nào phải xét.

Đã xét:

| Mục |  |  |
| --- | --- | --- |
| bai-1¦Đặt câu hỏi với 吗¦lưu ý¦ee9789da | 你好 là lời chào, không có nghĩa “bạn khỏe”. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| bai-1¦Đặt câu hỏi với 吗¦điều kiện¦1a5b7048 | Khi trả lời, bạn nhắc lại từ chính, không có chữ riêng nghĩa là “có”: hỏi 好吗？ thì đáp 很好。 | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| bai-1¦Đặt câu hỏi với 吗¦vì sao¦53fe7532 | 吗 phải đứng sau một câu kể trọn vẹn. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| bai-1¦Đặt câu hỏi với 吗¦bài luyện¦ecd5c449 | không có 吗 thì 你们好 chỉ là lời chào. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| bai-2¦Nói tên với 叫, nói “là” với 是¦lưu ý¦2fd18e19 | 他 và 她 đọc giống hệt nhau, chỉ khác chữ viết: 他 là nam, 她 là nữ. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| bai-2¦Nói tên với 叫, nói “là” với 是¦điều kiện¦9fd8c32f | Tả người hay cảm xúc bằng tính từ thì dùng 很, không dùng 是: 我很高兴. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| bai-3¦Nói “không” với 不¦vì sao¦428fe8d4 | 不 không đứng thẳng trước danh từ, “không phải là” phải nói đủ 不是. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| bai-4¦Ghép số từ 11 đến 99¦điều kiện¦5a2a26c1 | Từ 11 đến 19 không thêm 一 ở đầu: 11 là 十一, không phải 一十一. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| bai-4¦Ghép số từ 11 đến 99¦vì sao¦a70052d9 | Tiếng Việt nói tắt “hai mốt” được, tiếng Trung phải có đủ 十. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| bai-4¦Hỏi tuổi: 几岁 hay 多大¦điều kiện¦5a141abb | Nói “không phải … tuổi” thì phải có 是: 我不是二十岁. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| bai-4¦Hỏi tuổi: 几岁 hay 多大¦bài luyện¦5436e942 | Nói tuổi thì không cần 是, nhưng phủ định tuổi thì phải dùng 不是. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| bai-5¦Có và không có: 有 / 没有¦giảng¦d582e5cd | Riêng 有 phủ định bằng 没, không dùng 不. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| bai-5¦Có và không có: 有 / 没有¦lưu ý¦f49bc542 | Trước từ dùng để đếm như 个, 口, “hai” là 两 (liǎng), không phải 二: 两个人. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| bai-5¦Có và không có: 有 / 没有¦điều kiện¦8ca9e272 | Muốn hỏi thì thêm 吗 vào cuối: 你有妹妹吗？ Nói “không có” thì thường không kèm số: 我没有妹妹. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| bai-5¦Có và không có: 有 / 没有¦vì sao¦0b39e569 | 有 chỉ phủ định bằng 没, không đi với 不. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| bai-5¦Có và không có: 有 / 没有¦bài luyện¦166d61fe | Số hai đứng một mình trước 个 thì dùng 两, và “không có” là 没有. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| bai-5¦Của ai: 的¦bài luyện¦13979a41 | “Mẹ của Lý Hoa” phải nói theo thứ tự Lý Hoa, 的, mẹ. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| bai-6¦Thời gian đứng trước động từ¦giảng¦796d4348 | Tiếng Việt nói “tôi làm việc ngày mai” được, tiếng Trung thì không: từ chỉ lúc nào (hôm nay, lúc ba giờ…) đứng trước động từ, có thể ở trước hoặc sau chủ ngữ. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| bai-6¦Thời gian đứng trước động từ¦lưu ý¦b6491798 | Hai giờ là 两点, không phải 二点. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| bai-6¦Thời gian đứng trước động từ¦điều kiện¦46d2aa04 | Câu phủ định thì 不 đứng sau từ chỉ thời gian, ngay trước động từ: 我明天不工作. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| bai-6¦Thời gian đứng trước động từ¦vì sao¦016cc1ff | Từ chỉ lúc nào phải đứng trước động từ, không đặt ở cuối câu như tiếng Việt. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| bai-7¦Muốn: 想 và 要¦vì sao¦ee931217 | 想 đi thẳng với đồ vật thì không thành “muốn lấy”, phải có việc muốn làm ở giữa. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| bai-8¦Lượng từ: từ dùng để đếm¦vì sao¦86e710c6 | Giữa số và đồ vật phải có lượng từ, không bỏ được như “ba sách”. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| bai-8¦Lượng từ: từ dùng để đếm¦bài luyện¦fe9322bc | 那 là “kia”, không phải “này”. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| bai-10¦Câu tả: 很 + tính từ¦giảng¦75b32713 | Trước tính từ thường có 很, nhiều khi chỉ để câu nghe trọn vẹn chứ không hẳn là “rất”. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| bai-10¦Thích làm gì: 喜欢¦điều kiện¦7cf0266a | Nói “không thích” là 不喜欢, không dùng 没. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| bai-11¦Hai chữ “không”: 没 và 不¦giảng¦638c838a | Với 是, 喜欢 và từ chỉ tính chất như 冷, 贵 thì thường dùng 不, kể cả khi nói chuyện hôm qua: 昨天不冷. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| bai-12¦Tuần trước, tháng sau: 上, 下¦điều kiện¦5d96ecec | Ngày thì không dùng cách này mà nói 昨天, 明天. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| bai-12¦Tuần trước, tháng sau: 上, 下¦vì sao¦c3cbe4f6 | Tiếng Việt nói “tháng sau”, tiếng Trung đặt 下 lên trước và phải có 个. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| bai-12¦Nhiều người: 们¦bài luyện¦a37a5ca3 | Không có 们 thì 他 là “anh ấy”. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk2-1¦Hỏi giá theo cân¦lưu ý¦1d693b89 | Một 斤 chỉ bằng nửa ký. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk2-3¦Họ và tên: 姓 và 叫¦giảng¦e8d651e2 | Câu hỏi lịch sự là 您贵姓？, khi trả lời chỉ dùng 姓, không dùng 贵姓. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk2-3¦Họ và tên: 姓 và 叫¦vì sao¦99054713 | 贵姓 là cách nói kính trọng khi hỏi người khác, không dùng cho họ của mình. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk2-3¦Họ và tên: 姓 và 叫¦bài luyện¦bcc317fd | 贵姓 chỉ để hỏi. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk2-3¦Làm nhẹ câu nói: 一下¦điều kiện¦083abf47 | Câu có 不 hoặc 没 thường không dùng 一下. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk2-4¦Tất cả đều: 都¦điều kiện¦c3cca787 | 他们都不去 là “họ đều không đi”. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk2-4¦Tất cả đều: 都¦điều kiện¦e4e16ea0 | Còn 不都 là “không phải ai cũng”. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk2-4¦Tất cả đều: 都¦vì sao¦4f08b43e | “Tất cả họ” đặt “tất cả” ở đầu, còn 都 phải đứng sau 他们. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk2-5¦Gọi món với 来¦vì sao¦115bb8fb | “Cho hai bia” thì tiếng Việt nói được, tiếng Trung phải có 杯 ở giữa. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk2-5¦Nói gọn “cái …” với 的¦giảng¦ad64e560 | Khi ai cũng hiểu đang nói về thứ gì, bỏ luôn danh từ: 辣的 là “món cay”. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk2-6¦Cách bao xa: 离¦vì sao¦4367bfc7 | Nơi thứ hai phải đứng sau 离, còn 远 hoặc 近 đứng cuối câu. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk2-6¦Mất bao lâu¦bài luyện¦33b433e0 | Câu có 四分钟 chỉ là bốn phút. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk2-7¦Đoán việc sắp tới: 可能, 会¦vì sao¦6fa79fdf | 不可能 nghĩa là “không thể nào”, chắc chắn hơn hẳn “có lẽ không”. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk2-8¦Màu đứng trước đồ vật¦giảng¦645a4600 | Nếu đã rõ là thứ gì, chỉ cần màu và 的. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk2-8¦Màu đứng trước đồ vật¦điều kiện¦404e1d44 | Nói “không phải màu đỏ” thì dùng 不是红的. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk2-8¦Màu đứng trước đồ vật¦vì sao¦da58f42c | Màu phải đứng trước đồ vật, không đứng sau như tiếng Việt. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk2-9¦A hay B: 还是¦điều kiện¦d58796c1 | 还是 là “hay” khi phải chọn một. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk2-9¦A hay B: 还是¦bài luyện¦4537093a | Câu có 也 hỏi “cũng đi taxi à”, không phải hỏi chọn. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk2-9¦Rủ nhau: 一起…吧¦vì sao¦d32710ec | 一起 phải đứng trước động từ 去. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk2-10¦Nhấn vào thời điểm: 是…的¦giảng¦db8200c4 | Việc đã xảy ra rồi, bạn chỉ muốn hỏi hoặc nói rõ khi nào, ở đâu, bằng gì. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk2-10¦Nhấn vào thời điểm: 是…的¦vì sao¦2c285391 | Đã dùng 是 để nhấn vào thời điểm thì cuối câu là 的, không phải 了. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk2-10¦Đã từng: 过¦điều kiện¦c8e77d25 | Không dùng 不 với 过, phải dùng 没 hoặc 没有. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk2-11¦Hơn: 比¦vì sao¦92de42f7 | Trong câu có 比 không đặt 很 trước tính từ. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk2-12¦Cùng với ai: 跟…一起¦giảng¦f5861f66 | Người đi cùng luôn đứng trước động từ, không để cuối câu như tiếng Việt. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk2-12¦Cùng với ai: 跟…一起¦vì sao¦3a3ef505 | 跟 và người đi cùng phải đứng trước động từ. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk2-14¦Đi về phía nào: 向¦vì sao¦5036dab0 | Hướng đi phải đứng trước động từ 走. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk2-14¦Đi về phía nào: 向¦bài luyện¦361788b9 | 向 đứng trước chữ chỉ hướng. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk2-14¦Đi về phía nào: 向¦bài luyện¦5d0f9150 | 左 là trái, 右 là phải. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk2-16¦Đúng lúc này đang: 正在¦điều kiện¦9c228f5f | Muốn nói “không phải đang làm” thì dùng 没在, không nói 不正在: 他没在睡觉. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk2-17¦Làm hay, làm dở: 得¦vì sao¦dfd02b7f | Có 汉语 đi sau động từ thì phải nhắc lại 说 rồi mới thêm 得. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-1¦Vật ở đâu: 在 và 有¦giảng¦f2c68da8 | Từ chỉ vị trí đứng sau đồ vật: “trên bàn” là 桌子上面. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-1¦Vật ở đâu: 在 và 有¦điều kiện¦747f30ea | Sau tên nước, tên thành phố không thêm 里面 hay 上面: chỉ nói 在中国. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-1¦Vật ở đâu: 在 và 有¦bài luyện¦2b5ee129 | Phủ định của 有 là 没有, và chỗ chứa phải đứng đầu câu. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-2¦Hỏi kích cỡ: 多 + tính từ¦bài luyện¦e0cd89b1 | Hỏi mức độ dùng 多 trước tính từ, không dùng 多少. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-3¦Bằng nhau: 跟…一样¦điều kiện¦fc154ffe | Trong khuôn này không dùng 比. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-3¦Bằng nhau: 跟…一样¦vì sao¦6632777d | Tiếng Việt nói “giống của bạn”, còn 一样 phải đứng sau cả cụm 跟你的. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-4¦Muộn hay sớm: 才 và 就¦điều kiện¦da51c0e1 | Khi nói về một khoảng thời gian ngắn, 才 lại có nghĩa là “mới chỉ”: 我才到十分钟. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-4¦Vì … nên …: 因为…所以…¦điều kiện¦2f232b14 | Khi đó không dùng 所以. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-5¦Xin phép: 可以…吗？¦vì sao¦e1d312fd | 会 là “biết làm” hoặc “sẽ”, không dùng để xin phép. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-5¦Hơi …: 有点儿¦điều kiện¦574d4a3e | Không dùng 有点儿 để khen. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-6¦Kết quả của việc làm: 错, 到¦giảng¦66cbffcf | Từ chỉ kết quả đứng ngay sau động từ: 说错 là “nói sai”, 找到 là “tìm thấy”. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-6¦Để ai, bảo ai làm gì: 让¦giảng¦c3ea3ebe | 让 dùng khi việc của mình khiến người khác phải làm gì, khi bảo ai làm gì, hoặc khi xin để mình làm: 让我… là “để tôi…”. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-6¦Để ai, bảo ai làm gì: 让¦bài luyện¦a3979fcb | Người ra lời bảo đứng trước 让, người phải làm đứng ngay sau 让. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-7¦Nếu … thì …: 如果…就…¦giảng¦7f3767ad | 就 đứng sau chủ ngữ của vế thứ hai, trước phần còn lại: động từ, 不, hoặc từ chỉ thời gian. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-7¦Nếu … thì …: 如果…就…¦giảng¦8fb9dcd0 | Vế hai không có chủ ngữ thì 就 đứng đầu vế. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-7¦Nếu … thì …: 如果…就…¦điều kiện¦88104dc5 | Khi nói chuyện có thể bỏ 如果, chỉ giữ 就: 太贵我就不买. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-7¦Nếu … thì …: 如果…就…¦điều kiện¦91301528 | Đừng dịch “thì tôi” thành 就我: 我 phải đứng trước 就. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-7¦Khuyên nhẹ nhàng: 最好¦vì sao¦9438b20c | 不要 đứng sau 最好, không đặt 不 trước 最好. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-8¦Mời ai làm gì: 请¦điều kiện¦fa482288 | Câu không có người mời, mở đầu bằng 请, là lời “xin mời, làm ơn”: 请坐, 请等一下. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-8¦Mời ai làm gì: 请¦điều kiện¦21fc6a67 | Lúc đó không có chuyện ai trả tiền. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-9¦Hai cách chúc: 恭喜 và 祝¦lưu ý¦632d0377 | Khi chúc, có thể bỏ luôn 祝你 và chỉ nói 新年快乐, 生日快乐. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-9¦Hai cách chúc: 恭喜 và 祝¦vì sao¦e279e3c2 | Kỳ thi chưa diễn ra nên phải dùng 祝. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-10¦Khuyên đừng: 别¦vì sao¦680d5731 | 不说话 chỉ kể rằng ai đó không nói chuyện. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-11¦Đáp lời khen¦giảng¦3ba27e88 | Thay vì chỉ nói cảm ơn, người Trung Quốc hay khiêm tốn trước. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-11¦Đáp lời khen¦điều kiện¦57e489b2 | 哪里 còn là từ hỏi “ở đâu”, như 你去哪里？ Khi đáp lời khen, nó chỉ có nghĩa “đâu có”. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-12¦Nhờ có ai: 多亏¦điều kiện¦49ec2b42 | 多亏 chỉ dùng cho kết quả tốt. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-12¦Nhờ có ai: 多亏¦vì sao¦31a6b9c4 | Bị ốm là chuyện không hay, không thể nói “nhờ có” bằng 多亏. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-12¦Sắp …: 就要…了¦điều kiện¦f1c296f2 | Nếu câu có mốc giờ như 明天, 八点 thì dùng 就要…了, không dùng 快要…了. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-12¦Sắp …: 就要…了¦vì sao¦ec489253 | Mốc thời gian phải đứng trước 就要, không chen vào giữa 就要 và động từ. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-13¦Cực kỳ: 极了¦vì sao¦c74f5592 | 极了 đã nghĩa là “cực kỳ”, không dùng thêm 很. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-14¦Giống như: 像…一样¦giảng¦dd19377b | Chỉ nói giống nhau thì bỏ 一样 và tính từ. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-14¦Giống như: 像…一样¦bài luyện¦785ad73a | 不 đứng ngay trước 像, và chỉ nói giống hay không thì không cần 一样. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-14¦Hơn nhiều, hơn một chút¦điều kiện¦d71b37f4 | Trong câu có 比, không đặt 很, 非常 hay 有点儿 trước tính từ. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-14¦Hơn nhiều, hơn một chút¦vì sao¦9c695845 | Trong câu có 比, không đặt 很 trước tính từ. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-14¦Hơn nhiều, hơn một chút¦bài luyện¦23e8f0ba | 有点儿 không dùng trong câu có 比. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-15¦Khi, lúc: …的时候¦điều kiện¦7d644949 | Muốn hỏi “khi nào” thì dùng 什么时候, không có 的. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-16¦Hỏi “có … không”: A不A¦điều kiện¦f7f267fb | Từ hai chữ thường chỉ lặp chữ đầu: 喜不喜欢. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-16¦Hỏi “có … không”: A不A¦điều kiện¦14219053 | Không đặt 很 trước phần lặp lại. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-16¦Hỏi “có … không”: A不A¦bài luyện¦ac812b25 | Đã lặp 喝不喝 thì không thêm 吗, và hai chữ 喝 phải đứng sát 不. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-16¦Ăn no, làm xong: 饱, 好¦giảng¦c8ea92e9 | Lại là từ chỉ kết quả đứng sau động từ. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-16¦Ăn no, làm xong: 饱, 好¦vì sao¦4755f395 | Đã có 还没 (vẫn chưa) thì cuối câu không dùng 了. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-16¦Ăn no, làm xong: 饱, 好¦bài luyện¦638acac2 | 好 đứng sau 做 để chỉ đã xong. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-17¦Đọc giá: 元 và 角¦điều kiện¦e5fb85d8 | 2 tệ đọc là 两元 hoặc 两块, không dùng 二. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-17¦Đọc giá: 元 và 角¦điều kiện¦0f66b907 | Khi nói nhanh, chữ chỉ hào ở cuối hay được bỏ: 两块五 là 2,5 tệ. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-17¦Đọc giá: 元 và 角¦vì sao¦655ef7d1 | Trước 块 hay 元, số 2 đứng một mình phải là 两. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-19¦Được hay không được: 听得懂, 听不懂¦vì sao¦1e180882 | 不 phải chen vào giữa 听 và 懂, không đứng trước 听. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-19¦Trước … rồi …: 先…再…¦điều kiện¦ed705510 | 再 ở đây nghĩa là “rồi hãy”, không phải “lại”. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-20¦Không … cũng không …¦giảng¦de0ecdb2 | Nói mức vừa phải. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-20¦Không … cũng không …¦điều kiện¦570451a2 | Hai tính từ phải trái nghĩa nhau thì mới ra ý “vừa phải”. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-20¦Không … cũng không …¦điều kiện¦7c9ee76c | Với động từ thì chỉ là không làm cả hai việc: 他不吃也不喝. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-20¦Không … cũng không …¦vì sao¦f9602943 | Nói một tính chất không có thì đặt 不 trước tính từ. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-20¦Đã đổi khác: tính từ + 了¦điều kiện¦258c569c | Mẫu 太…了 thì khác, chỉ nghĩa là “quá”. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-20¦Đã đổi khác: tính từ + 了¦vì sao¦5a30b1ec | Chỉ tả lại chuyện đã qua, không có gì đổi khác, nên không dùng 了. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-21¦Ở phía nào: phương hướng + 边¦điều kiện¦e35b4c30 | Chữ 的 trước từ chỉ hướng có cũng được, không có cũng được. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-21¦Ở giữa hai nơi¦giảng¦01c30609 | Khi ai cũng hiểu ở giữa cái gì thì chỉ cần nói 在中间. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-21¦Ở giữa hai nơi¦điều kiện¦2d2f94e5 | Nói giữa một nhóm hay giữa một nơi thì chỉ cần một từ phía trước: 我们中间, 城市中间. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-21¦Ở giữa hai nơi¦vì sao¦7b4301bb | 中间 phải đứng sau hai nơi, ngược với “ở giữa” của tiếng Việt. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-22¦Xong xuôi: động từ + 好¦giảng¦8f7608db | 好 khác 完: 完 chỉ là hết việc, 好 là đã xong và sẵn sàng dùng được. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-23¦Vừa … vừa …: 一边…一边…¦điều kiện¦c702b08d | Người làm chỉ nói một lần, đứng trước 一边 đầu tiên, và cả hai việc phải do cùng người đó làm. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-23¦Vừa … vừa …: 一边…一边…¦điều kiện¦28eac6ae | 一边 chỉ đi với việc làm, không đi với tính từ. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-23¦Vừa … vừa …: 一边…一边…¦vì sao¦f33b10a3 | Rẻ và ngon là tính chất, không phải việc làm, nên dùng 又…又…. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-25¦Biết bao: 多么…啊¦vì sao¦bcccb5e9 | 多么 đã nói mức độ rồi nên không dùng thêm 很. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-25¦Người thì … người thì …¦vì sao¦0b3e7fd8 | “Người thì” phải nói là 有人, chỉ một chữ 人 thì không đủ. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-26¦Làm một cách …: 地¦giảng¦30e9a76a | Cả hai đều đọc là de. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-26¦Tưởng nhầm: 以为¦điều kiện¦0fc3f70b | Ai tưởng nhầm cũng dùng được, không chỉ 我: 他以为你是学生. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-27¦Tuy … nhưng …: 虽然…但是…¦điều kiện¦74c77b63 | 虽然 là “tuy”, không phải “tuy nhiên”. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-27¦Tuy … nhưng …: 虽然…但是…¦điều kiện¦e06ac8a5 | Đầu vế sau không dùng 虽然 thay cho 但是. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-27¦Tuy … nhưng …: 虽然…但是…¦vì sao¦06c91aa9 | 但是 phải mở đầu vế sau, đứng trước người. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-27¦Hai chữ “hay, hoặc”¦giảng¦9b3f062c | 还是 dùng khi phải chọn một, kể cả trong câu có “không biết”: 我不知道今天去还是明天去. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-27¦Hai chữ “hay, hoặc”¦điều kiện¦561947c4 | 或者 không dùng để hỏi chọn một: “trà hay cà phê?” phải nói với 还是. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-27¦Hai chữ “hay, hoặc”¦vì sao¦cdb732cc | Còn đang phải chọn một trong hai thì dùng 还是. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-28¦Càng … càng …: 越…越…¦bài luyện¦c279484f | Phải có đủ hai chữ 越, một trước việc làm, một trước tính từ. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-28¦Suốt, vẫn luôn: 一直¦điều kiện¦223c8a3a | Khi chỉ đường, 一直走 nghĩa là “đi thẳng”. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-29¦Ngoài … ra: 除了¦giảng¦c3d7d02f | Với 都 thì A bị loại ra (trừ A, tất cả đều). | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-29¦Ngoài … ra: 除了¦bài luyện¦e645f528 | Người bị trừ ra đứng ngay sau 除了, còn 大家都 là tất cả người còn lại. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-29¦Khiến cho: 使¦giảng¦47e32f38 | Bảo ai làm việc gì thì dùng 让, mời hoặc nhờ thì dùng 请, không dùng 使. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-29¦Khiến cho: 使¦vì sao¦a9b18820 | 使 chỉ nói cảm xúc hay thay đổi được gây ra, không dùng để giao việc. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-30¦Xử lý một vật: 把¦giảng¦473a658b | Động từ không đứng một mình ở cuối: phía sau phải có gì đó, như kết quả, nơi chốn, người nhận hoặc 了. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-30¦Xử lý một vật: 把¦điều kiện¦cd8f8a22 | Từ như 喜欢, 知道, 有 không làm đồ vật thay đổi nên không dùng với 把. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-30¦Xử lý một vật: 把¦vì sao¦2b8e42c4 | 没 phải đứng trước 把, không đứng trước động từ. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |
| hsk3-30¦Bị, được: 被¦giảng¦f6ac95b8 | Thứ tự giống “bị” của tiếng Việt, nhưng chỉ dùng khi có người hay vật khác tác động. | Đã đọc và so với ví dụ, không trái câu nào trong giáo trình. |

### 6. Từ dùng trước bài dạy

Bấm vào từ vẫn hiện nghĩa. Bộ kiểm thử cho tối đa hai từ mỗi bài.

Không còn mục nào phải xét.

Đã xét:

| Mục |  |  |  |  |
| --- | --- | --- | --- | --- |
| bai-4/个 | dạy ở bai-5 | 8 | 我认识九个老师。 | Có chú thích khi bấm vào chữ, nằm trong mức tối đa hai từ mỗi bài. |
| bai-4/月 | dạy ở bai-6 | 1 | 二月 | Có chú thích khi bấm vào chữ, nằm trong mức tối đa hai từ mỗi bài. |
| bai-5/和 | dạy ở bai-7 | 1 | 我有一个哥哥和两个妹妹。 | Có chú thích khi bấm vào chữ, nằm trong mức tối đa hai từ mỗi bài. |
| bai-10/我们 | dạy ở bai-12 | 2 | 下午下雨了，我们去看电影了。 | Có chú thích khi bấm vào chữ, nằm trong mức tối đa hai từ mỗi bài. |
| bai-10/吧 | dạy ở hsk2-13 | 1 | 那我们看电影吧！ | Trợ từ rủ rê, xuất hiện sớm trong hội thoại. Bấm vào chữ có nghĩa “nhé, đi (rủ hoặc gợi ý)”. |
| bai-11/同学 | dạy ở bai-12 | 1 | 在，她在睡觉。你是她的同学吗？ | Có chú thích khi bấm vào chữ, nằm trong mức tối đa hai từ mỗi bài. |
| bai-12/吧 | dạy ở hsk2-13 | 1 | 好，我们去吧！ | Trợ từ rủ rê, xuất hiện sớm trong hội thoại. Bấm vào chữ có nghĩa “nhé, đi (rủ hoặc gợi ý)”. |
| hsk2-3/问 | dạy ở hsk2-13 | 1 | 您好，请问，您贵姓？ | Có chú thích khi bấm vào chữ, nằm trong mức tối đa hai từ mỗi bài. |
| hsk2-4/还 | dạy ở hsk2-15 | 1 | 我还没吃。 | Có chú thích khi bấm vào chữ, nằm trong mức tối đa hai từ mỗi bài. |
| hsk2-6/吧 | dạy ở hsk2-13 | 1 | 你休息二十分钟吧。 | Trợ từ rủ rê, xuất hiện sớm trong hội thoại. Bấm vào chữ có nghĩa “nhé, đi (rủ hoặc gợi ý)”. |
| hsk2-7/大 | dạy ở hsk2-8 | 3 | 河内的冬天不下雪，可是风很大。 | Có chú thích khi bấm vào chữ, nằm trong mức tối đa hai từ mỗi bài. |
| hsk2-7/吧 | dạy ở hsk2-13 | 1 | 明天带雨伞吧！ | Trợ từ rủ rê, xuất hiện sớm trong hội thoại. Bấm vào chữ có nghĩa “nhé, đi (rủ hoặc gợi ý)”. |
| hsk2-8/吧 | dạy ở hsk2-13 | 1 | 穿那件黑西服吧。 | Trợ từ rủ rê, xuất hiện sớm trong hội thoại. Bấm vào chữ có nghĩa “nhé, đi (rủ hoặc gợi ý)”. |
| hsk2-9/吧 | dạy ở hsk2-13 | 7 | 这个周末我们一起去游泳吧！ | Trợ từ rủ rê, xuất hiện sớm trong hội thoại. Bấm vào chữ có nghĩa “nhé, đi (rủ hoặc gợi ý)”. |
| hsk2-12/吧 | dạy ở hsk2-13 | 2 | 你跟我一起去吧！ | Trợ từ rủ rê, xuất hiện sớm trong hội thoại. Bấm vào chữ có nghĩa “nhé, đi (rủ hoặc gợi ý)”. |
| hsk2-13/走 | dạy ở hsk2-14 | 1 | 我们走吧！ | Có chú thích khi bấm vào chữ, nằm trong mức tối đa hai từ mỗi bài. |
| hsk2-13/大家 | dạy ở hsk2-17 | 1 | 今天大家都在教室里看书。 | Có chú thích khi bấm vào chữ, nằm trong mức tối đa hai từ mỗi bài. |
| hsk2-14/得 | dạy ở hsk2-17 | 1 | 他走得很快。 | Có chú thích khi bấm vào chữ, nằm trong mức tối đa hai từ mỗi bài. |
| hsk2-14/又 | dạy ở hsk3-14 | 1 | 他昨天又来了。 | Mẫu 又…又… được giảng ngay ở hsk3-1, trước thẻ từ. |
| hsk3-1/又 | dạy ở hsk3-14 | 10 | 公共汽车又慢又热。 | Mẫu 又…又… được giảng ngay ở hsk3-1, trước thẻ từ. |
| hsk3-3/一点儿 | dạy ở hsk3-5 | 1 | 是，房子小一点儿，可是很干净。 | Có chú thích khi bấm, bài hsk3-5 dạy đủ năm cách dùng. |
| hsk3-4/一点儿 | dạy ở hsk3-5 | 1 | 明天早一点儿起床吧！ | Có chú thích khi bấm, bài hsk3-5 dạy đủ năm cách dùng. |
| hsk3-4/又 | dạy ở hsk3-14 | 1 | 我七点半才起床，路上又堵车。 | Mẫu 又…又… được giảng ngay ở hsk3-1, trước thẻ từ. |
| hsk3-6/真 | dạy ở hsk3-11 | 1 | 真不好意思，我走错路了。 | Có chú thích khi bấm vào chữ, nằm trong mức tối đa hai từ mỗi bài. |
| hsk3-6/时间 | dạy ở hsk3-8 | 1 | 下次我一定注意时间。 | Có chú thích khi bấm vào chữ, nằm trong mức tối đa hai từ mỗi bài. |
| hsk3-7/难 | dạy ở hsk3-19 | 1 | 我认为这个计划有点儿难。 | Có chú thích khi bấm vào chữ, nằm trong mức tối đa hai từ mỗi bài. |
| hsk3-7/时间 | dạy ở hsk3-8 | 2 | 我认为这个计划时间太长了。 | Có chú thích khi bấm vào chữ, nằm trong mức tối đa hai từ mỗi bài. |
| hsk3-7/累 | dạy ở hsk3-10 | 1 | 同事都同意，他们觉得太累了。 | Có chú thích khi bấm vào chữ, nằm trong mức tối đa hai từ mỗi bài. |
| hsk3-8/真 | dạy ở hsk3-11 | 2 | 真可惜，我周末要上班。 | Có chú thích khi bấm vào chữ, nằm trong mức tối đa hai từ mỗi bài. |
| hsk3-9/真 | dạy ở hsk3-11 | 1 | 你的饭店真漂亮，客人也很多。 | Có chú thích khi bấm vào chữ, nằm trong mức tối đa hai từ mỗi bài. |
| hsk3-10/又 | dạy ở hsk3-14 | 1 | 我也是。办公室的空调又坏了。 | Mẫu 又…又… được giảng ngay ở hsk3-1, trước thẻ từ. |
| hsk3-10/真 | dạy ở hsk3-11 | 1 | 空调总是坏，外面也很吵，真受不了！ | Có chú thích khi bấm vào chữ, nằm trong mức tối đa hai từ mỗi bài. |
| hsk3-10/会议 | dạy ở hsk3-24 | 1 | 这个会议无聊死了。 | Có chú thích khi bấm vào chữ, nằm trong mức tối đa hai từ mỗi bài. |

### 7. Chữ đa âm: các cách đọc trên trang

Mỗi cách đọc của một chữ đa âm và từ chứa nó, để đọc lại theo ngữ cảnh.

Không còn mục nào phải xét.

Đã xét:

| Mục |  |  |
| --- | --- | --- |
| 了 | 了(le)×298, 受不了(shòubuliǎo)×3, 死了(sǐle)×5, 为了(wèile)×2, 了解(liǎojiě)×3, 除了(chúle)×7 | Đã đọc từng cách đọc theo từ chứa nó, đúng. |
| 得 | 得(de)×32, 觉得(juéde)×17, 记得(jìde)×3 | Đã đọc từng cách đọc theo từ chứa nó, đúng. |
| 地 | 地铁(dìtiě)×20, 地方(dìfang)×4, 地图(dìtú)×3, 地(de)×8 | Đã đọc từng cách đọc theo từ chứa nó, đúng. |
| 着 | 着(zhe)×14, 着急(zháojí)×4 | Đã đọc từng cách đọc theo từ chứa nó, đúng. |
| 过 | 过(guo)×17, 过奖(guòjiǎng)×3, 经过(jīngguò)×2, 难过(nánguò)×4, 过去(guòqù)×3 | Đã đọc từng cách đọc theo từ chứa nó, đúng. |
| 还 | 还(hái)×27, 还是(háishi)×15 | Đã đọc từng cách đọc theo từ chứa nó, đúng. |
| 长 | 长(cháng)×8, 校长(xiàozhǎng)×2 | Đã đọc từng cách đọc theo từ chứa nó, đúng. |
| 行 | 银行(yínháng)×18, 自行车(zìxíngchē)×5, 行李箱(xínglixiāng)×4, 举行(jǔxíng)×2 | Đã đọc từng cách đọc theo từ chứa nó, đúng. |
| 都 | 都(dōu)×57 | Đã đọc từng cách đọc theo từ chứa nó, đúng. |
| 教 | 教室(jiàoshì)×2, 教(jiāo)×9 | Đã đọc từng cách đọc theo từ chứa nó, đúng. |
| 为 | 为(wèi)×3, 因为(yīnwèi)×10, 认为(rènwéi)×5, 为了(wèile)×2, 为什么(wèishénme)×4, 以为(yǐwéi)×6 | Đã đọc từng cách đọc theo từ chứa nó, đúng. |
| 好 | 好(hǎo)×133, 好吃(hǎochī)×22, 爱好(àihào)×5, 好听(hǎotīng)×4, 好好(hǎohǎo)×1, 不好意思(bùhǎoyìsi)×4, 最好(zuìhǎo)×4 | Đã đọc từng cách đọc theo từ chứa nó, đúng. |
| 会 | 会(huì)×36, 开会(kāihuì)×4, 聚会(jùhuì)×5, 会议(huìyì)×5, 机会(jīhuì)×5, 一会儿(yíhuìr)×8 | Đã đọc từng cách đọc theo từ chứa nó, đúng. |
| 没 | 没有(méiyǒu)×40, 没(méi)×30, 没问题(méiwèntí)×6, 没关系(méiguānxi)×4 | Đã đọc từng cách đọc theo từ chứa nó, đúng. |
| 重 | 重要(zhòngyào)×4 | Đã đọc từng cách đọc theo từ chứa nó, đúng. |
| 要 | 要(yào)×58, 需要(xūyào)×4, 重要(zhòngyào)×4, 主要(zhǔyào)×3, 要求(yāoqiú)×2 | Đã đọc từng cách đọc theo từ chứa nó, đúng. |
| 只 | 只有(zhǐyǒu)×1, 只(zhǐ)×3 | Đã đọc từng cách đọc theo từ chứa nó, đúng. |
| 种 | 种(zhǒng)×6 | Đã đọc từng cách đọc theo từ chứa nó, đúng. |
| 空 | 有空(yǒukòng)×5, 空调(kōngtiáo)×5 | Đã đọc từng cách đọc theo từ chứa nó, đúng. |
| 系 | 没关系(méiguānxi)×4, 关系(guānxi)×4 | Đã đọc từng cách đọc theo từ chứa nó, đúng. |
| 相 | 照相机(zhàoxiàngjī)×2, 相信(xiāngxìn)×2, 相同(xiāngtóng)×2 | Đã đọc từng cách đọc theo từ chứa nó, đúng. |
| 差 | 差不多(chàbuduō)×2, 差(chà)×4 | Đã đọc từng cách đọc theo từ chứa nó, đúng. |
| 发 | 头发(tóufa)×3, 发烧(fāshāo)×6, 发现(fāxiàn)×2, 发(fā)×1 | Đã đọc từng cách đọc theo từ chứa nó, đúng. |
| 当 | 当然(dāngrán)×3 | Đã đọc từng cách đọc theo từ chứa nó, đúng. |
| 中 | 中国(Zhōngguó)×22, 中午(zhōngwǔ)×7, 中文(Zhōngwén)×1, 中间(zhōngjiān)×6 | Đã đọc từng cách đọc theo từ chứa nó, đúng. |
| 间 | 房间(fángjiān)×8, 时间(shíjiān)×10, 洗手间(xǐshǒujiān)×2, 中间(zhōngjiān)×6 | Đã đọc từng cách đọc theo từ chứa nó, đúng. |
| 数 | 数字(shùzì)×2, 数学(shùxué)×6 | Đã đọc từng cách đọc theo từ chứa nó, đúng. |
| 乐 | 音乐(yīnyuè)×11, 快乐(kuàilè)×7 | Đã đọc từng cách đọc theo từ chứa nó, đúng. |
| 觉 | 睡觉(shuìjiào)×14, 觉得(juéde)×17 | Đã đọc từng cách đọc theo từ chứa nó, đúng. |
| 调 | 空调(kōngtiáo)×5 | Đã đọc từng cách đọc theo từ chứa nó, đúng. |
| 分 | 分(fēn)×3, 分钟(fēnzhōng)×20 | Đã đọc từng cách đọc theo từ chứa nó, đúng. |
| 假 | 假期(jiàqī)×4, 请假(qǐngjià)×3 | Đã đọc từng cách đọc theo từ chứa nó, đúng. |
| 干 | 干净(gānjìng)×9, 干杯(gānbēi)×3 | Đã đọc từng cách đọc theo từ chứa nó, đúng. |
| 便 | 便宜(piányi)×11, 方便(fāngbiàn)×3 | Đã đọc từng cách đọc theo từ chứa nó, đúng. |
| 划 | 计划(jìhuà)×6 | Đã đọc từng cách đọc theo từ chứa nó, đúng. |
| 更 | 更(gèng)×8 | Đã đọc từng cách đọc theo từ chứa nó, đúng. |

### 8. Pinyin câu khác thư viện độc lập

So với pinyin-pro sau khi bỏ dấu thanh và gộp vần 儿. Dấu thanh được đối chiếu riêng trong tests/content.test.js.

Không còn mục nào phải xét.

Đã xét:

| Mục |  |  |  |  |
| --- | --- | --- | --- | --- |
| 现在十一点二十分 | bai-6, đoạn nghe câu 4 | xiànzài shíyī diǎn èrshí fēn | xiàn zài shí yī diǎn èr shí fēn | Trang viết đúng, thư viện ghép sai dấu cách. |
| 是这个星期每天都加班受不了了 | hsk3-10, đoạn nghe câu 2 | shì zhège xīngqī měitiān dōu jiābān shòubuliǎo le | shì zhè ge xīng qī měi tiān dōu jiā bān shòu bù liǎo liǎo | Chữ 不 đọc nhẹ và 了 cuối là le. Thư viện tách từ sai. |
| 河内是一个大城市 | hsk3-21, ví dụ của 城市 | Hénèi shì yí gè dà chéngshì | hé nèi shì yí gè dài chéng shì | 大 ở đây đọc dà. Thư viện nhận sai. |
| 她高兴地笑了 | hsk3-26, ví dụ của 地 | tā gāoxìng de xiào le | tā gāo xìng dì xiào le | 地 là trợ từ, đọc de. Thư viện nhận nhầm thành dì. |
| 慢慢地跟妈妈讲她会明白的我相信你 | hsk3-26, hội thoại câu 7 | mànmàn de gēn māma jiǎng tā huì míngbai de wǒ xiāngxìn nǐ | màn màn dì gēn mā ma jiǎng tā huì míng bái de wǒ xiāng xìn nǐ | 地 là trợ từ, đọc de. Thư viện nhận nhầm thành dì. |
| 他认真地工作 | hsk3-26, ngữ pháp “Làm một cách …: 地” ví dụ 1 | tā rènzhēn de gōngzuò | tā rèn zhēn dì gōng zuò | 地 là trợ từ, đọc de. Thư viện nhận nhầm thành dì. |
| 她着急地问我 | hsk3-26, ngữ pháp “Làm một cách …: 地” ví dụ 2 | tā zháojí de wèn wǒ | tā zháo jí dì wèn wǒ | 地 là trợ từ, đọc de. Thư viện nhận nhầm thành dì. |
| 学生认真地听课 | hsk3-26, ngữ pháp “Làm một cách …: 地” câu sửa | xuésheng rènzhēn de tīng kè | xué shēng rèn zhēn dì tīng kè | 地 là trợ từ, đọc de. Thư viện nhận nhầm thành dì. |
| 她高兴地回答我 | hsk3-26, ngữ pháp “Làm một cách …: 地” bài luyện | tā gāoxìng de huídá wǒ | tā gāo xìng dì huí dá wǒ | 地 là trợ từ, đọc de. Thư viện nhận nhầm thành dì. |
| 他认真地学习 | hsk3-26, bảng phân biệt “Ba chữ de: 的, 地, 得” | tā rènzhēn de xuéxí | tā rèn zhēn dì xué xí | 地 là trợ từ, đọc de. Thư viện nhận nhầm thành dì. |
| 现在她每天高兴地跟它玩 | hsk3-26, đoạn đọc câu 4 | xiànzài tā měitiān gāoxìng de gēn tā wán | xiàn zài tā měi tiān gāo xìng dì gēn tā wán | 地 là trợ từ, đọc de. Thư viện nhận nhầm thành dì. |
| 刚才谁来了 | hsk3-28, ví dụ của 刚才 | gāngcái shéi lái le | gāng cái shuí lái le | 谁 đọc shéi hoặc shuí đều đúng. Trang dùng shéi. |
| 他把护照放在行李箱里了 | hsk3-30, ngữ pháp “Xử lý một vật: 把” bài luyện | tā bǎ hùzhào fàng zài xínglixiāng li le | tā bǎ hù zhào fàng zài háng lǐ xiāng lǐ le | 行李箱 đọc xínglixiāng. Thư viện tách từ sai. |

### 9. Câu hỏi trùng lựa chọn hoặc hai đáp án giống nghĩa



Không còn mục nào phải xét.

### 10. Hai từ khác nhau có cùng nghĩa tiếng Việt

Cần giải thích khác biệt hoặc tránh đứng chung một câu hỏi.

Không còn mục nào phải xét.

Đã xét:

| Mục |  |  |  |
| --- | --- | --- | --- |
| 五/年 | năm | bai-4, hsk2-10 | “Năm” là số 5 và “năm” là thời gian. Thẻ từ có câu ví dụ để phân biệt, trang không để chung một câu hỏi. |
| 雨伞/伞 | ô, dù | hsk2-7, hsk3-17 | Hai cách gọi cùng một vật, không đứng chung một câu hỏi. |

### 11. Từ không có nghĩa khi bấm vào



Không còn mục nào phải xét.

### 12. File âm thanh thiếu



Không còn mục nào phải xét.

