-- Orders for PlacementOS. Only the server functions (service role key) read or
-- write this table; row level security with no policies blocks the public key.
create extension if not exists pgcrypto;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  razorpay_order_id text not null unique,
  razorpay_payment_id text unique,
  status text not null default 'created' check (status in ('created', 'paid', 'refunded', 'failed')),
  name text not null,
  email text not null,
  phone text,
  book_ids text[] not null,
  amount_paise integer not null check (amount_paise > 0),
  access_token_hash text not null,
  email_sent boolean not null default false,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create index if not exists orders_email_idx on public.orders (email);

alter table public.orders enable row level security;

-- The old cart_items and wishlist_ids tables were shared by every visitor.
-- The site no longer uses them. Drop them once you've checked nothing else does:
-- drop table if exists public.cart_items;
-- drop table if exists public.wishlist_ids;

-- Private bucket for the PDFs. Files are only reachable through signed links
-- that the server creates after payment.
insert into storage.buckets (id, name, public)
values ('books', 'books', false)
on conflict (id) do update set public = false;
