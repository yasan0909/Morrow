-- MORROW HORSE COLLECTIBLES V1
-- Run once in Supabase SQL Editor after collectibles-v3.sql.
-- Exact horse model is selected by the member. Only the decorative background is randomized.
update public.gift_catalog set active=false where collectible=true and slug not like 'horse-%';

alter table public.gift_catalog
 add column if not exists model_name text,
 add column if not exists collectible boolean not null default false;

alter table public.user_gifts
 add column if not exists model_name text,
 add column if not exists background_name text,
 add column if not exists background_hex text,
 add column if not exists edition text,
 add column if not exists level integer not null default 1,
 add column if not exists model_serial bigint;

create table if not exists public.morrow_horse_serials (
 id bigint generated always as identity primary key,
 gift_id uuid not null references public.user_gifts(id) on delete cascade unique
);

alter table public.morrow_horse_serials enable row level security;

insert into public.gift_catalog(slug,name,description,icon,rarity,price,sort_order,art_key,model_name,collectible,active)
values
('horse-gold','Gold Horse','A polished golden toy-horse with a royal crown and radiant mane.','♞','legendary',900,101,'horse-gold','Gold Horse',true,true),
('horse-bat','Bat Horse','A midnight toy-horse with animated bat wings and a spectral swarm.','♞','legendary',1100,102,'horse-bat','Bat Horse',true,true),
('horse-ramadan','Ramadan Horse','A celestial miniature with crescent ornaments and lantern charms.','♞','epic',760,103,'horse-ramadan','Ramadan Horse',true,true),
('horse-gladiator','Gladiator Horse','A bronze-armored arena champion with a crimson plume.','♞','epic',780,104,'horse-gladiator','Gladiator Horse',true,true),
('horse-monochrome','Monochrome Horse','A striking black-and-white collector miniature.','♞','rare',520,105,'horse-monochrome','Monochrome Horse',true,true),
('horse-emerald','Emerald Horse','A deep emerald miniature with jewel-like accents.','♞','epic',690,106,'horse-emerald','Emerald Horse',true,true),
('horse-rose','Rose Horse','A rosy pastel miniature with petal ornaments.','♞','rare',480,107,'horse-rose','Rose Horse',true,true),
('horse-ice','Frost Horse','An icy blue miniature with crystal mane details.','♞','epic',700,108,'horse-ice','Frost Horse',true,true),
('horse-neon','Neon Horse','A vivid arcade miniature with luminous trim.','♞','rare',540,109,'horse-neon','Neon Horse',true,true),
('horse-shadow','Shadow Horse','A glossy obsidian miniature with violet flame accents.','♞','legendary',950,110,'horse-shadow','Shadow Horse',true,true),
('horse-celestial','Celestial Horse','A star-speckled miniature with a floating halo.','♞','legendary',980,111,'horse-celestial','Celestial Horse',true,true),
('horse-sakura','Sakura Horse','A pastel pink miniature with cherry-blossom ornaments.','♞','rare',510,112,'horse-sakura','Sakura Horse',true,true),
('horse-samurai','Samurai Horse','A lacquered miniature with a decorative kabuto crest.','♞','epic',790,113,'horse-samurai','Samurai Horse',true,true),
('horse-pirate','Pirate Horse','A mischievous sea-raider miniature with a tiny tricorn.','♞','epic',730,114,'horse-pirate','Pirate Horse',true,true),
('horse-candy','Candy Horse','A glossy pastel miniature with candy-colored mane.','♞','rare',460,115,'horse-candy','Candy Horse',true,true),
('horse-lava','Lava Horse','A charcoal miniature with glowing magma seams.','♞','epic',740,116,'horse-lava','Lava Horse',true,true),
('horse-ocean','Ocean Horse','A turquoise miniature with shell and wave ornaments.','♞','rare',500,117,'horse-ocean','Ocean Horse',true,true),
('horse-royal','Royal Horse','A regal purple miniature with a jeweled crown.','♞','legendary',920,118,'horse-royal','Royal Horse',true,true),
('horse-cloud','Cloud Horse','A soft white miniature with cloud-like mane tufts.','♞','rare',490,119,'horse-cloud','Cloud Horse',true,true),
('horse-toxic','Toxic Horse','A lime-green miniature with playful radioactive glow.','♞','epic',720,120,'horse-toxic','Toxic Horse',true,true),
('horse-crystal','Crystal Horse','A translucent-look miniature with crystalline accents.','♞','epic',770,121,'horse-crystal','Crystal Horse',true,true),
('horse-copper','Copper Horse','A warm copper miniature with polished metal trim.','♞','rare',520,122,'horse-copper','Copper Horse',true,true),
('horse-silver','Silver Horse','A cool silver miniature with mirror-bright details.','♞','epic',720,123,'horse-silver','Silver Horse',true,true),
('horse-forest','Forest Horse','A woodland miniature with leaf-shaped ornaments.','♞','rare',510,124,'horse-forest','Forest Horse',true,true),
('horse-moon','Moon Horse','A midnight-blue miniature with crescent details.','♞','epic',740,125,'horse-moon','Moon Horse',true,true),
('horse-sun','Sun Horse','A bright amber miniature with a sunburst mane.','♞','epic',740,126,'horse-sun','Sun Horse',true,true),
('horse-arcade','Arcade Horse','A pixel-pop inspired miniature with electric trim.','♞','rare',530,127,'horse-arcade','Arcade Horse',true,true),
('horse-phantom','Phantom Horse','A pale spectral miniature with drifting wisps.','♞','legendary',930,128,'horse-phantom','Phantom Horse',true,true),
('horse-dragon','Dragon Horse','A fantasy miniature with small dragon-like fins.','♞','legendary',990,129,'horse-dragon','Dragon Horse',true,true),
('horse-unicorn','Unicorn Horse','A pastel miniature with a spiral crystal horn.','♞','epic',780,130,'horse-unicorn','Unicorn Horse',true,true),
('horse-honey','Honey Horse','A golden caramel miniature with honeycomb charms.','♞','rare',500,131,'horse-honey','Honey Horse',true,true),
('horse-mint','Mint Horse','A fresh mint miniature with pearl accents.','♞','rare',490,132,'horse-mint','Mint Horse',true,true),
('horse-ruby','Ruby Horse','A ruby-red miniature with jewel-studded tack.','♞','epic',760,133,'horse-ruby','Ruby Horse',true,true),
('horse-sapphire','Sapphire Horse','A sapphire-blue miniature with crystalline trim.','♞','epic',760,134,'horse-sapphire','Sapphire Horse',true,true),
('horse-violet','Violet Horse','A vivid violet miniature with shimmering mane.','♞','rare',520,135,'horse-violet','Violet Horse',true,true),
('horse-snow','Snow Horse','A winter-white miniature with frosted decorations.','♞','rare',510,136,'horse-snow','Snow Horse',true,true),
('horse-halloween','Halloween Horse','A pumpkin-orange miniature with playful spooky charms.','♞','epic',750,137,'horse-halloween','Halloween Horse',true,true),
('horse-valentine','Valentine Horse','A candy-pink miniature with heart-shaped ornaments.','♞','rare',500,138,'horse-valentine','Valentine Horse',true,true),
('horse-steampunk','Steampunk Horse','A brass miniature with whimsical clockwork details.','♞','legendary',940,139,'horse-steampunk','Steampunk Horse',true,true),
('horse-prism','Prism Horse','A rainbow-iridescent miniature with shifting highlights.','♞','legendary',1050,140,'horse-prism','Prism Horse',true,true),
('horse-desert','Desert Horse','A sand-gold miniature with warm desert ornaments.','♞','rare',520,141,'horse-desert','Desert Horse',true,true),
('horse-royal-black','Black Royal Horse','A black lacquer miniature with gold royal trim.','♞','legendary',970,142,'horse-royal-black','Black Royal Horse',true,true),
('horse-pearl','Pearl Horse','A creamy pearl miniature with opalescent accents.','♞','epic',730,143,'horse-pearl','Pearl Horse',true,true),
('horse-jade','Jade Horse','A jade-green miniature with carved ornamental details.','♞','epic',740,144,'horse-jade','Jade Horse',true,true),
('horse-comet','Comet Horse','A cosmic miniature with a streaming comet tail.','♞','legendary',990,145,'horse-comet','Comet Horse',true,true),
('horse-bubblegum','Bubblegum Horse','A playful bubblegum-pink miniature with glossy trim.','♞','rare',470,146,'horse-bubblegum','Bubblegum Horse',true,true),
('horse-magma','Magma Horse','A molten orange miniature with ember mane accents.','♞','epic',760,147,'horse-magma','Magma Horse',true,true),
('horse-aurora','Aurora Horse','A northern-lights miniature with teal and violet sheen.','♞','legendary',980,148,'horse-aurora','Aurora Horse',true,true),
('horse-chess','Chess Horse','A black-and-ivory miniature inspired by a chess knight.','♞','rare',530,149,'horse-chess','Chess Horse',true,true),
('horse-starlight','Starlight Horse','A simple midnight miniature with tiny star ornaments.','♞','rare',490,150,'horse-starlight','Starlight Horse',true,true)
on conflict(slug) do update set
 name=excluded.name,description=excluded.description,icon=excluded.icon,rarity=excluded.rarity,
 price=excluded.price,sort_order=excluded.sort_order,art_key=excluded.art_key,
 model_name=excluded.model_name,collectible=true,active=true;

