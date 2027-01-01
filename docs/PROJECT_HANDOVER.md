# Bàn giao dự án

Cập nhật 01/01/2027, giờ UTC 05:50. Claude đang tạm làm trưởng dự án thay Codex chính, cho tới khi chủ dự án báo bàn giao lại. Tài liệu ở nhánh `claude/quan-ly-du-an`, chỉ có tệp này.

**Trang đang chạy:** `main` `3bf6b5b`, 76 bài, 878 thẻ từ, đến hết chặng 3 của kế hoạch HSK 3.0. PR 12 được chủ dự án cho phép gộp và đã lên trang ngày 31/12/2026. Mã và 150 tệp âm thanh lấy ngẫu nhiên trên trang thật khớp với kho; 76 bài mở được, không lỗi.

## Nhánh và PR

| Phần | Nhánh, PR | SHA | Trạng thái |
| --- | --- | --- | --- |
| Chặng 3 | PR 12 | `3bf6b5b` trên `main` | **Đã gộp và phát hành** |
| Chặng 4A | `claude/hsk-3-0-chang-4a` | `c66fd27` | Đã ghép `main` mới và khóa ngân hàng đề chặng 3. Mốc viết 79/21. QA `b325a70` đạt UNIT và B. Chưa mở PR |
| Chặng 4B | `claude/hsk-3-0-chang-4b` | `b156a00` | Đã ghép 4A và ngân hàng đề chặng 3, 244/244 mục ngữ pháp có chỗ dạy. Mốc viết 81/19. Bộ QA còn mốc cũ. Chưa mở PR |
| P0-A mất phiên thi | `claude/p0-giu-phien-thi` | `0ca220c` | Hết mất phiên trong mọi ca đã thử. Còn 1 ca WebKit trượt (P2, xem dưới). Codex chưa soát |
| Luyện viết | `feature/hsk3-handwriting-100`, PR 11 | `bbc96cd` | Còn đặt trên nhánh chặng 2. Ghép thử với `main` mới không xung đột, Codex đổi nền sang `main` |
| Giữ dữ liệu | `feature/hsk3-data-safety` | `77e58eb` | **Không đạt.** Xem P0-A |
| SYNC-5 kế hoạch | PR 15 | `3db538e` | Chỉ tài liệu. Chờ chủ dự án |
| SYNC-5 web | `feature/codex-sync5-web`, PR 16 nháp | `df4808c` | Bản thử của Codex, có 2 lỗi P1 |
| SYNC-5 máy chủ | `claude/sync-5-backend`, PR 17 | `b4dd1f2` | Đặc tả 1.1, đạt ở máy thử. Chờ Codex xác nhận |
| Giữ lại | PR 4 `0687c97`, PR 7 `9abba08` | | Không đụng tới, theo yêu cầu chủ dự án. Đang xung đột với `main` |

## Lỗi tồn đọng

| Mức | Lỗi | Người xử lý | Trạng thái |
| --- | --- | --- | --- |
| **P0-A** | Phiên thi vừa lưu ở tab B mất khi tab A nhập hoặc hoàn tác bản sao lưu. Ở `77e58eb` vẫn mất 8/16 ca dừng và 14/60 lượt ngẫu nhiên trên Chromium | Claude sửa, Codex soát | Bản sửa `0ca220c`: 20/20 ca dừng giữ được, 0/150 lượt mất trên Chromium. Ca hai tab va nhau đạt trên cả Chromium, Firefox, WebKit. Chờ Codex soát |
| P1 | Nhật ký giữa các tab (`tieng-trung-v1-cong/`) ở mọi nhánh có bản vá `77e58eb` không bao giờ được dọn: 600 lần lưu để lại 600 khóa | Claude | Đã sửa trong `0ca220c`, còn 65 khóa. Các nhánh luyện viết chưa có |
| P2 | Gần đầy bộ nhớ trên WebKit: một câu trả lời cần 2.000 đến 2.500 ký tự trống, trước bản vá của Codex là 1.000 đến 1.500. Trang báo hết chỗ đúng, không mất dữ liệu, nhưng ca P0-03 trượt | Codex | Mở. Có sẵn trong bản vá `77e58eb` |
| **P0-B** | Phát hành 4A mà chưa thêm ngân hàng đề của chặng 3 thì đề HSK 3 đang làm dở không mở lại được | Claude | **Đã xử lý** ở 4A `c66fd27` và 4B: ngân hàng thứ tư, mã `3bf6b5b`. 18 đề làm dở mở lại đúng trong Chromium |
| P1 | PR 16: đóng trang trước khi chọn nhập, học thêm ở chế độ khách thì tài khoản đó không mở được nữa | Codex | Đã báo, có cách tái hiện |
| P1 | PR 16: ghi chú viết lại sau khi xóa bị bỏ | Codex | Đã báo, có cách tái hiện |
| P1 | Mốc viết trong `tests/handwriting.test.js` phải theo từng chặng: 4A 79/21, 4B 81/19 | Codex | Codex báo đã sửa cho 4A. Claude **chưa kiểm** |
| P2 | Phiên đã bỏ có thể hiện lại từ ngăn chờ | Claude | Đã sửa trong `0ca220c` |
| P2 | Bộ QA chưa có mốc 4B 81/19. Mốc 4A có ở `b325a70`: Claude chạy trên 4A `c66fd27`, UNIT 278/278, B 5/5. Nhóm riêng `4A` còn 3 ca trượt vì cần phần luyện viết và bản vá dữ liệu, chỉ chạy được sau khi ghép | Codex | Mở |
| P2 | Chưa có người đọc và nghe lại bài mới. Âm thanh 4A, 4B phần lớn là giọng máy | Chủ dự án chọn người | Mở |

