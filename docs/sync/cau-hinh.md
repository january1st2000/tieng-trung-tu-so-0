# SYNC-5 · Cấu hình Supabase

Trạng thái ngày 31/12/2026: **chưa có dự án Supabase, chưa làm bước nào dưới đây.** Môi trường làm việc của Claude cũng đang bị chặn mạng tới Supabase.

## Thử trên máy, không cần Supabase

Linux x86-64, PostgreSQL 15 trở lên, Node 22. Không cần Docker.

```bash
python3 -I supabase/tests/tai-anh.py /tmp/supabase-thu
```

```bash
AUTH_DIR=/tmp/supabase-thu/auth REST_DIR=/tmp/supabase-thu/rest node supabase/tests/api.js
```

Mở máy chủ thử để nối trang web, `SITE` là địa chỉ trang đang thử. Mã OTP xem ở `/thu?email=…`, thư không đi ra ngoài:

```bash
AUTH_DIR=/tmp/supabase-thu/auth REST_DIR=/tmp/supabase-thu/rest SITE=http://127.0.0.1:4179/ node supabase/tests/may-chu.js 54321
```

## Chủ dự án cần làm

| # | Việc | Ghi chú |
| --- | --- | --- |
| 1 | Tạo tài khoản và dự án `tieng-trung-tu-so-0` ở supabase.com, gói Free, vùng Singapore | Free cho hai dự án hoạt động, 500 MB, không có sao lưu tự động ([giá](https://supabase.com/pricing)) |
| 2 | Chọn dịch vụ gửi email (SMTP) | Dịch vụ có sẵn chỉ gửi tới thành viên của tổ chức, khoảng 2 thư mỗi giờ ([tài liệu](https://supabase.com/docs/guides/auth/auth-smtp)). Chưa có SMTP thì người học thật không nhận được mã |
| 3 | Tạo OAuth client ở Google Cloud | Authorized redirect URI là `https://<mã dự án>.supabase.co/auth/v1/callback` |

Mật khẩu cơ sở dữ liệu, Google client secret, mật khẩu SMTP, secret key và service_role key chỉ nhập trên trang quản lý Supabase. **Không** gửi qua chat, issue, commit hay ảnh chụp. Trang web chỉ cần URL dự án và publishable key.

## Cấu hình đăng nhập

1. URL Configuration: Site URL và Redirect URL đều là `https://january1st2000.github.io/tieng-trung-tu-so-0/`. Dự án thử thêm địa chỉ máy thử, dự án thật thì không.
2. Email: bật OTP, mẫu thư dùng `{{ .Token }}`, mã hết hạn sau 10 phút.
3. Google: dán client ID và secret, thử đăng nhập rồi quay về đúng đường dẫn con.
4. Rate Limits: ghi lại số thật đang đặt. Bật CAPTCHA nếu chuẩn bị mở rộng.

## Cài cơ sở dữ liệu

1. Chạy `node supabase/tests/run.js`, `mo-phong.js` và `api.js` trong cùng thư mục, cả ba phải ra “Tất cả đạt”.
2. Mở SQL Editor, chạy `supabase/migrations/20261231000001_sync_v1.sql`, rồi `20270101000001_luyen_viet.sql`, đúng thứ tự đó. Mỗi tệp là một giao dịch, lỗi thì không để lại gì. Thiếu tệp thứ hai thì người đã luyện viết không gửi được mục nào.
3. Mở Advisors, mục Security, đọc hết cảnh báo. Cảnh báo về ba hàm `security definer` là có chủ ý, xem `contract.md` mục 10.
4. Tạo hai tài khoản giả A và B, chạy lại các ca P0-09 qua API thật. Kết quả trên PostgreSQL ở máy thử không thay cho bước này.

## Sức chứa

Gói Free có 500 MB. Hạn mức mỗi tài khoản là 8 MB, chưa tính chỉ mục, nên khoảng 60 tài khoản dùng hết hạn mức là đầy. Dữ liệu giả lập ba năm học dài khoảng 650 nghìn ký tự (`docs/audit-v2/DATA_MIGRATION.md`), nên bình thường chứa được nhiều hơn. Chưa đo dung lượng thật trên máy chủ. Theo dõi khi quá 300 MB.

Dự án Free ít hoạt động trong một tuần sẽ bị tạm dừng ([tài liệu](https://supabase.com/kb/faqs/platform/free-project-pausing)). Khi đó trang phải báo “chưa đồng bộ được” và vẫn học bình thường.
