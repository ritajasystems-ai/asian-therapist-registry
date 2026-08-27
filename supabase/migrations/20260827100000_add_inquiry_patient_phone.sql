-- Patients must now provide a phone number with every inquiry so
-- clinicians can call back through the platform record.
alter table public.inquiries add column if not exists patient_phone text;
