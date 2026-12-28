-- MORROW GROUP FEATURES V2
-- Run once in Supabase SQL Editor. Safe to re-run.
begin;
create extension if not exists pgcrypto;
create schema if not exists private;

alter table public.chat_rooms add column if not exists avatar_url text;
alter table public.chat_rooms add column if not exists owner_id uuid references public.profiles(id) on delete set null;
alter table public.chat_rooms add column if not exists invite_code text;
alter table public.chat_rooms add column if not exists room_type text not null default 'community';
update public.chat_rooms r set owner_id=gm.user_id
from public.group_members gm where gm.room_id=r.id and gm.role='owner' and r.owner_id is null;
alter table public.messages add column if not exists is_pinned boolean not null default false;
alter table public.messages add column if not exists pinned_at timestamptz;
alter table public.messages add column if not exists pinned_by uuid references public.profiles(id) on delete set null;

-- Prevent ordinary members from changing pin metadata directly. Authors may only edit message text.
revoke update on public.messages from authenticated;
grant update(body,edited_at) on public.messages to authenticated;

create table if not exists public.group_bans(
 room_id uuid not null references public.chat_rooms(id) on delete cascade,
 user_id uuid not null references public.profiles(id) on delete cascade,
 banned_by uuid not null references public.profiles(id),
 created_at timestamptz not null default now(),
 primary key(room_id,user_id)
);
alter table public.group_bans enable row level security;
create or replace function public.morrow_is_group_owner(p_room_id uuid)
returns boolean language sql stable security definer set search_path=public as $$
 select exists(select 1 from public.chat_rooms r where r.id=p_room_id and r.owner_id=auth.uid() and r.room_type='private');
$$;
revoke all on function public.morrow_is_group_owner(uuid) from public,anon;
grant execute on function public.morrow_is_group_owner(uuid) to authenticated;
drop policy if exists "group owner reads group bans" on public.group_bans;
create policy "group owner reads group bans" on public.group_bans for select to authenticated
using(public.morrow_is_group_owner(room_id));
grant select on public.group_bans to authenticated;

drop policy if exists "group members can see own memberships" on public.group_members;
create policy "group members can see own memberships" on public.group_members for select to authenticated
using(user_id=auth.uid() or public.morrow_is_group_owner(room_id));
grant select on public.group_members to authenticated;

-- Invite codes are seven uppercase alphanumeric characters; the owner alone can retrieve them.
create or replace function private.morrow_new_group_code() returns text
language plpgsql volatile security definer set search_path=public,private as $$
declare alphabet text:='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; result text; i integer; attempts integer:=0; seed bytea;
begin
 loop
  result:='';
  seed:=decode(md5(gen_random_uuid()::text),'hex');
  for i in 0..6 loop result:=result||substr(alphabet,(get_byte(seed,i)%32)+1,1); end loop;
  perform pg_advisory_xact_lock(hashtext(result)::bigint);
  if not exists(select 1 from public.chat_rooms where invite_code=result) then return result; end if;
  attempts:=attempts+1;
  if attempts>30 then raise exception 'Could not allocate a unique group code'; end if;
 end loop;
end; $$;
revoke all on function private.morrow_new_group_code() from public,anon,authenticated;
create unique index if not exists chat_rooms_invite_code_unique on public.chat_rooms(invite_code) where invite_code is not null;
update public.chat_rooms set invite_code=private.morrow_new_group_code() where room_type='private';

create or replace function public.morrow_create_private_group(p_name text,p_description text default '')
returns table(room_id uuid,invite_code text)
language plpgsql security definer set search_path=public,private as $$
declare rid uuid; code text;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 if exists(select 1 from public.profiles where id=auth.uid() and is_banned) then raise exception 'Account suspended'; end if;
 if length(trim(coalesce(p_name,''))) not between 2 and 48 then raise exception 'Group name must be 2-48 characters'; end if;
 code:=private.morrow_new_group_code();
 insert into public.chat_rooms(name,slug,description,is_public,owner_id,invite_code,room_type)
 values(trim(p_name),'private-'||replace(gen_random_uuid()::text,'-',''),left(coalesce(p_description,''),180),false,auth.uid(),code,'private')
 returning id into rid;
 insert into public.group_members(room_id,user_id,role) values(rid,auth.uid(),'owner');
 return query select rid,code;
end; $$;
grant execute on function public.morrow_create_private_group(text,text) to authenticated;

