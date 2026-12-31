-- SYNC-5, đặc tả bản 1: docs/sync/contract.md. Chạy trên cơ sở dữ liệu Supabase còn trống phần này.
-- Người dùng chỉ đọc được bảng của mình. Mọi lần ghi đi qua ba hàm sync_push, sync_pull, sync_wipe, lấy danh tính từ phiên đăng nhập.
begin;

create table public.sync_accounts (
  user_id uuid primary key references auth.users (id) on delete cascade,
  epoch integer not null default 1 check (epoch > 0),   -- tăng khi xóa sạch hoặc phục hồi cơ sở dữ liệu
  seq bigint not null default 0 check (seq >= 0),       -- số phiên bản lớn nhất đã cấp
  items integer not null default 0 check (items >= 0),
  bytes bigint not null default 0 check (bytes >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.sync_accounts is 'Mỗi tài khoản một dòng: bộ đếm phiên bản, đợt dữ liệu, hạn mức.';

create table public.sync_items (
  user_id uuid not null references public.sync_accounts (user_id) on delete cascade,
  kind text not null check (kind in ('card','done','begun','skill','seen','speak','test','late','word','day','hist','wrong','mix','met','event','mock','fav','mine','note','pref','plan','run')),
  id text not null check (char_length(id) between 1 and 200),
  rev bigint not null check (rev > 0),
  deleted boolean not null default false,
  data jsonb,
  device_id text not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, kind, id),
  check (deleted = (data is null)),
  check (data is null or octet_length(data::text) <= 262144)
);
create unique index sync_items_rev on public.sync_items (user_id, rev);
comment on table public.sync_items is 'Từng mục tiến độ. Mục đã xóa để lại dấu (deleted) để máy có bản cũ không làm nó hiện lại.';

create table public.sync_ops (
  user_id uuid not null references public.sync_accounts (user_id) on delete cascade,
  op_id uuid not null,
  body_hash text not null,
  result jsonb not null,
  created_at timestamptz not null default now(),
  primary key (user_id, op_id)
);
create index sync_ops_old on public.sync_ops (user_id, created_at);
comment on table public.sync_ops is 'Kết quả của từng lần gửi, để gửi lại cùng mã thì nhận đúng kết quả cũ.';

alter table public.sync_accounts enable row level security;
alter table public.sync_items enable row level security;
alter table public.sync_ops enable row level security;

-- Supabase mặc định cấp quyền rộng cho bảng mới trong public, nên phải thu lại trước rồi mới cấp phần cần.
revoke all on public.sync_accounts, public.sync_items, public.sync_ops from public, anon, authenticated;
grant select on public.sync_accounts, public.sync_items to authenticated;
create policy "chỉ đọc tài khoản của mình" on public.sync_accounts for select to authenticated using ((select auth.uid()) = user_id);
create policy "chỉ đọc mục của mình" on public.sync_items for select to authenticated using ((select auth.uid()) = user_id);
-- sync_ops không có quyền và không có chính sách nào: chỉ hàm bên dưới dùng.

create function public.sync_push(request jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  acc public.sync_accounts;
  old public.sync_ops;
  cur public.sync_items;
  c jsonb; op uuid; dev text; h text; k text; i text; del boolean; base bigint; d jsonb;
  out jsonb := '[]'::jsonb; res jsonb; size_new integer; size_old integer; n integer;
  max_items constant integer := 30000; max_bytes constant bigint := 8388608; max_events constant integer := 5000;
begin
  if uid is null then return jsonb_build_object('ok', false, 'error', 'not_signed_in'); end if;
  if request is null or jsonb_typeof(request) <> 'object' then return jsonb_build_object('ok', false, 'error', 'bad_request', 'detail', 'request'); end if;
  if request -> 'schema' is distinct from '1'::jsonb then return jsonb_build_object('ok', false, 'error', 'schema_unsupported', 'supported', jsonb_build_array(1)); end if;
  if octet_length(request::text) > 1048576 then return jsonb_build_object('ok', false, 'error', 'too_large', 'maxBytes', 1048576); end if;
  if coalesce(request ->> 'opId', '') !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then return jsonb_build_object('ok', false, 'error', 'bad_request', 'detail', 'opId'); end if;
  if jsonb_typeof(request -> 'deviceId') is distinct from 'string' or request ->> 'deviceId' !~ '^[A-Za-z0-9_-]{8,64}$' then return jsonb_build_object('ok', false, 'error', 'bad_request', 'detail', 'deviceId'); end if;
  if jsonb_typeof(request -> 'epoch') is distinct from 'number' then return jsonb_build_object('ok', false, 'error', 'bad_request', 'detail', 'epoch'); end if;
  if jsonb_typeof(request -> 'changes') is distinct from 'array' then return jsonb_build_object('ok', false, 'error', 'bad_request', 'detail', 'changes'); end if;
  n := jsonb_array_length(request -> 'changes');
  if n < 1 or n > 200 then return jsonb_build_object('ok', false, 'error', 'bad_request', 'detail', 'changes', 'maxChanges', 200); end if;

  -- Kiểm hết cả lô trước khi ghi: lô sai khuôn thì không ghi mục nào.
  for c, n in select x, (o - 1)::integer from jsonb_array_elements(request -> 'changes') with ordinality t(x, o) loop
    if jsonb_typeof(c) <> 'object'
      or jsonb_typeof(c -> 'kind') is distinct from 'string' or jsonb_typeof(c -> 'id') is distinct from 'string'
      or c ->> 'kind' not in ('card','done','begun','skill','seen','speak','test','late','word','day','hist','wrong','mix','met','event','mock','fav','mine','note','pref','plan','run')
      or char_length(c ->> 'id') not between 1 and 200
      or jsonb_typeof(c -> 'baseRev') is distinct from 'number' or c ->> 'baseRev' !~ '^[0-9]{1,15}$'
      or (c ? 'deleted' and jsonb_typeof(c -> 'deleted') <> 'boolean')
      or (coalesce((c ->> 'deleted')::boolean, false) = (c ? 'data'))  -- xóa thì không kèm data, ghi thì phải có data
      or (c ? 'data' and jsonb_typeof(c -> 'data') <> 'object')
    then return jsonb_build_object('ok', false, 'error', 'bad_request', 'detail', 'changes', 'at', n); end if;
    if octet_length((c -> 'data')::text) > 262144 then return jsonb_build_object('ok', false, 'error', 'too_large', 'at', n, 'maxItemBytes', 262144); end if;
  end loop;
  if (select count(*) <> count(distinct (x ->> 'kind', x ->> 'id')) from jsonb_array_elements(request -> 'changes') x) then return jsonb_build_object('ok', false, 'error', 'bad_request', 'detail', 'duplicate'); end if;

  op := (request ->> 'opId')::uuid; dev := request ->> 'deviceId'; h := md5(request::text);
  -- Khóa dòng tài khoản tới hết giao dịch: các lần gửi của một người xếp hàng, nên rev tăng đúng thứ tự ghi xong và máy đang tải không bỏ sót.
  insert into public.sync_accounts (user_id) values (uid) on conflict (user_id) do nothing;
  select * into acc from public.sync_accounts where user_id = uid for update;

  select * into old from public.sync_ops where user_id = uid and op_id = op;
  if found then
    if old.body_hash <> h then return jsonb_build_object('ok', false, 'error', 'op_mismatch'); end if;
    return old.result || jsonb_build_object('replayed', true);
  end if;
  if (request ->> 'epoch')::numeric <> acc.epoch then return jsonb_build_object('ok', false, 'error', 'epoch_changed', 'epoch', acc.epoch); end if;

  for c in select x from jsonb_array_elements(request -> 'changes') x loop
    k := c ->> 'kind'; i := c ->> 'id'; base := (c ->> 'baseRev')::bigint; del := coalesce((c ->> 'deleted')::boolean, false); d := c -> 'data';
    res := jsonb_build_object('kind', k, 'id', i);
    select * into cur from public.sync_items where user_id = uid and kind = k and id = i;
    if found then
      if cur.deleted = del and cur.data is not distinct from d then -- máy chủ đã có đúng nội dung này
        out := out || (res || jsonb_build_object('status', 'ok', 'rev', cur.rev)); continue;
      end if;
      if cur.rev <> base then
        out := out || (res || jsonb_build_object('status', 'conflict', 'current', jsonb_strip_nulls(jsonb_build_object('rev', cur.rev, 'deleted', cur.deleted)) || case when cur.deleted then '{}'::jsonb else jsonb_build_object('data', cur.data) end)); continue;
      end if;
      size_old := coalesce(octet_length(cur.data::text), 0);
    else
      if base <> 0 then out := out || (res || jsonb_build_object('status', 'conflict', 'current', null)); continue; end if;
      size_old := 0;
    end if;
    if del and k in ('event', 'mock', 'hist') then out := out || (res || jsonb_build_object('status', 'rejected', 'error', 'not_deletable')); continue; end if; -- lịch sử không xóa lẻ, chỉ xóa sạch
    size_new := coalesce(octet_length(d::text), 0);
    -- Thu nhỏ hoặc xóa thì luôn được, kể cả khi đã đầy.
    if size_new > size_old and (acc.bytes + size_new - size_old > max_bytes or (cur.id is null and acc.items >= max_items)) then
      out := out || (res || jsonb_build_object('status', 'rejected', 'error', 'quota_exceeded')); continue;
    end if;
    acc.seq := acc.seq + 1; acc.bytes := acc.bytes + size_new - size_old;
    if cur.id is null then acc.items := acc.items + 1; end if;
    insert into public.sync_items (user_id, kind, id, rev, deleted, data, device_id) values (uid, k, i, acc.seq, del, d, dev)
      on conflict (user_id, kind, id) do update set rev = excluded.rev, deleted = excluded.deleted, data = excluded.data, device_id = excluded.device_id, updated_at = now();
    out := out || (res || jsonb_build_object('status', 'ok', 'rev', acc.seq));
  end loop;

  -- Nhật ký từng câu: máy chỉ giữ 1.500 câu mới nhất, máy chủ giữ 5.000. Bỏ câu cũ không phải là xóa, nên không để lại dấu.
  if exists (select 1 from jsonb_array_elements(request -> 'changes') x where x ->> 'kind' = 'event') then
    with gone as (delete from public.sync_items s where s.user_id = uid and s.kind = 'event' and s.rev <= (select e.rev from public.sync_items e where e.user_id = uid and e.kind = 'event' order by e.rev desc offset max_events limit 1) returning octet_length(s.data::text) as b)
    select acc.items - count(*), acc.bytes - coalesce(sum(b), 0) into acc.items, acc.bytes from gone;
  end if;

  update public.sync_accounts set seq = acc.seq, items = acc.items, bytes = acc.bytes, updated_at = now() where user_id = uid;
  res := jsonb_build_object('ok', true, 'schema', 1, 'opId', op, 'epoch', acc.epoch, 'results', out, 'serverTime', to_char(now() at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'));
  delete from public.sync_ops where user_id = uid and created_at < now() - interval '60 days';
  insert into public.sync_ops (user_id, op_id, body_hash, result) values (uid, op, h, res);
  return res;
end $$;

create function public.sync_pull(request jsonb) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  uid uuid := auth.uid(); acc public.sync_accounts; since bigint; lim integer; page jsonb; last bigint; t text := to_char(now() at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
begin
  if uid is null then return jsonb_build_object('ok', false, 'error', 'not_signed_in'); end if;
  if request is null or jsonb_typeof(request) <> 'object' then return jsonb_build_object('ok', false, 'error', 'bad_request', 'detail', 'request'); end if;
  if request -> 'schema' is distinct from '1'::jsonb then return jsonb_build_object('ok', false, 'error', 'schema_unsupported', 'supported', jsonb_build_array(1)); end if;
  if jsonb_typeof(request -> 'cursor') is distinct from 'number' or request ->> 'cursor' !~ '^[0-9]{1,15}$' then return jsonb_build_object('ok', false, 'error', 'bad_request', 'detail', 'cursor'); end if;
  if request ? 'limit' and (jsonb_typeof(request -> 'limit') <> 'number' or request ->> 'limit' !~ '^[0-9]{1,4}$' or (request ->> 'limit')::integer not between 1 and 500) then return jsonb_build_object('ok', false, 'error', 'bad_request', 'detail', 'limit', 'maxLimit', 500); end if;
  if coalesce(jsonb_typeof(request -> 'epoch'), 'null') not in ('null', 'number') then return jsonb_build_object('ok', false, 'error', 'bad_request', 'detail', 'epoch'); end if;
  since := (request ->> 'cursor')::bigint; lim := coalesce((request ->> 'limit')::integer, 200);
  select * into acc from public.sync_accounts where user_id = uid;
  if not found then acc.epoch := 1; acc.seq := 0; end if;
  if (request ->> 'epoch')::numeric <> acc.epoch or since > acc.seq then return jsonb_build_object('ok', false, 'error', 'epoch_changed', 'epoch', acc.epoch); end if;
  -- Mỗi trang dừng ở số mục hoặc khoảng 1 MB, và luôn có ít nhất một mục.
  with s as (select kind, id, rev, deleted, data, sum(coalesce(octet_length(data::text), 0)) over (order by rev) - coalesce(octet_length(data::text), 0) as before from public.sync_items where user_id = uid and rev > since order by rev limit lim),
       p as (select * from s where before < 1048576)
  select coalesce(jsonb_agg(jsonb_build_object('kind', kind, 'id', id, 'rev', rev, 'deleted', deleted) || case when deleted then '{}'::jsonb else jsonb_build_object('data', data) end order by rev), '[]'::jsonb), max(rev) into page, last from p;
  return jsonb_build_object('ok', true, 'schema', 1, 'epoch', acc.epoch, 'items', page, 'cursor', coalesce(last, since),
    'more', exists (select 1 from public.sync_items where user_id = uid and rev > coalesce(last, since)), 'serverTime', t);
end $$;

create function public.sync_wipe(request jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); acc public.sync_accounts;
begin
  if uid is null then return jsonb_build_object('ok', false, 'error', 'not_signed_in'); end if;
  if request is null or jsonb_typeof(request) <> 'object' or request ->> 'confirm' is distinct from 'XOA HET' or jsonb_typeof(request -> 'epoch') is distinct from 'number' then return jsonb_build_object('ok', false, 'error', 'bad_request', 'detail', 'confirm'); end if;
  if request -> 'schema' is distinct from '1'::jsonb then return jsonb_build_object('ok', false, 'error', 'schema_unsupported', 'supported', jsonb_build_array(1)); end if;
  insert into public.sync_accounts (user_id) values (uid) on conflict (user_id) do nothing;
  select * into acc from public.sync_accounts where user_id = uid for update;
  -- Gửi lại lệnh xóa cũ thì không xóa dữ liệu của đợt mới.
  if (request ->> 'epoch')::numeric <> acc.epoch then return jsonb_build_object('ok', false, 'error', 'epoch_changed', 'epoch', acc.epoch); end if;
  delete from public.sync_items where user_id = uid;
  delete from public.sync_ops where user_id = uid;
  update public.sync_accounts set epoch = epoch + 1, items = 0, bytes = 0, updated_at = now() where user_id = uid;
  return jsonb_build_object('ok', true, 'schema', 1, 'epoch', acc.epoch + 1);
end $$;

revoke all on function public.sync_push(jsonb), public.sync_pull(jsonb), public.sync_wipe(jsonb) from public, anon, authenticated;
grant execute on function public.sync_push(jsonb), public.sync_pull(jsonb), public.sync_wipe(jsonb) to authenticated;

commit;
