-- MORROW SOCIAL + COLLECTIBLE GIFTS V2
-- Run once in Supabase SQL Editor. Keeps the existing public general room intact.

create extension if not exists pgcrypto;

alter table public.chat_rooms add column if not exists owner_id uuid references public.profiles(id) on delete set null;
alter table public.chat_rooms add column if not exists invite_code text unique;
alter table public.chat_rooms add column if not exists room_type text not null default 'community';
update public.chat_rooms set room_type='community' where slug='general';

create table if not exists public.group_members (
 room_id uuid not null references public.chat_rooms(id) on delete cascade,
 user_id uuid not null references public.profiles(id) on delete cascade,
 joined_at timestamptz not null default now(),
 role text not null default 'member' check(role in ('owner','member')),
 primary key(room_id,user_id)
);
alter table public.group_members enable row level security;
drop policy if exists "group members can see own memberships" on public.group_members;
create policy "group members can see own memberships" on public.group_members for select to authenticated using(user_id=auth.uid() or exists(select 1 from public.group_members gm where gm.room_id=group_members.room_id and gm.user_id=auth.uid()));
grant select on public.group_members to authenticated;

-- Private rooms can only be discovered by members. The public community remains public.
drop policy if exists "members read rooms" on public.chat_rooms;
create policy "members read rooms" on public.chat_rooms for select to authenticated using(is_public=true or exists(select 1 from public.group_members gm where gm.room_id=chat_rooms.id and gm.user_id=auth.uid()));
grant select on public.chat_rooms to authenticated;

drop policy if exists "members read messages" on public.messages;
create policy "members read messages" on public.messages for select to authenticated using(
 exists(select 1 from public.chat_rooms r where r.id=messages.room_id and r.is_public=true)
 or exists(select 1 from public.group_members gm where gm.room_id=messages.room_id and gm.user_id=auth.uid())
);
drop policy if exists "members send as themselves" on public.messages;
create policy "members send as themselves" on public.messages for insert to authenticated with check(
 user_id=auth.uid() and deleted_at is null and (
  exists(select 1 from public.chat_rooms r where r.id=messages.room_id and r.is_public=true)
  or exists(select 1 from public.group_members gm where gm.room_id=messages.room_id and gm.user_id=auth.uid())
 )
);

create table if not exists public.dm_conversations (
 id uuid primary key default gen_random_uuid(),
 user_a uuid not null references public.profiles(id) on delete cascade,
 user_b uuid not null references public.profiles(id) on delete cascade,
 created_at timestamptz not null default now(),
 constraint dm_pair_order check(user_a < user_b),
 unique(user_a,user_b)
);
create table if not exists public.dm_messages (
 id uuid primary key default gen_random_uuid(),
 conversation_id uuid not null references public.dm_conversations(id) on delete cascade,
 sender_id uuid not null references public.profiles(id) on delete cascade,
 body text not null check(char_length(body) between 1 and 2000),
 created_at timestamptz not null default now(),
 edited_at timestamptz
);
create index if not exists dm_messages_recent_idx on public.dm_messages(conversation_id,created_at desc);
alter table public.dm_conversations enable row level security;
alter table public.dm_messages enable row level security;
drop policy if exists "participants read dm conversations" on public.dm_conversations;
create policy "participants read dm conversations" on public.dm_conversations for select to authenticated using(auth.uid() in (user_a,user_b));
drop policy if exists "participants create dm conversations" on public.dm_conversations;
create policy "participants create dm conversations" on public.dm_conversations for insert to authenticated with check(auth.uid() in (user_a,user_b));
drop policy if exists "participants read dm messages" on public.dm_messages;
create policy "participants read dm messages" on public.dm_messages for select to authenticated using(exists(select 1 from public.dm_conversations c where c.id=conversation_id and auth.uid() in (c.user_a,c.user_b)));
drop policy if exists "participants send dm messages" on public.dm_messages;
create policy "participants send dm messages" on public.dm_messages for insert to authenticated with check(sender_id=auth.uid() and exists(select 1 from public.dm_conversations c where c.id=conversation_id and auth.uid() in (c.user_a,c.user_b)));
drop policy if exists "authors edit dm messages" on public.dm_messages;
create policy "authors edit dm messages" on public.dm_messages for update to authenticated using(sender_id=auth.uid()) with check(sender_id=auth.uid());
grant select,insert,update on public.dm_conversations,public.dm_messages to authenticated;

