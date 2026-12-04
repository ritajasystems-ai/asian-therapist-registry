-- Security hardening (4 Dec 2026 follow-up)
--
-- 1) Enquiries / messages / audit_log: RLS on, no anon/authenticated policies
--    (deny by default). App/admin already use service role (bypasses RLS).
-- 2) Clinician self-service: authenticated may UPDATE only safe profile columns.
--
-- Run in Supabase SQL Editor after deploying matching app code.

-- ── Inquiries: service role only ─────────────────────────────────────
alter table public.inquiries enable row level security;
alter table public.inquiry_messages enable row level security;

revoke all on table public.inquiries from anon, authenticated;
revoke all on table public.inquiry_messages from anon, authenticated;

-- ── Audit log: service role only ─────────────────────────────────────
alter table public.audit_log enable row level security;

revoke all on table public.audit_log from anon, authenticated;

-- ── Clinicians: column-scoped UPDATE for authenticated ───────────────
revoke update on table public.clinicians from anon, authenticated;

do $$
declare
  wanted text[] := array[
    'bio', 'affiliation', 'city', 'languages', 'ethnicity', 'specialties', 'therapy_types',
    'session_formats', 'countries_served', 'serve_global', 'fee_currency', 'fee_amount',
    'session_fees', 'years_experience', 'availability_days', 'availability_from',
    'availability_to', 'booking_methods', 'contact_email', 'contact_phone', 'contact_whatsapp',
    'photo_url', 'linkedin_url', 'youtube_url', 'tiktok_url', 'accepting_patients',
    'country', 'degree', 'clinician_type'
  ];
  existing text[];
begin
  select coalesce(array_agg(c.column_name order by c.ordinal_position), '{}')
  into existing
  from information_schema.columns c
  where c.table_schema = 'public'
    and c.table_name = 'clinicians'
    and c.column_name = any (wanted);

  if cardinality(existing) > 0 then
    execute format(
      'grant update (%s) on table public.clinicians to authenticated',
      array_to_string(existing, ', ')
    );
  end if;
end $$;

-- Belt-and-suspenders: even if a column grant slips through, force privileged fields to stay.
create or replace function public.clinicians_preserve_privileged_columns()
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

  -- Service role (app/admin APIs) and SQL console may change privileged fields.
  if jwt_role = 'service_role' then
    return NEW;
  end if;
  if current_user in ('postgres', 'supabase_admin') then
    return NEW;
  end if;

  -- Authenticated clients cannot self-elevate or rewrite identity fields.
  NEW.verification_status := OLD.verification_status;
  NEW.subscription_tier := OLD.subscription_tier;
  NEW.license_number := OLD.license_number;
  NEW.user_id := OLD.user_id;
  NEW.slug := OLD.slug;

  return NEW;
end;
$$;

drop trigger if exists clinicians_preserve_privileged_columns on public.clinicians;
create trigger clinicians_preserve_privileged_columns
  before update on public.clinicians
  for each row
  execute function public.clinicians_preserve_privileged_columns();
