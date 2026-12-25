# Nhận xét phát âm: cách làm, số đo, giới hạn

## Trang đo gì
Trang đo **đường cao thấp của giọng** (cao độ) và so với mẫu. Đây là thứ làm nên thanh điệu. Trang không đo độ rõ của phụ âm, vần, không cho điểm, không cho phần trăm.

1. Bản ghi được trình duyệt giải mã ngay trên máy (`js/mic.js`).
2. `js/pitch.js` đo cao độ 100 lần mỗi giây (thuật toán YIN, nối đường bằng Viterbi, 65–520 Hz) và xét xem có đủ tín hiệu không.
3. Một tiếng: so dáng đường (ngang, lên, xuống rồi lên, rơi) với thanh cần đọc.
4. Từ và câu: dóng bản ghi với đúng câu mẫu theo âm sắc, rồi so từng tiếng với chính tiếng đó trong mẫu. Mốc từng tiếng nằm sẵn trong `js/speech-marks.js`, tạo bằng `tools/build-marks.py`.
5. `js/speech.js` đổi số đo thành lời. Bốn trạng thái: *gần với mẫu*, *nên chỉnh*, *chưa chắc*, *chưa đủ tín hiệu*. Giữa các ngưỡng có khoảng trống cố ý để không kết luận.

Cao độ thường của người đọc chỉ giữ trong bộ nhớ của trang đang mở, để phân biệt thanh 3 “chỉ xuống thấp” với thanh 4. Chưa biết giọng thì trang không báo hai thanh này lẫn nhau khi người học cần đọc thanh 3.

## Trong câu, trang cố ý bỏ qua
Người bản ngữ nói liền hay lướt thanh 4 thành ngang và không xuống hẳn ở thanh 3. Nhắc những chỗ đó sẽ thành bắt lỗi oan, nên trang chỉ nhắc khi giọng đi **ngược hướng rõ rệt**. Hệ quả: trang bỏ sót nhiều hơn bắt nhầm.

- Thanh nhẹ: không so cao độ. Tiếng đứng ngay trước thanh nhẹ cũng không bị nhắc là “rơi xuống”.
- Hai thanh 3 liền: tiếng trước được so theo thanh 2. Từ ba thanh 3 trở lên có nhiều cách ngắt, tiếng đầu không bị xét.
- 不 trước thanh 4 so theo thanh 2. 一 so theo thanh 2 trước thanh 4, thanh 4 trước thanh 1, 2, 3.

## Không dùng nhận dạng giọng nói
Nhận dạng giọng nói có sẵn của trình duyệt có thể gửi âm thanh lên máy chủ của hãng, nên không dùng. Vì vậy trang cũng không hiện “bạn vừa nói chữ gì”. Việc đối chiếu nội dung chỉ ở mức “bản ghi có khớp câu mẫu không”.

## Kết quả đo
Đọc bảng này cần nhớ: **chưa có bản ghi nào của người Việt đang học.** Các con số chỉ cho thấy máy đo đúng trên giọng chuẩn và giọng máy. Chúng **không phải** độ chính xác khi chấm người học, và trang không công bố độ chính xác.

### Một tiếng, giọng người bản ngữ
| Nguồn | Số tiếng | Nhận đúng thanh 1 / 2 / 3 / 4 | Nhận nhầm sang thanh khác 1 / 2 / 3 / 4 |
|---|---|---|---|
| Audio-CMN, âm tiết | 344 | 86,0 / 94,7 / 96,4 / 89,6 % | 0 / 4,0 / 0 / 0 % |
| davinfifield, âm tiết | 1.622 | 99,5 / 95,6 / 98,3 / 95,3 % | 0 / 0,2 / 0,5 / 1,7 % |
| Audio-CMN, từ một chữ | 62 | 12/12, 6/6, 20/21, 20/22 | 0 |
| davinfifield hạ giọng xuống khoảng 160 Hz | 322 | 98,7 / 96,3 / 98,8 / 92,6 % | 0 / 0 / 0 / 3,7 % |

Phần còn lại là “chưa chắc”. Mỗi bộ Audio-CMN và davinfifield có 3 tiếng không đủ tín hiệu. Các số trên tính khi đã biết giọng người đọc. Ngưỡng được đặt sau khi xem hai bộ đầu, nên hai dòng đầu lạc quan hơn thực tế. Dòng cuối là giọng hạ bằng máy, không phải giọng nam thật.