create or replace function public.morrow_join_private_group(p_code text)
returns uuid language plpgsql security definer set search_path=public as $$
declare rid uuid; uid uuid:=auth.uid();
begin
 if uid is null then raise exception 'Authentication required'; end if;
 if exists(select 1 from public.profiles where id=uid and is_banned) then raise exception 'Account suspended'; end if;
 if length(trim(coalesce(p_code,'')))<>7 or upper(trim(p_code)) !~ '^[A-HJ-NP-Z2-9]{7}$' then raise exception 'Invalid invite code'; end if;
 select id into rid from public.chat_rooms where invite_code=upper(trim(p_code)) and room_type='private';
 if rid is null then raise exception 'Invalid invite code'; end if;
 if exists(select 1 from public.group_bans where room_id=rid and user_id=uid) then raise exception 'You are banned from this group'; end if;
 insert into public.group_members(room_id,user_id) values(rid,uid) on conflict do nothing;
 return rid;
end; $$;
grant execute on function public.morrow_join_private_group(text) to authenticated;

create or replace function public.morrow_group_get_invite_code(p_room_id uuid)
returns text language plpgsql stable security definer set search_path=public as $$
declare code text;
begin
 if auth.uid() is null or not exists(select 1 from public.chat_rooms where id=p_room_id and owner_id=auth.uid() and room_type='private') then raise exception 'Only the group owner can view the invite code'; end if;
 select invite_code into code from public.chat_rooms where id=p_room_id;
 return code;
end; $$;
grant execute on function public.morrow_group_get_invite_code(uuid) to authenticated;

create or replace function public.morrow_group_reset_invite_code(p_room_id uuid)
returns text language plpgsql security definer set search_path=public,private as $$
declare code text;
begin
 if auth.uid() is null or not exists(select 1 from public.chat_rooms where id=p_room_id and owner_id=auth.uid() and room_type='private') then raise exception 'Only the group owner can reset the invite code'; end if;
 code:=private.morrow_new_group_code();
 update public.chat_rooms set invite_code=code where id=p_room_id;
 return code;
end; $$;
grant execute on function public.morrow_group_reset_invite_code(uuid) to authenticated;

create or replace function public.morrow_group_update_profile(p_room_id uuid,p_name text,p_description text,p_avatar_url text)
returns void language plpgsql security definer set search_path=public as $$
begin
 if auth.uid() is null or not exists(select 1 from public.chat_rooms where id=p_room_id and owner_id=auth.uid() and room_type='private') then raise exception 'Only the group owner can edit this group'; end if;
 if length(trim(coalesce(p_name,''))) not between 2 and 48 then raise exception 'Group name must be 2-48 characters'; end if;
 if length(coalesce(p_description,''))>180 then raise exception 'Group bio is too long'; end if;
 if p_avatar_url is not null and length(p_avatar_url)>1200 then raise exception 'Invalid group photo URL'; end if;
 update public.chat_rooms set name=trim(p_name),description=coalesce(p_description,''),avatar_url=p_avatar_url where id=p_room_id;
end; $$;
grant execute on function public.morrow_group_update_profile(uuid,text,text,text) to authenticated;

create or replace function public.morrow_group_set_member_ban(p_room_id uuid,p_target_user uuid,p_banned boolean)
returns void language plpgsql security definer set search_path=public as $$
begin
 if auth.uid() is null or not exists(select 1 from public.chat_rooms where id=p_room_id and owner_id=auth.uid() and room_type='private') then raise exception 'Only the group owner can manage members'; end if;
 if p_target_user=auth.uid() then raise exception 'You cannot ban yourself'; end if;
 if exists(select 1 from public.group_members where room_id=p_room_id and user_id=p_target_user and role='owner') then raise exception 'The group owner cannot be banned'; end if;
 if p_banned then
  if not exists(select 1 from public.group_members where room_id=p_room_id and user_id=p_target_user) then raise exception 'Member not found in this group'; end if;
  insert into public.group_bans(room_id,user_id,banned_by) values(p_room_id,p_target_user,auth.uid()) on conflict(room_id,user_id) do update set banned_by=excluded.banned_by,created_at=now();
  delete from public.group_members where room_id=p_room_id and user_id=p_target_user;
 else
  delete from public.group_bans where room_id=p_room_id and user_id=p_target_user;
 end if;
end; $$;
grant execute on function public.morrow_group_set_member_ban(uuid,uuid,boolean) to authenticated;

