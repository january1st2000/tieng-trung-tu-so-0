# Kết quả kiểm thử giai đoạn 2

Chạy ngày 24/12/2026 trên mã cuối cùng của nhánh, trình duyệt Chromium. Lệnh: `npm test` và `npm run test:e2e`.

| Bộ | Số bài | Kết quả |
| --- | --- | --- |
| Nội dung (`tests/content.test.js`) | 13 | Đạt hết |
| Chấm điểm, câu hỏi (`tests/core.test.js`) | 39 | Đạt hết |
| Dữ liệu, lịch ôn, thống kê, nghe chép (`tests/learn.test.js`) | 32 | Đạt hết |
| Trình duyệt (`tests/e2e.js`) | 84 | Đạt hết |

## 23 tình huống bắt buộc

| # | Tình huống | Kiểm ở đâu |
| --- | --- | --- |
| 1 | Người mới | Trình duyệt: “người mới: không có số liệu giả…” |
| 2 | Dữ liệu bản cũ | Trình duyệt: “dữ liệu bản cũ…”; logic |
| 3 | Chuyển cấp | Trình duyệt: “tiến độ theo cấp…”, “chọn cấp trên trang chủ…” |
| 4 | Chỉ xem bài | Trình duyệt: “chỉ mở xem các phần…” |
| 5 đến 8 | 0%, 30%, 80%, 100% | Trình duyệt: “điểm 0, 30, 80, 100 phần trăm…” |
| 9 | Bỏ qua hết câu nghe | Trình duyệt: “mất tiếng…”; logic |
| 10 | Làm lại câu sai | Trình duyệt: “đang làm kiểm tra…”, “lỗi sai: tự lưu…” |
| 11 | Học lại bài đã đạt | Trình duyệt: “điểm 0, 30, 80, 100…” |
| 12 | Tải lại giữa bài | Trình duyệt: “đang làm kiểm tra…”, “nghe chép: gõ pinyin…” |
| 13 | Nhiều tab | Trình duyệt: bốn bài “hai tab…”; logic |
| 14 | Đóng rồi mở lại | Thử bằng cách tải lại và rời trang rồi quay lại. Chưa thử tắt hẳn ứng dụng trình duyệt |
| 15 | Xuất, nhập | Trình duyệt: “sao lưu…”; logic |
| 16 | JSON hỏng | Trình duyệt: “khôi phục: file hỏng…”; logic |
| 17 | Mất mạng | Trình duyệt: “mất mạng giữa chừng…”. Chỉ đúng với trang đã mở sẵn |
| 18 | Âm thanh lỗi | Trình duyệt: “mất tiếng…”, “giọng thay thế…” |
| 19 | Không có quyền micro | Trình duyệt: “nói: không có micro hoặc bị chặn…” |
| 20 | Nhiều ngày liên tục | Logic: “chuỗi ngày…”, giả lập ba năm |
| 21 | Đổi ngày, múi giờ | Trình duyệt chạy theo giờ Việt Nam qua nửa đêm; logic có đồng hồ lùi. Chưa thử đổi múi giờ giữa phiên |
| 22 | Dữ liệu trùng | Trình duyệt: gộp nhiều lần; logic |
| 23 | Bộ nhớ gần đầy | Trình duyệt: “bộ nhớ đầy…”; logic |

## Giao diện

- Đủ 63 bài, mọi phần của từng bài, ở 320px nền sáng và 1280px nền tối; các loại màn đại diện ở 360, 375, 390, 414, 768, 1024, 1366, 1440, 1920px, có xoay máy. Tiêu chí: không tràn ngang, không cắt chữ, nút từ 44px, thanh trên không che tiêu đề.
- axe-core (WCAG 2.1 A, AA và khuyến nghị) trên mọi loại màn, cả hai nền: không còn vi phạm.
- Biểu đồ, thực đơn, trắc nghiệm dùng được bằng bàn phím.

## Tốc độ, Lighthouse, máy chủ thử có nén gzip

| Trang | Performance | Accessibility | Best Practices | SEO | LCP | CLS | Tổng tải |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Trang chủ, điện thoại | 87 | 100 | 100 | 100 | 3,7 giây | 0 | 367 KB |
| Từ vựng, điện thoại | 88 | 100 | 100 | 100 | 3,7 giây | 0 | 371 KB |
| Thống kê, máy tính | 100 | 100 | 100 | 100 | 0,8 giây | 0 | 363 KB |

Giai đoạn 1 đo trang chủ điện thoại được 93 điểm, LCP 3,1 giây, 309 KB.

## Chưa kiểm

- iPhone, Android và Safari thật; trình đọc màn hình thật.
- Giáo viên bản ngữ chưa soát nội dung; chưa có người nghe 101 file âm thanh mới.
- Danh sách ngữ pháp HSK 2.0 chính thức chưa đối chiếu, mới đối chiếu từ vựng.
