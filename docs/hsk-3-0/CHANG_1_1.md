# Chặng 1.1: sửa sau khi Codex đánh giá PR 8

Ngày 25/12/2026. Nhánh `claude/hsk-3-0-chang-1-1`, từ `main` ở `d87b444`. Chưa gộp, chưa lên trang. Chưa chuyển từ nào của chặng 2. Nội dung 63 bài chỉ đổi một chỗ: bảng phân biệt ở hsk3-26 thêm một dòng và một câu mẫu cho 起来 chỉ hướng (P1-03).

## Kết quả kiểm từng phát hiện

| Phát hiện của Codex | Kiểm lại | Đã làm |
|---|---|---|
| 1. Chuyển 晚上 làm mất lượt thi HSK 2 cũ | Đúng. Trên `d87b444`, chuyển sang `bai-6` hay `bai-8`: HSK 2 mở lại 0 trên 100, HSK 1 và 3 đủ 100 | Sửa, xem mục dưới |
| 2. Bỏ sót 长 zhǎng, 还 huán, 过 guò; tính 站 “đứng” | Đúng cả bốn | Mỗi nghĩa, mỗi cách đọc một dòng bằng chứng ở `tools/hsk3/senses.tsv`. Bỏ cơ chế xóa dấu thanh |
| 3. Bộ lọc chỉ giữ cấp thấp nhất | Đúng. 站 mất khi lọc HSK 3 | Bộ lọc và trang từ hiện đủ các cấp. `TT.INFO` giữ nguyên cấu trúc, chi tiết ở `TT.SENSES` |
| 4. Năm dòng ngữ pháp sai (包, 给, 没有, cụm tính từ, 对) | Đúng cả năm | Xét lại đủ 244 mục, mỗi mục ghi bài, lời giảng, câu mẫu, bài tập |
| 5. Kiểm thử tự lấy đáp án từ công cụ | Đúng | Đáp án viết tay ở `tests/fixtures/hsk3-golden.json`, đếm lại độc lập ở `tests/hsk3.test.js` |
| 6. Người mới không thấy thông báo | Đúng | Thông báo nằm cố định ở phần Lộ trình học, có số của từng cấp, ghi rõ chỉ là độ phủ từ vựng |
| 7. 61 từ, 19 bài, 8 bài thiếu từ | Đúng, tính lại ra cùng danh sách | `ANH_HUONG_CHUYEN_TU.md`, có bản phân bổ đề xuất |
| 8. Kế hoạch thiếu tiêu chí nghiệm thu | Đúng | Thêm bảng tiêu chí vào `KE_HOACH.md` |

Không có phát hiện nào bị bác. Ba điều tìm thêm được, ngoài đánh giá của Codex:
- Đề cương ghi hai cấp cho một số mục, như 点1 “1（3）”, 给 “1（2）”. Trang nay hiện đủ hai cấp. Không cộng thêm vào 1.000 mục.
- Bảng cũ ghi 虽然…但是 là giảng muộn. Thật ra đã giảng ở hsk2-15, đúng cấp.
- Bản đóng gói có lỗi từ trước: mạng rất chậm thì file tiếng tải xong vang chồng lên giọng máy đang đọc thay. Đã sửa ở `js/audio.js`. Trang trên mạng không dùng bản đóng gói nên không gặp.

## Lần đánh giá thứ hai của Codex (sau `a263b85`)

Tái hiện từng điểm trên `a263b85` trước khi sửa. Không bác điểm nào.

