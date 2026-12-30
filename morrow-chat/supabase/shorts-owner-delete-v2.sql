-- Morrow Shorts owner moderation v2
-- Official @Morrow can remove any Short and its uploaded video.
drop policy if exists "morrow owner delete any short" on public.shorts_videos;
create policy "morrow owner delete any short"
on public.shorts_videos for delete to authenticated
using (exists (select 1 from public.profiles p where p.id=auth.uid() and lower(p.username)='morrow'));

drop policy if exists "morrow owner delete any short file" on storage.objects;
create policy "morrow owner delete any short file"
on storage.objects for delete to authenticated
using (bucket_id='morrow-shorts' and exists (select 1 from public.profiles p where p.id=auth.uid() and lower(p.username)='morrow'));
