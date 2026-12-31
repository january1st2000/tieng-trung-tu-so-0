# Bàn giao dự án

Cập nhật 31/12/2026, giờ UTC 05:20. Claude đang tạm làm trưởng dự án thay Codex chính, cho tới khi chủ dự án báo bàn giao lại. Tài liệu ở nhánh `claude/quan-ly-du-an`, chỉ có tệp này.

**Trang đang chạy:** `main` `50f9bb9`, 73 bài, 827 thẻ từ, đến hết chặng 2 của kế hoạch HSK 3.0. Chưa gộp hay phát hành thêm gì từ khi Claude nhận việc.

## Nhánh và PR

| Phần | Nhánh, PR | SHA | Trạng thái |
| --- | --- | --- | --- |
| Chặng 3 | `claude/hsk-3-0-chang-3`, PR 12 | `78bb5a2` | Đạt nghiệm thu kỹ thuật. Chờ chủ dự án cho gộp |
| Chặng 4A | `claude/hsk-3-0-chang-4a` | `252de53` trên GitHub | Có thêm mục 28, 74 và mốc 79/21 ở máy Claude, chưa đẩy vì đang chạy kiểm thử |
| Chặng 4B | `claude/hsk-3-0-chang-4b` | `f69f24a` | Xong nội dung và kiểm thử của dự án. Bộ QA còn mốc cũ. Chưa mở PR |
| P0-A mất phiên thi | `claude/p0-giu-phien-thi` | `c3a6a95` | Đang chạy đủ kiểm thử. Codex chưa soát |
| Luyện viết | `feature/hsk3-handwriting-100`, PR 11 | `bbc96cd` | Đặt trên nhánh chặng 2 cũ, phải đổi nền sang `main` |
| Giữ dữ liệu | `feature/hsk3-data-safety` | `77e58eb` | **Không đạt.** Xem P0-A |
| SYNC-5 kế hoạch | PR 15 | `3db538e` | Chỉ tài liệu. Chờ chủ dự án |
| SYNC-5 web | `feature/codex-sync5-web`, PR 16 nháp | `df4808c` | Bản thử của Codex, có 2 lỗi P1 |
| SYNC-5 máy chủ | `claude/sync-5-backend`, PR 17 | `b4dd1f2` | Đặc tả 1.1, đạt ở máy thử. Chờ Codex xác nhận |
| Giữ lại | PR 4 `0687c97`, PR 7 `9abba08` | | Không đụng tới, theo yêu cầu chủ dự án. Đang xung đột với `main` |

## Lỗi tồn đọng

| Mức | Lỗi | Người xử lý | Trạng thái |
| --- | --- | --- | --- |
| **P0-A** | Phiên thi vừa lưu ở tab B mất khi tab A nhập hoặc hoàn tác bản sao lưu. Ở `77e58eb` vẫn mất 8/16 ca dừng và 14/60 lượt ngẫu nhiên trên Chromium | Claude sửa, Codex soát | Bản sửa `c3a6a95`: 16/16 ca giữ được, 0/150 lượt mất trên Chromium. Firefox, WebKit chưa chạy xong |
| **P0-B** | Phát hành 4A mà chưa thêm ngân hàng đề của chặng 3 thì đề HSK 3 đang làm dở không mở lại được | Claude | Đã chuẩn bị lệnh, chờ SHA thật sau khi PR 12 được gộp |
| P1 | PR 16: đóng trang trước khi chọn nhập, học thêm ở chế độ khách thì tài khoản đó không mở được nữa | Codex | Đã báo, có cách tái hiện |
| P1 | PR 16: ghi chú viết lại sau khi xóa bị bỏ | Codex | Đã báo, có cách tái hiện |
| P1 | Mốc viết trong `tests/handwriting.test.js` phải theo từng chặng: 4A 79/21, 4B 81/19 | Codex | Codex báo đã sửa cho 4A. Claude **chưa kiểm** |
| P2 | Phiên đã bỏ có thể hiện lại từ ngăn chờ | Claude | Đã sửa trong `c3a6a95` |
| P2 | Bộ QA chưa có mốc 4A, 4B ở bản đang dùng. Bản `b325a70` có mốc 4A, Claude chưa chạy | Codex | Mở |
| P2 | Chưa có người đọc và nghe lại bài mới. Âm thanh 4A, 4B phần lớn là giọng máy | Chủ dự án chọn người | Mở |