| Phát hiện | Kiểm lại trên `a263b85` | Đã làm |
|---|---|---|
| Hết dung lượng thì `keepScores()` làm mất phiên thi cũ | Đúng. Bộ nhớ đầy: phiên thi bị xóa để lấy chỗ | Hết chỗ thì không xóa, không đổi một chữ nào, trả về `false` và báo trên trang. Điểm cũ vẫn xem được, vẫn có trong bản sao lưu. Trang không cho đề mới ghi đè khi điểm chưa chép xong. Phiên thi thử không bao giờ bị bỏ để lấy chỗ |
| Hai lượt cùng ngày cùng điểm bị gộp làm một | Đúng. Hai lượt chỉ còn một | Nhận lượt theo `run.id`. Nhập lại sao lưu, đổi thứ tự, đổi máy vẫn đúng số lượt |
| Mô phỏng chặng 2 chuyển 62 thẻ | Đúng. Thẻ thừa là 只 zhǐ “chỉ” ở hsk3-27, vì so theo chữ | So theo chữ, cách đọc, nghĩa, trên mốc `d87b444`. Danh sách khóa ở `tools/hsk3/moves-2.tsv` |
| Phiên nghe chép lưu dưới tên cũ bị mất khi chuyển 晚上 | Đúng, ở cả hai đường mở | Cả hai đường dùng `TT.openRun`. Vẫn ở câu 3 trên 6, chữ đang gõ còn nguyên |
| Ngoại lệ 面条儿, 聊天儿 nhận mọi cách đọc | Đúng | Chỉ nhận miàntiáor với miàntiáo, liáotiānr với liáotiān |
| 在 chỉ thời gian chưa có bằng chứng | Đúng. Tìm trong mọi câu của 59 bài: không có câu nào | Hạ HSK 1 mục 21 xuống “Giảng chưa đủ” |
| Tên mục của 了2 | Đúng. Trang in 385 ghi “变化态：用动态助词“了2”表示”, bảng cũ tự đổi thành 语气助词 | Sửa theo trang in. Đã so lại tên của cả 244 mục với trang in 383 đến 391, sửa thêm một dấu ngăn ở HSK 3 mục 12 |
| Chú thích lẫn với tên mục, bài tập gắn sai mục | Đúng. Cột bài tập tự lấy theo phần giảng, nên 会, 能 được gắn câu luyện của 不 | Cột Nội dung chỉ có chữ của đề cương, nhận xét ở Ghi chú. Bài tập ghi tay cho từng mục, hiện cả câu đáp án. Công cụ báo lỗi nếu câu không có chữ của mục |
| Số mục và số thẻ dạy muộn bị ghi lẫn | Đúng. 花1 và 花2 dùng chung thẻ 花 | 92 mục trên 91 thẻ: HSK 1 có 61 mục, 61 thẻ; HSK 2 có 31 mục, 30 thẻ |

**Ba nhóm của chặng 2**, không cộng lẫn: 61 thẻ chuyển từ 19 bài; 77 mục HSK 1 chưa có thẻ riêng, trong đó 6 mục đã giảng bổ sung (边, 不要, 们, 你们, 他们, 有点儿); 28 từ bù cho 8 bài HSK 2.

Trong 77 mục, lượng từ 只 zhī trùng chữ với thẻ 只 zhǐ đang có. Lịch ôn lưu theo chữ Hán, nên tạo thẻ thứ hai sẽ làm lẫn lịch của hai từ. Kế hoạch vì vậy là 76 thẻ mới, riêng 只 zhī giảng có câu mẫu ở bai-15 mà không tạo thẻ. Đây là đề xuất, cần duyệt cùng chặng 2.

**Giới hạn còn lại của lịch sử điểm.** Bản trước không ghi mã cho các lượt cũ, chỉ có ngày và điểm. Trên cùng một máy vẫn đếm đủ. Nếu hai máy cùng có một lượt không mã trùng cả ngày lẫn điểm, không có cách nào biết đó là một hay hai lượt. Trang tính là một, để nhập lại sao lưu không bị nhân đôi. Ngược lại, một dòng không mã không bao giờ bị nhập vào lượt do bản mới chấm.

**Một kiểm thử cũ đã đổi đáp án**: “gộp điểm hai máy” trước đây cho phép lượt có mã nuốt dòng không mã cùng ngày cùng điểm. Đó chính là lỗi mất lượt ở trên, nên nay phải giữ cả hai.

## Lần nghiệm thu thứ ba của Codex (sau `5669785`)

Codex xác nhận 203 trên 203 kiểm thử, 12 trên 12 QA, 300 trên 300 lượt thi cũ, và 300 trên 300 sau khi mô phỏng chuyển 61 thẻ. Còn năm điểm phải sửa. Tôi tái hiện cả năm trên `5669785`, không bác điểm nào.

