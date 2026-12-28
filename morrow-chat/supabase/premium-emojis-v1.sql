-- Morrow Premium Animated Emojis v1
-- Run once in Supabase SQL Editor after deploying the matching app files.
create or replace function public.morrow_enforce_premium_emoji_access()
returns trigger language plpgsql security definer set search_path=public as $$
declare
 payload jsonb := to_jsonb(new);
 message_text text;
 sender uuid;
 sender_role text;
 sender_vip_until timestamptz;
begin
 message_text := coalesce(payload->>'body', payload->>'content', '');
 if message_text !~ ':morrow_(laugh|cry|angry|heart|fire|wow|check|nope):' then return new; end if;
 if payload ? 'user_id' then sender := (payload->>'user_id')::uuid;
 elsif payload ? 'sender_id' then sender := (payload->>'sender_id')::uuid;
 else return new; end if;
 if TG_TABLE_NAME = 'jarvis_messages' and payload->>'role' <> 'user' then return new; end if;
 select role, vip_until into sender_role, sender_vip_until from public.profiles where id=sender;
 if coalesce(sender_role,'member') <> 'admin' and (sender_vip_until is null or sender_vip_until <= now()) then
  raise exception 'Premium animated emojis are available to VIP and Owner accounts only.' using errcode='42501';
 end if;
 return new;
end; $$;
drop trigger if exists morrow_premium_emoji_messages on public.messages;
create trigger morrow_premium_emoji_messages before insert or update of body on public.messages for each row execute function public.morrow_enforce_premium_emoji_access();
drop trigger if exists morrow_premium_emoji_dm_messages on public.dm_messages;
create trigger morrow_premium_emoji_dm_messages before insert or update of body on public.dm_messages for each row execute function public.morrow_enforce_premium_emoji_access();
drop trigger if exists morrow_premium_emoji_jarvis_messages on public.jarvis_messages;
create trigger morrow_premium_emoji_jarvis_messages before insert or update of content on public.jarvis_messages for each row execute function public.morrow_enforce_premium_emoji_access();
revoke all on function public.morrow_enforce_premium_emoji_access() from public, anon, authenticated;
