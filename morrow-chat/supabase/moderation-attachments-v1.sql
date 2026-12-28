-- MORROW CHAT UPDATE: moderation, blocks and 5 MB image attachments
-- Run once in Supabase SQL Editor. Existing accounts, chats and groups are preserved.

alter table public.profiles add column if not exists is_banned boolean not null default false;
alter table public.profiles add column if not exists ban_reason text not null default '';
alter table public.profiles add column if not exists banned_at timestamptz;

create table if not exists public.user_blocks(
 blocker_id uuid not null references public.profiles(id) on delete cascade,
 blocked_id uuid not null references public.profiles(id) on delete cascade,
 created_at timestamptz not null default now(),
 primary key(blocker_id,blocked_id),
 constraint user_blocks_no_self check(blocker_id<>blocked_id)
);
alter table public.user_blocks enable row level security;
drop policy if exists "users read own blocks" on public.user_blocks;
create policy "users read own blocks" on public.user_blocks for select to authenticated using(blocker_id=auth.uid());
drop policy if exists "users add own blocks" on public.user_blocks;
create policy "users add own blocks" on public.user_blocks for insert to authenticated with check(blocker_id=auth.uid() and blocked_id<>auth.uid());
drop policy if exists "users remove own blocks" on public.user_blocks;
create policy "users remove own blocks" on public.user_blocks for delete to authenticated using(blocker_id=auth.uid());
grant select,insert,delete on public.user_blocks to authenticated;

