create table if not exists public.waitlist (
  id          uuid primary key default gen_random_uuid(),
  email       text not null,
  name        text,
  country     text,
  country_slug text,
  city        text,
  city_slug   text,
  created_at  timestamptz not null default now()
);

create index on public.waitlist (email);
create index on public.waitlist (country_slug);

alter table public.waitlist enable row level security;

-- Only service role can read/write waitlist (no public access)
create policy "service role only" on public.waitlist
  using (false);
