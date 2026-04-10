create extension if not exists "pgcrypto";

create or replace function public.set_current_timestamp_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  amount bigint not null check (amount > 0),
  currency text not null default 'VND',
  category text not null,
  description text not null,
  date timestamptz not null,
  receipt_image_path text,
  ocr_data jsonb,
  payment_method text not null,
  tags text[] not null default '{}',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists expenses_user_date_idx
  on public.expenses (user_id, date desc);

create index if not exists expenses_category_idx
  on public.expenses (category);

drop trigger if exists set_expenses_updated_at on public.expenses;
create trigger set_expenses_updated_at
before update on public.expenses
for each row
execute function public.set_current_timestamp_updated_at();

create table if not exists public.sharing_links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  expense_ids uuid[] not null,
  view_only boolean not null default true,
  expires_at timestamptz not null,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists sharing_links_user_created_idx
  on public.sharing_links (user_id, created_at desc);

alter table public.expenses enable row level security;
alter table public.sharing_links enable row level security;

drop policy if exists "expenses_read_all_current_app" on public.expenses;
create policy "expenses_read_all_current_app"
  on public.expenses
  for select
  to anon, authenticated
  using (true);

drop policy if exists "expenses_insert_all_current_app" on public.expenses;
create policy "expenses_insert_all_current_app"
  on public.expenses
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "expenses_update_all_current_app" on public.expenses;
create policy "expenses_update_all_current_app"
  on public.expenses
  for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "expenses_delete_all_current_app" on public.expenses;
create policy "expenses_delete_all_current_app"
  on public.expenses
  for delete
  to anon, authenticated
  using (true);

drop policy if exists "sharing_links_read_all_current_app" on public.sharing_links;
create policy "sharing_links_read_all_current_app"
  on public.sharing_links
  for select
  to anon, authenticated
  using (true);

drop policy if exists "sharing_links_insert_all_current_app" on public.sharing_links;
create policy "sharing_links_insert_all_current_app"
  on public.sharing_links
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "sharing_links_delete_all_current_app" on public.sharing_links;
create policy "sharing_links_delete_all_current_app"
  on public.sharing_links
  for delete
  to anon, authenticated
  using (true);
