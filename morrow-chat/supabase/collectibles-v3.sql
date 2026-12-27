-- MORROW COLLECTIBLES V3
-- Run this entire migration once in Supabase SQL Editor.
-- Hides legacy ordinary gifts without deleting users' old inventory records.

alter table public.gift_catalog
 add column if not exists collectible boolean not null default false;

update public.gift_catalog set active=false, collectible=false;

insert into public.gift_catalog(slug,name,description,icon,rarity,price,sort_order,art_key,model_name,collectible,active)
values
 ('ice-cream','Ice Cream','A pastel spiral ice cream collectible with a limited Morrow finish.','🍦','rare',140,1,'ice-cream','Ice Cream',true,true),
 ('horse','Gilded Horse','A sculpted miniature horse with a warm gilded coat.','♞','epic',360,2,'horse','Gilded Horse',true,true),
 ('torch','Eternal Torch','A ceremonial flame held in a bronze relic.','🔥','legendary',720,3,'torch','Eternal Torch',true,true),
 ('pepe','Pepe Figure','A playful green character figure, made for collectors.','♟','epic',440,4,'pepe','Pepe Figure',true,true),
 ('figure','Morrow Muse','A stylized character figurine from the Morrow studio.','♙','rare',220,5,'figure','Morrow Muse',true,true),
 ('lollipop','Hypno Lollipop','A hypnotic spiral candy with a vivid collector finish.','🍭','rare',180,6,'lollipop','Hypno Lollipop',true,true),
 ('rocket','Star Rocket','A polished rocket collectible with a bright engine trail.','🚀','epic',390,7,'rocket','Star Rocket',true,true),
 ('teddy','Golden Teddy','A classic teddy-bear figure with a soft golden finish.','🧸','common',90,8,'teddy','Golden Teddy',true,true)
on conflict(slug) do update set
 name=excluded.name,description=excluded.description,icon=excluded.icon,rarity=excluded.rarity,
 price=excluded.price,sort_order=excluded.sort_order,art_key=excluded.art_key,
 model_name=excluded.model_name,collectible=true,active=true;

-- Purchase and send one selected collectible directly to a member.
-- This is deterministic: the sender chooses the exact model; no random boxes.
create or replace function public.morrow_send_catalog_gift(p_slug text,p_target_user uuid)
returns uuid language plpgsql security definer set search_path=public as $$
declare g public.gift_catalog%rowtype; sender_admin boolean; b bigint; new_id uuid;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 if p_target_user=auth.uid() then raise exception 'Choose another member'; end if;
 if not exists(select 1 from public.profiles where id=p_target_user) then raise exception 'Recipient not found'; end if;
 select * into g from public.gift_catalog where slug=p_slug and active=true and collectible=true;
 if not found then raise exception 'Collectible not found'; end if;
 select role='admin' into sender_admin from public.profiles where id=auth.uid();
 insert into public.star_wallets(user_id,balance) values(auth.uid(),100) on conflict(user_id) do nothing;
 if not coalesce(sender_admin,false) then
  select balance into b from public.star_wallets where user_id=auth.uid() for update;
  if coalesce(b,0)<g.price then raise exception 'Not enough Stars'; end if;
  update public.star_wallets set balance=balance-g.price,updated_at=now() where user_id=auth.uid();
  insert into public.star_ledger(user_id,amount,reason,related_user)
   values(auth.uid(),-g.price,'gift_purchase_sent:'||g.slug,p_target_user);
 end if;
 insert into public.user_gifts(catalog_id,owner_id,sender_id,model_name,background_name,background_hex,edition,level)
 values(g.id,p_target_user,auth.uid(),g.model_name,'Morrow Gold','#8b6b32','Morrow Collectible',1)
 returning id into new_id;
 return new_id;
end; $$;
grant execute on function public.morrow_send_catalog_gift(text,uuid) to authenticated;
