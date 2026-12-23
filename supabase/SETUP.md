# Colouring library setup (Supabase)

1. supabase.com -> New project (a NEW one, separate from Kwillit). Pick a region near you.
2. Authentication -> Sign In / Providers -> Email: keep it ON, keep "Allow new users to sign up" ON, and keep "Confirm email" ON (this proves each family owns the email they sign up with).
3. Authentication -> URL Configuration: set Site URL to https://kwibo.kwillit.com
4. SQL Editor -> paste `supabase/setup.sql` -> Run. Then approve emails: `insert into public.approved_emails (email) values ('you@example.com'), ('other-family@example.com') on conflict do nothing;` (add a family any time the same way; remove one with `delete from public.approved_emails where email = '...'`).
5. On your computer: download the 29 topic ZIPs + `coloring-catalog.json` from Drive, then
   `python3 prepare-app-assets.py --archives ./downloaded-coloring-library --catalog ./coloring-catalog.json --output ./coloring-app-data`
6. In Project Settings -> API copy the Project URL and the `service_role` key. Then:
   `export SUPABASE_URL=...` `export SUPABASE_SERVICE_KEY=...` (keep the key on your computer only)
   `python3 tools/upload-library.py --data ./coloring-app-data --dry-run` then again without `--dry-run`.
7. Families sign up inside the app (Colour a Picture -> Create account), confirm the email Supabase sends, then sign in. Only approved emails see pictures.
8. Send the Project URL and the public `anon` key (never the service_role key) so they can be put in `js/supabase-config.js`.
