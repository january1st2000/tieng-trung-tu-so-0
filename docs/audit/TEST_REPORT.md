# Báo cáo kiểm thử

Đo ngày 24/12/2026 trên nhánh `claude/kiem-dinh-toan-dien`, trong máy chủ Linux 4 nhân. Bản cũ để so sánh là commit d600d3b.

## Tổng số

| Bộ kiểm thử | Đạt | Lỗi | Bỏ qua |
| --- | --- | --- | --- |
| Logic và nội dung (`npm test`) | 52 | 0 | 0 |
| Trình duyệt Chromium (`npm run test:e2e`) | 55 | 0 | 0 |
| Luồng chính trên Firefox 162 | 9 | 0 | 0 |
| Luồng chính trên WebKit (WebKitGTK 2.52.6) | 9 | 0 | 0 |

Trong lúc làm có những lần chạy không đạt. Lỗi của trang được ghi ở BUG_REPORT.md, phần còn lại là lỗi của chính kiểm thử (so cả hiệu ứng nút loa đang phát, so chữ vẽ xong với chữ đang chờ nét) và đã sửa.

## Những gì được kiểm tra

- Chấm điểm: đủ bảy số liệu, bỏ qua không tính đúng, ngưỡng 80%, bấm liên tục, làm lại câu sai và câu bỏ qua.
- Bài làm dở: trắc nghiệm, nghe, đọc, viết, thẻ, ôn từ, thi cuối cấp, xếp cấp, luyện nói. Tải lại, đóng mở, hai tab, dữ liệu hỏng, hết chỗ lưu, giáo trình đổi phiên bản, 450 phiên.
- Luyện nói: có micro, bị chặn, không có, mất tiếng, bấm đúp, rời trang giữa chừng. Không có yêu cầu nào gửi dữ liệu ra ngoài.
- Lịch ôn: đồng hồ giả ngày 0, 1, 3, 7, 14, 30, 90, đổi múi giờ, trả lời hai lần một ngày.
- Xếp cấp: mười kiểu người học, mỗi kiểu chạy 400 lần. Đoán bừa lên cấp dưới 3%.
- Tiến độ của bản cũ mở bằng bản mới vẫn còn.
- Đường dẫn, nút quay lại và đi tới, đường dẫn lạ.

## Màn hình

| Loại | Kết quả |
| --- | --- |
| Rộng 320 px, đủ màn hình của 63 bài, nền sáng | Không tràn, nút đủ lớn |
| Rộng 1280 px, đủ màn hình của 63 bài, nền tối | Không tràn, nút đủ lớn |
| 360, 375, 390, 414, 768, 1024, 1366, 1440, 1920 px, mỗi loại màn hình một bài đại diện, có xoay máy | Không tràn |
| Firefox và WebKit, 10 cỡ từ 320 tới 1920 px, 110 lượt mỗi trình duyệt | Không tràn |

## Tiếp cận

axe-core 4.10.3 chạy trên mọi loại màn hình, nền sáng và nền tối: không còn lỗi. Dùng chỉ bằng bàn phím: đạt. Trình đọc màn hình thật (VoiceOver, TalkBack, NVDA): **CHƯA XÁC MINH**, máy kiểm thử không có.

## Tốc độ, Lighthouse 13.9.1

Đo trên máy chủ thử có nén gzip, giả lập điện thoại chậm và máy tính. Điểm Performance dao động vài điểm giữa các lần đo.

| Trang | Performance | Accessibility | Best Practices | SEO | LCP | CLS | Tổng tải |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Trang chủ, điện thoại | 93 | 100 | 100 | 100 | 3,1 giây | 0 | 309 KB |
| Trang chủ, máy tính | 100 | 100 | 100 | 100 | 0,6 giây | 0 | 309 KB |
| Bài HSK 2 số 3, điện thoại | 93 | 100 | 100 | 100 | 3,1 giây | 0 | 607 KB |
| Bài HSK 2 số 3, máy tính | 100 | 100 | 100 | 100 | 0,6 giây | 0 | 607 KB |

Mục tiêu 90, 95, 95, 90 đều đạt. Thời gian hiện nội dung chính trên điện thoại chậm (3,1 giây) vẫn hơn mốc “tốt” 2,5 giây của Google. Bản cũ đo trong cùng máy tải 963 KB, điểm điện thoại khi 76, khi 99; máy thử không vào được Google Fonts nên không so công bằng về phông chữ. 

Sau khi đưa lên, đo trên địa chỉ thật:

| Trang | Performance | Accessibility | Best Practices | SEO | LCP | CLS |
| --- | --- | --- | --- | --- | --- | --- |
| Trang chủ, điện thoại | 96 | 100 | 100 | 100 | 2,6 giây | 0 |
| Trang chủ, máy tính | 100 | 100 | 100 | 100 | 0,6 giây | 0 |

Cũng trên địa chỉ thật: mã, kiểu, phông chữ và một mẫu file âm thanh giống hệt kho mã; tiến độ lưu từ bản cũ còn nguyên; tải lại giữa bài kiểm tra vẫn đúng câu; nét chữ, âm thanh và phần nói mở được, không có lỗi trình duyệt.

## Âm thanh

| Kiểm tra | Kết quả |
| --- | --- |
| File có đủ và mở được | 2.878 trên 2.878 (766 từ, 157 âm tiết, 1.955 câu) |
| Vỡ tiếng, cụt đầu đuôi, lặng quá 1,2 giây ở giữa | 0 |
| Tốc độ đọc câu ngoài khoảng 1,5 đến 6 chữ mỗi giây | 0 |
| Lặng đầu trên 0,3 giây | 11 file, không ảnh hưởng nghe |
| Độ to lệch trên 6 dB | 1 file (từ 不, ngắn và to hơn) |
| Phát được mọi nút nghe trên mọi màn hình | Đạt |
| Người bản ngữ nghe kiểm tra | **CHƯA XÁC MINH**, 0 file |

Máy nghe lại 1.955 câu bằng SenseVoice: 1.894 câu khớp từng chữ, 17 câu ra chữ đồng âm, 32 câu khác chữ nhưng cùng âm khi 的, 得, 地 đọc nhẹ, 12 câu ra chữ khác thật. Máy nghe không thay được người: nó hay lẫn từ đồng âm và không chấm được thanh điệu. 12 câu dưới đây nên được người nghe kiểm tra trước, trong đó 9 câu đã thử nhiều giọng mà máy vẫn nghe khác:

椅子放在门旁边吧。 / 空调总是坏，外面也很吵，真受不了！ / 我不要贵的。 / 你的衣服很漂亮。 / 你的作业做完了吗？ / 你的鞋在哪儿？ / 你的孩子很聪明。 / 你的猫多么可爱啊！ / 放心，没有大问题。你的脸很红，有点儿发烧。 / 你的普通话说得很好。 / 我可以用你的电脑吗？ / 你的字也写得很漂亮。

Phần lớn là chữ 的 đọc nhẹ bị nghe thành 这.

## Chưa kiểm tra được

- iPhone, iPad, Safari thật, điện thoại Android thật. WebKitGTK cùng nhân với Safari nhưng không phải Safari.
- Trình đọc màn hình thật.
- Người bản ngữ nghe âm thanh; giáo viên người Trung đọc nội dung.
- Người học thật dùng thử.
