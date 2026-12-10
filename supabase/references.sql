-- Run in the Supabase SQL Editor as a project administrator.
begin;

insert into storage.buckets (id, name, public)
values ('pts-references', 'pts-references', false)
on conflict (id) do nothing;

do $$
begin
  if not exists (
    select 1 from storage.buckets where id = 'pts-references' and public = false
  ) then
    raise exception 'The pts-references bucket must be private. Review the existing bucket before continuing.';
  end if;
end $$;

drop policy if exists "PTS references read own files" on storage.objects;
create policy "PTS references read own files"
on storage.objects for select to authenticated
using (
  bucket_id = 'pts-references'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists "PTS references upload own files" on storage.objects;
create policy "PTS references upload own files"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'pts-references'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists "PTS references delete own files" on storage.objects;
create policy "PTS references delete own files"
on storage.objects for delete to authenticated
using (
  bucket_id = 'pts-references'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists "PTS references update own folder assignments" on storage.objects;
create policy "PTS references update own folder assignments"
on storage.objects for update to authenticated
using (
  bucket_id = 'pts-references'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
  and (storage.foldername(name))[2] = '_pts_reference_folders'
  and (storage.filename(name)) like 'd.%'
)
with check (
  bucket_id = 'pts-references'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
  and (storage.foldername(name))[2] = '_pts_reference_folders'
  and (storage.filename(name)) like 'd.%'
);

drop policy if exists "PTS references enforce account isolation" on storage.objects;
create policy "PTS references enforce account isolation"
on storage.objects as restrictive for all to public
using (
  bucket_id <> 'pts-references'
  or (storage.foldername(name))[1] = (select auth.uid()::text)
)
with check (
  bucket_id <> 'pts-references'
  or (storage.foldername(name))[1] = (select auth.uid()::text)
);

commit;
