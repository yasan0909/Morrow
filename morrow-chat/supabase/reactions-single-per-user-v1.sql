-- MORROW: enforce one reaction per user per message (General + DMs)
-- Removes legacy duplicate reactions first, keeping the most recent reaction per user/message.
with ranked as (
 select id,row_number() over(partition by message_id,user_id order by created_at desc,id desc) as rn
 from public.message_reactions
)
delete from public.message_reactions r using ranked x where r.id=x.id and x.rn>1;

with ranked as (
 select id,row_number() over(partition by dm_message_id,user_id order by created_at desc,id desc) as rn
 from public.dm_message_reactions
)
delete from public.dm_message_reactions r using ranked x where r.id=x.id and x.rn>1;

alter table public.message_reactions drop constraint if exists message_reactions_message_id_user_id_emoji_key;
alter table public.dm_message_reactions drop constraint if exists dm_message_reactions_dm_message_id_user_id_emoji_key;

create unique index if not exists message_reactions_one_per_user_idx
 on public.message_reactions(message_id,user_id);
create unique index if not exists dm_message_reactions_one_per_user_idx
 on public.dm_message_reactions(dm_message_id,user_id);
