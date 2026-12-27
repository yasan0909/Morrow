-- MORROW STARS + GIFTS v1
-- Virtual-only currency. No cash purchases, gambling, or random loot mechanics.
create table if not exists public.star_wallets (
 user_id uuid primary key references public.profiles(id) on delete cascade,
 balance bigint not null default 100 check(balance >= 0),
 updated_at timestamptz not null default now()
);
create table if not exists public.star_ledger (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references public.profiles(id) on delete cascade,
 amount bigint not null,
 reason text not null,
 related_user uuid references public.profiles(id),
 created_at timestamptz not null default now()
);
create table if not exists public.gift_catalog (
 id uuid primary key default gen_random_uuid(),
 slug text not null unique,
 name text not null,
 description text not null default '',
 icon text not null,
 rarity text not null default 'common' check(rarity in ('common','rare','epic','legendary')),
 price bigint not null check(price > 0),
 active boolean not null default true,
 sort_order integer not null default 0
);
create table if not exists public.user_gifts (
 id uuid primary key default gen_random_uuid(),
 catalog_id uuid not null references public.gift_catalog(id),
 owner_id uuid not null references public.profiles(id) on delete cascade,
 sender_id uuid references public.profiles(id),
 acquired_at timestamptz not null default now(),
 transferred_at timestamptz
);
create index if not exists user_gifts_owner_idx on public.user_gifts(owner_id,acquired_at desc);
create index if not exists star_ledger_user_idx on public.star_ledger(user_id,created_at desc);

insert into public.gift_catalog(slug,name,description,icon,rarity,price,sort_order) values
('moonlight','Moonlight','A little moon for a bright profile.','🌙','common',35,1),
('spark','Spark','A tiny burst of energy.','✨','common',50,2),
('blue-orbit','Blue Orbit','A glowing orbit around your collection.','🪐','rare',120,3),
('crystal-heart','Crystal Heart','A crystal keepsake with a soft glow.','💎','rare',160,4),
('comet','Comet Trail','A comet passing through the night.','☄️','epic',280,5),
('royal-crown','Royal Crown','A collector crown with a golden aura.','👑','legendary',500,6)
on conflict(slug) do update set name=excluded.name,description=excluded.description,icon=excluded.icon,rarity=excluded.rarity,price=excluded.price,active=true,sort_order=excluded.sort_order;

-- Existing accounts receive a one-time starter balance; new accounts are seeded by trigger.
insert into public.star_wallets(user_id,balance)
select id,case when role='admin' then 0 else 100 end from public.profiles
on conflict(user_id) do nothing;
insert into public.star_ledger(user_id,amount,reason)
select w.user_id,100,'welcome_bonus' from public.star_wallets w
join public.profiles p on p.id=w.user_id
where p.role<>'admin' and not exists(select 1 from public.star_ledger l where l.user_id=w.user_id);

create or replace function public.morrow_seed_wallet()
returns trigger language plpgsql security definer set search_path=public as $$
begin
 insert into public.star_wallets(user_id,balance) values(new.id,case when new.role='admin' then 0 else 100 end) on conflict(user_id) do nothing;
 if new.role<>'admin' then
  insert into public.star_ledger(user_id,amount,reason) values(new.id,100,'welcome_bonus') on conflict do nothing;
 end if;
 return new;
end; $$;
drop trigger if exists morrow_seed_wallet_after_profile on public.profiles;
create trigger morrow_seed_wallet_after_profile after insert on public.profiles for each row execute function public.morrow_seed_wallet();

alter table public.star_wallets enable row level security;
alter table public.star_ledger enable row level security;
alter table public.gift_catalog enable row level security;
alter table public.user_gifts enable row level security;
drop policy if exists "read own wallet" on public.star_wallets;
create policy "read own wallet" on public.star_wallets for select to authenticated using(user_id=auth.uid());
drop policy if exists "read own star ledger" on public.star_ledger;
create policy "read own star ledger" on public.star_ledger for select to authenticated using(user_id=auth.uid());
drop policy if exists "read active gift catalog" on public.gift_catalog;
create policy "read active gift catalog" on public.gift_catalog for select to authenticated using(active=true);
drop policy if exists "members view gift collections" on public.user_gifts;
create policy "members view gift collections" on public.user_gifts for select to authenticated using(true);
grant select on public.star_wallets,public.star_ledger,public.gift_catalog,public.user_gifts to authenticated;
revoke insert,update,delete on public.star_wallets,public.star_ledger,public.gift_catalog,public.user_gifts from anon,authenticated;

