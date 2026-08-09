-- Add session_fees JSONB for per-session-type pricing
-- Structure: [{ type: 'individual'|'couple'|'family'|'consultation', fee: numeric, currency: text, duration_min: int }]
alter table clinicians
  add column if not exists session_fees jsonb default '[]'::jsonb;

-- years_experience already exists in schema.sql — no-op here, just ensure it
-- alter table clinicians add column if not exists years_experience int;