## Phân công

| Ai | Việc tiếp theo |
| --- | --- |
| Claude | Kiểm chứng và sửa lỗi Codex báo, ghép P0-A với 4A và 4B sau khi soát đạt. Phần web SYNC-5 và luyện viết: chờ chủ dự án quyết định ai làm tiếp |
| Codex | **Chỉ soát độc lập**, Issue 18: P0-A `0ca220c`; 4A `c66fd27` và 4B `b156a00`; máy chủ SYNC-5 `b4dd1f2`. Không triển khai tiếp PR 16, PR 11 và các nhánh luyện viết. Chưa bắt đầu |
| Chủ dự án | Tạo dự án Supabase, chọn dịch vụ gửi email, tạo Google OAuth; chọn người nghe và đọc lại bài mới |

## Thứ tự gộp đề xuất

1. ~~PR 12.~~ Đã gộp, `3bf6b5b`.
2. Bản sửa P0-A, sau khi Codex soát. **Không gộp thẳng `feature/hsk3-data-safety`** vì nhánh đó mang giáo trình cũ.
3. PR 11 trên nền mới.
4. 4A (đã có ngân hàng đề), rồi 4B.
5. SYNC-5: PR 15 và 17 không đổi trang nên gộp lúc nào cũng được. Phần web chỉ gộp sau khi đủ ma trận P0.

## Kết quả kiểm thử Claude tự chạy

| Phần | Kết quả | Chưa kiểm |
| --- | --- | --- |
| `main` `3bf6b5b` | `npm test` 245/245, kiểm trên trang thật | |
| 4B `4a95956` | `npm test` 252/252, 97 ca Chromium ở mỗi bản, hồi quy 30/30 ở mỗi trình duyệt Chromium, Firefox, WebKit Linux, 11.406 nút nghe không hỏng. QA UNIT 278/279, trượt vì mốc viết cũ | Điện thoại thật, Safari thật, người nghe |
| 4A `c66fd27` | `npm test` 250/250. Ở `28845ec`: 97 ca Chromium ở mỗi bản, hồi quy 30/30 ở mỗi trình duyệt, 10.370 nút nghe không hỏng. QA UNIT 276/277, trượt vì mốc viết cũ | Chưa chạy lại trình duyệt sau khi thêm ngân hàng đề, trừ 18 đề mở lại. Các thay đổi đó đã chạy đủ ở 4B |
| P0-A `0ca220c` | `npm test` 269/269, 95 ca Chromium ở mỗi bản, hồi quy Chromium 31/31, Firefox 31/31, **WebKit 30/31**, 15 ca giọng nói, 9.210 nút nghe không hỏng, QA `98fa667` B 5/5, QUOTA 18/18, UNIT 296/296 | Điện thoại thật, Safari thật. Trình duyệt bị tắt đột ngột (không kịp báo rời trang) trong khoảng nửa giây sau khi lưu, đúng lúc tab khác nhập |
| SYNC-5 máy chủ `b4dd1f2` | `run.js`, `mo-phong.js`, `api.js` đều đạt trên PostgreSQL, PostgREST, Supabase Auth ở máy thử | Supabase thật, Google thật, SMTP thật |
| PR 16 `df4808c` | 7/7 ca Node; kịch bản trình duyệt đạt khi chạy cả ba vai bằng Chromium | Firefox, WebKit |

SYNC-5: **chưa mục nào trong 13 mục P0 đạt trọn vẹn.**

## Quyết định đã duyệt

- 01/01/2027: Codex chỉ soát độc lập, ngừng triển khai phần riêng. Mã và PR cũ của Codex giữ nguyên, không đóng, không xóa.
- Theo HSK 3.0, làm theo chặng, không xóa mã bài và mã từ cũ. Chưa mở rộng sang HSK 4 đến 6.
- Mỗi lần gộp vào `main` cần chủ dự án cho phép riêng.
- Giữ PR 4 và PR 7. Claude không sửa `tools/qa-hsk3`.
- Không tự xóa bản hoàn tác của người học để lấy chỗ.
- Đồng bộ là tùy chọn, mặc định tắt, gói Free, không gửi bản ghi âm. Bật cho người dùng thật phải được duyệt.

## Bị chặn

- Chưa có dự án Supabase. Chủ dự án đã từ chối mở mạng tới supabase.com cho môi trường của Claude, nên Claude không tự thử trên Supabase thật được. Không đề nghị lại. Các bước cho chủ dự án ở `docs/sync/cau-hinh.md` trên PR 17.
- Chưa quyết định ai sao lưu cơ sở dữ liệu, bao lâu một lần. Gói Free không có sao lưu tự động.
