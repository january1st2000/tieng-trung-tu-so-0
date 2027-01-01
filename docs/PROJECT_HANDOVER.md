# Bàn giao dự án

Cập nhật 01/01/2027, giờ UTC 15:50. Claude đang tạm làm trưởng dự án thay Codex chính, cho tới khi chủ dự án báo bàn giao lại. Tài liệu ở nhánh `claude/quan-ly-du-an`, chỉ có tệp này.

**Trang đang chạy:** `main` `3bf6b5b`, 76 bài, 878 thẻ từ, đến hết chặng 3 của kế hoạch HSK 3.0. PR 12 được chủ dự án cho phép gộp và đã lên trang ngày 31/12/2026. Mã và 150 tệp âm thanh lấy ngẫu nhiên trên trang thật khớp với kho; 76 bài mở được, không lỗi.

## Nhánh và PR

| Phần | Nhánh, PR | SHA | Trạng thái |
| --- | --- | --- | --- |
| Chặng 3 | PR 12 | `3bf6b5b` trên `main` | **Đã gộp và phát hành** |
| Chặng 4A | `claude/hsk-3-0-chang-4a` | `c66fd27` | Đã ghép `main` mới và khóa ngân hàng đề chặng 3. Mốc viết 79/21. QA `b325a70` đạt UNIT và B. Chưa mở PR |
| Chặng 4B | `claude/hsk-3-0-chang-4b` | `b156a00` | Đã ghép 4A và ngân hàng đề chặng 3, 244/244 mục ngữ pháp có chỗ dạy. Mốc viết 81/19. Bộ QA còn mốc cũ. Chưa mở PR |
| P0-A mất phiên thi | `claude/p0-giu-phien-thi` | `ef0f607` | Thay `0ca220c`, bản đó vẫn mất 1/27 lượt trên WebKit. Còn 1 ca WebKit trượt (P2). Codex chưa soát |
| P2 bộ nhớ gần đầy | `claude/p2-bo-nho-webkit` | `1db280b` | Tách từ P0-A `ef0f607`. Chưa mở PR, Codex chưa soát |
| Luyện viết, bản ghép | `claude/luyen-viet` | `f310347` | Gồm `main`, P0-A và cả ba phần luyện viết của Codex: viết 100 chữ, chọn mảnh, điền chữ theo pinyin. Chưa mở PR |
| Luyện viết, bản gốc của Codex | PR 11 và `feature/hsk3-*` | `bbc96cd` | Giữ nguyên, không gộp. Đã được thay bằng bản ghép ở trên |
| Giữ dữ liệu | `feature/hsk3-data-safety` | `77e58eb` | **Không đạt.** Xem P0-A |
| SYNC-5 kế hoạch | PR 15 | `3db538e` | Chỉ tài liệu. Chờ chủ dự án |
| SYNC-5 web | `claude/sync-5-web`, PR 19 nháp | `3d53f6e` | Mặc định tắt. Gồm P0-A và phần máy chủ. Codex chưa soát |
| SYNC-5 web kèm luyện viết | `claude/sync-5-luyen-viet` | `cdf0e1e` | Ghép PR 19 với `claude/luyen-viet`, gửi được cả ba ngăn luyện viết, có bản sửa P2 bộ nhớ gần đầy. Mặc định tắt. Chưa mở PR, Codex chưa soát |
| Ghép thử toàn bộ | `claude/thu-ghep-4b` | `fa811f6` | **Chỉ để thử, không gộp.** Gồm mọi phần dưới đây trong thứ tự gộp. Không xung đột |
| SYNC-5 web, bản thử của Codex | PR 16 nháp | `df4808c` | Giữ nguyên, không dùng. Có 2 lỗi P1 |
| SYNC-5 máy chủ | `claude/sync-5-backend`, PR 17 | `b4dd1f2` | Đặc tả 1.1, đạt ở máy thử. Chờ Codex xác nhận |
| Giữ lại | PR 4 `0687c97`, PR 7 `9abba08` | | Không đụng tới, theo yêu cầu chủ dự án. Đang xung đột với `main` |

## Lỗi tồn đọng

