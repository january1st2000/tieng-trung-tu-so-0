-- Gỡ SYNC-5 bản 1. MẤT TOÀN BỘ dữ liệu đồng bộ trên máy chủ, không đụng tới dữ liệu trong trình duyệt.
-- Chỉ chạy khi chủ dự án đã duyệt, đã tắt đồng bộ trên trang và đã có bản sao: xem docs/sync/van-hanh.md.
begin;
drop function if exists public.sync_push(jsonb), public.sync_pull(jsonb), public.sync_wipe(jsonb);
drop table if exists public.sync_ops, public.sync_items, public.sync_accounts;
commit;
