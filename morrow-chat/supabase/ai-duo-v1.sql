-- MORROW AI DUO V1
-- Adds a controlled, admin-started conversation between Jarvis AI and Morrow Sentinel.
-- Requires the existing reply_to migration and both AI profiles to be configured.

alter table public.messages
 add column if not exists reply_to uuid references public.messages(id) on delete set null;

alter table public.messages
 add column if not exists ai_duo_session_id uuid;

create index if not exists messages_ai_duo_session_idx
 on public.messages(ai_duo_session_id, created_at)
 where ai_duo_session_id is not null;

create or replace function public.morrow_ai_duo_post(
 p_session_id uuid,
 p_speaker_username text,
 p_content text,
 p_reply_to uuid default null,
 p_start boolean default false
) returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
 v_actor uuid := auth.uid();
 v_room uuid;
 v_jarvis uuid;
 v_sentinel uuid;
 v_speaker uuid;
 v_expected uuid;
 v_source_user uuid;
 v_source_session uuid;
 v_existing uuid;
 v_new_id uuid;
begin
 if v_actor is null then raise exception 'Authentication required'; end if;
 if not exists(select 1 from public.profiles where id=v_actor and role='admin') then
  raise exception 'Only the Morrow owner can start AI conversations';
 end if;
 if p_session_id is null then raise exception 'Session id is required'; end if;
 if p_content is null or char_length(trim(p_content)) not between 1 and 2000 then
  raise exception 'Message must contain 1–2000 characters';
 end if;

 select id into v_room from public.chat_rooms where slug='general' and is_public=true limit 1;
 select id into v_jarvis from public.profiles where lower(username)='jarvis' and is_ai=true limit 1;
 select id into v_sentinel from public.profiles where lower(username)='morrowsentinel' and is_ai=true limit 1;
 if v_room is null then raise exception 'General room is not configured'; end if;
 if v_jarvis is null then raise exception 'Jarvis AI profile is not configured'; end if;
 if v_sentinel is null then raise exception 'Morrow Sentinel AI profile is not configured'; end if;

 if lower(p_speaker_username)='jarvis' then
  v_speaker:=v_jarvis; v_expected:=v_sentinel;
 elsif lower(p_speaker_username)='morrowsentinel' then
  v_speaker:=v_sentinel; v_expected:=v_jarvis;
 else
  raise exception 'Unknown AI speaker';
 end if;

 perform pg_advisory_xact_lock(hashtext('morrow-ai-duo:'||p_session_id::text));

 if p_start then
  if lower(p_speaker_username)<>'jarvis' or p_reply_to is not null then
   raise exception 'Jarvis must start the conversation';
  end if;
  if exists(select 1 from public.messages where ai_duo_session_id=p_session_id) then
   raise exception 'This AI conversation has already started';
  end if;
 else
  if p_reply_to is null then raise exception 'A reply target is required'; end if;
  select user_id, ai_duo_session_id into v_source_user, v_source_session
   from public.messages where id=p_reply_to and room_id=v_room and deleted_at is null;
  if not found or v_source_session is distinct from p_session_id then
   raise exception 'Reply target does not belong to this AI conversation';
  end if;
  if v_source_user<>v_expected then
   raise exception 'AI speakers must alternate';
  end if;
  select id into v_existing from public.messages
   where reply_to=p_reply_to and user_id=v_speaker and ai_duo_session_id=p_session_id
   limit 1;
  if v_existing is not null then return v_existing; end if;
 end if;

 insert into public.messages(room_id,user_id,body,reply_to,ai_duo_session_id)
 values(v_room,v_speaker,trim(p_content),p_reply_to,p_session_id)
 returning id into v_new_id;
 return v_new_id;
end;
$$;

revoke all on function public.morrow_ai_duo_post(uuid,text,text,uuid,boolean) from public,anon;
grant execute on function public.morrow_ai_duo_post(uuid,text,text,uuid,boolean) to authenticated;
