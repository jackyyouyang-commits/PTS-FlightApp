-- Run in the Supabase SQL Editor as a project administrator before deploying
-- the app version that stores flight PDFs and pasted images in Storage.
begin;

insert into storage.buckets (id, name, public, allowed_mime_types)
values (
  'pts-flight-attachments',
  'pts-flight-attachments',
  false,
  array['application/pdf', 'image/png', 'image/jpeg', 'image/webp']::text[]
)
on conflict (id) do update
set name = excluded.name,
    public = false,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "PTS flight attachments read own files" on storage.objects;
create policy "PTS flight attachments read own files"
on storage.objects for select to authenticated
using (
  bucket_id = 'pts-flight-attachments'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists "PTS flight attachments upload own files" on storage.objects;
create policy "PTS flight attachments upload own files"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'pts-flight-attachments'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists "PTS flight attachments update own files" on storage.objects;
create policy "PTS flight attachments update own files"
on storage.objects for update to authenticated
using (
  bucket_id = 'pts-flight-attachments'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
)
with check (
  bucket_id = 'pts-flight-attachments'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists "PTS flight attachments delete own files" on storage.objects;
create policy "PTS flight attachments delete own files"
on storage.objects for delete to authenticated
using (
  bucket_id = 'pts-flight-attachments'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists "PTS flight attachments enforce account isolation" on storage.objects;
create policy "PTS flight attachments enforce account isolation"
on storage.objects as restrictive for all to public
using (
  bucket_id <> 'pts-flight-attachments'
  or (storage.foldername(name))[1] = (select auth.uid()::text)
)
with check (
  bucket_id <> 'pts-flight-attachments'
  or (storage.foldername(name))[1] = (select auth.uid()::text)
);

commit;