| Phát hiện | Trước (`5669785`) | Sau |
|---|---|---|
| P0-01. Đề HSK 2 cũ seed 22, bộ nhớ còn 56 ký tự. Phiên lớn từ khoảng 1.200 lên 23.700 ký tự | Phiên nghe chép đang dở bị xóa. Đáp án mới không xuống máy, mở lại không thấy, sao lưu cũng không có | Phiên nghe chép nguyên từng chữ. Đáp án mới vẫn xuống máy nhờ ghi gọn. Đầy hẳn thì bản cũ trên máy giữ nguyên, trang báo ngay, sao lưu lấy bản trong RAM |
| P0-02. Đổi khóa `hsk2-2/chep` sang `hsk2-2/chep/han` khi gần đầy | Khóa nguồn bị xóa trước khi khóa đích ghi xong | Khóa nguồn chỉ bị xóa sau khi khóa đích ghi xong. Chưa đủ chỗ thì ghi tiếp vào khóa nguồn, nên vẫn ở câu 3 trên 6, 你好 còn nguyên, chữ gõ thêm cũng được lưu |
| P1-01. 面条儿, 聊天儿 | Nhận cả thẻ 面条 ghi miàntiáor, 聊天 ghi liáotiānr | Xét `SAME` trước. Chỉ nhận miàntiáor với miàntiáo, liáotiānr với liáotiān |
| P1-02. HSK 1 mục 55 (处所+有+数量短语+名词) | Gắn bài tập 杯子里面没有水, thiếu cụm số lượng | Bỏ liên kết, ghi “Chưa có bài tập riêng”. Tình trạng vẫn là Giảng muộn, câu mẫu 桌子上面有两个电脑 đủ thành phần |
| P2. Cách gọi số liệu | Gọi 614 mục là 614 “thẻ”. Gọi 77 mục HSK 1 là “cần bổ sung”, dù 6 mục đã giảng | 614 mục có thẻ tương ứng 613 thẻ riêng biệt, 12 mục giảng bổ sung. 77 mục HSK 1 chưa có thẻ riêng, trong đó 6 mục đã giảng bổ sung |

**Nguyên nhân gốc của hai lỗi P0** nằm ở `js/store.js`, có hai chỗ:
1. Khi thiếu chỗ, `dropOldest()` được bỏ cả phiên đang làm dở, và thứ đã bỏ thì không trả lại dù rốt cuộc vẫn không ghi được.
2. `load()` và `all()` luôn lấy bản trên máy trước bản trong RAM, dù bản trên máy đã cũ.

**Quy tắc mới:**
- Chỉ bỏ phiên đã làm trọn, hoặc mới mở mà chưa làm gì. Không bao giờ bỏ phiên đang dở, phiên thi thử, hay phiên đang được đổi tên.
- Bỏ hết mà vẫn không ghi được thì trả lại đúng những gì đã bỏ. Lịch sử trong RAM không bị cắt.
- Phiên chưa ghi được xuống máy thì bản trong RAM là bản mới nhất, cả khi mở lại lẫn khi sao lưu. Tab khác đã làm tiếp thì theo tab đó. Có chỗ trở lại thì trang ghi nốt ngay ở lần lưu kế tiếp, dù là lưu việc khác.
- Bộ câu hỏi `qs` của lượt thi cũ chỉ là phần thêm vào. Thiếu chỗ thì ghi lượt thi không kèm `qs`, sau khi thử thấy đề sinh lại đúng như cũ.
- Dòng báo ở đầu trang có hai mức: sắp hết chỗ, và thêm “phần bạn đang làm chưa lưu được, đừng đóng trang này”. Cả hai chỉ tới chỗ tải bản sao lưu.

**Tìm thêm khi sửa:**
- Phiên dạng cũ nằm ở khóa `…/chep`, cũng là khóa của dạng trộn. Trước đây chọn dạng trộn thì ghi đè phiên cũ, kể cả khi còn nhiều chỗ. Nay phiên cũ được dời sang khóa của nó trước. Không dời được thì trang giữ nguyên phiên cũ và báo.
- Rà mọi mục ngữ pháp ghi thành công thức có dấu + mà có bài tập (17 mục): thêm một liên kết sai cùng kiểu ở HSK 2 mục 66, câu 医生让我在家休息 thiếu tân ngữ thứ hai. Đã bỏ, còn 他请同事看电影. Câu mẫu của HSK 1 mục 58 thiếu chủ ngữ, đổi thành 老师给我们三本书. Công cụ nay kiểm từng thành phần của 16 mục còn bài tập.

