-- Admin Phase 1: audit_log table
-- Run in Supabase SQL editor

create table if not exists public.audit_log (
  id           uuid primary key default uuid_generate_v4(),
  admin_email  text not null,
  action       text not null,
  target_id    uuid,
  payload      jsonb,
  created_at   timestamptz default now()
);

-- No RLS — only accessible via service role key (admin panel)
-- No delete policy — audit log is immutable

create index on public.audit_log (created_at desc);
create index on public.audit_log (action);
