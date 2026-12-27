create extension if not exists pgcrypto;

create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 username text not null unique,
 role text not null default 'member' check(role in ('member','admin')),
 is_verified boolean not null default false,
 vip_until timestamptz,
 avatar_url text,
 bio text not null default '',
 created_at timestamptz not null default now(),
 constraint username_format check(username ~ '^[A-Za-z0-9_]{3,24}$')
);
create unique index if not exists profiles_username_casefold_unique on public.profiles(lower(username));

create table if not exists public.chat_rooms (
 id uuid primary key default gen_random_uuid(), name text not null, slug text not null unique,
 description text not null default '', is_public boolean not null default true, created_at timestamptz not null default now()
);
create table if not exists public.messages (
 id uuid primary key default gen_random_uuid(), room_id uuid not null references public.chat_rooms(id) on delete cascade,
 user_id uuid not null references public.profiles(id) on delete cascade,
 body text not null check(char_length(body) between 1 and 2000), created_at timestamptz not null default now(),
 edited_at timestamptz, deleted_at timestamptz
);
create table if not exists public.online_presence (
 user_id uuid primary key references public.profiles(id) on delete cascade, last_seen timestamptz not null default now()
);
create table if not exists public.moderation_actions (
 id uuid primary key default gen_random_uuid(), actor_id uuid not null references public.profiles(id),
 target_user uuid references public.profiles(id), action text not null, created_at timestamptz not null default now()
);
insert into public.chat_rooms(name,slug,description) values('Morrow Community','general','The place where the Morrow community comes together.') on conflict(slug) do nothing;

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
declare uname text;
begin
 uname:=coalesce(new.raw_user_meta_data->>'username',split_part(new.email,'@',1));
 insert into public.profiles(id,username) values(new.id,uname);
 return new;
end; $$;
drop trigger if exists on_auth_user_created_morrow on auth.users;
create trigger on_auth_user_created_morrow after insert on auth.users for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.chat_rooms enable row level security;
alter table public.messages enable row level security;
alter table public.online_presence enable row level security;
alter table public.moderation_actions enable row level security;

drop policy if exists "profiles readable by members" on public.profiles;
create policy "profiles readable by members" on public.profiles for select to authenticated using(true);
drop policy if exists "profile owner can edit own profile" on public.profiles;
create policy "profile owner can edit own profile" on public.profiles for update to authenticated using(auth.uid()=id) with check(auth.uid()=id);
revoke update on public.profiles from authenticated;
grant update(avatar_url,bio) on public.profiles to authenticated;
grant select on public.profiles to authenticated;

drop policy if exists "members read rooms" on public.chat_rooms;
create policy "members read rooms" on public.chat_rooms for select to authenticated using(is_public=true);
grant select on public.chat_rooms to authenticated;

drop policy if exists "members read messages" on public.messages;
create policy "members read messages" on public.messages for select to authenticated using(true);
drop policy if exists "members send as themselves" on public.messages;
create policy "members send as themselves" on public.messages for insert to authenticated with check(user_id=auth.uid() and deleted_at is null);
drop policy if exists "authors edit own messages" on public.messages;
create policy "authors edit own messages" on public.messages for update to authenticated using(user_id=auth.uid() and deleted_at is null) with check(user_id=auth.uid());
grant select,insert,update on public.messages to authenticated;

drop policy if exists "members read presence" on public.online_presence;
create policy "members read presence" on public.online_presence for select to authenticated using(true);
drop policy if exists "members manage own presence" on public.online_presence;
create policy "members manage own presence" on public.online_presence for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
grant select,insert,update,delete on public.online_presence to authenticated;

drop policy if exists "admins read moderation log" on public.moderation_actions;
create policy "admins read moderation log" on public.moderation_actions for select to authenticated using(exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));
grant select on public.moderation_actions to authenticated;

create or replace function public.admin_set_badges(target_user uuid, verified boolean, vip_days integer)
returns void language plpgsql security definer set search_path=public as $$
begin
 if not exists(select 1 from public.profiles where id=auth.uid() and role='admin') then raise exception 'Not authorized'; end if;
 update public.profiles set is_verified=admin_set_badges.verified,
 vip_until=case when vip_days=-1 then vip_until when vip_days=0 then null else greatest(coalesce(vip_until,now()),now())+make_interval(days=>vip_days) end
 where id=target_user and id<>auth.uid();
 insert into public.moderation_actions(actor_id,target_user,action) values(auth.uid(),target_user,'badge_update');
end; $$;
create or replace function public.admin_delete_message(target_message uuid)
returns void language plpgsql security definer set search_path=public as $$
begin
 if not exists(select 1 from public.profiles where id=auth.uid() and role='admin') then raise exception 'Not authorized'; end if;
 update public.messages set deleted_at=now() where id=target_message;
end; $$;
grant execute on function public.admin_set_badges(uuid,boolean,integer) to authenticated;
grant execute on function public.admin_delete_message(uuid) to authenticated;

do $$ begin
 if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='messages') then alter publication supabase_realtime add table public.messages; end if;
 if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='profiles') then alter publication supabase_realtime add table public.profiles; end if;
 if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='online_presence') then alter publication supabase_realtime add table public.online_presence; end if;
end $$;

-- OWNER SETUP: create the account with username Morrow first.
-- In Supabase Authentication > Users, copy its UUID, then run:
-- update public.profiles set role='admin', is_verified=true where id='USER_UUID';
