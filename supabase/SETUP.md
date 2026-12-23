# Colouring library setup (Supabase)

1. supabase.com -> New project (a NEW one, separate from Kwillit). Pick a region near you.
2. Authentication -> Sign In / Providers -> Email: keep on; turn OFF "Allow new users to sign up"; turn OFF "Confirm email" if you create the user by hand.
3. Authentication -> Users -> Add user -> your family email + a strong password (tick Auto Confirm). This one login is used on every device.
4. SQL Editor -> paste `supabase/setup.sql` -> Run.
5. On your computer: download the 29 topic ZIPs + `coloring-catalog.json` from Drive, then
   `python3 prepare-app-assets.py --archives ./downloaded-coloring-library --catalog ./coloring-catalog.json --output ./coloring-app-data`
6. In Project Settings -> API copy the Project URL and the `service_role` key. Then:
   `export SUPABASE_URL=...` `export SUPABASE_SERVICE_KEY=...` (keep the key on your computer only)
   `python3 tools/upload-library.py --data ./coloring-app-data --dry-run` then again without `--dry-run`.
7. Send the Project URL and the public `anon` key (never the service_role key) so they can be put in `js/supabase-config.js`.