create or replace function public.morrow_buy_gift(p_slug text)
returns uuid language plpgsql security definer set search_path=public as $$
declare g public.gift_catalog%rowtype; is_owner boolean; b bigint; new_id uuid; bg text; bg_hex text; serial_no bigint;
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
 bg := (array['Obsidian','Aurora','Rose Nebula','Emerald Mist','Golden Haze','Moonlit','Arctic Glow','Crimson Velvet','Sakura Bloom','Cosmic Drift'])[1+floor(random()*10)::int];
 bg_hex := case bg
  when 'Aurora' then '#214b62' when 'Rose Nebula' then '#5a294e'
  when 'Emerald Mist' then '#214b43' when 'Golden Haze' then '#69502b'
  when 'Moonlit' then '#303b65' when 'Arctic Glow' then '#34536c'
  when 'Crimson Velvet' then '#652d3d' when 'Sakura Bloom' then '#69435c'
  when 'Cosmic Drift' then '#382b63' else '#20232d' end;
 insert into public.user_gifts(catalog_id,owner_id,model_name,background_name,background_hex,edition,level)
 values(g.id,auth.uid(),coalesce(g.model_name,g.name),bg,bg_hex,'Morrow Horse Collection',1)
 returning id into new_id;
 insert into public.morrow_horse_serials(gift_id) values(new_id) returning id into serial_no;
 update public.user_gifts set model_serial=serial_no where id=new_id;
 return new_id;
end; $$;
grant execute on function public.morrow_buy_gift(text) to authenticated;
