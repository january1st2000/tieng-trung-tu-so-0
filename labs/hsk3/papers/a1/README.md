# Chặng 5.2 · Bộ đề luyện A, bản 1

Ba đề tự biên soạn để duyệt nội dung. Chưa phát hành trên trang học. Mỗi cấp có một đề cố định. Mã đề là `practice-a`, phiên bản `1`. Xem [ma trận](../../FORMAT.md) và [cách chạy máy thi](../../README.md).

| Cấp | Nghe | Đọc | Viết | Tổng | Phút |
|---|---:|---:|---:|---:|---:|
| 1 | 20 | 20 | 0 | 40 | 35 |
| 2 | 25 | 25 | 10 | 60 | 55 |
| 3 | 30 | 30 | 10 | 70 | 78 |

## Duyệt trước khi tích hợp

Chạy máy chủ HTTP từ thư mục gốc, ví dụ `python3 -m http.server 8080 --bind 127.0.0.1`, rồi mở [phiếu duyệt](http://127.0.0.1:8080/labs/hsk3/papers/a1/review.html). Chọn cấp và kỹ năng, bấm nghe từng đoạn theo thứ tự rồi mở lời giải. Phiếu cho người biên tập xem đáp án, không ghi tiến độ hay chấm thi.

```js
import {practicePapers} from './labs/hsk3/papers/a1/index.mjs';
import {selectPaper} from './labs/hsk3/bank.mjs';
const paper = selectPaper(practicePapers(), 'hsk2', 'practice-a', '1');
```

Dùng tài nguyên tương đối với thư mục gốc của trang. Giữ phần sau dấu # trong đường dẫn ảnh SVG để hiện đúng tranh. Bản này sử dụng đoạn ghi sẵn trong audio/cau, cùng nguồn với bài học. Các câu hỏi nghe hiểu được hiển thị bằng chữ. Có thể gặp lại lời thoại đã học. Chưa thu câu hỏi riêng. Không dùng bộ này làm căn cứ duy nhất để xếp lớp.

- Mỗi đề có lịch riêng. Máy phát theo thứ tự các tệp của một câu, nghỉ 400 ms giữa tệp và 2,2 giây trước lượt thứ hai. Đây là lựa chọn luyện tập. Mốc phát không phụ thuộc việc tải lại trang. Giữ đường dẫn, âm thanh và hình của phiên bản đã phát hành khi làm phiên bản mới.
- Nhóm ghép có năm lựa chọn dùng chung. Bản thử bỏ câu mẫu. Chữ Hán ở phần đọc chưa có lớp pinyin hỗ trợ. Duyệt lại với gói đề mẫu trước khi công bố mức độ tương đồng với bài thi.
- Đã tra chữ đích của bài chọn bộ phận và điền chữ theo danh sách [HSK 1–2](https://www.confuciobarcelona.cat/sites/default/files/2026-09/caracteres-para-escribir-hsk-1-2.pdf) và [HSK 3](https://www.confuciobarcelona.cat/sites/default/files/2026-09/caracteres-para-escribir-hsk-3.pdf). Kiểm tra chương trình không đánh giá nét viết. Câu 66–70 của HSK 3 cần người chấm xem đủ từ bắt buộc, nội dung đúng tranh và câu đúng ngữ pháp. Câu mẫu chỉ là một cách trả lời.
- Trước khi phát hành cần giáo viên duyệt độ khó, nghĩa, đáp án nhiễu, giọng đọc và hình. Cần thử trên điện thoại thật, kiểm tra quyền sử dụng bản ghi và quyết định cách hiển thị pinyin. Không gửi bộ đề này dưới tên đề thi chính thức.

## Kiểm tra từ thư mục gốc

```sh
node --test labs/hsk3/*.test.mjs
node labs/hsk3/papers/a1/build-clips.cjs
```

Dùng Node 22.13 trở lên và ffprobe. Lệnh thứ hai tra lại lời thoại, giọng, mã băm và thời lượng từng tệp. Chỉ dùng `--write` khi chủ động xây lại chỉ mục của bản đang biên tập. Một lượt cũ lưu nội dung câu hỏi và đường dẫn, không lưu bản sao âm thanh.
