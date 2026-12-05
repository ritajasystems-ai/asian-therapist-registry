-- Free online booking powered by Ritaja Practice (5 Dec 2026).
--
-- Adds the link state on clinicians, a one-time link code table and a replay
-- store for signed server-to-server messages.
--
-- Privacy: clinicians already has table-level SELECT/UPDATE revoked for anon and
-- authenticated, with explicit column grants (see 20261204130000 and
-- 20261204173000). The new columns are NOT added to those grants, so they are
-- readable and writable by the service role only. The site reads them on the
-- server and only ever exposes a yes/no "books online" flag.
--
-- Run in the Supabase SQL Editor after deploying the matching app code (the code
-- tolerates the columns being absent until then).

-- ── Clinicians: link state ───────────────────────────────────────────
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
