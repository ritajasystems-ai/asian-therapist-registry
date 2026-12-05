-- Asian Therapist Registry — Supabase schema
-- Run this in your Supabase SQL editor to set up the database

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ── PROFILES (extends Supabase auth.users) ──────────────────────────
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  account_type text not null check (account_type in ('patient', 'clinician')),
  full_name   text not null,
  email       text not null,
  avatar_url  text,
  created_at  timestamptz default now()
);

-- ── CLINICIANS ───────────────────────────────────────────────────────
create table public.clinicians (
  id                  uuid primary key default uuid_generate_v4(),
  user_id             uuid not null references public.profiles(id) on delete cascade,
  slug                text unique not null,
  clinician_type      text not null check (clinician_type in ('psychologist','psychiatrist','counsellor','other')),
  bio                 text,
  country             text not null,
  city                text,
  ethnicity           text[] default '{}',
  languages           text[] default '{}',
  specialties         text[] default '{}',
  therapy_types       text[] default '{}',
  session_formats     text[] default '{}' check (session_formats <@ array['online','in_person','phone']),
  fee_amount          numeric(10,2),
  fee_currency        text default 'NPR',
  accepting_patients  boolean default true,
  subscription_tier   text default 'free' check (subscription_tier in ('free','professional','featured')),
  verification_status text default 'pending' check (verification_status in ('pending','verified','rejected')),
  license_number      text,
  years_experience    int,
  created_at          timestamptz default now(),
  updated_at          timestamptz default now()
);

-- ── CLINICIAN CREDENTIALS (for admin verification) ───────────────────
create table public.clinician_credentials (
  id            uuid primary key default uuid_generate_v4(),
  clinician_id  uuid not null references public.clinicians(id) on delete cascade,
  file_url      text not null,
  file_type     text,
  uploaded_at   timestamptz default now()
);

-- ── PATIENTS ─────────────────────────────────────────────────────────
create table public.patients (
  id                    uuid primary key default uuid_generate_v4(),
  user_id               uuid not null references public.profiles(id) on delete cascade,
  preferred_languages   text[] default '{}',
  preferred_ethnicity   text,
  presenting_issues     text[] default '{}',
  preferred_format      text check (preferred_format in ('online','in_person','phone')),
  created_at            timestamptz default now()
);

-- ── REVIEWS ──────────────────────────────────────────────────────────
create table public.reviews (
  id            uuid primary key default uuid_generate_v4(),
  clinician_id  uuid not null references public.clinicians(id) on delete cascade,
  patient_id    uuid not null references public.patients(id) on delete cascade,
  rating        int not null check (rating between 1 and 5),
  body          text,
  status        text default 'published' check (status in ('published','flagged','removed')),
  flag_reason   text,
  created_at    timestamptz default now(),
  unique (clinician_id, patient_id)
);

-- ── SAVED CLINICIANS (patient bookmarks) ─────────────────────────────
create table public.saved_clinicians (
  patient_id    uuid references public.patients(id) on delete cascade,
  clinician_id  uuid references public.clinicians(id) on delete cascade,
  saved_at      timestamptz default now(),
  primary key (patient_id, clinician_id)
);

-- ── SUBSCRIPTIONS ────────────────────────────────────────────────────
create table public.subscriptions (
  id              uuid primary key default uuid_generate_v4(),
  clinician_id    uuid not null references public.clinicians(id) on delete cascade,
  tier            text not null check (tier in ('free','professional','featured')),
  currency        text not null default 'NPR',
  amount          numeric(10,2),
  starts_at       timestamptz default now(),
  ends_at         timestamptz,
  active          boolean default true,
  created_at      timestamptz default now()
);

-- ── INDEXES ──────────────────────────────────────────────────────────
create index on public.clinicians (country);
create index on public.clinicians (subscription_tier);
create index on public.clinicians (verification_status);
create index on public.clinicians using gin (ethnicity);
create index on public.clinicians using gin (languages);
create index on public.clinicians using gin (specialties);

-- ── ROW LEVEL SECURITY ───────────────────────────────────────────────
alter table public.profiles             enable row level security;
alter table public.clinicians           enable row level security;
alter table public.clinician_credentials enable row level security;
alter table public.patients             enable row level security;
alter table public.reviews              enable row level security;
alter table public.saved_clinicians     enable row level security;
alter table public.subscriptions        enable row level security;
-- inquiries / inquiry_messages / audit_log: RLS enabled with no anon policies
-- (service role only). See migrations/20261204173000_lock_enquiries_and_clinician_updates.sql.

-- Profiles: users can read only their own row (see migration 20261204130000)
create policy "users can read own profile"
  on public.profiles for select using (auth.uid() = id);

create policy "users can update own profile"
  on public.profiles for update using (auth.uid() = id);

-- Clinicians: verified, non-deleted rows are public, but anon and signed-in
-- users may read only the public columns granted below. Personal and contact
-- columns (email, contact_*, license_number, signup_ip, reasons) stay server-only.
create policy "public can read verified clinicians"
  on public.clinicians for select
  using (verification_status = 'verified' and deleted_at is null);

