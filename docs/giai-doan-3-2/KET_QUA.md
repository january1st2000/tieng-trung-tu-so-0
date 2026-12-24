# Kết quả kiểm thử giai đoạn 3.2

Chạy ngày 24/12/2026 trên mã của commit `8b16182`. Môi trường: máy ảo Ubuntu 24.04, Node 22.24, không có micro và loa thật.

| Lệnh | Trình duyệt | Kết quả |
|---|---|---|
| `npm test` | Không cần | 151/151 đạt |
| `npm run test:e2e` | Chromium 159 | 101/101 đạt (87 cũ, 14 mới) |
| `node tests/regress-browser.js chromium` | Chromium 159 | 18/18 đạt |
| `node tests/regress-browser.js firefox` | Firefox 162 | 18/18 đạt |
| `node tests/regress-browser.js webkit` | WebKitGTK 2.52.6 (không phải Safari) | 18/18 đạt |

Trong một lượt chạy trước, lúc máy chạy nhiều trình duyệt cùng lúc, WebKitGTK có một lần không giải mã được bản ghi. Khi đó trang chuyển sang tự nghe đối chiếu đúng như thiết kế. Chạy riêng 6 lần liền và lượt cuối thì không lặp lại; chưa rõ nguyên nhân.

Giao diện: 320 px và 1280 px, nền sáng và tối, không tràn ngang, axe-core không báo lỗi. Kịch bản hồi quy còn kiểm 9 cỡ từ 320 tới 1920 px.

## “Micro” trong kiểm thử là gì
Máy thử không có micro. Kiểm thử phát một file tiếng có thật vào luồng thu, nên bản ghi vẫn đi qua bộ ghi âm, nén và giải mã của từng trình duyệt. Riêng Chromium có thêm một lượt dùng micro giả đọc từ file WAV. Các tiếng dùng ở đây là chính file mẫu của trang, nên chúng chứng minh luồng chạy đúng, **không** chứng minh độ chính xác. Số đo trên giọng khác nằm trong `PHUONG_PHAP.md`.

Để chạy lại trên Firefox và WebKit, máy cần có loa hoặc loa ảo PulseAudio. WebKitGTK cần thêm gói `gstreamer1.0-libav`.

## Kiểm thử cũ đã sửa
Bài “nói: ghi âm, nghe mẫu rồi nghe lại mình” trước đây dùng micro giả kêu bíp và coi đó là đã đọc. Nay tiếng bíp không còn được tính, nên bài này cho phát một câu có thật. Trường hợp tiếng bíp chuyển thành kiểm thử mới.

## Tốc độ phân tích, đo trên Chromium
| | Máy thử | Chậm đi 6 lần |
|---|---|---|
| Một tiếng | 43 ms | 53 ms |
| Câu dài nhất (8 giây) | 353 ms | 1,9 giây |
| Bản ghi 40 giây | 376 ms | 2,6 giây |

## Chưa kiểm
- Người Việt đang học, giọng nam thật, phòng ồn thật.
- iPhone, máy Mac, điện thoại Android thật, trình đọc màn hình thật.
