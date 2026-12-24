# Tiếng Trung từ số 0

Trang web dạy tiếng Trung cho người Việt chưa biết gì: 4 bài làm quen (chữ Hán, thanh điệu, phụ âm, vần), rồi 59 bài giao tiếp xếp theo cấp: HSK 1 (12 bài), HSK 2 (17 bài), HSK 3 (30 bài). Học hết là gặp đủ 595 từ của HSK 1–3 theo danh sách cũ (6 cấp). Mỗi bài giao tiếp có phần luyện 4 kỹ năng: nghe hiểu, nói (ghi âm so với mẫu, đóng vai), đọc hiểu, viết (xếp câu, chép câu nghe được). Có bài xếp cấp, bài kiểm tra cuối mỗi cấp, âm thanh, nét viết, trắc nghiệm và lịch ôn từ. Không cần đăng ký, tiến độ lưu trên trình duyệt của người học.

## Chạy thử

Bấm đúp vào `index.html`, hoặc:

```bash
npm start
```

rồi mở http://localhost:8080.

## Đưa lên mạng

Đây là trang tĩnh, không cần máy chủ riêng. Với GitHub Pages: vào **Settings → Pages**, chọn **Deploy from a branch**, nhánh `main`, thư mục `/ (root)`.

## Sửa và thêm bài

Nội dung nằm trong `js/content.js` (Làm quen, HSK 1) và các file `js/content-hsk….js`; thứ tự nạp ghi ở `tools/content-files.js` và `index.html`; cách viết có ghi chú trong `js/content.js`. Đoạn nghe, đoạn đọc và câu hỏi của từng bài nằm trong `js/skills-hsk….js`; bài viết tự lấy câu từ bài học. Bản ghi âm của người học chỉ ở trong trình duyệt, không gửi đi đâu; trang không chấm điểm phát âm. Mã bài (`bai-1`, `hsk2-1`…) là chìa khóa lưu tiến độ của người học, đừng đổi. Nội dung do dự án tự soạn; đừng chép nguyên văn từ giáo trình có bản quyền. Sau khi thêm từ hoặc câu mới:

1. `npm install`
2. `npm run strokes` để lấy nét viết của chữ mới.
3. Tạo âm thanh theo hướng dẫn trong `tools/build-audio.py`. Chưa có file thì trang dùng tạm giọng tiếng Trung của máy.
4. `npm test` để soát pinyin, chú thích, nét chữ và âm thanh.

Kiểm tra trên trình duyệt: `npm run test:e2e` (cần Playwright).

## Nguồn và giấy phép

- Giọng đọc từ và âm tiết: [Audio-CMN](https://github.com/hugolpz/audio-cmn/) (CC BY-SA 4.0, 2015), Chen Wang, Yue Tan, Nicolas Vion, Hugo Pierre Lopez. Đã cắt khoảng lặng và chỉnh âm lượng; các file này trong `audio/tu` và `audio/am` giữ giấy phép CC BY-SA 4.0.
- Câu và những từ không có trong Audio-CMN: tổng hợp bằng [Kokoro](https://github.com/hexgrad/kokoro) v1.1-zh (Apache 2.0).
- “星期一” (`audio/tu/661f-671f-4e00.mp3`) ghép tay từ hai bản thu 星期 và 一 của Audio-CMN.
- Nét chữ: [Hanzi Writer](https://hanziwriter.org) (MIT), dữ liệu Arphic Public License, xem `vendor/`.
- Phông chữ: Andika và Phudu (SIL Open Font License), tải từ Google Fonts.
