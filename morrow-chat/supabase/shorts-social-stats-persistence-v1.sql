-- Keep public Shorts social totals stable when synthetic/AI accounts or videos are removed.
-- Existing live likes/follows continue to be counted normally; deleted activity is transferred
-- into durable per-profile adjustments before cascading deletes remove the source rows.

create table if not exists public.shorts_profile_counter_adjustments (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  likes_delta bigint not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.shorts_profile_counter_adjustments enable row level security;
drop policy if exists "shorts profile counters readable" on public.shorts_profile_counter_adjustments;
create policy "shorts profile counters readable" on public.shorts_profile_counter_adjustments
  for select to authenticated using (true);
grant select on public.shorts_profile_counter_adjustments to authenticated;

-- New accounts show social totals by default. Existing explicit privacy choices are preserved.
alter table public.profiles alter column hide_followers set default false;
alter table public.profiles alter column hide_following set default false;
update public.profiles set hide_followers=false where hide_followers is null;
update public.profiles set hide_following=false where hide_following is null;

create or replace function public.morrow_preserve_short_likes_before_video_delete()
returns trigger language plpgsql security definer set search_path=public as $$
declare
  actual_likes bigint := 0;
  adjusted_likes bigint := 0;
begin
  select count(*) into actual_likes from public.shorts_likes where video_id=old.id;
  select coalesce((select likes_delta from public.shorts_counter_adjustments where video_id=old.id),0)
    into adjusted_likes;
  insert into public.shorts_profile_counter_adjustments(user_id,likes_delta,updated_at)
    values(old.user_id,greatest(0,actual_likes+adjusted_likes),now())
  on conflict(user_id) do update
    set likes_delta=public.shorts_profile_counter_adjustments.likes_delta
                    + greatest(0,actual_likes+adjusted_likes),
        updated_at=now();
  return old;
end;
$$;
drop trigger if exists morrow_preserve_short_likes_before_video_delete on public.shorts_videos;
create trigger morrow_preserve_short_likes_before_video_delete
before delete on public.shorts_videos
for each row execute function public.morrow_preserve_short_likes_before_video_delete();

create or replace function public.morrow_preserve_social_totals_before_profile_delete()
returns trigger language plpgsql security definer set search_path=public as $$
declare
  item record;
begin
  -- Preserve follows made by the account being removed.
  for item in
    select following_id,count(*)::bigint as amount
    from public.shorts_follows
    where follower_id=old.id
    group by following_id
  loop
    insert into public.shorts_follow_counter_adjustments(user_id,followers_delta,updated_at)
      values(item.following_id,item.amount,now())
    on conflict(user_id) do update
      set followers_delta=public.shorts_follow_counter_adjustments.followers_delta+item.amount,
          updated_at=now();
  end loop;

  -- Preserve likes made by the account being removed on other creators' videos.
  for item in
    select v.user_id as creator_id,count(*)::bigint as amount
    from public.shorts_likes l
    join public.shorts_videos v on v.id=l.video_id
    where l.user_id=old.id
    group by v.user_id
  loop
    insert into public.shorts_profile_counter_adjustments(user_id,likes_delta,updated_at)
      values(item.creator_id,item.amount,now())
    on conflict(user_id) do update
      set likes_delta=public.shorts_profile_counter_adjustments.likes_delta+item.amount,
          updated_at=now();
  end loop;
  return old;
end;
$$;
drop trigger if exists morrow_preserve_social_totals_before_profile_delete on public.profiles;
create trigger morrow_preserve_social_totals_before_profile_delete
before delete on public.profiles
for each row execute function public.morrow_preserve_social_totals_before_profile_delete();
