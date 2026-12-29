-- Morrow Shorts v1
create extension if not exists pgcrypto;

alter table public.profiles
  add column if not exists hide_followers boolean not null default false,
  add column if not exists hide_following boolean not null default false;

create table if not exists public.shorts_videos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null default '' check (char_length(title) <= 90),
  description text not null default '' check (char_length(description) <= 500),
  hashtags text[] not null default '{}',
  storage_path text not null,
  video_url text not null,
  created_at timestamptz not null default now(),
  constraint shorts_max_five_tags check (cardinality(hashtags) <= 5)
);
create index if not exists shorts_videos_created_idx on public.shorts_videos(created_at desc);
create index if not exists shorts_videos_user_idx on public.shorts_videos(user_id,created_at desc);
create index if not exists shorts_videos_tags_idx on public.shorts_videos using gin(hashtags);

create table if not exists public.shorts_likes (
  video_id uuid not null references public.shorts_videos(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(video_id,user_id)
);
create table if not exists public.shorts_comments (
  id uuid primary key default gen_random_uuid(),
  video_id uuid not null references public.shorts_videos(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check(char_length(body) between 1 and 500),
  created_at timestamptz not null default now()
);
create index if not exists shorts_comments_video_idx on public.shorts_comments(video_id,created_at);
create table if not exists public.shorts_follows (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  following_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(follower_id,following_id),
  constraint shorts_no_self_follow check(follower_id <> following_id)
);
create index if not exists shorts_follows_following_idx on public.shorts_follows(following_id);
create table if not exists public.shorts_views (
  video_id uuid not null references public.shorts_videos(id) on delete cascade,
  viewer_id uuid not null references public.profiles(id) on delete cascade,
  viewed_at timestamptz not null default now(),
  primary key(video_id,viewer_id)
);

alter table public.shorts_videos enable row level security;
alter table public.shorts_likes enable row level security;
alter table public.shorts_comments enable row level security;
alter table public.shorts_follows enable row level security;
alter table public.shorts_views enable row level security;

drop policy if exists "shorts videos visible to members" on public.shorts_videos;
create policy "shorts videos visible to members" on public.shorts_videos for select to authenticated using(true);
drop policy if exists "members create own shorts" on public.shorts_videos;
create policy "members create own shorts" on public.shorts_videos for insert to authenticated with check(user_id=auth.uid());
drop policy if exists "members edit own shorts" on public.shorts_videos;
create policy "members edit own shorts" on public.shorts_videos for update to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
drop policy if exists "members delete own shorts" on public.shorts_videos;
create policy "members delete own shorts" on public.shorts_videos for delete to authenticated using(user_id=auth.uid());

drop policy if exists "shorts likes visible" on public.shorts_likes;
create policy "shorts likes visible" on public.shorts_likes for select to authenticated using(true);
drop policy if exists "members like shorts" on public.shorts_likes;
create policy "members like shorts" on public.shorts_likes for insert to authenticated with check(user_id=auth.uid());
drop policy if exists "members unlike shorts" on public.shorts_likes;
create policy "members unlike shorts" on public.shorts_likes for delete to authenticated using(user_id=auth.uid());

drop policy if exists "shorts comments visible" on public.shorts_comments;
create policy "shorts comments visible" on public.shorts_comments for select to authenticated using(true);
drop policy if exists "members comment on shorts" on public.shorts_comments;
create policy "members comment on shorts" on public.shorts_comments for insert to authenticated with check(user_id=auth.uid());
drop policy if exists "members delete own shorts comments" on public.shorts_comments;
create policy "members delete own shorts comments" on public.shorts_comments for delete to authenticated using(user_id=auth.uid());

drop policy if exists "shorts follows visible" on public.shorts_follows;
create policy "shorts follows visible" on public.shorts_follows for select to authenticated using(true);
drop policy if exists "members follow" on public.shorts_follows;
create policy "members follow" on public.shorts_follows for insert to authenticated with check(follower_id=auth.uid());
drop policy if exists "members unfollow" on public.shorts_follows;
create policy "members unfollow" on public.shorts_follows for delete to authenticated using(follower_id=auth.uid());

drop policy if exists "shorts views visible" on public.shorts_views;
create policy "shorts views visible" on public.shorts_views for select to authenticated using(true);
revoke all on public.shorts_views from authenticated;
grant select on public.shorts_views to authenticated;
grant select,insert,update,delete on public.shorts_videos to authenticated;
grant select,insert,delete on public.shorts_likes to authenticated;
grant select,insert,delete on public.shorts_comments to authenticated;
grant select,insert,delete on public.shorts_follows to authenticated;

create or replace function public.morrow_shorts_record_view(p_video_id uuid)
returns boolean language plpgsql security definer set search_path=public as $$
begin
  if auth.uid() is null then raise exception 'Sign in required'; end if;
  insert into public.shorts_views(video_id,viewer_id)
  values(p_video_id,auth.uid()) on conflict do nothing;
  return found;
end; $$;
grant execute on function public.morrow_shorts_record_view(uuid) to authenticated;

-- Publicly playable video objects; uploads/deletes remain owner-scoped by storage path.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('morrow-shorts','morrow-shorts',true,15728640,
  array['video/mp4','video/webm','video/quicktime','video/x-m4v'])
on conflict(id) do update set public=true,file_size_limit=15728640,
  allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists "shorts videos are publicly readable" on storage.objects;
create policy "shorts videos are publicly readable" on storage.objects for select to public using(bucket_id='morrow-shorts');
drop policy if exists "members upload own shorts" on storage.objects;
create policy "members upload own shorts" on storage.objects for insert to authenticated
  with check(bucket_id='morrow-shorts' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "members delete own shorts files" on storage.objects;
create policy "members delete own shorts files" on storage.objects for delete to authenticated
  using(bucket_id='morrow-shorts' and (storage.foldername(name))[1]=auth.uid()::text);

do $$ begin
 if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='shorts_videos') then alter publication supabase_realtime add table public.shorts_videos; end if;
 if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='shorts_likes') then alter publication supabase_realtime add table public.shorts_likes; end if;
 if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='shorts_comments') then alter publication supabase_realtime add table public.shorts_comments; end if;
end $$;

-- Allow members to change only the two Shorts privacy preferences.
grant update(hide_followers,hide_following) on public.profiles to authenticated;
