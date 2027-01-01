# Đồng bộ nhiều máy: phần trang web

Mặc định **tắt**. `js/sync-config.js` để `TT.SYNC = null` thì trang không có phần đồng bộ và không gửi yêu cầu nào. Chưa chạy với Supabase thật, chưa thử trên điện thoại thật.

## Các tệp

| Tệp | Việc |
| --- | --- |
| `js/sync-config.js` | Địa chỉ dự án và publishable key. Không để khóa đặc quyền, mật khẩu hay OAuth secret ở đây |
| `js/sync-core.js` | Tính toán: tiến độ thành từng mục, mục nào chưa gửi, gộp mục tải về. Không gọi mạng, không đọc bộ nhớ |
| `js/sync.js` | Đăng nhập, gửi, tải, ngăn riêng của từng tài khoản |
| `js/page-sync.js` | Phần “Học trên nhiều máy” ở màn Cài đặt |

## Dữ liệu nằm ở đâu

- Khách: các ngăn như cũ. Đăng nhập, nhập, đăng xuất đều **không đổi** các ngăn này, nên đó cũng là bản sao lưu của lần nhập đầu.
- Tài khoản: `tieng-trung-tk/<tài khoản>/…`, cùng tên ngăn như khách. `tieng-trung-tk-dang-dung` cho biết trang mở ngăn nào, `tieng-trung-tk-phien` giữ phiên đăng nhập.
- Trong ngăn tài khoản có thêm `tieng-trung-dong-bo` (mã máy, con trỏ, lô đang gửi, những gì máy chủ đang có), `tieng-trung-bo/…` (mục người học vừa bỏ, chờ gửi lệnh xóa), `tieng-trung-nhanh/…` (bản khác của một phiên, chờ người học chọn).

## Mấy điều dễ hiểu sai khi sửa mã

- **Hàng đợi không phải một danh sách.** Mục chưa gửi là mục trên máy khác với `base`. Lưu bài xong là đã vào hàng đợi, không có bước thứ hai để quên.
- **Thiếu không phải là xóa.** Lệnh xóa chỉ sinh ra từ `store.onDrop` và `store.runs.onDrop`, tức là khi người học bấm bỏ. Mục biến mất mà không có dấu bỏ thì tải lại từ đầu rồi gộp.
- **Một lô một lúc**, ghi nguyên văn xuống máy trước khi gửi, gửi lại đúng nguyên văn cho tới khi có kết quả, rồi mới tải.
- **Thứ tự ghi khi nhận**: dòng số đếm và bản ghi chú khác vào `fresh`, tiến độ, phiên, cuối cùng mới tới dấu đã nhận. Đóng trang ở đoạn nào thì lần sau `C.resume` biết phần nào đã xuống.
- Ghi phiên phải qua `store.runs.adopt`, nếu không phần giữ hộ phiên của bản sửa mất phiên thi sẽ đặt lại bản cũ.
- Lưu ghi chú phải qua `store.setNote` kèm bản người học thấy lúc mở, nếu không bản vừa tải về bị đè.

## Chạy thử ở máy

Lấy ảnh máy chủ bằng `supabase/tests/tai-anh.py`, rồi:

| Lệnh | Kiểm gì |
| --- | --- |
| `node --test tests/sync.test.js` | Từng quy tắc an toàn và 32 kịch bản ba máy, máy chủ giả. Có trong `npm test` |
| `node supabase/tests/web.js 1 20` | Cùng kịch bản đó với PostgreSQL, PostgREST |
| `node tests/sync-browser.js chromium` | Ma trận P0 bằng thao tác thật trên trang. Thay bằng `firefox`, `webkit` |

Mở trang để xem bằng mắt: chạy `node supabase/tests/may-chu.js 9999`, tạm điền địa chỉ và khóa nó in ra vào `js/sync-config.js`, mở trang ở cổng 4179, lấy mã tại `/thu?email=…`. Đừng commit tệp cấu hình đó.

## Bật, tắt, quay lại

- **Bật**: làm theo [`cau-hinh.md`](cau-hinh.md), chạy lại ma trận với dự án thật, chủ dự án duyệt, rồi mới điền `TT.SYNC`.
- **Tắt khẩn cấp**: đặt lại `TT.SYNC = null`. Người đang đăng nhập vẫn mở đúng tiến độ của tài khoản trên máy đó và học tiếp, chỉ không gửi. Bật lại thì gửi nốt.
- **Gỡ hẳn mã đồng bộ** thì trang quay về dữ liệu khách, người đã đăng nhập sẽ không thấy tiến độ của tài khoản. Vì vậy chỉ tắt bằng cấu hình, không revert các tệp trên khi đã có người dùng.

## Giới hạn đã biết

- Học ở hai máy trong cùng một ngày **trước khi** đăng nhập, rồi nhập cả hai: số đếm của ngày đó lấy số lớn hơn, không cộng. Từng câu trong nhật ký vẫn đủ.
- Chép cả trình duyệt sang máy khác: lần đầu hai máy gặp nhau có thể đếm thiếu phần học trùng lúc, sau đó mỗi máy một mã.
- Dữ liệu trên máy chủ bị xóa, rồi nhiều máy cùng chọn gửi lại: số đếm lấy số lớn hơn.
- Một mục quá 200 KB thì ở lại máy và trang báo.
- Đăng nhập Google mới kiểm được địa chỉ gửi đi và lúc quay về sai. Lần quay về đúng cần dự án thật.
