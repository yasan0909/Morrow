-- MORROW PRIVATE GROUP CODE GENERATOR HOTFIX
-- Run this small patch once in Supabase SQL Editor.
-- Uses PostgreSQL core UUID/MD5 functions; no pgcrypto schema lookup is required.
create or replace function private.morrow_new_group_code() returns text
language plpgsql volatile security definer set search_path=public,private as $$
declare
 alphabet text:='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
 result text;
 seed bytea;
 i integer;
 attempts integer:=0;
begin
 loop
  seed:=decode(md5(gen_random_uuid()::text),'hex');
  result:='';
  for i in 0..6 loop
   result:=result||substr(alphabet,(get_byte(seed,i)%32)+1,1);
  end loop;
  perform pg_advisory_xact_lock(hashtext(result)::bigint);
  if not exists(select 1 from public.chat_rooms where invite_code=result) then
   return result;
  end if;
  attempts:=attempts+1;
  if attempts>30 then
   raise exception 'Could not allocate a unique group code';
  end if;
 end loop;
end;
$$;
revoke all on function private.morrow_new_group_code() from public,anon,authenticated;