revoke select on public.clinicians from anon, authenticated;
grant select (
  id, slug, full_name, degree, clinician_type, bio,
  country, city, ethnicity, languages, specialties, therapy_types,
  session_formats, fee_amount, fee_currency, session_fees,
  accepting_patients, subscription_tier, verification_status,
  affiliation, countries_served, serve_global,
  availability_days, availability_from, availability_to, booking_methods,
  rating, review_count, years_experience,
  photo_url, linkedin_url, youtube_url, tiktok_url, deleted_at
) on public.clinicians to anon, authenticated;

create policy "clinician can edit own record"
  on public.clinicians for update
  using (auth.uid() = user_id);

create policy "clinician can insert own record"
  on public.clinicians for insert
  with check (auth.uid() = user_id);

-- Reviews: published ones are public
create policy "public can read published reviews"
  on public.reviews for select
  using (status = 'published');

create policy "patients can write own reviews"
  on public.reviews for insert
  with check (
    auth.uid() = (select user_id from public.patients where id = patient_id)
  );

-- Saved clinicians: patients manage their own
create policy "patients manage own saved list"
  on public.saved_clinicians for all
  using (
    auth.uid() = (select user_id from public.patients where id = patient_id)
  );

-- ── TRIGGER: updated_at ──────────────────────────────────────────────
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger clinicians_updated_at
  before update on public.clinicians
  for each row execute function public.handle_updated_at();

-- ── TRIGGER: auto-create profile on signup ───────────────────────────
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, email, account_type)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.email,
    coalesce(new.raw_user_meta_data->>'account_type', 'patient')
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- RITAJA FREE BOOKING (mirror of migrations/20261205120000_ritaja_free_booking.sql)
-- Link state is service-role only: these columns are deliberately NOT in the public column grants above.
alter table public.clinicians
  add column if not exists ritaja_org_slug text,
  add column if not exists booking_state text not null default 'none',
  add column if not exists booking_hidden_reason text,
  add column if not exists booking_show boolean not null default true,
  add column if not exists booking_dismissed_at timestamptz,
  add column if not exists ritaja_linked_at timestamptz;

alter table public.clinicians
  drop constraint if exists clinicians_booking_state_check;
alter table public.clinicians
  add constraint clinicians_booking_state_check
  check (booking_state in ('none', 'pending', 'ready', 'hidden', 'unlinked'));

alter table public.clinicians
  drop constraint if exists clinicians_ritaja_org_slug_check;
alter table public.clinicians
  add constraint clinicians_ritaja_org_slug_check
  check (ritaja_org_slug is null or ritaja_org_slug ~ '^[a-z0-9-]{1,63}$');

-- Make sure no signed-in or anonymous client can read or write the new columns
-- directly, even if a broader grant is added later.
revoke select (ritaja_org_slug, booking_state, booking_hidden_reason, booking_show,
               booking_dismissed_at, ritaja_linked_at)
  on public.clinicians from anon, authenticated;
revoke update (ritaja_org_slug, booking_state, booking_hidden_reason, booking_show,
               booking_dismissed_at, ritaja_linked_at)
  on public.clinicians from anon, authenticated;

-- Belt-and-suspenders: authenticated clients can never change the link state,
-- only the service role (the app's own API routes) or the SQL console can.
create or replace function public.clinicians_preserve_ritaja_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  jwt_role text;
begin
  begin
    jwt_role := coalesce(
      nullif(current_setting('request.jwt.claim.role', true), ''),
      nullif(current_setting('request.jwt.claims', true)::json ->> 'role', '')
    );
  exception when others then
    jwt_role := null;
  end;

  if jwt_role = 'service_role' or current_user in ('postgres', 'supabase_admin') then
    return NEW;
  end if;

  NEW.ritaja_org_slug := OLD.ritaja_org_slug;
  NEW.booking_state := OLD.booking_state;
  NEW.booking_hidden_reason := OLD.booking_hidden_reason;
  NEW.booking_show := OLD.booking_show;
  NEW.booking_dismissed_at := OLD.booking_dismissed_at;
  NEW.ritaja_linked_at := OLD.ritaja_linked_at;
  return NEW;
end;
$$;

drop trigger if exists clinicians_preserve_ritaja_columns on public.clinicians;
create trigger clinicians_preserve_ritaja_columns
  before update on public.clinicians
  for each row
  execute function public.clinicians_preserve_ritaja_columns();

-- ── One-time link codes (only the SHA-256 hash is stored) ────────────
create table if not exists public.ritaja_link_codes (
  id            uuid primary key default uuid_generate_v4(),
  clinician_id  uuid not null references public.clinicians(id) on delete cascade,
  code_hash     text not null unique,
  expires_at    timestamptz not null,
  used_at       timestamptz,
  created_at    timestamptz not null default now()
);
create index if not exists ritaja_link_codes_clinician_idx
  on public.ritaja_link_codes (clinician_id);

-- ── Replay store for signed messages from Ritaja ─────────────────────
create table if not exists public.ritaja_link_message_ids (
  id          uuid primary key,
  created_at  timestamptz not null default now()
);
create index if not exists ritaja_link_message_ids_created_idx
  on public.ritaja_link_message_ids (created_at);

-- ── RLS: service role only ───────────────────────────────────────────
alter table public.ritaja_link_codes enable row level security;
alter table public.ritaja_link_message_ids enable row level security;

revoke all on table public.ritaja_link_codes from anon, authenticated;
revoke all on table public.ritaja_link_message_ids from anon, authenticated;