**Đánh đổi cần biết.** Phiên đang dở được bảo vệ nên khi bộ nhớ rất đầy, trang cắt lịch sử làm bài cũ sớm hơn trước. Mức cắt giữ nguyên: 300 sự kiện, 200 lượt kiểm tra gần nhất.

**Một kiểm thử cũ đã đổi đáp án**: “hết chỗ lúc đang học” trước đây đòi bỏ một phiên đang dở để lấy chỗ. Đó chính là lỗi P0, nên nay đòi điều ngược lại.

## Lần nghiệm thu thứ tư của Codex (sau `ec1c9d3`): P0-03

Codex xác nhận năm điểm của lần ba đã sửa xong, và tìm ra P0-03: lưu một nửa khi hết dung lượng. Lỗi có từ trước, có cả trên `main`.

**Tái hiện trên `ec1c9d3`.** Đã xong bài 1, nhập thay bằng bản sao lưu có bài 2 và ghi chú 你, làm đầy bộ nhớ, rồi trả lời đúng thẻ 你 lần đầu:

| Khi lưu hỏng | Trước (`ec1c9d3`) | Sau |
|---|---|---|
| Lịch ôn `tieng-trung-v1` và `tieng-trung-v2` | Đã bị ghi | Nguyên từng chữ |
| Nhật ký | Không ghi | Nguyên từng chữ, khớp với lịch ôn |
| Bản hoàn tác `tieng-trung-truoc-khi-nhap` | Mất, `canUndo()` là `false` | Còn, `canUndo()` là `true` |
| RAM và bản sao lưu tải về | Có phần mới | Có phần mới |
| Báo trên trang | “Sắp hết chỗ”, chỉ hiện khi vẽ lại | Báo ngay, thêm “Phần bạn đang làm chưa lưu được, đừng đóng trang này” |

**Nguyên nhân.** Tiến độ nằm ở năm ngăn, trình duyệt chỉ ghi được từng ngăn. Bản chụp để trả lại được lấy quá muộn, khi ngăn đầu đã ghi xong.

**Cách sửa.** Chụp nguyên chữ cả năm ngăn trước lần ghi đầu tiên. Hỏng ở ngăn nào thì trả lại cả năm ngăn, rồi trả lại mọi khóa đã tạm xóa. Kết quả chỉ có hai khả năng: mọi ngăn cùng mới, hoặc máy không đổi một chữ.

**Mức trống nào thì lưu được?** Với đúng dữ liệu trên, bộ nhớ giả cho kết quả: còn 0 và 10 ký tự thì lưu hỏng, máy không đổi; còn 120 và 300 ký tự thì lưu trọn, nhờ lấy chỗ của bản hoàn tác (từ lần nghiệm thu thứ sáu không còn làm vậy, xem mục dưới). Trên trình duyệt thật, mức 0 và 10 cũng lưu hỏng như vậy; mức 120 và 300 được kiểm theo cùng quy tắc trọn hoặc không.

**Ba lỗi cùng nhóm, tìm thêm khi sửa, đều có trên `ec1c9d3`:**
- Nhập sao lưu hỏng giữa chừng thì bản hoàn tác của lần nhập trước bị thay mất. Nay còn nguyên.
- Từng lưu hỏng, có chỗ lại rồi nhập sao lưu: trang báo thành công nhưng vẫn giữ dữ liệu cũ trong RAM, lần lưu sau đè mất bản vừa nhập. Nay trang theo bản vừa nhập.
- Tab này lưu hỏng, tab kia lưu được: khi có chỗ lại, tab này đè mất phần của tab kia. Nay gộp phần của cả hai.

**Đánh đổi của bản này, đã bỏ ở lần thứ sáu.** Khi thiếu chỗ mà bỏ bản hoàn tác là đủ để lưu, trang vẫn bỏ bản đó để giữ bài vừa làm.

**Kiểm thử thêm:** bốn mức 0, 10, 120, 300 ký tự, có và không có bản hoàn tác; lần lượt từng ngăn trong năm ngăn không ghi được; quét 301 mức trống từ 0 đến 900 ký tự; và cả luồng trên trang với bộ nhớ thật của ba trình duyệt.