| Mức | Lỗi | Người xử lý | Trạng thái |
| --- | --- | --- | --- |
| **P0-A** | Phiên thi vừa lưu ở tab B mất khi tab A nhập hoặc hoàn tác bản sao lưu | Claude sửa, Codex soát | `0ca220c` chưa hết: trên WebKit, trang vừa mở có thể hoàn nguyên lần nhập đã xong của tab kia. Đã sửa ở `ef0f607`: WebKit 135/135 lượt va nhau giữ đủ, Chromium 0/40 lượt mất. Chờ Codex soát |
| P1 | Nhật ký giữa các tab (`tieng-trung-v1-cong/`) ở mọi nhánh có bản vá `77e58eb` không bao giờ được dọn: 600 lần lưu để lại 600 khóa | Claude | Đã sửa trong P0-A, có ở bản ghép luyện viết và web đồng bộ. Các nhánh gốc của Codex chưa có |
| P2 | Gần đầy bộ nhớ: WebKit đếm theo byte nên một lần lưu cần hơn 2.000 byte, ca P0-03 trượt. Trên mọi trình duyệt, trang cắt lịch sử học trong khi còn giữ nhật ký thừa. Cả hai chỉ có ở các nhánh mang bản vá `77e58eb`, `main` không có | Claude | Đã sửa ở `1db280b`. Các nhánh `claude/luyen-viet` và PR 19 chưa ghép bản sửa này |
| **P0-B** | Phát hành 4A mà chưa thêm ngân hàng đề của chặng 3 thì đề HSK 3 đang làm dở không mở lại được | Claude | **Đã xử lý** ở 4A `c66fd27` và 4B: ngân hàng thứ tư, mã `3bf6b5b`. 18 đề làm dở mở lại đúng trong Chromium |
| P1 | PR 16: đóng trang trước khi chọn nhập, học thêm ở chế độ khách thì tài khoản đó không mở được nữa | | Không sửa ở PR 16. PR 19 viết lại phần này |
| P1 | PR 16: ghi chú viết lại sau khi xóa bị bỏ | | Không sửa ở PR 16. PR 19 viết lại phần này |
| P1 | Mốc viết trong `tests/handwriting.test.js` phải theo từng chặng: 4A 79/21, 4B 81/19 | Claude | Đã xong ở `claude/luyen-viet`. Ghép thử với 4A: 296/296, với 4B: 298/298 |
| P1 | Bản đồng bộ chưa gửi ba ngăn luyện viết (`viet-chu`, `manh-chu`, `dien-chu`) | Claude | Đã xong ở `claude/sync-5-luyen-viet`. Máy chủ cần thêm tệp `20270101000001_luyen_viet.sql`. PR 17 và 19 giữ nguyên để Codex soát |
| P2 | Bấm nhập hoặc hoàn tác rồi sang màn khác ngay thì màn Cài đặt vẽ đè | Claude | Đã sửa trong `ef0f607` |
| P3 | Bấm đúng mép trên của nút thì nút lún xuống 1 điểm ảnh, cú bấm có thể hụt. Có từ trước, ở mọi nút | Claude | Mở |
| P2 | Phiên đã bỏ có thể hiện lại từ ngăn chờ | Claude | Đã sửa trong `0ca220c` |
| P2 | Bộ QA chưa có mốc 4B 81/19. Mốc 4A có ở `b325a70`: Claude chạy trên 4A `c66fd27`, UNIT 278/278, B 5/5. Nhóm riêng `4A` đạt 17/17 ở bản ghép thử. Ở bản ghép 4B `fa811f6`, ca `handwriting-cards` trượt vì bộ QA chưa có mốc mới, danh sách 19 chữ khớp `CHANG_4B.md` | Codex | Mở |
| P2 | Chưa có người đọc và nghe lại bài mới. Âm thanh 4A, 4B phần lớn là giọng máy | Chủ dự án chọn người | Mở |
| P3 | Ca thử "giọng thay thế… mạng rất chậm" trượt khi máy bận ở bản đóng gói: gói âm thanh tải từ lúc mở trang, cú bấm trễ hơn 1,5 giây thì âm thanh thật về trước. Trang đúng, ca thử sai. Cách sửa đã thử đạt: giữ file mp3 tới khi giọng thay thế đã đọc, thay vì chờ 16,5 giây | Claude | Mở, sửa ở lần đổi SHA kế tiếp |

## Phân công

| Ai | Việc tiếp theo |
| --- | --- |
| Claude | Kiểm chứng và sửa lỗi Codex báo. Đã ghép thử P0-A, luyện viết, 4A, 4B và đồng bộ, không xung đột. |
| Codex | **Chỉ soát độc lập**, Issue 18: P0-A `ef0f607`; 4A `c66fd27` và 4B `b156a00`; máy chủ SYNC-5 `b4dd1f2`. Sau đó tới PR 19, `claude/luyen-viet`, `claude/p2-bo-nho-webkit` và `claude/sync-5-luyen-viet`. Chưa bắt đầu |
| Chủ dự án | Tạo dự án Supabase, chọn dịch vụ gửi email, tạo Google OAuth; chọn người nghe và đọc lại bài mới |

