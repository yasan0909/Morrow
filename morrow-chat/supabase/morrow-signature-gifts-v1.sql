-- Morrow signature gifts: Chrono Watch, Dark Journal, Cosmic Ring
-- Run once after collectibles-v3.sql and gift-backdrops-v1.sql.
alter table public.gift_catalog add column if not exists art_key text not null default 'relic';
alter table public.gift_catalog add column if not exists model_name text not null default 'Signature';

insert into public.gift_catalog(slug,name,description,icon,rarity,price,sort_order,art_key,model_name,collectible,active)
values
 ('chrono-watch','Chrono Watch','A mechanical chronograph with a deep blue dial.','⌚','legendary',1500,31,'chrono-watch','Chrono Watch',true,true),
 ('dark-journal','Dark Journal','A black leather journal paired with a silver pen.','📓','legendary',1500,32,'dark-journal','Dark Journal',true,true),
 ('cosmic-ring','Cosmic Ring','A cosmic ring with a vivid animated finish.','💍','legendary',1500,33,'cosmic-ring','Cosmic Ring',true,true),
 ('morrow-droid','Morrow Droid','A lively green Morrow robot with a vivid animated finish.','🤖','legendary',2000,34,'morrow-droid','Morrow Droid',true,true)
on conflict(slug) do update set
 name=excluded.name,description=excluded.description,icon=excluded.icon,rarity=excluded.rarity,
 price=excluded.price,sort_order=excluded.sort_order,art_key=excluded.art_key,
 model_name=excluded.model_name,collectible=true,active=true;

-- These three gifts use their own black artwork; do not generate decorative backdrops.
create or replace function public.morrow_assign_gift_backdrop()
returns trigger language plpgsql set search_path=public as $$
declare b record; gift_art text;
begin
 select art_key into gift_art from public.gift_catalog where id=new.catalog_id;
 if gift_art in ('chrono-watch','dark-journal','cosmic-ring') then
  new.background_name:='Original artwork';
  new.background_hex:='#101116';
  new.backdrop_start_color:='#101116';
  new.backdrop_edge_color:='#101116';
  new.backdrop_pattern_color:='transparent';
  new.backdrop_pattern:='none';
  return new;
 end if;
 if new.backdrop_start_color is null then
  select * into b from (values
   ('Aurora','#63d6c8','#164f70','#c4fff2','aurora'),
   ('Sapphire','#4d8cff','#172d75','#b9d8ff','stars'),
   ('Amethyst','#b18aff','#46266f','#f0caff','diamond'),
   ('Rose Quartz','#ff9ebd','#8c3d72','#ffe0ec','petals'),
   ('Sunset','#ffb36b','#873f59','#ffe1a6','sun'),
   ('Emerald','#55d6a0','#145b4c','#c3ffe4','leaf'),
   ('Ruby','#ff7185','#7c233f','#ffd0d8','diamonds'),
   ('Golden','#f4ce72','#77501f','#fff0b5','sun'),
   ('Arctic','#8de5ff','#245c88','#e0fbff','snow'),
   ('Lavender','#c3a6ff','#514080','#f0e5ff','stars'),
   ('Coral','#ff9b83','#8a3d50','#ffe0d3','waves'),
   ('Midnight','#7188d8','#20284f','#dce5ff','constellation')
  ) as palettes(name,start_color,edge_color,pattern_color,pattern) order by random() limit 1;
  new.background_name:=b.name;new.backdrop_start_color:=b.start_color;
  new.backdrop_edge_color:=b.edge_color;new.backdrop_pattern_color:=b.pattern_color;
  new.backdrop_pattern:=b.pattern;new.background_hex:=b.start_color;
 end if;
 return new;
end; $$;

create or replace function public.morrow_send_catalog_gift(p_slug text,p_target_user uuid,p_message text default '')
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
  insert into public.star_ledger(user_id,amount,reason,related_user) values(auth.uid(),-g.price,'gift_purchase_sent:'||g.slug,p_target_user);
 end if;
 insert into public.user_gifts(catalog_id,owner_id,sender_id,model_name,background_name,background_hex,edition,level,sender_message)
 values(g.id,p_target_user,auth.uid(),g.model_name,null,null,'Morrow Collectible',1,left(coalesce(p_message,''),240))
 returning id into new_id;
 return new_id;
end; $$;
grant execute on function public.morrow_send_catalog_gift(text,uuid,text) to authenticated;
