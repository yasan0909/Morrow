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

-- Create a non-login service identity that appears as a normal Morrow member.
insert into auth.users(instance_id,id,aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
select '00000000-0000-0000-0000-000000000000'::uuid,gen_random_uuid(),'authenticated','authenticated',
       'morrow-sentinel@morrow.internal',crypt(gen_random_uuid()::text,gen_salt('bf')),now(),
       '{"provider":"email","providers":["email"]}'::jsonb,
       '{"username":"MorrowSentinel"}'::jsonb,now(),now()
where not exists(select 1 from auth.users where lower(email)='morrow-sentinel@morrow.internal');

insert into public.profiles(id,username,display_name,bio,is_ai,is_moderator,is_verified)
select id,'MorrowSentinel','Morrow Sentinel','AI COMMUNITY MODERATOR',true,true,true
from auth.users where lower(email)='morrow-sentinel@morrow.internal'
on conflict(id) do update set display_name=excluded.display_name,bio=excluded.bio,is_ai=true,is_moderator=true,is_verified=true;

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
on conflict(id) do update set sentinel_user_id=excluded.sentinel_user_id;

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
