create or replace function public.morrow_admin_adjust_stars(p_target_user uuid,p_amount bigint,p_add boolean)
returns bigint language plpgsql security definer set search_path=public,auth as $$
declare v_balance bigint; owner_name text;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 select lower(username) into owner_name from public.profiles where id=auth.uid();
 if owner_name is distinct from 'morrow' then raise exception 'Only the Morrow owner can adjust Stars.'; end if;
 if p_target_user is null or p_target_user=auth.uid() then raise exception 'Choose another member.'; end if;
 if p_amount is null or p_amount<1 or p_amount>1000000000 then raise exception 'Amount must be between 1 and 1,000,000,000'; end if;
 if not exists(select 1 from public.profiles where id=p_target_user) then raise exception 'Target member not found'; end if;
 insert into public.star_wallets(user_id,balance) values(p_target_user,100) on conflict(user_id) do nothing;
 perform 1 from public.star_wallets where user_id=p_target_user for update;
 if p_add then
  update public.star_wallets set balance=balance+p_amount,updated_at=now() where user_id=p_target_user returning balance into v_balance;
  insert into public.star_ledger(user_id,amount,reason,related_user) values(p_target_user,p_amount,'admin_adjustment_add',auth.uid());
 else
  update public.star_wallets set balance=balance-p_amount,updated_at=now() where user_id=p_target_user and balance>=p_amount returning balance into v_balance;
  if not found then raise exception 'Insufficient Stars in target wallet'; end if;
  insert into public.star_ledger(user_id,amount,reason,related_user) values(p_target_user,-p_amount,'admin_adjustment_remove',auth.uid());
 end if;
 return v_balance;
end; $$;
revoke all on function public.morrow_admin_adjust_stars(uuid,bigint,boolean) from public,anon;
grant execute on function public.morrow_admin_adjust_stars(uuid,bigint,boolean) to authenticated;