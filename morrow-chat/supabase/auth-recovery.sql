-- Morrow auth/profile recovery migration
-- Repairs accounts that authenticated successfully but have no public.profiles row.
create or replace function public.morrow_ensure_profile()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  current_id uuid := auth.uid();
  uname text;
begin
  if current_id is null then
    raise exception 'Authentication required';
  end if;

  select coalesce(
    nullif(raw_user_meta_data->>'username',''),
    split_part(email,'@',1)
  )
  into uname
  from auth.users
  where id = current_id;

  if uname is null or uname !~ '^[A-Za-z0-9_]{3,24}$' then
    raise exception 'Username metadata is missing or invalid';
  end if;

  begin
    insert into public.profiles(id, username)
    values(current_id, uname)
    on conflict (id) do nothing;
  exception when unique_violation then
    raise exception 'This username is already in use. Contact the Morrow owner to resolve the duplicate.';
  end;
end;
$$;

revoke all on function public.morrow_ensure_profile() from public, anon;
grant execute on function public.morrow_ensure_profile() to authenticated;
