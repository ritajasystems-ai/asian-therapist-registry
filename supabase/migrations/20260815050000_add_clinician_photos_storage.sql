-- Storage bucket for clinician profile photos, uploaded via the edit-profile page.
insert into storage.buckets (id, name, public)
values ('clinician-photos', 'clinician-photos', true)
on conflict (id) do nothing;

-- Public read (photos are shown on public profile pages)
drop policy if exists "public can view clinician photos" on storage.objects;
create policy "public can view clinician photos"
  on storage.objects for select
  using (bucket_id = 'clinician-photos');

-- A clinician can only upload/replace/delete a file under their own user-id folder,
-- e.g. clinician-photos/<auth.uid()>/photo.jpg — enforced by matching the first path segment.
drop policy if exists "clinician can upload own photo" on storage.objects;
create policy "clinician can upload own photo"
  on storage.objects for insert
  with check (
    bucket_id = 'clinician-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "clinician can update own photo" on storage.objects;
create policy "clinician can update own photo"
  on storage.objects for update
  using (
    bucket_id = 'clinician-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "clinician can delete own photo" on storage.objects;
create policy "clinician can delete own photo"
  on storage.objects for delete
  using (
    bucket_id = 'clinician-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
