-- Admin can green-light credentials before the profile is complete.
-- When the clinician later fills all required fields, we auto-verify/publish.
alter table public.clinicians add column if not exists admin_preapproved_at timestamptz;
