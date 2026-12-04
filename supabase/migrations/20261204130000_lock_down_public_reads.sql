-- Lock down public reads of personal data (security review, 4 Dec 2026).
--
-- Before: the public anon key could read every profile row (names and emails of
-- all patients) and every verified clinician row with all columns (licence number,
-- contact email/phone/WhatsApp, sign-up IP and country, rejection and pause reasons).
--
-- After:
--   * a person can read only their own profile row;
--   * anyone (anon or signed in) can read verified, non-deleted clinicians, but only
--     the public profile columns listed below;
--   * the server uses the service role key, which bypasses RLS, so the website's
--     own pages and the admin area are unaffected.
--
-- Deploy the code first (it already uses the service role for clinician reads),
-- then run this migration.

-- ── Profiles: owner only ─────────────────────────────────────────────
drop policy if exists "public can read clinician profiles" on public.profiles;
drop policy if exists "users can read own profile" on public.profiles;

create policy "users can read own profile"
  on public.profiles for select
  using (auth.uid() = id);

-- ── Clinicians: verified rows only, public columns only ──────────────
drop policy if exists "public can read verified clinicians" on public.clinicians;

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
