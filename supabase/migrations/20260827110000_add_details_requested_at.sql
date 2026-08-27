-- Tracks when an admin asked a clinician for more details, so the admin
-- can see who is "awaiting response". Cleared when the clinician
-- resubmits credentials or when their status is changed by an admin.
alter table public.clinicians add column if not exists details_requested_at timestamptz;
