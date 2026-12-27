-- MORROW PROFILE + BADGE FIX V2
-- Run once in Supabase SQL Editor.

-- Allow members to update only their own public username, avatar and bio.
revoke update on public.profiles from authenticated;
grant update(username,avatar_url,bio) on public.profiles to authenticated;

-- Separate, explicit RPC for badge management to avoid the legacy parameter ambiguity.
create or replace function public.morrow_admin_set_badges(
 p_target_user uuid,
 p_verified boolean,
 p_vip_days integer
) returns void
language plpgsql
security definer
set search_path=public
as $function$
begin
 if auth.uid() is null or not exists(
  select 1 from public.profiles where id=auth.uid() and role='admin'
 ) then
  raise exception 'Not authorized';
 end if;
 if p_target_user=auth.uid() then
  raise exception 'You cannot change your own member badges here';
 end if;
 update public.profiles
 set is_verified=p_verified,
     vip_until=case
       when p_vip_days=-1 then vip_until
       when p_vip_days=0 then null
       when p_vip_days>0 then greatest(coalesce(vip_until,now()),now())+make_interval(days=>p_vip_days)
       else vip_until
     end
 where id=p_target_user;
 if not found then raise exception 'Member not found'; end if;
 insert into public.moderation_actions(actor_id,target_user,action)
 values(auth.uid(),p_target_user,'badge_update');
end;
$function$;
grant execute on function public.morrow_admin_set_badges(uuid,boolean,integer) to authenticated;
