-- MORROW GROUP INSTALLER
-- Run this single file in Supabase SQL Editor.
-- It installs group permissions first, then enables Sentinel in opted-in groups.
-- Existing Sentinel shared_secret values are preserved by the migration's ON CONFLICT clause.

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


-- MORROW SENTINEL v1
-- Creates the Morrow Sentinel AI moderator, scans existing General messages,
-- and automatically checks new/edited General messages.
-- Before running: replace __SET_SENTINEL_SHARED_SECRET__ with the same secret
-- configured on the Cloudflare Worker as SENTINEL_SHARED_SECRET.

begin;

create extension if not exists pgcrypto;
create extension if not exists pg_net with schema extensions;

alter table public.profiles add column if not exists display_name text;
alter table public.profiles add column if not exists is_ai boolean not null default false;
alter table public.profiles add column if not exists is_moderator boolean not null default false;

-- Reuse the existing MorrowSentinel profile.
-- Do not create an auth.users row here: handle_new_user() may try to insert
-- the same username again and violate profiles_username_key.
do $$
declare
  sentinel_id uuid;
begin
  select id into sentinel_id
  from public.profiles
  where lower(username) = lower('MorrowSentinel')
  limit 1;

  if sentinel_id is null then
    raise exception 'MorrowSentinel profile was not found. Create the Sentinel account first, then rerun this migration.';
  end if;

  update public.profiles
  set display_name = 'Morrow Sentinel',
      bio = 'AI COMMUNITY MODERATOR',
      is_ai = true,
      is_moderator = true,
      is_verified = true
  where id = sentinel_id;
end;
$$;

create schema if not exists private;
revoke all on schema private from public,anon,authenticated;

create table if not exists private.morrow_sentinel_config(
 id integer primary key check(id=1),
 sentinel_user_id uuid not null references public.profiles(id),
 shared_secret text not null
);
insert into private.morrow_sentinel_config(id,sentinel_user_id,shared_secret)
select 1,p.id,'__SET_SENTINEL_SHARED_SECRET__'
from public.profiles p where p.username='MorrowSentinel'
on conflict(id) do update
set sentinel_user_id = excluded.sentinel_user_id,
    shared_secret = case
      when excluded.shared_secret <> '__SET_SENTINEL_SHARED_SECRET__'
        then excluded.shared_secret
      else private.morrow_sentinel_config.shared_secret
    end;

create table if not exists private.morrow_sentinel_queue(
 id uuid primary key default gen_random_uuid(),
 message_id uuid not null references public.messages(id) on delete cascade,
 room_id uuid not null references public.chat_rooms(id) on delete cascade,
 user_id uuid not null references public.profiles(id) on delete cascade,
 revision_key text not null,
 body_snapshot text not null default '',
 attachment_url_snapshot text,
 attachment_type_snapshot text,
 status text not null default 'pending' check(status in ('pending','processing','processed','skipped','stale','failed')),
 attempts integer not null default 0,
 last_error text not null default '',
 created_at timestamptz not null default now(),
 processed_at timestamptz,
 unique(message_id,revision_key)
);
create index if not exists morrow_sentinel_queue_pending_idx on private.morrow_sentinel_queue(status,created_at);

create or replace function public.morrow_sentinel_enqueue_message()
returns trigger language plpgsql security definer set search_path=public,private as $$
declare sentinel_id uuid; rev text;
begin
 select sentinel_user_id into sentinel_id from private.morrow_sentinel_config where id=1;
 if new.user_id=sentinel_id or new.deleted_at is not null then return new; end if;
 if not exists(select 1 from public.chat_rooms r where r.id=new.room_id and (r.slug='general' or (r.room_type='private' and exists(select 1 from public.group_moderation_settings s where s.room_id=r.id and s.enabled=true)))) then return new; end if;
 if tg_op='UPDATE' and new.body is not distinct from old.body
    and new.attachment_url is not distinct from old.attachment_url
    and new.attachment_type is not distinct from old.attachment_type then return new; end if;
 rev:=md5(coalesce(new.body,'')||'|'||coalesce(new.attachment_url,'')||'|'||coalesce(new.attachment_type,'')||'|'||coalesce(new.edited_at::text,''));
 insert into private.morrow_sentinel_queue(message_id,room_id,user_id,revision_key,body_snapshot,attachment_url_snapshot,attachment_type_snapshot)
 values(new.id,new.room_id,new.user_id,rev,coalesce(new.body,''),new.attachment_url,new.attachment_type)
 on conflict(message_id,revision_key) do nothing;
 return new;
