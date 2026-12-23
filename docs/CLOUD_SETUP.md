# Family sync + colouring library: Supabase setup

Everything (family accounts, kids, scorecards and the private colouring library) runs on ONE Supabase project.
Project URL and publishable key are in `js/cloud-config.js` (public by design; never put the secret/service_role key in the repo).

1. Supabase > Authentication > Sign In / Providers > Email: sign-ups ON, **Confirm email OFF** (the app signs the grown-up in right after creating the account).
2. Authentication > URL Configuration: Site URL `https://kwibo.kwillit.com` (used by password-reset links).
3. SQL Editor: run `supabase/setup.sql`, then `supabase/cloud.sql`. Both are safe to re-run.
4. Upload the colouring pictures from your computer with `tools/upload-library.py` (see `supabase/SETUP.md`).
5. Set `enabled` in `js/cloud-config.js` to `false` to switch all cloud features off again.

What the database enforces (cloud.sql): a signed-in grown-up can only read/write rows whose `uid` is their own; at most 8 kids per family;
kid name 1-12 characters, age 4-12, PIN length 3 or 4; the consent record can never be changed after it is made; deleting the account removes every row.

Free-plan notes: a project with no use for about a week is paused (data is kept; restore it from the dashboard). Built-in auth emails are rate limited
(only password-reset emails are sent now). The privacy page (`privacy.html`) describes what is stored; have it reviewed before wider use.

## How a grown-up gets in (front door)
When cloud is on, the first screen has two buttons. **Sign up** (first time only): grown-up email, password, two consent boxes, then a 4 number PIN
(stored hashed in the family record). **Sign in**: asks only for the 4 number PIN on a device that already has the family login (5 wrong tries = 30 s wait);
on a new device, or if the stored login is gone, it asks for email and password once, and the PIN comes down from the cloud. A correct sign-in unlocks the whole app
(games, Art studio, the colouring library) for that browser session; the **Lock** button on the players screen locks it again. There is no separate sign-in inside Colour a Picture.
