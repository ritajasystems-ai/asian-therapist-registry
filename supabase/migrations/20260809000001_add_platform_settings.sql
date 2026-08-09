create table if not exists platform_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz default now()
);

-- Seed default (Cloudflare disabled until manually enabled)
insert into platform_settings (key, value)
values ('cloudflare_enabled', 'false')
on conflict (key) do nothing;
