-- Add photo and social link fields to clinicians
alter table clinicians
  add column if not exists photo_url text,
  add column if not exists linkedin_url text,
  add column if not exists youtube_url text,
  add column if not exists tiktok_url text,
  add column if not exists license_council text;
