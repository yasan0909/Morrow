-- MORROW AI PROFILE SETUP
-- Run this AFTER creating the Jarvis account through the Morrow sign-up screen.
alter table public.profiles add column if not exists display_name text, add column if not exists is_ai boolean not null default false;
update public.profiles set display_name='Jarvis AI',bio='Morrow''s Official AI',is_ai=true where lower(username)='jarvis';
