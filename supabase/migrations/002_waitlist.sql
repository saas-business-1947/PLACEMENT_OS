-- Waiting list for the PlacementOS launch.
-- The waitlist page uses the public (publishable) key, so anon may only ADD a
-- row: no reading, editing or deleting. The count comes from a function that
-- returns one number and nothing about who signed up.
create table public.waitlist (
  id bigint generated always as identity primary key,
  email text not null unique,
  source text not null default 'waitlist',
  created_at timestamptz not null default now(),
  constraint waitlist_email_lower check (email = lower(email)),
  constraint waitlist_email_format check (char_length(email) between 6 and 254 and email ~ '^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$'),
  constraint waitlist_source_len check (char_length(source) <= 40)
);
alter table public.waitlist enable row level security;
revoke all on public.waitlist from anon, authenticated;
grant insert (email, source) on public.waitlist to anon;
grant select, insert, update, delete on public.waitlist to service_role;
create policy "anyone can join the waitlist" on public.waitlist for insert to anon with check (true);

create or replace function public.waitlist_count()
returns bigint
language sql
stable
security definer
set search_path = ''
as $$ select count(*) from public.waitlist $$;
revoke all on function public.waitlist_count() from public;
grant execute on function public.waitlist_count() to anon, service_role;
