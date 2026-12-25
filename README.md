# Plotora
1. Run supabase/migrations/001_init.sql once in the Supabase SQL Editor.
2. Copy .env.example to .env.local and add your project URL and anon public key.
3. npm install && npm run dev
4. Sign up at /account, then make yourself admin:
   update profiles set role='admin' where id=(select id from auth.users where email='YOUR_EMAIL');

# Plotora