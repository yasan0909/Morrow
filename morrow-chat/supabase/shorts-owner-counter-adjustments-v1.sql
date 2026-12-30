create table if not exists public.shorts_counter_adjustments (
 video_id uuid primary key references public.shorts_videos(id) on delete cascade,
 likes_delta integer not null default 0,
 views_delta integer not null default 0,
 updated_at timestamptz not null default now()
);
alter table public.shorts_counter_adjustments enable row level security;
drop policy if exists "shorts counter adjustments readable" on public.shorts_counter_adjustments;
create policy "shorts counter adjustments readable" on public.shorts_counter_adjustments for select to authenticated using (true);
create or replace function public.morrow_adjust_short_counters(p_video_id uuid,p_counter text,p_delta integer)
returns jsonb language plpgsql security definer set search_path=public,auth as $$
declare owner_name text; base_count integer; current_delta integer; next_delta integer; likes_total integer; views_total integer;
begin
 select lower(username) into owner_name from public.profiles where id=auth.uid();
 if owner_name is distinct from 'morrow' then raise exception 'Only the Morrow owner can adjust public counters.'; end if;
 if p_counter not in ('likes','views') or p_delta not in (-1,1) then raise exception 'Invalid counter adjustment.'; end if;
 if not exists(select 1 from public.shorts_videos where id=p_video_id) then raise exception 'Short not found.'; end if;
 insert into public.shorts_counter_adjustments(video_id) values(p_video_id) on conflict(video_id) do nothing;
 if p_counter='likes' then
  select count(*) into base_count from public.shorts_likes where video_id=p_video_id;
  select likes_delta into current_delta from public.shorts_counter_adjustments where video_id=p_video_id for update;
  next_delta:=greatest(-base_count,current_delta+p_delta);
  update public.shorts_counter_adjustments set likes_delta=next_delta,updated_at=now() where video_id=p_video_id;
 else
  select count(*) into base_count from public.shorts_views where video_id=p_video_id;
  select views_delta into current_delta from public.shorts_counter_adjustments where video_id=p_video_id for update;
  next_delta:=greatest(-base_count,current_delta+p_delta);
  update public.shorts_counter_adjustments set views_delta=next_delta,updated_at=now() where video_id=p_video_id;
 end if;
 select count(*) into likes_total from public.shorts_likes where video_id=p_video_id;
 select count(*) into views_total from public.shorts_views where video_id=p_video_id;
 select likes_total+likes_delta,views_total+views_delta into likes_total,views_total from public.shorts_counter_adjustments where video_id=p_video_id;
 return jsonb_build_object('likes_count',greatest(0,likes_total),'views_count',greatest(0,views_total));
end; $$;
revoke all on function public.morrow_adjust_short_counters(uuid,text,integer) from public;
grant execute on function public.morrow_adjust_short_counters(uuid,text,integer) to authenticated;
grant select on public.shorts_counter_adjustments to authenticated;