## Phân công

| Ai | Việc tiếp theo |
| --- | --- |
| Claude | Chốt kiểm thử P0-A, đẩy 4A, soát lại PR 16 sau khi Codex sửa, chuẩn bị cấu hình Supabase |
| Codex | Xác nhận đặc tả 1.1 và soát phân quyền ở PR 17; sửa 2 lỗi P1 rồi nối PR 16 vào máy chủ thử; soát P0-A rồi chuyển sang các nhánh luyện viết; đổi nền PR 11 sau khi PR 12 được gộp; thêm mốc 4B vào bộ QA |
| Chủ dự án | Quyết định gộp PR 12; tạo dự án Supabase, chọn dịch vụ gửi email, tạo Google OAuth |

## Thứ tự gộp đề xuất

1. PR 12, sau khi chủ dự án duyệt. Lấy SHA gộp làm ngân hàng đề mới.
2. Bản sửa P0-A, sau khi Codex soát. **Không gộp thẳng `feature/hsk3-data-safety`** vì nhánh đó mang giáo trình cũ.
3. PR 11 trên nền mới.
4. 4A kèm ngân hàng đề của bước 1, rồi 4B.
5. SYNC-5: PR 15 và 17 không đổi trang nên gộp lúc nào cũng được. Phần web chỉ gộp sau khi đủ ma trận P0.

## Kết quả kiểm thử Claude tự chạy

| Phần | Kết quả | Chưa kiểm |
| --- | --- | --- |
| `main` `50f9bb9` | `npm test` 237/237 | |
| 4B | `npm test` 250/250, 97 ca Chromium ở trang thường và ở bản đóng gói, hồi quy 30/30 ở mỗi trình duyệt Chromium, Firefox, WebKit Linux | Điện thoại thật, Safari thật, người nghe |
| P0-A `c3a6a95` | `npm test` 267/267, thử hai tab Chromium đạt | Các bộ còn lại đang chạy |
| SYNC-5 máy chủ `b4dd1f2` | `run.js`, `mo-phong.js`, `api.js` đều đạt trên PostgreSQL, PostgREST, Supabase Auth ở máy thử | Supabase thật, Google thật, SMTP thật |
| PR 16 `df4808c` | 7/7 ca Node; kịch bản trình duyệt đạt khi chạy cả ba vai bằng Chromium | Firefox, WebKit |

SYNC-5: **chưa mục nào trong 13 mục P0 đạt trọn vẹn.**

## Quyết định đã duyệt

- Theo HSK 3.0, làm theo chặng, không xóa mã bài và mã từ cũ. Chưa mở rộng sang HSK 4 đến 6.
- Mỗi lần gộp vào `main` cần chủ dự án cho phép riêng.
- Giữ PR 4 và PR 7. Claude không sửa `tools/qa-hsk3`.
- Không tự xóa bản hoàn tác của người học để lấy chỗ.
- Đồng bộ là tùy chọn, mặc định tắt, gói Free, không gửi bản ghi âm. Bật cho người dùng thật phải được duyệt.

## Bị chặn

- Chưa có dự án Supabase. Môi trường của Claude chưa được mở mạng tới supabase.com. Các bước cho chủ dự án ở `docs/sync/cau-hinh.md` trên PR 17.
- Chưa quyết định ai sao lưu cơ sở dữ liệu, bao lâu một lần. Gói Free không có sao lưu tự động.