## Lần nghiệm thu thứ năm của Codex (QA `6a8eecd`, chạy trên `ec1c9d3`)

QA này chạy trên `ec1c9d3`. P0-03 đã sửa ở `c72f158`, xem mục trên. Ca `atomic-answer` của Codex chạy trên bản này đạt. Ba điểm còn lại đều đúng, tái hiện được trên `c72f158`.

| Phát hiện | Trước (`c72f158`) | Sau |
|---|---|---|
| P0-04. Hai tab cùng phiên nghe chép, tab A hết chỗ gõ 你好吗, tab B lưu 明天, cùng n = 3 | Có chỗ lại, A ghi bù đè mất 明天 | 明天 còn nguyên từng chữ. Tab A chuyển sang bản đó và nhắc lại chữ 你好吗 chưa lưu |
| P1-03. HSK 2 mục 51 và HSK 3 mục 59 dùng chung 孩子突然哭起来了 | Mục chỉ hướng có câu mẫu chỉ sự bắt đầu | Mục 51 dùng 老师来了，大家都站起来了, mục 59 giữ câu cũ. Hai mục vẫn là “Giảng chưa đủ” |
| P2-03. 95 dòng của `moves-2.tsv` thiếu nghĩa (68 mục thêm, 27 từ bù) | Công cụ không báo | Đủ nghĩa cả 166 dòng. Tài liệu in bảng 105 mục phải soạn. Dòng nào thiếu nghĩa thì công cụ dừng và báo |

**P0-04, nguyên nhân.** Trang chỉ so số lần ghi `n`. Hai tab cùng đi từ một bản thì `n` bằng nhau, nên trang tưởng không ai ghi thêm. Nếu tab A ghi hỏng nhiều lần thì `n` của A còn lớn hơn, cũng đè.

**P0-04, cách sửa.** Mỗi tab nhớ nguyên chữ của bản trên máy mà nó dựa vào. Trước khi ghi bù, mở lại, sao lưu hay nhận thao tác mới, trang so chữ trên máy với bản gốc đó:
- Không ai ghi thêm, hoặc tab kia chỉ mở ra xem: ghi bù phần của tab này.
- Tab kia đã làm thêm: bản của tab kia ở lại trên máy, tab này chuyển sang bản đó.
- Đề thi thử còn cùng một phần thi: giữ đáp án của cả hai tab. Cùng một câu thì theo bản đã lưu trên máy.

**P0-04, giới hạn cần biết.**
- Khi hai bài luyện tập xung đột, vị trí và câu trả lời trong lượt theo tab đã lưu được. Trang chỉ nhắc lại chữ đang gõ, không ghép hai lượt.
- WebKitGTK báo thay đổi giữa hai tab chậm khoảng 40 đến 60 mili giây khi bộ nhớ đầy. Trong khoảng đó tab này vẫn đọc thấy bản cũ, nên không có cách nào phát hiện bằng localStorage. Ca kiểm thử đợi tab A đọc được bản của B rồi mới đi tiếp.

**P1-03.** Bảng “Động từ + 来, 去, 起来” ở hsk3-26 tách 起来 thành hai dòng: hướng lên, và bắt đầu. Câu mới có âm thanh, tạo bằng cùng công cụ và giọng với các câu khác, máy nghe lại khớp đủ chữ; chưa có người bản ngữ nghe. `tools/build-grammar.js` nay kiểm nghĩa của câu mẫu ở mọi mục về bổ ngữ xu hướng (HSK 2 mục 49, 51; HSK 3 mục 58, 59). Đã liệt kê các câu mẫu dùng chung cho hai mục trở lên: ngoài cặp này còn 14 câu, không cặp nào khác về bổ ngữ xu hướng.

**P2-03.** Nghĩa do AI soạn, so từng dòng với bộ từ điển mở complete-hsk-vocabulary (lấy nghĩa từ CC-CEDICT). Năm mục bộ đó không có: 这个, 那个, 哪个, 没事, 你好. Chưa có giáo viên duyệt. Câu mẫu, âm thanh, cách viết của 105 mục là việc của chặng 2, chưa làm.

