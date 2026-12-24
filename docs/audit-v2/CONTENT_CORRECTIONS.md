# Các chỗ nội dung đã sửa

Người soát: công cụ AI đọc toàn bộ 108 điểm ngữ pháp, 143 câu quy tắc và kết quả của `tools/cross-check.js`. Chưa có giáo viên bản ngữ hoặc giáo viên tiếng Trung soát lại.

## Mâu thuẫn thật giữa quy tắc và ví dụ

| Bài | Trước đây viết | Trái với | Nay viết |
| --- | --- | --- | --- |
| hsk3-5 | 一点儿 chỉ đứng sau tính từ | hsk3-14: 你太瘦了，多吃一点儿 | Bảng sáu dòng cho 有点儿 và 一点儿, mỗi dòng có ví dụ, pinyin, nghĩa, khi nào dùng |
| hsk2-13 | Đã có 没 thì không dùng 了 nữa | hsk3-16 果汁没有了, hsk3-6 没有票了, hsk3-28 十年没见面了 | Bỏ 了 khi nói việc chưa làm xong. “Hết rồi” và “đã bao lâu không” vẫn có 了 |
| hsk2-17 | Khoảng thời gian đứng sau động từ | hsk3-28 十年没见面了 | Thêm bảng: đã làm bao lâu và đã bao lâu không làm |
| bai-8, bai-5 | Đếm hai thứ không dùng 二 | 十二块, 第二个 | 两 khi số hai đứng một mình; 二 khi nằm trong số lớn, số thứ tự, ngày tháng |
| hsk2-1 | Người nhận không để ở cuối câu | hsk2-7 我的雨伞给你 | Người nhận đi liền sau 给 |
| hsk2-9 | Câu kể không dùng 还是 | hsk3-27 我不知道坐地铁还是开车 | 还是 dùng khi phải chọn một, kể cả sau “không biết” |
| hsk3-6 | Kết quả phủ định bằng 没, không dùng 不 | hsk3-19 找不到, 听不懂 | Phân biệt 没找到 và 找不到 |
| hsk3-20 | Phủ định tính từ không dùng 没有 | hsk2-11 今天没有昨天冷 | 不 trước tính từ; 没有 khi so sánh |

## Quy tắc nói quá tay, đã viết lại

bai-2 (叫, 是 với tính từ), bai-7 (想 còn nghĩa là “nhớ”), bai-10, bai-11 (在 nghĩa “đang”), bai-12 (他), hsk2-14 (再), hsk2-17 và hsk3-11 (cách nói 他的汉语说得很好), hsk3-1 (和), hsk3-8 (请), hsk3-10 (别, 不 và 死了), hsk3-14 (比 với 很多), hsk3-15 (放 và 把), hsk3-16 (不 đọc nhẹ trong 去不去), hsk3-23 (感兴趣), hsk3-29 (使, 让, 请).

## Phần thêm để phân biệt các chữ dễ lẫn

16 bảng ở cuối phần Ngữ pháp, dữ liệu ở `js/content-compare.js`:

| Bài | Nhóm |
| --- | --- |
| bai-8 | 几 và 多少; 二 và 两 |
| hsk2-14 | 再 và 又 |
| hsk2-15 | 还 và 也 |
| hsk2-16 | 在, 正在…呢, 着, 过, 了 |
| hsk2-17 | thời lượng đứng sau hay trước động từ |
| hsk3-3 | 比, 没有, 不如, 跟…一样 |
| hsk3-5 | 有点儿 và 一点儿; 会, 能, 可以 |
| hsk3-19 | 认识, 知道, 懂, 明白; bổ ngữ kết quả, khả năng, nhận xét |
| hsk3-23 | 跟, 和, 对, 给 |
| hsk3-26 | 的, 地, 得; 觉得, 认为, 以为; động từ + 来, 去, 起来 |
| hsk3-27 | 想, 要, 需要, 必须 |

Điểm ngữ pháp mới: 不但…而且… (hsk3-27).

Các nhóm còn lại trong yêu cầu đã có bài giảng riêng và đã đọc lại: 是/很 (bai-2, bai-10), 不/没 (bai-11), 有/在 (hsk3-1), 就/才 (hsk3-4), 还是/或者 (hsk3-27), 把/被 (hsk3-30), 是…的 (hsk2-10), 一边…一边 (hsk3-23), 因为…所以 (hsk3-4), 虽然…但是 (hsk3-27), 如果…就 (hsk3-7), 越来越 (hsk2-7), 越…越 (hsk3-28), số lần (hsk2-17), lượng từ (bai-8), trật tự thời gian (bai-6), câu hỏi 吗 (bai-1), A不A (hsk3-16).

## Từ thêm vào cho đủ danh sách HSK 2.0

25 từ, mỗi từ có đủ chữ, pinyin, nghĩa, ví dụ, bản dịch, âm thanh, nét viết và từ loại: 对, 往, 踢足球, 一点儿, 聊天, 信用卡, 只有, 中文, 词典, 起飞, 瓶子, 饮料, 皮鞋, 笔记本, 刮风, 个子, 感兴趣, 刷牙, 黄河, 起来, 最后, 不但, 留学, 发, 嘴. Âm Hán Việt để trống ở những từ mà cách ghép Hán Việt không giúp ích hoặc không chắc.

## Từ loại

723 từ có từ loại. Bản nháp lấy từ `complete-hsk-vocabulary`, sau đó sửa tay những từ lệch với nghĩa đang dạy (danh sách trong `tools/build-word-info.js`).

## Chưa xác minh

- Giáo viên tiếng Trung chưa đọc lại các câu ví dụ và bảng phân biệt mới.
- 101 file âm thanh mới: 16 file người đọc, 85 file máy đọc. Máy nghe lại và khớp chữ với tất cả, trừ 4 câu chỉ lệch chữ đồng âm hoặc âm 儿 (的, 地, 得 và 一点儿). Chưa có người nghe lại từng file.