Khi chưa biết giọng, thanh 3 bị thấy giống thanh 4 ở 12/84 và 29/405 tiếng, giống thanh 2 ở 2/84 và 3/405 tiếng. Trường hợp giống thanh 4 trang báo “chưa chắc”, không nhắc chỉnh.

Vài bản thu gốc của trang (ma4, na1, na3, tan1, bai3…) tự nó cũng không cho đường rõ. Màn Bốn thanh chỉ dùng 7 âm có cả bốn bản thu đo rõ: ba, da, hao, bao, tao, tai, nan.

### Câu, giọng máy Kokoro
Mỗi câu hội thoại đọc hai lần: một lần đúng, một lần đổi thanh của một tiếng. Sáu giọng, trong đó hai giọng cũng là giọng của câu mẫu.

| Lô | Tiếng đọc đúng | Bị nhắc nhầm | Tiếng bị đổi thanh | Nhắc đúng chỗ | Bị báo nhầm là gần mẫu |
|---|---|---|---|---|---|
| 1 | 1.012 | 5 (0,5 %) | 74 | 17 | 4 |
| 2 | 944 | 3 (0,3 %) | 74 | 19 | 7 |

Ngưỡng chốt sau lô 1. Sau đó, khi thử trên trình duyệt, tôi sửa hai lỗi (giọng của tiếng bên cạnh lấn sang; tiếng trước thanh nhẹ) và nới mức khớp cho từ ngắn, rồi đo lại cả hai lô. Vì thế lô 2 không còn là dữ liệu hoàn toàn mới.

**Trang bắt được khoảng một phần tư số tiếng bị đổi thanh trong câu.** Câu hiện “gần với mẫu” không có nghĩa là đã đúng hết, và lời nhắn trên trang luôn ghi rõ đây chỉ là gợi ý.

### Biến điệu, 16 mục của màn Biến điệu
Bốn giọng máy khác giọng mẫu, đọc đúng: 64 lượt. 39 gần mẫu, 16 chưa chắc, 6 chưa khớp mẫu, **3 bị nhắc nhầm** (不 trong 不但, 肉 trong 她不吃肉, 共 trong 一共). Từ hai tiếng khó hơn câu dài.

Chiều ngược lại, người đọc quên đổi thanh, **chưa thử được**: khi bảo giọng máy giữ thanh gốc ở 你好 thì nó vẫn tự đổi thanh. Cần người đọc thật.

### Thanh mẫu, vận mẫu: chưa tự chấm
Thử hỏi máy “bản ghi này là b hay p”, mẫu là một giọng người, người đọc là giọng người khác, rồi đổi vai:

| | Lượt 1 | Lượt 2 |
|---|---|---|
| Thanh mẫu (b/p, d/t, g/k, zh/ch, zh/z…) | 51/84 đúng | 160/256 đúng |
| Vận mẫu (an/ang, en/eng, in/ing…) | 19/21 đúng | 68/88 đúng |

Đoán bừa đã được một nửa. Mức này không đủ để nhận xét người học, nên phần này chỉ có nghe đối chiếu và trang ghi rõ là chưa tự chấm.

## Nguồn dữ liệu thử
Không file nào dưới đây được thêm vào trang.
- Audio-CMN (Chen Wang, Yue Tan, Nicolas Vion, Hugo Pierre Lopez), CC BY-SA 4.0. Trang đã dùng một phần từ trước.
- davinfifield/mp3-chinese-pinyin-sound, Unlicense. Chỉ dùng để đo.
- Giọng máy Kokoro. Mốc từng tiếng lấy từ máy nghe chép SenseVoice chạy trên máy phát triển.

## Giới hạn
- Chưa thử với người Việt đang học, giọng nam thật, trẻ em, giọng khàn, điện thoại thật và phòng ồn thật.
- Chưa thử Safari trên iPhone, máy Mac. WebKitGTK chỉ là họ hàng gần.
- Đường giọng đo từ cổ họng nên đọc thì thầm thì không đo được.
- Muốn công bố độ chính xác thì cần bản ghi của người học, có sự đồng ý của họ, và người biết tiếng Trung chấm độc lập.