**QA của Codex chạy trên bản này**, từ bản chép riêng, không sửa: `academic.js` không còn lỗi; `data.test.js` 12 trên 12; `audit.test.js` 14 trên 14; `audit.js` thường và mô phỏng đều không có lỗi, còn 297 mục cần người xem; `quota-browser.js` trên Chromium 17 trên 17, gồm `two-tabs`. Chưa chạy `quota-browser.js` trên Firefox và WebKit của Playwright, vì máy này không có; hai trình duyệt đó dùng ca tương đương trong `tests/regress-browser.js`.

## Lần nghiệm thu thứ sáu của Codex (QA `28de4c4`, chạy trên `30ea063`)

P0-04, P1-03, P2-03 đã được xác nhận. P0-03 còn một chỗ: `store.save` tự xóa `tieng-trung-truoc-khi-nhap` để lấy chỗ, nên khi còn 120 hoặc 300 ký tự thì lưu được bài mới mà mất bản hoàn tác. Đúng, tái hiện được trên `30ea063`.

**Cách sửa.** Bỏ hẳn việc lấy chỗ của bản hoàn tác. Bản này chỉ mất khi người học bấm hoàn tác, hoặc được thay khi nhập một bản sao lưu khác.

| Còn trống | Trước (`30ea063`) | Sau |
|---|---|---|
| 0, 2, 10 ký tự | Lưu hỏng, máy không đổi, còn bản hoàn tác | Như trước |
| 120, 300 ký tự | Lưu được, mất bản hoàn tác | Không lưu được, máy không đổi một chữ, còn bản hoàn tác. Bài mới nằm trong RAM, trang báo, sao lưu tải về có đủ |
| 2.000 ký tự | Lưu được, còn bản hoàn tác | Như trước |

Ba trình duyệt với bộ nhớ thật cho cùng kết quả ở cả sáu mức.

**Kiểm thử.** `ROOM` thêm mức 2 và 2.000. Điều kiện cho phép mất bản hoàn tác khi lưu thành công được thay bằng kiểm bản đó nguyên từng chữ, cả khi lưu được lẫn khi hỏng, rồi hoàn tác thật để xem có về đúng bài 1. Quét 401 mức trống từ 0 đến 2.000 ký tự. Thêm ca máy còn phiên đã xong, bản cất đời đầu và lịch sử dài: được dọn các thứ đó, không được dọn bản hoàn tác. Trên `30ea063`, 3 phép thử tính toán và ca trên Chromium trượt như mong đợi.

**Đánh đổi cần biết.**
- Bản hoàn tác nằm lại tới khi người học bấm hoàn tác hoặc nhập bản khác, nên máy gần đầy sẽ báo hết chỗ sớm hơn. Trang chưa có nút để tự bỏ bản này.
- Khi thiếu chỗ, trang vẫn dọn phiên đã làm xong, bản cất của phiên bản đầu (`tieng-trung-v1-goc`) và lịch sử cũ như trước.
- Bấm hoàn tác lúc máy vẫn đầy thì trang từ chối và báo hết chỗ, vì cần chỗ cất dữ liệu hiện tại. Không ngăn nào đổi, bản hoàn tác vẫn còn để bấm lại khi có chỗ.

**QA `28de4c4` chạy trên bản này**, từ bản chép riêng, không sửa: `data.test.js` 18 trên 18 khi mô phỏng, 17 trên 17 khi không; `audit.test.js` 14 trên 14; `run-all.test.js` 4 trên 4; `academic.js` 0 lỗi; `audit.js` thường và mô phỏng đều không có lỗi; `quota-browser.js` trên Chromium 18 trên 18.

## Số liệu trước và sau

| | Trước (PR 8) | Sau |
|---|---|---|
| Từ HSK 1 đã dạy | 162 trên 300 | 165 trên 300 (162 mục có thẻ, 162 thẻ; 3 mục giảng bổ sung) |
| Từ HSK 2 đã dạy | 307 trên 500 | 310 trên 500 (307 mục có thẻ, 307 thẻ; 3 mục giảng bổ sung) |
| Từ HSK 3 đã dạy | 615 trên 1.000 | 626 trên 1.000 (614 mục có thẻ, tương ứng 613 thẻ riêng biệt; 12 mục giảng bổ sung) |
| Ngữ pháp | 85 có giảng, 21 giảng muộn, 90 một phần, 48 chưa có | 79 đã giảng, 38 giảng muộn, 55 giảng chưa đủ, 21 mới gặp, 51 chưa có |

