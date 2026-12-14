-- For the publishable key setup, substitute the SHA-256 hex digest of RB_SERVER_KEY before applying.
-- Only the application server may access the event log.
create table public.rb_events (
 id bigint generated always as identity primary key,
 room text not null,
 payload jsonb not null,
 unique(room, id)
);
create index rb_room on public.rb_events(room,id);
create unique index rb_once on public.rb_events(room,(payload->>'once')) where payload ? 'once';
alter table public.rb_events enable row level security;
revoke all on public.rb_events from anon, authenticated;
grant select,insert on public.rb_events to service_role;
grant select,insert on public.rb_events to anon;
create policy rb_server_read on public.rb_events for select to anon using (encode(sha256(convert_to(current_setting('request.headers',true)::json->>'x-rb-server','UTF8')),'hex') = 'REPLACE_WITH_SERVER_KEY_SHA256');
create policy rb_server_write on public.rb_events for insert to anon with check (encode(sha256(convert_to(current_setting('request.headers',true)::json->>'x-rb-server','UTF8')),'hex') = 'REPLACE_WITH_SERVER_KEY_SHA256');
