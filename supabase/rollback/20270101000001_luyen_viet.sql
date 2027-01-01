-- Gỡ phần luyện viết khỏi đồng bộ. MẤT các gói luyện viết trên máy chủ, không đụng các loại khác và không đụng dữ liệu trong trình duyệt.
-- Chỉ chạy khi chủ dự án đã duyệt, đã tắt đồng bộ trên trang và đã có bản sao: xem docs/sync/van-hanh.md.
begin;
lock table public.sync_accounts in exclusive mode;
with gone as (delete from public.sync_items where kind in ('write','piece','fill') returning user_id, coalesce(octet_length(data::text), 0) as b),
     n as (select user_id, count(*) as c, sum(b) as b from gone group by user_id)
update public.sync_accounts a set items = a.items - n.c, bytes = a.bytes - n.b from n where a.user_id = n.user_id;
alter table public.sync_items drop constraint sync_items_kind_check;
alter table public.sync_items add constraint sync_items_kind_check check (kind in ('card','done','begun','skill','seen','speak','test','late','word','day','hist','wrong','mix','met','event','mock','fav','mine','note','pref','plan','run'));
do $do$
declare src text := pg_get_functiondef('public.sync_push(jsonb)'::regprocedure);
begin execute replace(replace(src, ',''write'',''piece'',''fill'')', ')'), ', ''write'', ''piece'', ''fill'')', ')'); end $do$;
commit;
