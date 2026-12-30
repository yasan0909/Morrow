create table if not exists public.shorts_follow_counter_adjustments (user_id uuid primary key references public.profiles(id) on delete cascade,followers_delta integer not null default 0,updated_at timestamptz not null default now());
alter table public.shorts_follow_counter_adjustments enable row level security;
drop policy if exists "shorts follower adjustments readable" on public.shorts_follow_counter_adjustments;
create policy "shorts follower adjustments readable" on public.shorts_follow_counter_adjustments for select to authenticated using (true);
grant select on public.shorts_follow_counter_adjustments to authenticated;
create or replace function public.morrow_admin_set_followers_count(p_target_user uuid,p_target_count integer)
returns jsonb language plpgsql security definer set search_path=public,auth as $$
declare owner_name text; base_count integer; next_delta integer;
begin
 select lower(username) into owner_name from public.profiles where id=auth.uid();
 if owner_name is distinct from 'morrow' then raise exception 'Only the Morrow owner can adjust follower totals.'; end if;
 if p_target_user is null or p_target_user=auth.uid() then raise exception 'Choose another member.'; end if;
 if p_target_count is null or p_target_count<0 or p_target_count>1000000000 then raise exception 'Follower total must be between 0 and 1,000,000,000.'; end if;
 if not exists(select 1 from public.profiles where id=p_target_user) then raise exception 'Member not found.'; end if;
 select count(*) into base_count from public.shorts_follows where following_id=p_target_user;
 next_delta:=p_target_count-base_count;
 insert into public.shorts_follow_counter_adjustments(user_id,followers_delta,updated_at) values(p_target_user,next_delta,now())
 on conflict(user_id) do update set followers_delta=excluded.followers_delta,updated_at=now();
 return jsonb_build_object('followers_count',greatest(0,base_count+next_delta));
end; $$;
revoke all on function public.morrow_admin_set_followers_count(uuid,integer) from public;
grant execute on function public.morrow_admin_set_followers_count(uuid,integer) to authenticated;