## Thứ tự gộp đề xuất

1. ~~PR 12.~~ Đã gộp, `3bf6b5b`.
2. Bản sửa P0-A, rồi `claude/p2-bo-nho-webkit`, sau khi Codex soát. Gộp P0-A mà chưa có bản P2 thì người học có bộ nhớ gần đầy sẽ bị cắt lịch sử sớm. **Không gộp thẳng `feature/hsk3-data-safety`** vì nhánh đó mang giáo trình cũ.
3. Luyện viết `claude/luyen-viet`, thay cho PR 11.
4. 4A (đã có ngân hàng đề), rồi 4B.
5. SYNC-5: PR 15 và 17 không đổi trang nên gộp lúc nào cũng được. PR 19 chỉ gộp sau P0-A và sau khi Codex soát. Bật đồng bộ là bước riêng, cần thử với Supabase thật. Khi luyện viết đã vào `main` thì dùng `claude/sync-5-luyen-viet` thay PR 19.

Ngày 01/01/2027 đã gộp thử lần lượt theo thứ tự trên vào `main` `3bf6b5b`, ở máy thử: P0-A, P2, luyện viết, 4A, 4B, `claude/sync-5-luyen-viet`. Không bước nào xung đột, cây cuối giống hệt `fa811f6`.

## Kết quả kiểm thử Claude tự chạy