Số từ tăng vì đếm cả từ đã giảng bổ sung, không phải vì thêm bài. Số mục có thẻ giảm một vì 站 “đứng” chưa có câu mẫu. 614 mục nằm trên 613 thẻ vì 花1 “tiêu, tốn” và 花2 “hoa” dùng chung thẻ 花.

## Tương thích đề thi cũ

**Nguyên nhân.** Lượt thi cũ chỉ lưu một số gốc, rồi sinh lại đề từ bài học đang có. Bài học đổi thì đề sinh ra khác, trang bỏ cả lượt thi. Điểm cũ nằm trong chính lượt đó nên mất theo.

**Cách sửa, hai lớp độc lập:**
1. Lượt thi mới lưu nguyên bộ câu hỏi và đáp án.
2. Lượt thi cũ được dựng lại từ bản chép ngân hàng đề đã phát hành, ở `js/mock-bank.js`.

Lịch sử điểm chuyển sang ngăn riêng `tieng-trung-thi-thu`, tối đa 200 lượt mỗi cấp. Lần mở đầu tiên, điểm cũ được chép sang, bản gốc giữ nguyên. Lượt nào không đọc được thì cất ở `thi-thu/<cấp>/cu`, không xóa.

**Kiểm trước và sau khi chuyển 晚上 sang `bai-6`**, mỗi cấp 100 lượt của `d87b444`, so cả câu hỏi, đáp án và trạng thái:

| | HSK 1 | HSK 2 | HSK 3 |
|---|---|---|---|
| `main` (`d87b444`) | 100 | **0** | 100 |
| Nhánh này | 100 | 100 | 100 |

Cũng đạt 300 trên 300 khi chuyển sang `bai-8`, khi chuyển cùng lúc mọi từ xếp thấp hơn, và khi mô phỏng chặng 2 đủ ba nhóm, với 10 bài HSK 1 mới.

Phần khác đã kiểm: xếp cấp, kiểm tra cuối bài, cuối cấp, luyện tập đang dở, lịch ôn, ghi chú, sao lưu và khôi phục. Giới hạn còn lại: câu hỏi có chữ vừa bị sửa hoặc từ đã bỏ hẳn thì lượt luyện đang dở phải làm lại; lượt luyện nói đang dở chỉ mở lại khi hội thoại không đổi.

## Bộ kiểm định của Codex (`feature/codex-hsk3-qa`, `de86e7c`)

`tools/qa-hsk3` do Codex phụ trách. Nhánh này không sửa và không mang theo công cụ đó. Phần dưới là kết quả chạy trên bản sao, để Codex tham khảo.

**Chạy nguyên bản** thì báo 158 lỗi, do công cụ chưa biết ba thay đổi của chặng 1.1:
- Lượt cũ mở lại được gắn thêm bộ câu hỏi `qs`. Công cụ so từng ký tự nên coi 300 trên 300 lượt là hỏng, kể cả khi chưa chuyển từ nào. Bỏ riêng `qs` ra thì cả 300 lượt khớp.
- Công cụ chưa nạp `js/mock-bank.js`, nên không thấy lớp bảo vệ thứ hai.
- Bảng ngữ pháp có năm tên tình trạng mới, công cụ chỉ nhận bốn tên cũ (155 dòng).

**Bản vá đề xuất**: `qa-hsk3-chang-1-1.patch`, áp bằng `git apply` trên nhánh có thư mục `tools/qa-hsk3`. Sau khi vá: 0 lỗi, bốn phép thử của công cụ đạt, và công cụ vẫn bắt đúng lỗi trên `main`. Dùng hay bỏ bản vá là việc của Codex, vì người viết bản vá cũng là người viết phần được kiểm.

