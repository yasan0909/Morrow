-- MORROW JARVIS CHAT STORAGE
-- Run once in Supabase SQL Editor after the Jarvis account exists.

create table if not exists public.jarvis_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null check (char_length(content) between 1 and 2500),
  created_at timestamptz not null default now()
);

create index if not exists jarvis_messages_user_created_idx
  on public.jarvis_messages (user_id, created_at);

alter table public.jarvis_messages enable row level security;

drop policy if exists "Users read own Jarvis messages" on public.jarvis_messages;
create policy "Users read own Jarvis messages"
  on public.jarvis_messages for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users add own Jarvis prompts" on public.jarvis_messages;
create policy "Users add own Jarvis prompts"
  on public.jarvis_messages for insert
  to authenticated
  with check (auth.uid() = user_id and role = 'user');

grant select, insert on public.jarvis_messages to authenticated;

create or replace function public.morrow_jarvis_save_reply(p_content text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;
  if p_content is null or char_length(trim(p_content)) not between 1 and 2500 then
    raise exception 'Reply must contain 1–2500 characters';
  end if;
  insert into public.jarvis_messages (user_id, role, content)
  values (auth.uid(), 'assistant', trim(p_content))
  returning id into v_id;
  return v_id;
end;
$$;

revoke all on function public.morrow_jarvis_save_reply(text) from public, anon;
grant execute on function public.morrow_jarvis_save_reply(text) to authenticated;