| Phần | Kết quả | Chưa kiểm |
| --- | --- | --- |
| `main` `3bf6b5b` | `npm test` 245/245, kiểm trên trang thật | |
| 4B `4a95956` | `npm test` 252/252, 97 ca Chromium ở mỗi bản, hồi quy 30/30 ở mỗi trình duyệt Chromium, Firefox, WebKit Linux, 11.406 nút nghe không hỏng. QA UNIT 278/279, trượt vì mốc viết cũ | Điện thoại thật, Safari thật, người nghe |
| 4A `c66fd27` | `npm test` 250/250. Ở `28845ec`: 97 ca Chromium ở mỗi bản, hồi quy 30/30 ở mỗi trình duyệt, 10.370 nút nghe không hỏng. QA UNIT 276/277, trượt vì mốc viết cũ | Chưa chạy lại trình duyệt sau khi thêm ngân hàng đề, trừ 18 đề mở lại. Các thay đổi đó đã chạy đủ ở 4B |
| P0-A `ef0f607` | `npm test` 274/274, 95 ca Chromium ở mỗi bản, hồi quy Chromium 32/32, Firefox 32/32, **WebKit 31/32**, 15 ca giọng nói | Nút nghe và QA Codex chưa chạy riêng ở SHA này, đã chạy ở hai nhánh chứa nó. Điện thoại thật, Safari thật |
| Luyện viết `6f3d17c` | `npm test` 296/296, 98 ca Chromium ở bản thường, 98 ở bản đóng gói (một ca trượt vì máy bận, chạy lại cả phần thì đạt), hồi quy Chromium 33/33, Firefox 33/33, WebKit 32/33 sau khi sửa hai ca thử ở `f310347`, bốn bộ riêng của luyện viết trên Chromium, 6/6 phần nút nghe, QA `98fa667` UNIT, B, QUOTA | Cảm ứng thật, bộ gõ thật, giáo viên duyệt mẫu. Bộ riêng của luyện viết chưa chạy trên Firefox, WebKit, chỉ có một ca tổng hợp |
| SYNC-5 web `3d53f6e` | `npm test` 306/306, ma trận P0 16/16 ở mỗi trình duyệt Chromium, Firefox, WebKit, 20 kịch bản ngẫu nhiên với PostgreSQL thật, 95 ca Chromium ở mỗi bản, hồi quy 32/32, 32/32, WebKit 31/32, 6/6 phần nút nghe, QA đạt | Supabase thật, Google thật, điện thoại thật, Safari thật |
| P2 bộ nhớ gần đầy `1db280b` | `npm test` 278/278, 95 ca Chromium ở mỗi bản, hồi quy 32/32 ở mỗi trình duyệt Chromium, Firefox, WebKit, 15 ca giọng nói, 6/6 phần nút nghe, QA `98fa667` UNIT, B, QUOTA | Safari thật: cách đếm byte mới đo trên WebKit Linux. Điện thoại thật |
| SYNC-5 web kèm luyện viết `cdf0e1e` | `npm test` 338/338, ma trận đồng bộ 17/17 ở mỗi trình duyệt Chromium, Firefox, WebKit, 300 kịch bản ngẫu nhiên với máy chủ giả ở `9c40b7f` và 20 với PostgreSQL thật, bộ SQL đạt gồm nâng cấp và gỡ riêng phần luyện viết, 98 ca Chromium ở mỗi bản, hồi quy 33/33 ở mỗi trình duyệt Chromium, Firefox, WebKit, 15 ca giọng nói, 6/6 phần nút nghe, QA `98fa667` UNIT, B, QUOTA | Supabase thật, Google thật, điện thoại thật, Safari thật, bộ gõ và cảm ứng thật. Chưa ghép thử với 4A, 4B |
| Ghép thử toàn bộ `fa811f6` | `npm test` 345/345, 100 ca Chromium ở mỗi bản, hồi quy 33/33 và ma trận đồng bộ 17/17 ở mỗi trình duyệt Chromium, Firefox, WebKit, bộ SQL đạt, 11.382 nút nghe không hỏng, QA `98fa667` B 5/5, QUOTA 18/18. **QA UNIT 371/372**, trượt vì bộ QA chưa có mốc viết 81/19 | Điện thoại thật, Safari thật, Supabase thật, người nghe |
| Ghép thử tới 4A (không đẩy lên) | `npm test` 343/343, 100 ca Chromium ở mỗi bản, hồi quy 33/33 ở mỗi trình duyệt, 10.379 nút nghe không hỏng, QA `b325a70` nhóm 4A 17/17, UNIT 371/371, B 5/5 | Ma trận đồng bộ chạy ở bản có 4B |
| Ghép thử trừ đồng bộ (không đẩy lên) | `npm test` 307/307, 100 ca Chromium ở bản thường, hồi quy 33/33 ở mỗi trình duyệt. Bản đóng gói 99/100, ca trượt là lỗi P3 của ca thử, chạy lại cả phần thì đạt | Nút nghe và QA chưa chạy riêng, đã chạy ở bản gồm cả đồng bộ |
| Máy cũ và máy mới dùng chung tài khoản, máy chủ giả | Một máy chưa có 4A, 4B, một máy đã có: bài mới, thẻ, ghi chú, phiên thi không mất, máy cũ lên bản mới thì hai máy giống nhau | Supabase thật |
| SYNC-5 máy chủ `b4dd1f2` | `run.js`, `mo-phong.js`, `api.js` đều đạt trên PostgreSQL, PostgREST, Supabase Auth ở máy thử | Supabase thật, Google thật, SMTP thật |
| PR 16 `df4808c` | 7/7 ca Node; kịch bản trình duyệt đạt khi chạy cả ba vai bằng Chromium | Firefox, WebKit |

SYNC-5: 13 mục P0 đều có ca kiểm đạt **ở máy thử**. Chưa mục nào được Codex soát hoặc chạy với Supabase thật, nên chưa coi là nghiệm thu.

## Quyết định đã duyệt

- 01/01/2027: Claude làm tiếp cả phần web đồng bộ và luyện viết.
- 01/01/2027: Codex chỉ soát độc lập, ngừng triển khai phần riêng. Mã và PR cũ của Codex giữ nguyên, không đóng, không xóa.
- Theo HSK 3.0, làm theo chặng, không xóa mã bài và mã từ cũ. Chưa mở rộng sang HSK 4 đến 6.
- Mỗi lần gộp vào `main` cần chủ dự án cho phép riêng.
- Giữ PR 4 và PR 7. Claude không sửa `tools/qa-hsk3`.
- Không tự xóa bản hoàn tác của người học để lấy chỗ.
- Đồng bộ là tùy chọn, mặc định tắt, gói Free, không gửi bản ghi âm. Bật cho người dùng thật phải được duyệt.

## Bị chặn

- Chưa có dự án Supabase. Chủ dự án đã từ chối mở mạng tới supabase.com cho môi trường của Claude, nên Claude không tự thử trên Supabase thật được. Không đề nghị lại. Các bước cho chủ dự án ở `docs/sync/cau-hinh.md` trên PR 17.
- Chưa quyết định ai sao lưu cơ sở dữ liệu, bao lâu một lần. Gói Free không có sao lưu tự động.
