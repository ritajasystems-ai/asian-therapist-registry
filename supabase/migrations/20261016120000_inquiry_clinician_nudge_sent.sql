-- Track when we last emailed a clinician about an unanswered inquiry (cron dedupe).
alter table public.inquiries
  add column if not exists clinician_nudge_sent_at timestamptz;

create index if not exists inquiries_nudge_pending_idx
  on public.inquiries (status, created_at)
  where status = 'new';