create or replace function public.morrow_stars_balance()
returns bigint language plpgsql stable security definer set search_path=public as $$
declare b bigint;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 if exists(select 1 from public.profiles where id=auth.uid() and role='admin') then return 9223372036854775807; end if;
 select balance into b from public.star_wallets where user_id=auth.uid();
 return coalesce(b,0);
end; $$;

create or replace function public.morrow_transfer_stars(p_target_user uuid,p_amount bigint)
returns void language plpgsql security definer set search_path=public as $$
declare sender_admin boolean; sender_balance bigint;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 if p_target_user=auth.uid() then raise exception 'Cannot transfer Stars to yourself'; end if;
 if p_amount<1 or p_amount>10000 then raise exception 'Invalid Stars amount'; end if;
 if not exists(select 1 from public.profiles where id=p_target_user) then raise exception 'Recipient not found'; end if;
 select role='admin' into sender_admin from public.profiles where id=auth.uid();
 insert into public.star_wallets(user_id,balance) values(p_target_user,100) on conflict(user_id) do nothing;
 if not coalesce(sender_admin,false) then
  select balance into sender_balance from public.star_wallets where user_id=auth.uid() for update;
  if coalesce(sender_balance,0)<p_amount then raise exception 'Not enough Stars'; end if;
  update public.star_wallets set balance=balance-p_amount,updated_at=now() where user_id=auth.uid();
  insert into public.star_ledger(user_id,amount,reason,related_user) values(auth.uid(),-p_amount,'transfer_sent',p_target_user);
 end if;
 update public.star_wallets set balance=balance+p_amount,updated_at=now() where user_id=p_target_user;
 insert into public.star_ledger(user_id,amount,reason,related_user) values(p_target_user,p_amount,'transfer_received',auth.uid());
end; $$;

create or replace function public.morrow_buy_gift(p_slug text)
returns uuid language plpgsql security definer set search_path=public as $$
declare g public.gift_catalog%rowtype; is_owner boolean; b bigint; new_id uuid;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 select * into g from public.gift_catalog where slug=p_slug and active=true;
 if not found then raise exception 'Gift not found'; end if;
 select role='admin' into is_owner from public.profiles where id=auth.uid();
 insert into public.star_wallets(user_id,balance) values(auth.uid(),100) on conflict(user_id) do nothing;
 if not coalesce(is_owner,false) then
  select balance into b from public.star_wallets where user_id=auth.uid() for update;
  if coalesce(b,0)<g.price then raise exception 'Not enough Stars'; end if;
  update public.star_wallets set balance=balance-g.price,updated_at=now() where user_id=auth.uid();
  insert into public.star_ledger(user_id,amount,reason) values(auth.uid(),-g.price,'gift_purchase:'||g.slug);
 end if;
 insert into public.user_gifts(catalog_id,owner_id) values(g.id,auth.uid()) returning id into new_id;
 return new_id;
end; $$;

create or replace function public.morrow_send_gift(p_gift_id uuid,p_target_user uuid)
returns void language plpgsql security definer set search_path=public as $$
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 if p_target_user=auth.uid() then raise exception 'Choose another member'; end if;
 if not exists(select 1 from public.profiles where id=p_target_user) then raise exception 'Recipient not found'; end if;
 update public.user_gifts set owner_id=p_target_user,sender_id=auth.uid(),transferred_at=now()
 where id=p_gift_id and owner_id=auth.uid();
 if not found then raise exception 'Gift not found in your collection'; end if;
end; $$;
grant execute on function public.morrow_stars_balance() to authenticated;
grant execute on function public.morrow_transfer_stars(uuid,bigint) to authenticated;
grant execute on function public.morrow_buy_gift(text) to authenticated;
grant execute on function public.morrow_send_gift(uuid,uuid) to authenticated;