create or replace function public.morrow_create_private_group(p_name text,p_description text default '')
returns table(room_id uuid,invite_code text)
language plpgsql security definer set search_path=public as $$
declare rid uuid; code text;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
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
 select id into rid from public.chat_rooms where invite_code=upper(trim(p_code)) and room_type='private';
 if rid is null then raise exception 'Invalid invite code'; end if;
 insert into public.group_members(room_id,user_id) values(rid,auth.uid()) on conflict do nothing;
 return rid;
end; $$;
grant execute on function public.morrow_create_private_group(text,text) to authenticated;
grant execute on function public.morrow_join_private_group(text) to authenticated;

-- NFT-style collectible metadata. No paid random/loot-box mechanics: traits are explicit and inspectable.
alter table public.gift_catalog add column if not exists art_key text not null default 'relic';
alter table public.gift_catalog add column if not exists model_name text not null default 'Signature';
alter table public.user_gifts add column if not exists serial_number bigint generated by default as identity;
alter table public.user_gifts add column if not exists model_name text not null default 'Signature';
alter table public.user_gifts add column if not exists background_name text not null default 'Obsidian';
alter table public.user_gifts add column if not exists background_hex text not null default '#111827';
alter table public.user_gifts add column if not exists edition text not null default 'Standard';
alter table public.user_gifts add column if not exists level integer not null default 1 check(level between 1 and 10);
create unique index if not exists user_gifts_serial_unique on public.user_gifts(serial_number);
update public.gift_catalog set art_key=slug,model_name=initcap(replace(slug,'-',' '));

create or replace function public.morrow_admin_award_gift(p_target_user uuid,p_slug text,p_model text,p_background text,p_background_hex text,p_edition text default 'Owner Edition',p_level integer default 1)
returns uuid language plpgsql security definer set search_path=public as $$
declare g public.gift_catalog%rowtype; gid uuid;
begin
 if auth.uid() is null or not exists(select 1 from public.profiles where id=auth.uid() and role='admin') then raise exception 'Not authorized'; end if;
 if not exists(select 1 from public.profiles where id=p_target_user) then raise exception 'Member not found'; end if;
 select * into g from public.gift_catalog where slug=p_slug and active=true;
 if not found then raise exception 'Gift model not found'; end if;
 insert into public.user_gifts(catalog_id,owner_id,sender_id,model_name,background_name,background_hex,edition,level)
 values(g.id,p_target_user,auth.uid(),left(p_model,48),left(p_background,32),p_background_hex,left(p_edition,32),greatest(1,least(10,p_level)))
 returning id into gid;
 return gid;
end; $$;
grant execute on function public.morrow_admin_award_gift(uuid,text,text,text,text,text,integer) to authenticated;

create or replace function public.morrow_upgrade_gift(p_gift_id uuid)
returns void language plpgsql security definer set search_path=public as $$
declare g public.user_gifts%rowtype;
begin
 select * into g from public.user_gifts where id=p_gift_id and owner_id=auth.uid() for update;
 if not found then raise exception 'Collectible not found'; end if;
 if g.level>=10 then raise exception 'This collectible is already at max level'; end if;
 update public.user_gifts set level=level+1,
 background_name=case when level+1>=5 then 'Prismatic' when level+1>=3 then 'Aurora' else 'Obsidian' end,
 background_hex=case when level+1>=5 then '#a78bfa' when level+1>=3 then '#087e8b' else '#111827' end
 where id=p_gift_id;
end; $$;
grant execute on function public.morrow_upgrade_gift(uuid) to authenticated;

do $$ begin
 if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='dm_messages') then alter publication supabase_realtime add table public.dm_messages; end if;
end $$;
