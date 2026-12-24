# Thiết kế: Trang web dạy tiếng Trung từ con số 0

Trạng thái: chờ duyệt. Mục ghi **(đề xuất)** là do Claude chọn, chưa được chủ dự án xác nhận.

## Mục đích

Chủ dự án muốn một trang web dạy tiếng Trung **cho tất cả mọi người, từ con số 0**.
Người chưa biết một chữ nào, ở mọi lứa tuổi, mở trang ra là biết phải học gì trước.

## Mục tiêu

- Người mới hoàn toàn có thể bắt đầu bài đầu tiên trong một lần bấm, không cần đăng ký.
- Học xong bản đầu: đọc được pinyin, phân biệt 4 thanh, biết khoảng 100 từ và 10 mẫu câu.
- Dùng tốt trên điện thoại, kể cả với người lớn tuổi hoặc ít dùng máy tính.

## Chưa làm trong bản đầu (đề xuất)

Tài khoản, đồng bộ nhiều máy, thanh toán, trang soạn bài, chấm phát âm bằng giọng nói, HSK 2 trở lên.

## Điều cần tránh

- Đưa chữ Hán hoặc thuật ngữ ra trước khi giải thích.
- Bắt đăng ký trước khi cho học.
- Phạt người học: mất mạng, mất chuỗi ngày, giục giã.
- Sai kiến thức: pinyin, âm Hán Việt và nghĩa phải được soát lại từng mục.

## Các cách làm đã cân nhắc

1. **Trang tĩnh, tiến độ lưu trên máy người học (đề xuất chọn).** Nhanh, gần như không tốn phí vận hành,
   không giữ dữ liệu cá nhân của ai. Đổi lại, đổi máy hoặc xóa dữ liệu trình duyệt là mất tiến độ.
2. **Có tài khoản và máy chủ.** Giữ được tiến độ trên mọi máy. Đổi lại, phải trả phí, bảo mật dữ liệu
   người dùng và thêm bước đăng ký. Có thể bổ sung sau mà không phải viết lại nội dung bài.
3. **Dùng nền tảng khóa học có sẵn (WordPress, Moodle).** Có sẵn trang quản trị. Đổi lại, khó làm tốt
   phần thanh điệu, nét chữ và ôn từ, là phần cốt lõi của trang này.

## Người học thấy gì

### Trang chủ

- Lần đầu: một câu giới thiệu và một nút "Bắt đầu từ bài đầu tiên".
- Lần sau: nút "Học tiếp", số từ cần ôn hôm nay, lộ trình bài học kèm bài đã xong.
- Mọi bài đều mở. Lộ trình chỉ gợi ý thứ tự, không khóa.

### Chặng 0: Làm quen, 4 bài

1. Tiếng Trung hoạt động thế nào: chữ Hán, pinyin, âm Hán Việt là gì.
2. Bốn thanh và thanh nhẹ, so với dấu tiếng Việt (chỉ là gần giống, có ghi rõ chỗ khác).
3. Thanh mẫu, nhấn mạnh âm khó với người Việt: zh/ch/sh/r, z/c/s, j/q/x, và âm bật hơi p/t/k.
4. Vận mẫu, gồm ü, và cách ghép âm.

### Chặng 1: 10 bài giao tiếp

| Bài | Chủ đề | Ngữ pháp |
|---|---|---|
| 1 | Chào hỏi | Câu hỏi với 吗 |
| 2 | Tên và giới thiệu | 叫, 是 |
| 3 | Quốc tịch, nghề nghiệp | Phủ định với 不 |
| 4 | Số đếm, tuổi | 几 và 多大 |
| 5 | Gia đình | 有 / 没有, sở hữu với 的 |
| 6 | Ngày, giờ | Vị trí của thời gian trong câu |
| 7 | Ăn uống | 想 và 要 |
| 8 | Mua sắm | Lượng từ, 多少钱 |
| 9 | Địa điểm, đi lại | 在, 去, 哪儿 |
| 10 | Thời tiết, sở thích | 很 + tính từ, 喜欢 |

Mỗi bài đi theo thứ tự: khoảng 10 từ mới, hội thoại 4–6 câu, một điểm ngữ pháp, bài kiểm tra ngắn.
Chỉ dùng chữ đã học, hoặc có chú thích ngay tại chỗ.

### Mỗi từ

Chữ giản thể, pinyin có dấu, âm Hán Việt, nghĩa, câu ví dụ, nút nghe, nút xem thứ tự nét.
Từ không có âm Hán Việt thông dụng thì bỏ trống, không tự đặt ra.

### Luyện tập và ôn từ

- Thẻ ghi nhớ, trắc nghiệm nghĩa, nghe chọn từ, chọn thanh điệu.
- Trả lời sai thì hiện ngay đáp án đúng.
- Lịch ôn: 5 mức, cách nhau 1, 2, 4, 8, 16 ngày. Đúng thì lên một mức, sai thì về mức đầu.

## Quy tắc

- Tiến độ lưu trên trình duyệt. Có nút xóa tiến độ, hỏi lại trước khi xóa.
- Không lưu được (chế độ riêng tư): vẫn học bình thường, báo một dòng rằng tiến độ sẽ không được giữ.
- Âm thanh dùng giọng tiếng Trung của máy. Máy không có thì ẩn dạng bài nghe và chỉ cách cài giọng.
- Có nút ẩn/hiện pinyin.
- Chữ to, tương phản rõ, nút bấm ít nhất 44px, dùng được bằng bàn phím, có chế độ tối.
- Không quảng cáo, không theo dõi người dùng.

## Cách làm (đề xuất)

- HTML, CSS và JavaScript thuần, không cần máy chủ. Đăng được lên bất kỳ nơi chứa trang tĩnh nào.
- Nội dung bài tách riêng khỏi giao diện, để thêm bài mà không sửa mã.
- Nét chữ dùng thư viện mở `hanzi-writer`, dữ liệu nét đi kèm trang và ghi nguồn đúng giấy phép.
- Kiểm thử tự động cho lịch ôn, chấm điểm và tính đầy đủ của nội dung.
  Kiểm tra trên trình duyệt ở cỡ điện thoại và máy tính.

## Để người xây quyết định

Tên trang (tạm gọi "Tiếng Trung từ số 0"), màu sắc, phông chữ, câu ví dụ và lời thoại cụ thể.

## Hoàn thành khi

Một người chưa biết gì học được từ trang chủ đến hết bài 10 trên điện thoại, đóng trình duyệt rồi mở lại
vẫn còn tiến độ, và ôn đúng những từ đến hạn.
