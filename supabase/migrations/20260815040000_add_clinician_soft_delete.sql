alter table clinicians add column if not exists deleted_at timestamptz;
create index if not exists clinicians_deleted_at_idx on clinicians (deleted_at);

-- Public/RLS-gated reads must never surface a soft-deleted row, even if an
-- app-level query forgets to filter it out.
drop policy if exists "public can read verified clinicians" on public.clinicians;
create policy "public can read verified clinicians"
  on public.clinicians for select
  using (verification_status = 'verified' and deleted_at is null);
