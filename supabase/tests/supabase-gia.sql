-- Mô phỏng phần của Supabase mà migration dựa vào, chỉ để kiểm thử trên PostgreSQL thường.
create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
create schema auth; grant usage on schema auth, public to anon, authenticated, service_role;
create table auth.users (id uuid primary key, email text);
create function auth.uid() returns uuid language sql stable as $$ select nullif(coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub', ''), '')::uuid $$;
-- Supabase cấp sẵn quyền rộng cho mọi bảng và hàm mới trong public. Phải có dòng này thì phép thử phân quyền mới có ý nghĩa.
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
