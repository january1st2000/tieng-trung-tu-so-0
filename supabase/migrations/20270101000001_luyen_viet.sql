-- SYNC-5, đặc tả 1.3: thêm ba loại mục của phần luyện viết. Chạy sau 20261231000001_sync_v1.sql, không đổi dữ liệu đang có.
-- Hàm sync_push giữ nguyên, chỉ thay hai danh sách. Nội dung hàm khác bản 1 thì dừng, không sửa mò.
begin;
alter table public.sync_items drop constraint sync_items_kind_check;
alter table public.sync_items add constraint sync_items_kind_check check (kind in ('card','done','begun','skill','seen','speak','test','late','word','day','hist','wrong','mix','met','event','mock','fav','mine','note','pref','plan','run','write','piece','fill'));
do $do$
declare src text := pg_get_functiondef('public.sync_push(jsonb)'::regprocedure); pair text[];
begin
  foreach pair slice 1 in array array[['''plan'',''run'')', '''plan'',''run'',''write'',''piece'',''fill'')'], ['(''event'', ''mock'', ''hist'')', '(''event'', ''mock'', ''hist'', ''write'', ''piece'', ''fill'')']] loop
    if length(src) - length(replace(src, pair[1], '')) <> length(pair[1]) then raise exception 'sync_push khác bản 1, không thấy đúng một chỗ: %', pair[1]; end if;
    src := replace(src, pair[1], pair[2]);
  end loop;
  execute src; -- create or replace: quyền gọi hàm giữ nguyên
end $do$;
commit;
