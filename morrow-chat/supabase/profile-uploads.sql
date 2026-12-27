-- Morrow profile image uploads
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('profile-avatars','profile-avatars',true,5242880,array['image/png','image/jpeg','image/webp','image/gif'])
on conflict (id) do update set public=true, file_size_limit=5242880, allowed_mime_types=array['image/png','image/jpeg','image/webp','image/gif'];

drop policy if exists "Public can view Morrow avatars" on storage.objects;
create policy "Public can view Morrow avatars" on storage.objects for select using (bucket_id='profile-avatars');

drop policy if exists "Users upload own Morrow avatar" on storage.objects;
create policy "Users upload own Morrow avatar" on storage.objects for insert to authenticated
with check (bucket_id='profile-avatars' and (storage.foldername(name))[1]=auth.uid()::text);

drop policy if exists "Users update own Morrow avatar" on storage.objects;
create policy "Users update own Morrow avatar" on storage.objects for update to authenticated
using (bucket_id='profile-avatars' and (storage.foldername(name))[1]=auth.uid()::text)
with check (bucket_id='profile-avatars' and (storage.foldername(name))[1]=auth.uid()::text);

drop policy if exists "Users delete own Morrow avatar" on storage.objects;
create policy "Users delete own Morrow avatar" on storage.objects for delete to authenticated
using (bucket_id='profile-avatars' and (storage.foldername(name))[1]=auth.uid()::text);
