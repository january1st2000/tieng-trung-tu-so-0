# SYNC-5 · Vận hành và khôi phục

Mọi bước đổi dữ liệu thật cần chủ dự án duyệt.

## Khi nghi mất dữ liệu, trùng điểm hoặc lẫn tài khoản

1. **Tắt đồng bộ** bằng cấu hình trên trang. Dữ liệu trong trình duyệt và hàng đợi giữ nguyên.
2. Chặn ghi ở máy chủ, vẫn cho đọc:

   ```sql
   revoke execute on function public.sync_push(jsonb), public.sync_wipe(jsonb) from authenticated;
   ```

3. Chép dữ liệu ra ngoài: `pg_dump --schema=public --data-only`. Giữ kín, vì có ghi chú của người học.
4. Dựng lại lỗi trên cơ sở dữ liệu riêng với bản chép, đối chiếu mã, điểm, phiên dở.
5. Sửa, thêm phép thử chống tái phát, chạy lại toàn bộ. Chủ dự án duyệt rồi mới mở lại:

   ```sql
   grant execute on function public.sync_push(jsonb), public.sync_wipe(jsonb) to authenticated;
   ```

Không xóa bảng, không ghi đè hàng loạt để xử lý nhanh.

## Sau khi phục hồi bản chép

Máy học có thể giữ con trỏ mới hơn bản phục hồi. Phải tăng đợt dữ liệu của mọi tài khoản trước khi mở lại, để máy học tải lại từ đầu và hỏi người học. Đồng thời bỏ kết quả lô đã nhớ:

```sql
begin;
update public.sync_accounts set epoch = epoch + 1, updated_at = now();
delete from public.sync_ops;
commit;
```

## Sao lưu

Gói Free không có sao lưu tự động. Trước khi mở cho người học thật cần chốt ai chép, bao lâu một lần, cất ở đâu. **Chưa có quyết định.**

## Gỡ hẳn

Chỉ gỡ phần luyện viết: chạy `supabase/rollback/20270101000001_luyen_viet.sql`, mất các gói luyện viết trên máy chủ, các loại khác giữ nguyên. Gỡ hết thì chạy tệp đó trước, rồi tới tệp dưới đây.

`supabase/rollback/20261231000001_sync_v1.sql` xóa ba bảng và ba hàm, **mất toàn bộ dữ liệu đồng bộ**. Dữ liệu trong trình duyệt không đổi. Chỉ chạy khi đã có bản chép và được duyệt.
