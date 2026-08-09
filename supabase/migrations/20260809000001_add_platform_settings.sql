create table if not exists platform_settings (
  setting_key text primary key,
  value text not null,
  updated_at timestamptz default now()
);

insert into platform_settings (setting_key, value)
values ('cloudflare_enabled', 'false')
on conflict (setting_key) do nothing;
