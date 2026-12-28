-- MORROW JARVIS MESSAGE BRIDGE
-- Run after jarvis-chat-v1.sql and after the Jarvis account has been created.

create or replace function public.morrow_jarvis_post_message(
  p_scope text,
  p_source_message uuid,
  p_content text
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user uuid := auth.uid();
  v_jarvis uuid;
  v_room uuid;
  v_conversation uuid;
  v_a uuid;
  v_b uuid;
  v_body text;
  v_reply uuid;
  v_existing uuid;
  v_new_id uuid;
begin
  if v_user is null then
    raise exception 'Authentication required';
  end if;
  if p_scope not in ('general','dm') then
    raise exception 'Unsupported chat scope';
  end if;
  if p_content is null or char_length(trim(p_content)) not between 1 and 2500 then
    raise exception 'Reply must contain 1–2500 characters';
  end if;

  select id into v_jarvis
  from public.profiles
  where lower(username) = 'jarvis' and is_ai = true
  limit 1;

  if v_jarvis is null then
    raise exception 'Jarvis AI profile is not configured';
  end if;

  perform pg_advisory_xact_lock(hashtext('morrow-jarvis:' || p_scope || ':' || p_source_message::text));

  if p_scope = 'general' then
    select room_id, body, reply_to
      into v_room, v_body, v_reply
    from public.messages
    where id = p_source_message and user_id = v_user;

    if not found then
      raise exception 'Source message not found or not owned by caller';
    end if;

    if position('@jarvis' in lower(v_body)) = 0
       and position('jarvis' in lower(v_body)) = 0
       and position('جارویس' in v_body) = 0
       and position('جرویس' in v_body) = 0
       and not exists (
         select 1 from public.messages
         where id = v_reply and user_id = v_jarvis
       ) then
      raise exception 'Jarvis was not mentioned or replied to';
    end if;

    select id into v_existing
    from public.messages
    where reply_to = p_source_message and user_id = v_jarvis
    limit 1;

    if v_existing is not null then
      return v_existing;
    end if;

    insert into public.messages (room_id, user_id, body, reply_to)
    values (v_room, v_jarvis, trim(p_content), p_source_message)
    returning id into v_new_id;
  else
    select conversation_id into v_conversation
    from public.dm_messages
    where id = p_source_message and sender_id = v_user;

    if not found then
      raise exception 'Source DM not found or not owned by caller';
    end if;

    select user_a, user_b into v_a, v_b
    from public.dm_conversations
    where id = v_conversation;

    if not found or not (
      (v_a = v_user and v_b = v_jarvis) or
      (v_b = v_user and v_a = v_jarvis)
    ) then
      raise exception 'This is not a direct conversation with Jarvis';
    end if;

    select id into v_existing
    from public.dm_messages
    where reply_to = p_source_message and sender_id = v_jarvis
    limit 1;

    if v_existing is not null then
      return v_existing;
    end if;

    insert into public.dm_messages (conversation_id, sender_id, body, reply_to)
    values (v_conversation, v_jarvis, trim(p_content), p_source_message)
    returning id into v_new_id;
  end if;

  return v_new_id;
end;
$$;

revoke all on function public.morrow_jarvis_post_message(text, uuid, text) from public, anon;
grant execute on function public.morrow_jarvis_post_message(text, uuid, text) to authenticated;
