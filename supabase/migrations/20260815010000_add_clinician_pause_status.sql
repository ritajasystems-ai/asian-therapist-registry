alter table clinicians drop constraint if exists clinicians_verification_status_check;
alter table clinicians add constraint clinicians_verification_status_check
  check (verification_status in ('pending','verified','rejected','paused'));

alter table clinicians add column if not exists pause_reason text;
