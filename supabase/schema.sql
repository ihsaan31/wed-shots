create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  storage_path text not null,
  guest_name text,
  caption text,
  is_hidden boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.photos enable row level security;

drop policy if exists "Public can read active photos" on public.photos;
create policy "Public can read active photos"
  on public.photos
  for select
  using (is_hidden = false);

create index if not exists photos_created_at_idx on public.photos (created_at desc);
create index if not exists photos_visible_created_at_idx on public.photos (is_hidden, created_at desc);
