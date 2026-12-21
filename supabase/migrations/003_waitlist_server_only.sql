-- Sign-ups go only through the waitlist site's server (/api/waitlist), which
-- holds a private key. The key's SHA-256 is stored here; the key itself is a
-- secret (WAITLIST_KEY) on the placementos-waitinglist Cloudflare project.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table private.settings (name text primary key, value text not null);
create table private.waitlist_hits (ip_hash text not null, at timestamptz not null default now());
create index waitlist_hits_ip_at on private.waitlist_hits (ip_hash, at);
revoke all on all tables in schema private from public, anon, authenticated;

-- Set waitlist_key_sha256 to the SHA-256 (hex) of the WAITLIST_KEY secret.
insert into private.settings (name, value) values
  ('waitlist_key_sha256', 'set-me'),
  ('ip_salt', gen_random_uuid()::text || gen_random_uuid()::text);

drop policy if exists "anyone can join the waitlist" on public.waitlist;
revoke insert on public.waitlist from anon;

create or replace function public.join_waitlist(p_email text, p_source text, p_key text, p_ip text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text := lower(trim(coalesce(p_email, '')));
  v_source text := coalesce(nullif(left(regexp_replace(lower(coalesce(p_source, '')), '[^a-z0-9-]', '', 'g'), 40), ''), 'waitlist');
  v_ip text;
begin
  if p_key is null or encode(sha256(convert_to(p_key, 'UTF8')), 'hex')
     is distinct from (select value from private.settings where name = 'waitlist_key_sha256') then
    raise exception 'not allowed' using errcode = '42501';
  end if;

  if char_length(v_email) not between 6 and 254
     or v_email !~ '^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$' then
    return 'invalid';
  end if;

  -- At most 8 sign-up attempts per visitor per hour. Only a salted hash of the address is kept.
  v_ip := encode(sha256(convert_to(coalesce(p_ip, '') || (select value from private.settings where name = 'ip_salt'), 'UTF8')), 'hex');
  if (select count(*) from private.waitlist_hits where ip_hash = v_ip and at > now() - interval '1 hour') >= 8 then
    return 'rate_limited';
  end if;
  insert into private.waitlist_hits (ip_hash) values (v_ip);

  insert into public.waitlist (email, source) values (v_email, v_source)
  on conflict (email) do nothing;
  return 'ok';
end;
$$;
revoke all on function public.join_waitlist(text, text, text, text) from public, authenticated;
grant execute on function public.join_waitlist(text, text, text, text) to anon, service_role;
revoke execute on function public.waitlist_count() from authenticated;
