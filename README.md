# Tiếng Trung từ số 0

Trang web dạy tiếng Trung cho người Việt chưa biết gì: 4 bài làm quen (chữ Hán, thanh điệu, phụ âm, vần), 10 bài giao tiếp với 111 từ, có âm thanh, nét viết, trắc nghiệm và lịch ôn từ. Không cần đăng ký, tiến độ lưu trên trình duyệt của người học.

## Chạy thử

Bấm đúp vào `index.html`, hoặc:

```bash
npm start
```

rồi mở http://localhost:8080.

## Đưa lên mạng

Đây là trang tĩnh, không cần máy chủ riêng. Với GitHub Pages: vào **Settings → Pages**, chọn **Deploy from a branch**, nhánh `main`, thư mục `/ (root)`.

## Sửa và thêm bài

Toàn bộ nội dung nằm trong `js/content.js`, có ghi chú cách viết ở đầu file. Sau khi thêm từ hoặc câu mới:

1. `npm install`
2. `npm run strokes` để lấy nét viết của chữ mới.
3. Tạo âm thanh theo hướng dẫn trong `tools/build-audio.py`. Chưa có file thì trang dùng tạm giọng tiếng Trung của máy.
4. `npm test` để soát pinyin, chú thích, nét chữ và âm thanh.

Kiểm tra trên trình duyệt: `npm run test:e2e` (cần Playwright).

## Nguồn và giấy phép

- Giọng đọc từ và âm tiết: [Audio-CMN](https://github.com/hugolpz/audio-cmn/) (CC BY-SA 4.0, 2015), Chen Wang, Yue Tan, Nicolas Vion, Hugo Pierre Lopez. Đã cắt khoảng lặng và chỉnh âm lượng; các file này trong `audio/tu` và `audio/am` giữ giấy phép CC BY-SA 4.0.
- Câu và 18 từ không có trong Audio-CMN: tổng hợp bằng [Kokoro](https://github.com/hexgrad/kokoro) v1.1-zh (Apache 2.0).
- Nét chữ: [Hanzi Writer](https://hanziwriter.org) (MIT), dữ liệu Arphic Public License, xem `vendor/`.
- Phông chữ: Andika và Phudu (SIL Open Font License), tải từ Google Fonts.
