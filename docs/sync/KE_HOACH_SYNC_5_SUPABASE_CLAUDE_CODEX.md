# SYNC-5 | Tài khoản và đồng bộ tiến độ học tiếng Trung

**Kế hoạch triển khai và bàn giao cho Claude · 31/12/2026 · Bản 1.0**

| Hạng mục | Thông tin |
|---|---|
| Dự án | [january1st2000/tieng-trung-tu-so-0](https://github.com/january1st2000/tieng-trung-tu-so-0) |
| Chủ trì | Claude · Kiến trúc, Supabase, điều phối và nghiệm thu · [Issue #13](https://github.com/january1st2000/tieng-trung-tu-so-0/issues/13) |
| Phối hợp | Codex · Ứng dụng web, dữ liệu trên máy và kiểm thử trình duyệt · [Issue #14](https://github.com/january1st2000/tieng-trung-tu-so-0/issues/14) |
| Mốc bàn giao | Đã lập hai issue. Chưa xác nhận có dự án Supabase hoặc có agent bắt đầu triển khai. |
| Phạm vi | SYNC-5 độc lập với chặng 5 thi thử trong [kế hoạch HSK](https://github.com/january1st2000/tieng-trung-tu-so-0/blob/main/docs/hsk-3-0/KE_HOACH.md). Giữ nguyên công việc chặng 4. |

## 1. Chỉ dẫn cho Claude khi nhận file

Claude chủ trì từ lúc rà soát đến khi đề xuất phát hành. Hãy bắt đầu triển khai ngay các việc có thể làm, không cần chờ ChatGPT duyệt từng bước. Ưu tiên bảo toàn tiến độ cũ và tách dữ liệu giữa các tài khoản.

1. Đọc hai issue, kiểm tra nhánh `main`, các PR đang mở và thay đổi liên quan chặng 4. Ghi SHA gốc, các tệp có nguy cơ xung đột và kết quả bộ kiểm thử hiện tại vào báo cáo đầu tiên.
2. Đọc [js/store.js](https://github.com/january1st2000/tieng-trung-tu-so-0/blob/main/js/store.js), các nơi gọi hàm lưu, cơ chế xuất và nhập bản sao. Đối chiếu `docs/audit-v2/DATA_MIGRATION.md` và `docs/audit-v2.5/DATA_CONSISTENCY.md` với mã hiện hành.
3. Kiểm tra quyền Supabase và danh sách dự án trước khi tạo. Nếu thiếu quyền, báo đúng thao tác cần chủ dự án thực hiện và tiếp tục với cơ sở dữ liệu thử nghiệm, dữ liệu giả và tài liệu.
4. Bàn giao sớm đặc tả và mẫu JSON cho Codex. Cập nhật #14 bằng đường dẫn tới phiên bản đã thống nhất. Nếu không thể khởi chạy Codex, dùng nội dung ở mục 7 để chuyển giao và ghi rõ trạng thái chờ tiếp nhận.
5. Mở PR riêng cho từng phần từ phiên bản main hiện hành. Không đẩy thẳng lên main. Chờ chủ dự án duyệt trước khi merge, bật đồng bộ cho người dùng thật, phát sinh phí hoặc thực hiện thao tác không thể khôi phục.

## 2. Kết quả người học cần nhận được

Người học hoàn thành bài 15 trên máy tính, đăng nhập cùng tài khoản trên điện thoại và thấy đúng tiến độ. Nếu điện thoại mất mạng khi học bài 16, kết quả vẫn còn sau khi tải lại trong phạm vi nội dung đã lưu. Khi có mạng, máy tính nhận kết quả bài 16 đúng một lần.

Người học có thể tiếp tục ở chế độ khách. Chỉ nhập dữ liệu khách vào tài khoản sau khi hiển thị bản xem trước và được người học đồng ý. Khi dịch vụ gặp lỗi, các chức năng học cục bộ hiện có vẫn hoạt động.

## 3. Lộ trình và điều kiện chuyển bước

| Mốc | Phụ trách | Đầu ra để chuyển bước |
|---|---|---|
| 5.0 · Rà soát | Claude và Codex | Có SHA gốc, danh sách dữ liệu, test nền và ranh giới tệp. |
| 5.1 · Môi trường | Claude | Xác định dự án thử nghiệm, cấu hình và quyền còn thiếu. Có thể chạy song song với 5.2. |
| 5.2 · Đặc tả | Claude, Codex review | Hai bên thống nhất cấu trúc yêu cầu, phản hồi, lỗi, quy tắc gộp và bộ mẫu JSON. |
| 5.3 · Backend và đăng nhập | Claude làm SQL, Codex làm web | Migration chạy được trên DB sạch, kiểm thử phân quyền đạt. Web hỗ trợ khách, Google, OTP email và đăng xuất. |
| 5.4 · Chuyển dữ liệu | Codex | Xem trước, sao lưu, nhập lặp an toàn và phục hồi được dữ liệu cũ. |
| 5.5 · Đồng bộ | Codex, Claude review | Hai thiết bị gửi và nhận thay đổi, xử lý xung đột, mất mạng và gửi lại. |
| 5.6 · Nghiệm thu | Claude điều phối | Chạy ma trận mục 6 với đúng SHA đề xuất merge. Liệt kê lỗi và phần chưa chạy. |
| 5.7 · Phát hành | Claude trình chủ dự án | Có báo cáo, bằng chứng và quy trình khôi phục đã thử. Chỉ bật sau phê duyệt. |

Codex có thể viết test hồi quy và giao diện giả lập từ 5.0. Chỉ nối API thật sau khi hai bên thống nhất 5.2 và có môi trường thử nghiệm.

## 4. Claude phụ trách Supabase và đặc tả

### 4.1. Môi trường và quyền truy cập

- Dự kiến dùng tên `tieng-trung-tu-so-0`, gói Free, ưu tiên Singapore. Kiểm tra đúng tổ chức, dự án trùng tên và chi phí trước khi tạo. Nếu có nhiều tổ chức chưa rõ chủ sở hữu, hỏi người dùng chọn.
- Xác minh địa chỉ GitHub Pages thực tế trước khi cấu hình Site URL và redirect. Địa chỉ dự kiến là `https://january1st2000.github.io/tieng-trung-tu-so-0/`. Kiểm tra đường dẫn con khi quay lại sau đăng nhập.
- Cấu hình Google OAuth, mẫu email OTP, SMTP và giới hạn gửi. Ghi rõ phần nào đã thử thành công, phần nào còn thiếu thông tin nhà cung cấp.
- Frontend chỉ dùng URL dự án và publishable key. Giữ mật khẩu DB, OAuth secret và khóa đặc quyền ngoài repository, issue, ảnh chụp và log. Chỉ dùng dữ liệu giả để kiểm thử.
- Bật RLS cho mọi bảng dữ liệu người dùng được API truy cập. Kiểm tra quyền đọc, tạo, sửa, xóa và mọi RPC. Lấy danh tính từ phiên xác thực, chặn giả mạo chủ sở hữu và kiểm tra cả giá trị sau cập nhật.

### 4.2. Thiết kế và bàn giao

Claude sở hữu `supabase/migrations/`, `supabase/tests/`, `supabase/functions/` nếu cần và `docs/sync/contract.md`. Đề xuất nhóm dữ liệu gồm hồ sơ, tiến độ bài và từ, lịch ôn, nhật ký, thi thử, phiên dở, kế hoạch ngày và cài đặt. Chỉ thêm bảng thiết bị nếu cần theo dõi đồng bộ. Giải thích cách tránh lưu hai nguồn điểm hoặc lịch ôn mâu thuẫn.

Đặc tả phải có phiên bản schema, ID ổn định, revision phía máy chủ, ID thao tác chống gửi trùng, con trỏ tải thay đổi, phân trang, quy tắc xóa và mã lỗi. Cung cấp mẫu cho tải lần đầu, gửi thay đổi, mất phản hồi sau khi máy chủ đã ghi, xung đột và đổi tài khoản. Kiểm tra máy khách lệch giờ. Không quyết định ghi đè toàn bộ tiến độ theo đồng hồ thiết bị.

Tài liệu đối chiếu của Supabase gồm [bảo vệ dữ liệu](https://supabase.com/docs/guides/database/secure-data) và [đăng nhập bằng email](https://supabase.com/docs/guides/auth/auth-email-passwordless).

## 5. Codex phụ trách ứng dụng web và chuyển dữ liệu

Giữ tương thích với HTML, CSS, JavaScript và cơ chế lưu hiện hành. Tách kết nối, xác thực, đồng bộ và chuyển dữ liệu thành các mô-đun phù hợp cấu trúc mã nguồn. Codex sở hữu thay đổi phía web, test trình duyệt và `docs/sync/client.md`. Mặc định tắt đồng bộ khi chưa cấu hình.

| Dữ liệu hiện tại | Quy tắc cần kiểm chứng |
|---|---|
| `tieng-trung-v1` | Giữ bài đã hoàn thành, điểm và lịch ôn. Đối chiếu điểm với lịch sử để tránh cộng hai lần. |
| `tieng-trung-v2` | Giữ lịch sử từ, nhật ký ngày, lỗi sai, ghi chú và cài đặt. Khi hai ghi chú cùng thay đổi, giữ cả hai để người học chọn. |
| `tieng-trung-ke-hoach` | Phân biệt ngày học, giữ phần đã hoàn thành khi lập lại kế hoạch. |
| `tieng-trung-thi-thu` | Gộp theo ID lượt thi, giữ điểm kể cả khi không mở lại được đề. |
| `tieng-trung-nhat-ky` | Gộp theo ID sự kiện, gửi lại không sinh bản ghi thứ hai. |
| `tieng-trung-phien/` | Giữ ID từng phiên. Khi hai máy cùng sửa một phiên, giữ hai nhánh để người học chọn tiếp tục. |

**Lần đăng nhập đầu tiên.** Tách dữ liệu khách khỏi tài khoản. Sao lưu và kiểm tra khả năng đọc lại trước khi sửa. Tải tiến độ máy chủ, hiển thị số lượng bản ghi ở hai phía và cho chọn nhập hoặc giữ riêng. Nếu sao lưu lỗi, dừng chuyển đổi và giữ nguyên bản gốc. Máy mới trống chỉ tải về.

**Khi học.** Lưu cục bộ trước, ghi hàng đợi bền vững theo tài khoản, chỉ xác nhận hoàn tất khi máy chủ đã nhận. Giữ nguyên ID thao tác khi thử lại. Chỉ cập nhật con trỏ sau khi đã lưu thành công dữ liệu nhận được. Hiển thị số thay đổi đang chờ, lần đồng bộ thành công gần nhất, lỗi và nút thử lại.

**Khi đổi tài khoản.** Cảnh báo nếu còn thay đổi chưa gửi, bảo toàn chúng theo đúng chủ sở hữu. Hủy tác vụ cũ, bỏ qua phản hồi đến muộn, dọn dữ liệu hiển thị và không gửi hàng đợi A bằng phiên B. Kiểm tra nội dung ghi chú đồng bộ không thể thực thi mã trên trang.

## 6. Ma trận nghiệm thu bắt buộc

Mỗi dòng bắt đầu ở trạng thái **Chưa chạy**. Ghi kết quả thực tế, SHA, môi trường, lệnh hoặc bước tái hiện và đường dẫn bằng chứng. Dùng các trạng thái Đạt, Lỗi, Bị chặn hoặc Chưa chạy. Tách kết quả mô phỏng khỏi thiết bị thật.

| ID | Tình huống | Điều kiện đạt |
|---|---|---|
| P0-01 | Nâng cấp dữ liệu cũ, nhập cùng backup hai lần | Giữ số lượt thi, điểm, lịch sử, phiên dở và không sinh bản trùng. |
| P0-02 | Từ chối nhập dữ liệu khách, sau đó thử trên máy trống | Không tải dữ liệu khách lên. Dữ liệu máy chủ không bị xóa. |
| P0-03 | Máy tính → điện thoại và chiều ngược lại | Hai máy có cùng kết quả sau đồng bộ. |
| P0-04 | Hai thiết bị hoặc hai tab cùng sửa, đồng hồ lệch nhau | Không mất sự kiện, giữ được cả hai phiên khi có xung đột. |
| P0-05 | Máy chủ đã ghi nhưng phản hồi bị mất, đóng trang rồi gửi lại | Chỉ ghi một lần, hàng đợi phục hồi đúng. |
| P0-06 | Mất mạng, Supabase lỗi hoặc phiên đăng nhập hết hạn | Học cục bộ tiếp được, đồng bộ lại đúng tài khoản sau phục hồi. |
| P0-07 | Bộ nhớ đầy giữa lúc sao lưu hoặc lưu bài | Cảnh báo rõ, không báo lưu thành công giả, không xóa phiên đang làm. |
| P0-08 | Đăng xuất A khi còn dữ liệu chờ, đăng nhập B, phản hồi A đến muộn | B không xem hoặc gửi dữ liệu A. A đăng nhập lại vẫn có phần chờ. |
| P0-09 | Khách và B thử đọc, thêm, sửa, xóa dữ liệu của A qua API và RPC | Không lộ hoặc thay đổi dữ liệu A. Thao tác hợp lệ của A vẫn hoạt động. |
| P0-10 | Ghi chú chứa thẻ HTML và mã thử vô hại | Hiển thị an toàn trên cả hai máy. |
| P0-11 | Xóa bản ghi rồi nối lại thiết bị có bản cũ | Bản đã xóa không tự xuất hiện lại. |
| P0-12 | Đăng nhập Google, OTP, đăng xuất và quay về GitHub Pages | Đúng tài khoản, đúng đường dẫn, có thông báo khi OTP sai hoặc hết hạn. |
| P0-13 | Tắt đồng bộ và phục hồi backup | Đọc được dữ liệu đã lưu, các bài học và thi thử HSK hiện tại vẫn hoạt động. |

Chạy trên Chromium, Firefox và WebKit. Ghi riêng kết quả Android và iPhone thật. Nếu thiếu thiết bị, ghi rõ ca chưa xác minh. Chặn phát hành khi P0 còn lỗi hoặc chưa có bằng chứng đạt. Không dùng kết quả WebKit mô phỏng thay cho iPhone thật.

## 7. Nội dung Claude chuyển cho Codex

> Nhận Issue #14 và đọc #13. Tạo nhánh riêng từ main mới nhất, báo SHA gốc và phần chồng lấn với chặng 4. Bắt đầu bằng bộ test bảo toàn dữ liệu cũ, chế độ khách, giao diện đăng nhập và đồng bộ giả lập. Khi Claude bàn giao contract.md cùng bộ mẫu JSON, xác nhận phiên bản rồi triển khai mục 5. Không tự sửa SQL hoặc đổi đặc tả mà chưa thống nhất. Mở PR kèm kết quả mục 6, cách tái hiện lỗi, cách tắt tính năng và phục hồi dữ liệu. Review chéo phần phân quyền của Claude. Không tự merge hay bật đồng bộ cho người dùng thật.

## 8. Bàn giao và phương án khôi phục

- Claude cập nhật tiến độ trong #13, Codex cập nhật #14. Mỗi lần bàn giao ghi việc đã xong, việc còn chặn, người xử lý tiếp, phiên bản đặc tả, PR và SHA đã thử.
- Lưu đặc tả, hướng dẫn cấu hình và phân quyền, chuyển dữ liệu, kiểm thử, phát hành và khôi phục dưới `docs/sync/`. Có thể gộp các nội dung liên quan để tránh lặp. Báo cáo cuối ghi rõ từng P0 và đề xuất cho phép hoặc hoãn phát hành.
- Nếu phát hiện mất dữ liệu, điểm trùng hoặc lẫn tài khoản, tắt đồng bộ và dừng gửi lại tự động. Giữ bản sao và hàng đợi theo từng người dùng. Xác định bản ghi bị ảnh hưởng, thử phục hồi trên bản sao cô lập và đối chiếu ID, điểm, phiên dở trước khi áp dụng. Không xóa bảng hoặc ghi đè hàng loạt để xử lý nhanh.
- Chỉ đề xuất bật lại sau khi tái hiện được lỗi, có test chống tái phát và kiểm tra lại trên đúng bản sửa. Chủ dự án quyết định merge và phát hành.