end; $$;

drop trigger if exists morrow_sentinel_message_enqueue on public.messages;
create trigger morrow_sentinel_message_enqueue
after insert or update of body,attachment_url,attachment_type on public.messages
for each row execute function public.morrow_sentinel_enqueue_message();

-- Initial backfill: every undeleted message currently in General, not just the latest page.
insert into private.morrow_sentinel_queue(message_id,room_id,user_id,revision_key,body_snapshot,attachment_url_snapshot,attachment_type_snapshot)
select m.id,m.room_id,m.user_id,
       md5(coalesce(m.body,'')||'|'||coalesce(m.attachment_url,'')||'|'||coalesce(m.attachment_type,'')||'|'||coalesce(m.edited_at::text,'')),
       coalesce(m.body,''),m.attachment_url,m.attachment_type
from public.messages m join public.chat_rooms r on r.id=m.room_id
join private.morrow_sentinel_config c on c.id=1
where r.slug='general' and m.deleted_at is null and m.user_id<>c.sentinel_user_id
on conflict(message_id,revision_key) do nothing;

create or replace function public.morrow_sentinel_dispatch_queue()
returns trigger language plpgsql security definer set search_path=public,private,net as $$
declare secret text;
begin
 select shared_secret into secret from private.morrow_sentinel_config where id=1;
 if secret is null or secret='__SET_SENTINEL_SHARED_SECRET__' then
   -- Keep messages flowing until the owner sets the shared secret; the queue will be picked up by the scheduled sweep.
   return new;
 end if;
 perform net.http_post(
   url:='https://morrow-sentinel.morrow-chat.workers.dev/moderate',
   headers:=jsonb_build_object('content-type','application/json','x-sentinel-secret',secret),
   body:=jsonb_build_object('queue_id',new.id::text)
 );
 return new;
end; $$;

drop trigger if exists morrow_sentinel_queue_dispatch on private.morrow_sentinel_queue;
create trigger morrow_sentinel_queue_dispatch after insert on private.morrow_sentinel_queue
for each row execute function public.morrow_sentinel_dispatch_queue();

create or replace function public.morrow_sentinel_claim_queue(p_secret text,p_queue_id uuid default null,p_limit integer default 20)
returns jsonb language plpgsql security definer set search_path=public,private as $$
declare result jsonb;
begin
 if not exists(select 1 from private.morrow_sentinel_config where id=1 and shared_secret=p_secret) then raise exception 'Unauthorized'; end if;
 with picked as (
   select id from private.morrow_sentinel_queue
   where status='pending' and (p_queue_id is null or id=p_queue_id)
   order by created_at
   for update skip locked
   limit case when p_queue_id is null then greatest(1,least(coalesce(p_limit,20),50)) else 1 end
 ), claimed as (
   update private.morrow_sentinel_queue q set status='processing',attempts=q.attempts+1
   from picked where q.id=picked.id
   returning q.*
 )
 select coalesce(jsonb_agg(jsonb_build_object(
   'id',id,'message_id',message_id,'room_id',room_id,'user_id',user_id,
   'revision_key',revision_key,'body',body_snapshot,'attachment_url',attachment_url_snapshot,
   'attachment_type',attachment_type_snapshot,'attempts',attempts
 )),'[]'::jsonb) into result from claimed;
 return result;
end; $$;

create or replace function public.morrow_sentinel_apply_verdict(
 p_queue_id uuid,p_secret text,p_reason text default null,
 p_sexual_score numeric default 0,p_violence_score numeric default 0,p_status text default 'processed'
) returns boolean language plpgsql security definer set search_path=public,private as $$
declare q private.morrow_sentinel_queue%rowtype; m public.messages%rowtype;
        sentinel_id uuid; uname text; current_rev text; message_kind text;
