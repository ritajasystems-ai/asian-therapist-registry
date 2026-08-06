create table if not exists platform_settings (
  id integer primary key default 1 check (id = 1), -- singleton row
  free_premium_enabled boolean not null default false,
  free_premium_until timestamptz null,
  free_premium_label text null,
  updated_at timestamptz not null default now(),
  updated_by text null
);

-- Seed the singleton row
insert into platform_settings (id) values (1) on conflict (id) do nothing;

alter table platform_settings enable row level security;
create policy "service role only" on platform_settings using (false);