Các cảnh báo còn lại, đã đọc từng dòng trừ ba nhóm lệch cấp:
- `multiple-in-evidence` (25): cả 25 câu chỉ có một đáp án đúng.
- `tone` (5), `info-level` (5), `coverage` (3): năm từ 喂, 学生, 别人, 聪明, 关系 đọc khác thanh nhẹ hoặc biến âm, đã ghi thành ngoại lệ có lý do. Phần chênh còn lại là từ giảng bổ sung.
- `other-reading`, `sense-unconfirmed`, `secondary`, `meaning-without-example`: khớp với bảng nghĩa của nhánh này.
- `grammar-evidence` (1): câu mẫu `我给同事打电话` có thật, công cụ không có 同事 trong danh sách người.
- `before-lesson` (3): 个, 月 ở bai-4 và 和 ở bai-5 xuất hiện trong câu trước khi có thẻ. Có từ trước, chưa sửa ở chặng này.
- `above-level`, `late-card`, `outside-list`: danh sách lệch cấp, đã nằm trong `DOI_CHIEU_TU.md`.

**Lưu ý cho chặng 2**: công cụ coi mọi từ đổi bài là lỗi (`card-moved-or-removed`). Chặng 2 chuyển 61 từ có chủ ý nên sẽ luôn báo lỗi. Đề nghị tách “từ bị bỏ” (lỗi) và “từ đổi bài” (cần xem).

## Kiểm thử

| Bộ | Kết quả |
|---|---|
| `npm test` | 220 trên 220 |
| Màn hình, bản thường | 90 trên 90 |
| Màn hình, bản đóng gói | 90 trên 90. Hai ca âm thanh có giới hạn giờ từng trượt khi máy tải nặng: một ca quá giờ, một ca đếm dư một tiếng. Chạy lại trọn bộ, mỗi lượt hai phần, thì đạt đủ |
| Ghi âm | 15 trên 15 khi chạy riêng. Lần trước có việc khác chạy cùng thì trượt 2 |
| Hồi quy trên Chromium, Firefox, WebKitGTK | 29 trên 29 ở mỗi trình duyệt, gồm bốn ca P0 với bộ nhớ thật của trình duyệt. Lần này ca ghi âm 3.2 trên WebKitGTK đạt, nhưng ở lần trước nó chập chờn: chạy riêng năm lần thì trượt một lần, ở cả `ec1c9d3` lẫn bản này. Chưa rõ nguyên nhân |
| Phép thử P0-03 của lần sáu chạy trên mã của `30ea063` | Trượt như mong đợi: 3 phép thử tính toán và 1 ca trên Chromium |
| Phép thử của lần năm chạy trên mã của `c72f158` | Trượt như mong đợi: 4 phép thử về hai tab (một trong đó chỉ trượt vì hàm mới chưa có), 2 phép thử về P1-03 và P2-03, và ca hai tab trên Chromium |
| Phép thử P0-03 chạy trên mã của `ec1c9d3` | Trượt như mong đợi: 4 phép thử tính toán và 1 ca trên Chromium |
| Dữ liệu tạo bằng `d87b444` rồi mở bằng nhánh này | Không khóa nào mất hay đổi, thêm một ngăn điểm. Lượt thi xong, lượt thi dở, bài dở, ghi chú, yêu thích còn đủ |
| Phép thử mới chạy trên mã của `5669785` | Trượt như mong đợi: 11 phép thử tính toán (6 về bộ nhớ, 5 về từ, ngữ pháp, cách gọi số liệu) và cả 2 ca P0 trên Chromium |
| Phép thử của lần hai chạy trên mã của `a263b85` | Trượt như mong đợi: 6 phép thử dữ liệu và 2 phép thử màn hình, tức là chúng bắt được lỗi cũ |
| Kiểm định của Codex, sau khi vá, chạy trên bản sao | 0 lỗi |

## Chưa kiểm

- Điện thoại thật và Safari của Apple.
- Hồ sơ thật của người học. Dữ liệu cũ ở trên do máy tạo.
- Giáo viên bản ngữ chưa xem bảng nghĩa và bảng ngữ pháp. AI đọc và ghi.
- Danh sách 250 chữ viết tay chưa so với file gốc.
- Đề mẫu chính thức và cấu trúc thi nói HSK 3: chưa tiếp cận được.
- Chất lượng âm thanh không kiểm lại toàn kho. Chặng này thêm đúng một file tiếng, cho câu mẫu mới ở hsk3-26.
- Chưa thử ghép với PR 4 và PR 7. Cả hai cũng sửa `js/mock.js`.
