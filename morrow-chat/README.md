# MORROW CHAT

A polished, real-time community chat.

## Setup
1. Create a Supabase project.
2. Run all SQL in `supabase/schema.sql` using the SQL Editor.
3. In Authentication settings, disable email confirmations (the app uses username/password accounts).
4. In `index.html`, replace `YOUR_SUPABASE_URL` and `YOUR_SUPABASE_ANON_KEY` with the project's Project URL and anon/publishable key.
5. Deploy the contents of this folder with GitHub Pages.
6. Register the owner account using username `Morrow`.
7. In Authentication → Users, copy that account's UUID. Replace `USER_UUID` in the owner bootstrap statement at the bottom of `schema.sql` and run it once.

The owner role is assigned in the database, not by trusting a client-side username. Never put a service-role or secret key in this repository.

## Features
- Username/password registration and sign-in
- Database-enforced unique usernames
- Live community messages and online presence
- Profile avatar URL and bio
- Verified checkmark and animated VIP treatment
- Owner management panel for verification and VIP
- Message editing and owner moderation

The public interface does not display infrastructure or provider branding.