begin
 if not exists(select 1 from private.morrow_sentinel_config where id=1 and shared_secret=p_secret) then raise exception 'Unauthorized'; end if;
 select * into q from private.morrow_sentinel_queue where id=p_queue_id for update;
 if not found or q.status<>'processing' then return false; end if;
 if not exists(select 1 from public.chat_rooms r where r.id=q.room_id and (r.slug='general' or (r.room_type='private' and exists(select 1 from public.group_moderation_settings gs where gs.room_id=r.id and gs.enabled=true)))) then
   update private.morrow_sentinel_queue set status='skipped',processed_at=now() where id=p_queue_id; return true;
 end if;
 if p_status='skipped' then update private.morrow_sentinel_queue set status='skipped',processed_at=now() where id=p_queue_id; return true; end if;
 if p_reason is not null and p_reason not in ('Pornography','Sexual content','Violent content') then raise exception 'Invalid moderation reason'; end if;
 select * into m from public.messages where id=q.message_id for update;
 if not found or m.deleted_at is not null then update private.morrow_sentinel_queue set status='stale',processed_at=now() where id=p_queue_id; return false; end if;
 current_rev:=md5(coalesce(m.body,'')||'|'||coalesce(m.attachment_url,'')||'|'||coalesce(m.attachment_type,'')||'|'||coalesce(m.edited_at::text,''));
 if current_rev<>q.revision_key then update private.morrow_sentinel_queue set status='stale',processed_at=now() where id=p_queue_id; return false; end if;
 if p_reason is not null then
   select sentinel_user_id into sentinel_id from private.morrow_sentinel_config where id=1;
   select username into uname from public.profiles where id=m.user_id;
   message_kind:=case when m.attachment_url is not null then 'Photo' else 'Message' end;
   update public.messages set deleted_at=now() where id=m.id and deleted_at is null;
   insert into public.messages(room_id,user_id,body)
   values(m.room_id,sentinel_id,
     'یک پیام از کاربر '||coalesce(uname,'unknown')||' حذف شد ⛔'||E'\n'||'نوع: '||message_kind||E'\n'||'علت: '||p_reason);
   insert into public.moderation_actions(actor_id,target_user,action)
   values(sentinel_id,m.user_id,'sentinel_removed_'||lower(replace(p_reason,' ','_')));
 end if;
 update private.morrow_sentinel_queue set status='processed',processed_at=now(),last_error='' where id=p_queue_id;
 return true;
end; $$;

create or replace function public.morrow_sentinel_retry_queue(p_queue_id uuid,p_secret text,p_error text default '')
returns void language plpgsql security definer set search_path=public,private as $$
begin
 if not exists(select 1 from private.morrow_sentinel_config where id=1 and shared_secret=p_secret) then raise exception 'Unauthorized'; end if;
 update private.morrow_sentinel_queue
 set status=case when attempts>=5 then 'failed' else 'pending' end,
     last_error=left(coalesce(p_error,''),500)
 where id=p_queue_id and status='processing';
end; $$;

revoke all on function public.morrow_sentinel_claim_queue(text,uuid,integer) from public,authenticated;
revoke all on function public.morrow_sentinel_apply_verdict(uuid,text,text,numeric,numeric,text) from public,authenticated;
revoke all on function public.morrow_sentinel_retry_queue(uuid,text,text) from public,authenticated;
grant execute on function public.morrow_sentinel_claim_queue(text,uuid,integer) to anon;
grant execute on function public.morrow_sentinel_apply_verdict(uuid,text,text,numeric,numeric,text) to anon;
grant execute on function public.morrow_sentinel_retry_queue(uuid,text,text) to anon;

commit;

-- After this migration, Cloudflare Cron Trigger should run every minute.
-- Pending historical messages are processed in small batches; new/edited messages
-- are sent to the Worker immediately by the database trigger.
