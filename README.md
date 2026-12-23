# Kwibo Pals

Simple two-player and play-against-Robo games for kids. Plain HTML, CSS and JavaScript (ES modules): no build step, no accounts, no tracking, no ads.

- **Board:** Tic-tac-toe, Connect Four, Dots & Boxes
- **Word:** Hangman, Word Scramble
- **Brain:** Memory Match, Math Duel
- **Quick play:** Rock Paper Scissors, Whack-a-Mole, Tap Race
- **Art studio:** Free Draw, Colour a Picture, Colour by Number
- **Puzzles:** Sliding Tiles, Jigsaw, Mini Sudoku (4x4 and 6x6), Maze, Word Search

## Ages and levels (4 to 12)

Each player has an age. Games show an "Ages N+" tag, and the level defaults to the younger player's age: 4-5 Starter, 6-7 Easy, 8-9 Medium, 10-12 Hard. Puzzles, Memory, Math, Scramble and Hangman have a Starter level; other games have Easy, Medium and Hard. A player can always pick another level.

## Player profiles

Kids can make a player: username, picture, age and a 3 or 4 number PIN. They log in from the picker, can switch or add a second player in the middle of a game (the + or switch button on the score card), and their name, picture, age, look and win count are remembered. PIN recovery happens on the site: a secret question the child chose, or the 4 number grown-up code set with the first player.

By default everything is stored in this browser's `localStorage` (`playpals.*`) and never sent anywhere. PINs, answers and the grown-up code are stored as salted SHA-256 hashes. In this local mode profiles live on one device and clearing site data removes them. This is a convenience lock for a shared family device, not account security.

## Family sync (optional, off by default)

A grown-up can make a family account (email + password, Supabase Auth + Postgres) so the kids' players, pictures, ages, PIN locks, scorecards and best puzzle times follow them to other phones and iPads. It is **switched off** until `enabled` is set to `true` in `js/cloud-config.js`; while off, the app shows no cloud UI and loads no Firebase code. When on, the app still plays from `localStorage` and syncs in the background (offline-safe, last write wins per document). Firebase's SDK (v10.7.1 from gstatic.com) loads only on a device where a grown-up has signed in.

- Setup steps for the owner: [`docs/CLOUD_SETUP.md`](docs/CLOUD_SETUP.md) (Supabase setup, security-rule notes and privacy/COPPA notes)
- Database and security rules: [`supabase/setup.sql`](supabase/setup.sql) (colouring library) and [`supabase/cloud.sql`](supabase/cloud.sql) (family sync)
- Code: `js/cloud-config.js` (switch + public config), `js/cloud.js` (adapter interface + Supabase implementation), `js/supa.js` (sign-in session shared with the colouring library), `js/sync.js` (local-first sync engine), `js/family.js` (grown-up screens)
- Tests: `node tests/cloud.test.js` (Playwright, fake in-memory cloud shared by two browser contexts; no network)
- Four looks the player can switch at any time: Candy, Clay, Comic, Neon (saved on the device)
- Player names, look and sound setting are saved in `localStorage` (keys start with `playpals.`). Nothing leaves the device.
- Robo has Easy, Medium and Hard levels where it makes sense.

## Run locally

ES modules need a web server (not `file://`):

```
python3 -m http.server 8080
```

Then open http://localhost:8080

## Add a game

1. Create `js/games/<id>.js` exporting `{ id, name, cat, blurb, levels, modes, mount(root, ctx) }` (see `tictactoe.js`).
2. Add it to `GAMES` in `js/main.js` and an icon to `ICONS` in `js/ui.js`.

`ctx` gives the game: `names`, `cpu`, `level`, `first`, `setStatus`, `setTurn`, `setSub`, `mood`, `sfx`, `later` (tracked timeout), `cleanup`, and `end({ winner: 0 | 1 | -1, text })`.

## Deploy

Static files only: GitHub Pages, Vercel or Netlify. Point the site root at this folder.