create table if not exists public.group_moderation_settings(
 room_id uuid primary key references public.chat_rooms(id) on delete cascade,
 enabled boolean not null default false,
 updated_by uuid references public.profiles(id),
 updated_at timestamptz not null default now()
);
alter table public.group_moderation_settings enable row level security;
drop policy if exists "group owner reads moderation setting" on public.group_moderation_settings;
create policy "group owner reads moderation setting" on public.group_moderation_settings for select to authenticated
using(public.morrow_is_group_owner(room_id));
grant select on public.group_moderation_settings to authenticated;

create or replace function public.morrow_group_set_sentinel(p_room_id uuid,p_enabled boolean)
returns void language plpgsql security definer set search_path=public as $$
declare sentinel_id uuid;
begin
 if auth.uid() is null or not exists(select 1 from public.chat_rooms where id=p_room_id and owner_id=auth.uid() and room_type='private') then raise exception 'Only the group owner can manage Morrow Sentinel'; end if;
 select id into sentinel_id from public.profiles where username='MorrowSentinel' and is_moderator=true limit 1;
 if sentinel_id is null then raise exception 'Morrow Sentinel is not installed yet'; end if;
 insert into public.group_moderation_settings(room_id,enabled,updated_by,updated_at)
 values(p_room_id,p_enabled,auth.uid(),now())
 on conflict(room_id) do update set enabled=excluded.enabled,updated_by=excluded.updated_by,updated_at=now();
 if p_enabled then
  insert into public.group_members(room_id,user_id,role) values(p_room_id,sentinel_id,'member') on conflict do nothing;
 else
  delete from public.group_members where room_id=p_room_id and user_id=sentinel_id and role<>'owner';
 end if;
end; $$;
grant execute on function public.morrow_group_set_sentinel(uuid,boolean) to authenticated;

create or replace function public.morrow_set_message_pin(p_message_id uuid,p_pinned boolean)
returns void language plpgsql security definer set search_path=public as $$
declare r public.chat_rooms%rowtype;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 select c.* into r from public.chat_rooms c join public.messages m on m.room_id=c.id where m.id=p_message_id;
 if not found then raise exception 'Message not found'; end if;
 if r.slug='general' then
  if not exists(select 1 from public.profiles where id=auth.uid() and role='admin') then raise exception 'Only Morrow can pin General messages'; end if;
 elsif r.room_type='private' then
  if r.owner_id is distinct from auth.uid() then raise exception 'Only the group owner can pin messages'; end if;
 else
  raise exception 'Pinning is not enabled for this room';
 end if;
 update public.messages set is_pinned=p_pinned,pinned_at=case when p_pinned then now() else null end,pinned_by=case when p_pinned then auth.uid() else null end where id=p_message_id;
end; $$;
grant execute on function public.morrow_set_message_pin(uuid,boolean) to authenticated;

-- Prevent members from reading invite_code directly. The owner-only RPCs above are the only read path.
revoke select on public.chat_rooms from authenticated;
grant select(id,name,slug,description,is_public,created_at,owner_id,room_type,avatar_url) on public.chat_rooms to authenticated;

-- Group avatar storage, owner-only uploads.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('group-avatars','group-avatars',true,5242880,array['image/png','image/jpeg','image/webp','image/gif'])
on conflict(id) do update set public=true,file_size_limit=5242880,allowed_mime_types=array['image/png','image/jpeg','image/webp','image/gif'];
drop policy if exists "Morrow group avatar upload by owner" on storage.objects;
create policy "Morrow group avatar upload by owner" on storage.objects for insert to authenticated
with check(bucket_id='group-avatars' and public.morrow_is_group_owner(((storage.foldername(name))[1])::uuid));
drop policy if exists "Morrow group avatar update by owner" on storage.objects;
create policy "Morrow group avatar update by owner" on storage.objects for update to authenticated
using(bucket_id='group-avatars' and public.morrow_is_group_owner(((storage.foldername(name))[1])::uuid))
with check(bucket_id='group-avatars' and public.morrow_is_group_owner(((storage.foldername(name))[1])::uuid));
drop policy if exists "Morrow group avatar delete by owner" on storage.objects;
create policy "Morrow group avatar delete by owner" on storage.objects for delete to authenticated
using(bucket_id='group-avatars' and public.morrow_is_group_owner(((storage.foldername(name))[1])::uuid));

commit;
