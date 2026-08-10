create table if not exists promo_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  grants_tier text not null default 'featured' check (grants_tier in ('professional', 'featured')),
  grant_days integer not null default 180,
  label text null,
  active boolean not null default true,
  max_redemptions integer null, -- null = unlimited
  redemption_count integer not null default 0,
  expires_at timestamptz null, -- null = no expiry
  created_at timestamptz not null default now(),
  created_by text null
);

create table if not exists promo_code_redemptions (
  id uuid primary key default gen_random_uuid(),
  promo_code_id uuid not null references promo_codes(id) on delete cascade,
  clinician_id uuid not null references clinicians(id) on delete cascade,
  granted_tier text not null,
  granted_until timestamptz not null,
  redeemed_at timestamptz not null default now()
);

create index if not exists idx_promo_code_redemptions_clinician on promo_code_redemptions(clinician_id);

alter table clinicians add column if not exists promo_granted_until timestamptz null;
alter table clinicians add column if not exists promo_code_used text null;
alter table clinicians add column if not exists promo_reminder_sent_at timestamptz null;

alter table promo_codes enable row level security;
alter table promo_code_redemptions enable row level security;
create policy "service role only" on promo_codes using (false);
create policy "service role only" on promo_code_redemptions using (false);

create or replace function increment_promo_redemption_count(p_promo_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update promo_codes set redemption_count = redemption_count + 1 where id = p_promo_id;
$$;

-- Seed the Display campaign launch code: 6 months free Featured tier
insert into promo_codes (code, grants_tier, grant_days, label, active)
values ('ASIACARE180', 'featured', 180, 'Display campaign — 6 months free Featured (Aug 2026)', true)
on conflict (code) do nothing;
