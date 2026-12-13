-- Yad Atlas: Supabase setup.
-- Paste all of this into Supabase > SQL Editor > New query, change the email on the last line, and press Run.
-- You can run it again later: it does not delete your data.

-- 1. Team members who may use the dashboard
create table if not exists public.admins (
  email text primary key
);
alter table public.admins enable row level security;  -- no policies: nobody can read it from the website

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
grant execute on function public.is_admin() to anon, authenticated;

-- 2. Catalogue: products, collections, artisans (public part), page texts, pricing. Everyone can read it.
create table if not exists public.catalog (
  path text primary key check (path ~ '^(products|collections|artisans|config)/[A-Za-z0-9._-]+$'),
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.catalog enable row level security;
drop policy if exists "catalog: anyone reads" on public.catalog;
create policy "catalog: anyone reads" on public.catalog for select to anon, authenticated using (true);
drop policy if exists "catalog: team writes" on public.catalog;
create policy "catalog: team writes" on public.catalog for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- 3. Private data: artisans' phone numbers, payout details, notes, and payouts. Team only.
create table if not exists public.private_docs (
  path text primary key check (path ~ '^(private|payouts)/[A-Za-z0-9._-]+$'),
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.private_docs enable row level security;
drop policy if exists "private: team only" on public.private_docs;
create policy "private: team only" on public.private_docs for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- 4. Requests and orders. Visitors can send one; only the team can read or change them.
create table if not exists public.orders (
  ref text primary key check (ref ~ '^YA-[A-Z0-9]{6}$'),
  data jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.orders enable row level security;
drop policy if exists "orders: visitors send" on public.orders;
create policy "orders: visitors send" on public.orders for insert to anon, authenticated
  with check (pg_column_size(data) < 20000 and (data ->> 'status') = '0' and (data ->> 'payment') = 'unpaid');
drop policy if exists "orders: team manages" on public.orders;
create policy "orders: team manages" on public.orders for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- 5. Contact messages and custom requests
create table if not exists public.messages (
  id text primary key check (char_length(id) <= 20),
  data jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.messages enable row level security;
drop policy if exists "messages: visitors send" on public.messages;
create policy "messages: visitors send" on public.messages for insert to anon, authenticated with check (pg_column_size(data) < 20000);
drop policy if exists "messages: team manages" on public.messages;
create policy "messages: team manages" on public.messages for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- 6. Newsletter sign-ups
create table if not exists public.subscribers (
  email text primary key check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 200),
  created_at timestamptz not null default now()
);
alter table public.subscribers enable row level security;
drop policy if exists "subscribers: visitors sign up" on public.subscribers;
create policy "subscribers: visitors sign up" on public.subscribers for insert to anon, authenticated with check (true);
drop policy if exists "subscribers: team manages" on public.subscribers;
create policy "subscribers: team manages" on public.subscribers for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- 7. "Track my order": a buyer sees their own order (no address) with the email and reference
create or replace function public.track_order(p_ref text, p_email text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'ref', ref, 'title', data -> 'title', 'status', data -> 'status', 'cancelled', data -> 'cancelled',
    'events', data -> 'events', 'carrier', data -> 'carrier', 'tracking', data -> 'tracking',
    'payment', data -> 'payment', 'payLink', data -> 'payLink',
    'quote', jsonb_build_object('total', data -> 'quote' -> 'total', 'cur', data -> 'quote' -> 'cur'))
  from public.orders
  where ref = upper(trim(p_ref)) and lower(data -> 'buyer' ->> 'email') = lower(trim(p_email))
  limit 1;
$$;
grant execute on function public.track_order(text, text) to anon, authenticated;

-- 8. Photo storage: anyone can see photos, only the team can upload or delete
insert into storage.buckets (id, name, public) values ('photos', 'photos', true)
on conflict (id) do update set public = true;
drop policy if exists "photos: team uploads" on storage.objects;
create policy "photos: team uploads" on storage.objects for insert to authenticated with check (bucket_id = 'photos' and public.is_admin());
drop policy if exists "photos: team changes" on storage.objects;
create policy "photos: team changes" on storage.objects for update to authenticated using (bucket_id = 'photos' and public.is_admin());
drop policy if exists "photos: team deletes" on storage.objects;
create policy "photos: team deletes" on storage.objects for delete to authenticated using (bucket_id = 'photos' and public.is_admin());

-- 9. Your email: CHANGE THIS before pressing Run. Add one line per team member.
insert into public.admins (email) values ('your.email@example.com') on conflict do nothing;