alter table public.messages add column if not exists attachment_url text;
alter table public.messages add column if not exists attachment_name text;
alter table public.messages add column if not exists attachment_type text;
alter table public.messages add column if not exists attachment_size bigint;
alter table public.dm_messages add column if not exists attachment_url text;
alter table public.dm_messages add column if not exists attachment_name text;
alter table public.dm_messages add column if not exists attachment_type text;
alter table public.dm_messages add column if not exists attachment_size bigint;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('chat-attachments','chat-attachments',true,5242880,array['image/png','image/jpeg','image/webp','image/gif'])
on conflict(id) do update set public=true,file_size_limit=5242880,allowed_mime_types=array['image/png','image/jpeg','image/webp','image/gif'];
drop policy if exists "Morrow chat images upload own" on storage.objects;
create policy "Morrow chat images upload own" on storage.objects for insert to authenticated
with check(bucket_id='chat-attachments' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "Morrow chat images update own" on storage.objects;
create policy "Morrow chat images update own" on storage.objects for update to authenticated
using(bucket_id='chat-attachments' and (storage.foldername(name))[1]=auth.uid()::text)
with check(bucket_id='chat-attachments' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "Morrow chat images delete own" on storage.objects;
create policy "Morrow chat images delete own" on storage.objects for delete to authenticated
using(bucket_id='chat-attachments' and (storage.foldername(name))[1]=auth.uid()::text);

create or replace function public.morrow_admin_set_ban(p_target_user uuid,p_banned boolean,p_reason text default '')
returns void language plpgsql security definer set search_path=public as $$
begin
 if auth.uid() is null or not exists(select 1 from public.profiles where id=auth.uid() and role='admin') then raise exception 'Not authorized'; end if;
 if p_target_user=auth.uid() then raise exception 'You cannot ban yourself'; end if;
 update public.profiles set is_banned=p_banned,ban_reason=case when p_banned then left(coalesce(p_reason,''),240) else '' end,banned_at=case when p_banned then now() else null end
 where id=p_target_user;
 if not found then raise exception 'Member not found'; end if;
 insert into public.moderation_actions(actor_id,target_user,action) values(auth.uid(),p_target_user,case when p_banned then 'ban' else 'unban' end);
end; $$;
grant execute on function public.morrow_admin_set_ban(uuid,boolean,text) to authenticated;

-- Replace earlier permissive policies so blocks and bans are enforced by the database.
drop policy if exists "members read messages" on public.messages;
drop policy if exists "members send as themselves" on public.messages;
create policy "Morrow members read visible messages" on public.messages for select to authenticated using(
 (not exists(select 1 from public.user_blocks b where b.blocker_id=auth.uid() and b.blocked_id=messages.user_id))
 and (exists(select 1 from public.chat_rooms r where r.id=messages.room_id and r.is_public=true)
      or exists(select 1 from public.group_members gm where gm.room_id=messages.room_id and gm.user_id=auth.uid()))
);
create policy "Morrow members send allowed messages" on public.messages for insert to authenticated with check(
 user_id=auth.uid() and deleted_at is null
 and exists(select 1 from public.profiles p where p.id=auth.uid() and not p.is_banned)
 and (exists(select 1 from public.chat_rooms r where r.id=messages.room_id and r.is_public=true)
      or exists(select 1 from public.group_members gm where gm.room_id=messages.room_id and gm.user_id=auth.uid()))
);

drop policy if exists "participants read dm conversations" on public.dm_conversations;
drop policy if exists "participants create dm conversations" on public.dm_conversations;
create policy "Morrow participants read unblocked dms" on public.dm_conversations for select to authenticated using(
 auth.uid() in (user_a,user_b)
 and not exists(select 1 from public.user_blocks b where (b.blocker_id=user_a and b.blocked_id=user_b) or (b.blocker_id=user_b and b.blocked_id=user_a))
);
create policy "Morrow participants create unblocked dms" on public.dm_conversations for insert to authenticated with check(
 auth.uid() in (user_a,user_b)
 and exists(select 1 from public.profiles p where p.id=auth.uid() and not p.is_banned)
 and not exists(select 1 from public.user_blocks b where (b.blocker_id=user_a and b.blocked_id=user_b) or (b.blocker_id=user_b and b.blocked_id=user_a))
);
drop policy if exists "participants read dm messages" on public.dm_messages;
drop policy if exists "participants send dm messages" on public.dm_messages;
create policy "Morrow participants read dm messages" on public.dm_messages for select to authenticated using(
 exists(select 1 from public.dm_conversations c where c.id=conversation_id and auth.uid() in (c.user_a,c.user_b))
 and not exists(select 1 from public.user_blocks b join public.dm_conversations c on c.id=dm_messages.conversation_id
 where (b.blocker_id=c.user_a and b.blocked_id=c.user_b) or (b.blocker_id=c.user_b and b.blocked_id=c.user_a))
);
create policy "Morrow participants send dm messages" on public.dm_messages for insert to authenticated with check(
 sender_id=auth.uid()
 and exists(select 1 from public.profiles p where p.id=auth.uid() and not p.is_banned)
 and exists(select 1 from public.dm_conversations c where c.id=conversation_id and auth.uid() in (c.user_a,c.user_b))
 and not exists(select 1 from public.user_blocks b join public.dm_conversations c on c.id=dm_messages.conversation_id
 where (b.blocker_id=c.user_a and b.blocked_id=c.user_b) or (b.blocker_id=c.user_b and b.blocked_id=c.user_a))
);

-- Ensure private-group support is present even on installations that skipped the earlier social migration.
alter table public.chat_rooms add column if not exists owner_id uuid references public.profiles(id) on delete set null;
alter table public.chat_rooms add column if not exists invite_code text unique;
alter table public.chat_rooms add column if not exists room_type text not null default 'community';
create table if not exists public.group_members(
 room_id uuid not null references public.chat_rooms(id) on delete cascade,
 user_id uuid not null references public.profiles(id) on delete cascade,
 joined_at timestamptz not null default now(),
 role text not null default 'member' check(role in ('owner','member')),
 primary key(room_id,user_id)
);
alter table public.group_members enable row level security;
drop policy if exists "group members can see own memberships" on public.group_members;
create policy "group members can see own memberships" on public.group_members for select to authenticated using(user_id=auth.uid());
grant select on public.group_members to authenticated;
drop policy if exists "members read rooms" on public.chat_rooms;
create policy "Morrow members read rooms" on public.chat_rooms for select to authenticated using(
 is_public=true or exists(select 1 from public.group_members gm where gm.room_id=chat_rooms.id and gm.user_id=auth.uid())
);
create or replace function public.morrow_create_private_group(p_name text,p_description text default '')
returns table(room_id uuid,invite_code text) language plpgsql security definer set search_path=public as $$
declare rid uuid; code text;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 if exists(select 1 from public.profiles where id=auth.uid() and is_banned) then raise exception 'Account suspended'; end if;
 if length(trim(p_name)) not between 2 and 48 then raise exception 'Group name must be 2–48 characters'; end if;
 code:=upper(encode(gen_random_bytes(6),'hex'));
 insert into public.chat_rooms(name,slug,description,is_public,owner_id,invite_code,room_type)
 values(trim(p_name),'private-'||replace(gen_random_uuid()::text,'-',''),left(coalesce(p_description,''),180),false,auth.uid(),code,'private')
 returning id into rid;
 insert into public.group_members(room_id,user_id,role) values(rid,auth.uid(),'owner');
 return query select rid,code;
end; $$;
create or replace function public.morrow_join_private_group(p_code text)
returns uuid language plpgsql security definer set search_path=public as $$
declare rid uuid;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 if exists(select 1 from public.profiles where id=auth.uid() and is_banned) then raise exception 'Account suspended'; end if;
 select id into rid from public.chat_rooms where invite_code=upper(trim(p_code)) and room_type='private';
 if rid is null then raise exception 'Invalid invite code'; end if;
 insert into public.group_members(room_id,user_id) values(rid,auth.uid()) on conflict do nothing;
 return rid;
end; $$;
grant execute on function public.morrow_create_private_group(text,text) to authenticated;
grant execute on function public.morrow_join_private_group(text) to authenticated;
