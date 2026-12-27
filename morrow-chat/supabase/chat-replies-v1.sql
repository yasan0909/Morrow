-- MORROW CHAT REPLIES V1
-- Adds durable reply references to public chat and private conversations.
alter table public.messages
 add column if not exists reply_to uuid references public.messages(id) on delete set null;

alter table public.dm_messages
 add column if not exists reply_to uuid references public.dm_messages(id) on delete set null;

create index if not exists messages_reply_to_idx on public.messages(reply_to);
create index if not exists dm_messages_reply_to_idx on public.dm_messages(reply_to);

grant select,insert on public.messages,public.dm_messages to authenticated;
