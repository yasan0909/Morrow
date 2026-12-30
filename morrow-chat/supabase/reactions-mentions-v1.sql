-- MORROW REACTIONS + MENTIONS V1
-- Run once in Supabase SQL Editor. Safe to re-run.
create table if not exists public.message_reactions(
 id uuid primary key default gen_random_uuid(),
 message_id uuid not null references public.messages(id) on delete cascade,
 user_id uuid not null references public.profiles(id) on delete cascade,
 emoji text not null check(emoji in ('🤣','❤️','🔥','👍','👎')),
 created_at timestamptz not null default now(),
 unique(message_id,user_id,emoji)
);
create table if not exists public.dm_message_reactions(
 id uuid primary key default gen_random_uuid(),
 dm_message_id uuid not null references public.dm_messages(id) on delete cascade,
 user_id uuid not null references public.profiles(id) on delete cascade,
 emoji text not null check(emoji in ('🤣','❤️','🔥','👍','👎')),
 created_at timestamptz not null default now(),
 unique(dm_message_id,user_id,emoji)
);
alter table public.message_reactions enable row level security;
alter table public.dm_message_reactions enable row level security;
drop policy if exists "members read message reactions" on public.message_reactions;
create policy "members read message reactions" on public.message_reactions for select to authenticated using(
 exists(select 1 from public.messages m where m.id=message_id)
);
drop policy if exists "members add own message reactions" on public.message_reactions;
create policy "members add own message reactions" on public.message_reactions for insert to authenticated with check(
 user_id=auth.uid() and exists(select 1 from public.messages m where m.id=message_id and m.deleted_at is null)
);
drop policy if exists "members remove own message reactions" on public.message_reactions;
create policy "members remove own message reactions" on public.message_reactions for delete to authenticated using(user_id=auth.uid());
drop policy if exists "participants read dm reactions" on public.dm_message_reactions;
create policy "participants read dm reactions" on public.dm_message_reactions for select to authenticated using(
 exists(select 1 from public.dm_messages m join public.dm_conversations c on c.id=m.conversation_id where m.id=dm_message_id and auth.uid() in(c.user_a,c.user_b))
);
drop policy if exists "participants add own dm reactions" on public.dm_message_reactions;
create policy "participants add own dm reactions" on public.dm_message_reactions for insert to authenticated with check(
 user_id=auth.uid() and exists(select 1 from public.dm_messages m join public.dm_conversations c on c.id=m.conversation_id where m.id=dm_message_id and auth.uid() in(c.user_a,c.user_b))
);
drop policy if exists "participants remove own dm reactions" on public.dm_message_reactions;
create policy "participants remove own dm reactions" on public.dm_message_reactions for delete to authenticated using(user_id=auth.uid());
grant select,insert,delete on public.message_reactions,public.dm_message_reactions to authenticated;

create table if not exists public.chat_mentions(
 id uuid primary key default gen_random_uuid(),
 recipient_id uuid not null references public.profiles(id) on delete cascade,
 mentioner_id uuid not null references public.profiles(id) on delete cascade,
 scope text not null check(scope in ('room','dm')),
 message_id uuid not null,
 room_id uuid references public.chat_rooms(id) on delete cascade,
 conversation_id uuid references public.dm_conversations(id) on delete cascade,
 created_at timestamptz not null default now(),
 read_at timestamptz,
 constraint chat_mentions_scope_target check((scope='room' and room_id is not null and conversation_id is null) or (scope='dm' and conversation_id is not null and room_id is null))
);
create index if not exists chat_mentions_unread_idx on public.chat_mentions(recipient_id,created_at desc) where read_at is null;
alter table public.chat_mentions enable row level security;
drop policy if exists "members read own mentions" on public.chat_mentions;
create policy "members read own mentions" on public.chat_mentions for select to authenticated using(recipient_id=auth.uid());
drop policy if exists "members create mentions they send" on public.chat_mentions;
create policy "members create mentions they send" on public.chat_mentions for insert to authenticated with check(
 mentioner_id=auth.uid() and recipient_id<>auth.uid() and (
  (scope='room' and exists(select 1 from public.messages m where m.id=chat_mentions.message_id and m.room_id=chat_mentions.room_id and m.user_id=auth.uid()))
  or
  (scope='dm' and exists(select 1 from public.dm_messages m join public.dm_conversations c on c.id=m.conversation_id where m.id=chat_mentions.message_id and m.conversation_id=chat_mentions.conversation_id and m.sender_id=auth.uid() and auth.uid() in(c.user_a,c.user_b)))
 )
);
drop policy if exists "members mark own mentions read" on public.chat_mentions;
create policy "members mark own mentions read" on public.chat_mentions for update to authenticated using(recipient_id=auth.uid()) with check(recipient_id=auth.uid());
revoke update on public.chat_mentions from authenticated;
grant select,insert on public.chat_mentions to authenticated;
grant update(read_at) on public.chat_mentions to authenticated;

do $$ begin
 if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='message_reactions') then alter publication supabase_realtime add table public.message_reactions; end if;
 if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='dm_message_reactions') then alter publication supabase_realtime add table public.dm_message_reactions; end if;
 if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='chat_mentions') then alter publication supabase_realtime add table public.chat_mentions; end if;
end $$;

-- Automatically follow the official Morrow profile in Shorts for existing and new accounts.
create or replace function public.morrow_auto_follow_official_shorts()
returns trigger language plpgsql security definer set search_path=public as $$
declare official_id uuid;
begin
 if lower(new.username)='morrow' then
  official_id:=new.id;
  insert into public.shorts_follows(follower_id,following_id)
  select p.id,official_id from public.profiles p where p.id<>official_id
  on conflict do nothing;
 else
  select id into official_id from public.profiles where lower(username)='morrow' limit 1;
  if official_id is not null and new.id<>official_id then
   insert into public.shorts_follows(follower_id,following_id) values(new.id,official_id) on conflict do nothing;
  end if;
 end if;
 return new;
end; $$;
drop trigger if exists morrow_auto_follow_official_shorts_trigger on public.profiles;
create trigger morrow_auto_follow_official_shorts_trigger
after insert on public.profiles for each row execute function public.morrow_auto_follow_official_shorts();
insert into public.shorts_follows(follower_id,following_id)
select p.id,official.id from public.profiles p cross join (select id from public.profiles where lower(username)='morrow' limit 1) official
where p.id<>official.id on conflict do nothing;
