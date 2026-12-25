# Chặng 1.1: sửa sau khi Codex đánh giá PR 8

Ngày 25/12/2026. Nhánh `claude/hsk-3-0-chang-1-1`, từ `main` ở `d87b444`. Chưa gộp, chưa lên trang. Chưa chuyển từ nào của chặng 2, nội dung 63 bài không đổi.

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

**Ba nhóm của chặng 2**, không cộng lẫn: 61 thẻ chuyển từ 19 bài; 77 mục HSK 1 cần bổ sung; 28 từ bù cho 8 bài HSK 2.

Trong 77 mục, lượng từ 只 zhī trùng chữ với thẻ 只 zhǐ đang có. Lịch ôn lưu theo chữ Hán, nên tạo thẻ thứ hai sẽ làm lẫn lịch của hai từ. Kế hoạch vì vậy là 76 thẻ mới, riêng 只 zhī giảng có câu mẫu ở bai-15 mà không tạo thẻ. Đây là đề xuất, cần duyệt cùng chặng 2.

**Giới hạn còn lại của lịch sử điểm.** Bản trước không ghi mã cho các lượt cũ, chỉ có ngày và điểm. Trên cùng một máy vẫn đếm đủ. Nếu hai máy cùng có một lượt không mã trùng cả ngày lẫn điểm, không có cách nào biết đó là một hay hai lượt. Trang tính là một, để nhập lại sao lưu không bị nhân đôi. Ngược lại, một dòng không mã không bao giờ bị nhập vào lượt do bản mới chấm.

**Một kiểm thử cũ đã đổi đáp án**: “gộp điểm hai máy” trước đây cho phép lượt có mã nuốt dòng không mã cùng ngày cùng điểm. Đó chính là lỗi mất lượt ở trên, nên nay phải giữ cả hai.

## Số liệu trước và sau

| | Trước (PR 8) | Sau |
|---|---|---|
| Từ HSK 1 đã dạy | 162 trên 300 | 165 trên 300 (162 thẻ, 3 giảng bổ sung) |
| Từ HSK 2 đã dạy | 307 trên 500 | 310 trên 500 (307 thẻ, 3 giảng bổ sung) |
| Từ HSK 3 đã dạy | 615 trên 1.000 | 626 trên 1.000 (614 thẻ, 12 giảng bổ sung) |
| Ngữ pháp | 85 có giảng, 21 giảng muộn, 90 một phần, 48 chưa có | 79 đã giảng, 38 giảng muộn, 55 giảng chưa đủ, 21 mới gặp, 51 chưa có |

Số từ tăng vì đếm cả từ đã giảng bổ sung, không phải vì thêm bài. Số thẻ giảm một vì 站 “đứng” chưa có câu mẫu.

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
| `npm test` | 203 trên 203 |
| Màn hình, bản thường | 90 trên 90 |
| Màn hình, bản đóng gói | 90 trên 90 |
| Ghi âm | 15 trên 15 khi chạy riêng. Lần trước có việc khác chạy cùng thì trượt 2 |
| Hồi quy trên Chromium, Firefox, WebKitGTK | 25 trên 25 ở mỗi trình duyệt |
| Dữ liệu tạo bằng `d87b444` rồi mở bằng nhánh này | Không khóa nào mất hay đổi, thêm một ngăn điểm. Lượt thi xong, lượt thi dở, bài dở, ghi chú, yêu thích còn đủ |
| Phép thử mới chạy trên mã của `a263b85` | Trượt như mong đợi: 6 phép thử dữ liệu và 2 phép thử màn hình, tức là chúng bắt được lỗi cũ |
| Kiểm định của Codex, sau khi vá, chạy trên bản sao | 0 lỗi |

## Chưa kiểm

- Điện thoại thật và Safari của Apple.
- Hồ sơ thật của người học. Dữ liệu cũ ở trên do máy tạo.
- Giáo viên bản ngữ chưa xem bảng nghĩa và bảng ngữ pháp. AI đọc và ghi.
- Danh sách 250 chữ viết tay chưa so với file gốc.
- Đề mẫu chính thức và cấu trúc thi nói HSK 3: chưa tiếp cận được.
- Chất lượng âm thanh không kiểm lại, vì chặng này không đổi file tiếng nào.
- Chưa thử ghép với PR 4 và PR 7. Cả hai cũng sửa `js/mock.js`.
