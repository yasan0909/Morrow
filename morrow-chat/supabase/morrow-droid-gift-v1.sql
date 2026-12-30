-- Morrow Droid collectible
-- Run once in Supabase SQL Editor after the existing collectible migrations.
-- The existing backdrop trigger will assign a random backdrop because this art_key
-- is intentionally not in the black-background signature-gift list.

insert into public.gift_catalog
  (slug,name,description,icon,rarity,price,sort_order,art_key,model_name,collectible,active)
values
  ('morrow-droid','Morrow Droid','A lively green Morrow robot with a vivid animated finish.','🤖','legendary',2000,34,'morrow-droid','Morrow Droid',true,true)
on conflict(slug) do update set
  name=excluded.name,
  description=excluded.description,
  icon=excluded.icon,
  rarity=excluded.rarity,
  price=excluded.price,
  sort_order=excluded.sort_order,
  art_key=excluded.art_key,
  model_name=excluded.model_name,
  collectible=true,
  active=true;
