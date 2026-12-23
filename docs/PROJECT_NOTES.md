# Kwibo Pals: project record

Name: **Kwibo Pals** (chosen by the owner on 24 Dec 2026, replacing the working name Play Pals). Planned address: **https://kwibo.kwillit.com**. A web app of simple games for kids aged 4 to 12. Plain HTML, CSS and JavaScript, no build step, no server, no tracking. Built in a Claude Code session on 22 to 24 December 2026 for the owner of the Kwillit apps.

Status at the time of writing: built and tested locally in `/home/user/kids-games` (git repo, one commit plus later uncommitted work, **not pushed anywhere yet**). Nothing is live. A GitHub repo and a web address are still needed (see "What is needed from the owner").

---

## 1. Everything the owner asked for (in order, quoted or closely paraphrased)

1. "Remind me to build a web app with small kids games like tic tac toe and hangman. Give me other games suggestions." (Reminder parked in the Kwillit repo `TODO.md`; suggestions given.)
2. "Start building immediately, make the interface cute, unique and playful. Mostly needs to be 2 player or vs computer games. Place to input player names, which needs to be saved for future games. Categorize type of games on the home page, and opening those shows more games inside each category. Whatever directions you need, list them with the best recommendations and then ask me. Execute quickly."
3. Answers to my questions: **separate repo and domain**; **English only**; categories **Board, Word, Brain, Quick play**; for the look: "I need to see what these options look like... give me a lot more visual options to pick from" (I made a page of 8 styles).
4. "Develop options 1, 7 & 8 - and keep the options on a toggle or switch for the user to pick which interface they want. I like also the neon interface but the lines and texts and shapes need to be smooth. If you can do that, include that option as well." (Options 1 = Candy pop, 7 = Soft clay, 8 = Comic pop, plus a smooth Neon.)
5. "Make sure the interface/web app is compatible with phones and iPads."
6. "Would you be able to add painting/coloring/drawings features - either blank canvas or kids can pick drawings to color, or numbered drawings where they fill with colors."
7. "What about puzzles? Could you design different types of puzzles as well."
8. "Can we have games ranging from 4 years old to 12 year olds - maybe have an age selector at the beginning shows them appropriate games or levels of difficulty? If you have a better way to arrange it, then go for it. Even for like puzzles - difficulty levels will be vital."
9. "Tell me what you need from me and the steps to complete."
10. "Can we have a small login page for each kid where they set their username and a 3 or [4] digit pin - there needs to be an easy way to recover pins on the site itself, and they can log in to their own user profiles, set profile pics, and their ages. Next time they login, their info pops up so they don't have to set it every time. If one child is logged in and playing, it should be easy for the second child to login and for them to continue playing."
11. "Make sure a second kid can log in for kids to play 2 player games."
12. "Give me some unique logo options for the web app - it has to be unique - use canva or any other design skill you have to generate options that will not clash with existing apps."
13. "Record all instructions, requirements, feedback and all data from your end into a new .md file." (This file.)

## 2. Requirements (consolidated)

**Audience and tone:** kids 4 to 12; cute, unique, playful; big tap targets; sound effects with a mute button; a friendly mascot that reacts.

**Play modes:** mostly 2 players or versus the computer ("Robo"). Solo activities exist for art and puzzles.

**Home and navigation:** home page shows categories; opening one lists its games. Categories now: Board, Word, Brain, Quick play, Art studio, Puzzles.

**Players:** names saved for next time; profiles with username, picture, age, 3 or 4 number PIN; recovery on the site itself; quick login for a second kid, including in the middle of a game.

**Looks:** four switchable looks: Candy, Clay, Comic, Neon (smooth, rounded, not pixelated). Choice is saved.

**Devices:** phones (portrait and landscape), iPads, desktop browsers. Add to Home Screen supported.

**Ages and levels:** age 4 to 12; games tagged with a minimum age; level defaults to the younger player's age; every puzzle has difficulty levels.

**Hosting plan:** separate GitHub repo, separate (sub)domain. English only.

**Privacy:** no accounts on a server, no ads, no analytics. Everything stays in the browser.

## 3. What was built

### Games (18)

| Category | Game | Players | Min age | Levels |
|---|---|---|---|---|
| Board | Tic-tac-toe | 1 or 2 | 4 | Easy, Medium, Hard (Robo skill; Hard uses minimax and never loses) |
| Board | Connect Four | 1 or 2 | 5 | Easy, Medium, Hard (Hard looks 4 moves ahead) |
| Board | Dots & Boxes | 1 or 2 | 6 | Easy, Medium, Hard |
| Word | Hangman | 1 or 2 (2P: one types a secret word) | 6 | Starter (10 lives, first letter shown), Easy (8), Medium (7), Hard (6, long words) |
| Word | Word Scramble | 1 or 2 | 6 | Starter (3 to 4 letters, 45 s), Easy, Medium, Hard |
| Brain | Memory Match | 1 or 2 | 4 | Starter 6 cards, Easy 12, Medium 16, Hard 20 |
| Brain | Math Duel | 1 or 2 | 6 | Starter (add up to 10), Easy (add/subtract to 20), Medium (adds ×), Hard (adds ÷ and bigger numbers) |
| Quick play | Rock Paper Scissors | 1 or 2 | 4 | best of 5 (first to 3) |
| Quick play | Whack-a-Mole | 1 or 2 (split screen) | 4 | Easy, Medium, Hard |
| Quick play | Tap Race | 1 or 2 | 4 | Easy, Medium, Hard |
| Art | Free Draw | solo | 4 | brush sizes, rainbow, eraser, undo, clear, save PNG |
| Art | Colour a Picture | solo | 4 | pictures filtered by level |
| Art | Colour by Number | solo | 5 | pictures filtered by level; only the colours a picture uses are shown |
| Puzzle | Sliding Tiles | solo | 4 | Starter (3x3, lightly shuffled), Easy 3x3, Medium 4x4, Hard 5x5 |
| Puzzle | Jigsaw (tap two pieces to swap) | solo | 4 | Starter 2x2, Easy 3x3, Medium 4x4, Hard 5x5 |
| Puzzle | Mini Sudoku | solo | 6 | Starter/Easy/Medium 4x4 (3/6/9 blanks), Hard 6x6 |
| Puzzle | Maze (drag, arrows or keyboard) | solo | 4 | 4x4, 6x6, 9x9, 14x14 |
| Puzzle | Word Search | solo | 6 | Starter 5x5 (3 words, across), Easy 7x7 (across and down), Medium 9x9 (adds diagonals), Hard 11x11 (all 8 directions, 9 words) |

Colouring pictures (11): Apple, Balloon, Ice cream, Star (Starter); Fish, Rocket (Easy); House, Butterfly, Cat (Medium); Flower, Castle (Hard). Every region has a colour number 1 to 8 (Red, Orange, Yellow, Green, Sky blue, Blue, Purple, Pink). The same drawings are also used as the images in Sliding Tiles and Jigsaw.

Puzzle shell (shared): level pills, timer, move/swap counter, best time per profile and level, "New puzzle", confetti on solving.

### Ages and levels

- Level for an age: 4 to 5 = Starter, 6 to 7 = Easy, 8 to 9 = Medium, 10 to 12 = Hard.
- With two players the level follows the **younger** player. Playing Robo uses Player 1's age.
- Games that have no Starter level map Starter to Easy and show three level pills.
- A level the player picks by hand is kept until an age changes; changing any age clears picked levels.
- Games above the younger player's age show "Ages N+ · with help" and sort to the bottom of their category (still playable).

### Profiles (all on this device)

- Create: username (1 to 12 letters, unique), picture (16 emoji animals/objects × 8 background colours), age 4 to 12, a 3 or 4 number PIN typed twice on a big number pad, an optional secret question (animal, colour, food, best friend's name), and, for the first profile only, a 4 number **grown-up code**.
- Log in: tap your picture, type your PIN (auto-submits at your PIN length). Five wrong tries pause logging in for 30 seconds.
- Recover a PIN: "Forgot my PIN" offers (a) answer the secret question, or (b) ask a grown-up (grown-up code). Either leads to a new PIN and logs in.
- Remembered: name, picture, age, look (theme), win count, played count, best puzzle times. The login picker lists known players on the next visit.
- Seats: Player 1 and Player 2. Each seat is a profile or a guest. Home screen has Switch / Log in buttons. In a game, each score card has a switch button (the + on Robo's card adds a second player). Logging in a second kid while playing Robo switches the game to 2 players and restarts the round. The game setup screen also has "Invite a friend to play" / "Player 2: log in".
- Edit profile: change picture, name, age; change PIN (needs the current PIN); log out; delete (needs the PIN, then confirm).
- Login stays active while the tab is open (`sessionStorage`). A new visit shows the picker.

### Looks

Four themes, set by design tokens on `:root[data-theme=...]` in `css/style.css`.

| Look | Fonts | Feel |
|---|---|---|
| Candy (default) | Baloo 2 + Nunito | pastel pink page, thick bottom shadows, big rounded tiles |
| Clay | Fredoka + Nunito | soft lilac, raised pillow buttons with inset fields |
| Comic | Bangers + Nunito | yellow halftone page, thick black outlines, hard shadows |
| Neon | Fredoka + Nunito | dark navy, smooth glowing outlines (not pixel font) |

### Responsive and device support

- Mobile-first, max width 560 px on phones; wider layout (860 px, three columns) from 700 px for iPads; compact layout for landscape phones (short screens).
- Boards size from the screen height so a game fits without scrolling in landscape.
- Safe-area insets honoured; 16 px+ inputs to stop iOS zoom; touch-action tuned; `100dvh`.
- Add to Home Screen: `manifest.webmanifest`, apple-touch icon, theme colour.
- Reduced-motion respected.

## 4. Technical record

### Folder (`/home/user/kids-games`)

```
index.html                 entry; sets saved look before paint
privacy.html               plain-language privacy page
manifest.webmanifest, icon.svg, icon-192.png, icon-512.png, apple-touch-icon.png
css/style.css              all four looks, layout, tablets, landscape
js/main.js                 router, home, category, game shell, seats
js/ui.js                   helpers, icons, mascot, sound (Web Audio), confetti, level helpers
js/profiles.js             profiles, PIN pad, login, recovery, editor, seat sheet
js/games/*.js              one module per game; words.js, pictures.js, artui.js, puzzles.js, paint.js
docs/PROJECT_NOTES.md      this file
README.md                  how to run, add a game, deploy
```

### Game module contract

`export default { id, name, cat, blurb, minAge, lv4, levels, modes, solo, mount(root, ctx) }`.
`ctx` provides `names`, `cpu`, `level`, `age`, `first`, `round`, `setStatus`, `setTurn`, `setSub`, `mood`, `sfx`, `later` (tracked timer), `cleanup`, `end({winner: 0|1|-1, text})`; solo games also get `uid` and `confetti`.

### Storage (browser only)

| Key | Where | Contents |
|---|---|---|
| `playpals.profiles` | localStorage | array of `{id, name, av:{e,c}, age, salt, pinHash, pinLen, q, aHash, theme, wins, played, created, last}` |
| `playpals.parent` | localStorage | `{salt, hash}` grown-up code hash |
| `playpals.seats` | sessionStorage | ids of the two logged-in seats |
| `playpals.guest` | sessionStorage | guest mode flag |
| `playpals.names`, `playpals.ages` | localStorage | guest names and ages |
| `playpals.theme`, `playpals.muted` | localStorage | look and sound |
| `playpals.prefs.<game>` | localStorage | chosen mode and level (null level = automatic) |
| `playpals.plvl.<id>` | localStorage | chosen puzzle/picture level |
| `playpals.best.<profileId>.<puzzle>.<level>` | localStorage | best time in seconds |

PINs, secret answers and the grown-up code are stored as salted SHA-256 hashes (Web Crypto; a simple fallback hash runs on non-secure pages). Salt is per profile, so changing a PIN keeps the secret answer valid.

### Security and privacy notes

- This is a convenience lock for a shared family device. It is not account security: anyone with the browser's developer tools can read or delete local data, and a 3 or 4 number PIN can be guessed offline.
- In local (guest) mode profiles do **not** follow a child to another phone or browser; clearing site data deletes them. Phase two (section 15) adds an optional grown-up family account; it needs the owner's Firebase project and a children's-privacy review (COPPA, GDPR-K) before launch.
- No photos are collected: pictures are emoji avatars only (chosen deliberately for child safety).
- No third-party scripts except Google Fonts (a CDN stylesheet).

## 5. Testing record

Browser tests use Playwright with a local static server. The scripts live in the session scratchpad (`.../scratchpad/kg/`), not in the repo:

| Script | What it covers | Last result |
|---|---|---|
| `smoke.js` | every classic game at several levels and modes, names and theme saving, screenshots of all four looks | all passed |
| `new.js` | Free Draw, Colour a Picture, Colour by Number (full completion), Sliding Tiles (BFS solved), Jigsaw, Sudoku (backtracking solved), Maze (DFS solved), Word Search | all passed |
| `levels.js` | age screen, automatic level from age, every level of every puzzle (including 6x6 sudoku and all-direction word search), memory/math/scramble/hangman by level | all passed |
| `prof.js` | create profile, hashing check, picker, wrong PIN, lockout, forgot PIN (question and grown-up code), second kid joins in a game, invite a friend, wins counted, edit, change PIN, delete | all passed |
| `dev.js` | 5 viewports (iPhone SE, iPhone 14, iPhone landscape, iPad portrait, iPad landscape) × 2 looks × all 18 games: no horizontal overflow, boards fit in landscape | clean |

Bugs found and fixed along the way: a CSS class clash (`.word` and `.face` reused by two features), an out-of-range maze index, a connect-four search routine, scoreboard text colour, header title overflow, guest row cramping on phones.

**Not done:** testing on real iPhones, iPads and Android devices (only browser emulation); no automated accessibility audit; no screen-reader pass beyond labels.

## 6. Logo work

Eight original SVG marks drawn from scratch, shown with a wordmark, app icon and tiny-size test: 1 Hand in hand (X and O), 2 High five, 3 Peekaboo, 4 Dice face, 5 Two bubbles, 6 PP monogram, 7 Tile face, 8 Robo. Artifact (private): https://claude.ai/artifact/JYke9CfJtS8Y9YURaNJ4Db

Uniqueness caveat: these are my own drawings, but I cannot search app stores or trademark registers. Search the name and mark in the Apple App Store, Google Play, USPTO, EUIPO and your local office before committing. "Play Pals" is a common phrase and may be crowded. Canva was not used: its output is raster and cannot be proven unique, so vector originals were drawn instead. Canva can still be used later for a polished brand kit.

Earlier style-direction page (8 looks): https://claude.ai/artifact/DtNT2H8UsxH59n4YE2y1zR

## 7. What is needed from the owner (steps)

1. **Create an empty public GitHub repo** (suggested `playpals`; no README or licence) and tell me its name so I can attach it and push. I cannot create repos.
2. **Choose the address**: suggested `play.kwillit.com`.
3. **Turn on GitHub Pages** (repo Settings > Pages): deploy from branch `main`, folder `/ (root)`, set the custom domain, tick Enforce HTTPS when offered.
4. **Add one DNS record** (I will give the exact value): `CNAME  play  ->  <github-user>.github.io`.
5. **Test on real devices**: iPhone, iPad, Android. Try Add to Home Screen. Report anything odd.
6. **Pick a logo** (number or mix) and confirm or change the name.

## 8. Open decisions and ideas

- Final name and logo (see section 6). Check availability first.
- Whether to add a cloud login so profiles work across devices (needs a backend, privacy review and consent flow).
- Whether to add photo avatars (not recommended for a kids' app).
- Possible additions: more pictures, more word lists, Arabic version, more two-player games (e.g. Battleship, Checkers), a parent area to view play time, sticker rewards.
- Possible store release later: wrap as an installable web app (PWA is already supported) or with Capacitor; app-store review would need a privacy policy and kids-category compliance.

## 9. Appendix: other things done earlier in the same session (for context)

- **Kwillit web app** (app.kwillit.com): Balance Trend card cleaned up (legend now Actual / Forecast / Last month, footnotes removed, "Difference" dropped from the label); Transactions list shows each day's spending total beside the date; each loan on the Loans page now sits in its own card; branded email action page `auth-action.html` added.
- **Kwillit Android code** (repo `moneyquill`): same cleanups committed for the next build (v25, unreleased).
- **Firebase email**: the sender domain `mail.kwillit.com` verified and working. Customising the action URL and template text is blocked by Firebase ("Email template updates are currently unavailable for this project"). Options: contact Firebase Support, or leave as is. SMTP via Resend (`smtp.resend.com`, port 465, user `resend`, a sending-only API key) was explained but not enabled.
- **iOS idea** parked in the Kwillit `TODO.md`: build with Capacitor on a hosted Mac (GitHub Actions or Codemagic), TestFlight and App Store; needs the $99/year Apple Developer Program. xtool was ruled out (it builds SwiftPM apps, not Capacitor projects).
- **Kids games idea** was first parked in the Kwillit `TODO.md`, then built here.

## 10. How to run

```
cd /home/user/kids-games
python3 -m http.server 8080        # then open http://localhost:8080
```

No install step. Deploy by pushing the folder to a static host.

## 11. Update: logo chosen and name shortlist

- **Logo chosen: option 8, "Robo"** (owner: "for lack of better option, let's stick to option eight"). Files: `logo.svg` (mark, used in the home header), `icon.svg` (browser tab icon, lavender tile), `favicon.ico` (16, 32, 48 px), `favicon-32x32.png`, `apple-touch-icon.png` (180 px, opaque), `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` (safe-zone padding for Android adaptive icons), `manifest.webmanifest`. The tiny sizes use a bolder, larger Robo so the face still reads at 16 px.
- **Renaming the app**: the name lives in `APP_NAME` in `js/main.js`, the `<title>`, `description` and apple title in `index.html`, and `manifest.webmanifest`.
- **Name shortlist (availability NOT checked)**, tied to Kwill(it), the quill brand, and to Robo:
  1. **Kwillbo** (Kwill + Robo): short, coined, fits the logo. Recommended.
  2. **Kwilly Play**: friendly, sits naturally at `play.kwillit.com`.
  3. **Kwillville**: a little town of games, one street per category.
  4. **Kwill & Robo**: a storybook duo, good for characters and stickers.
  5. **Kwillpals**: close to the current name, with the brand tie.
  - Avoid "Kwillbot(s)": sounds like QuillBot, an existing writing product.
  - Not tied to Kwill: Bleepville, Wobblebot, Giggle Gadget, Robo Rumpus, Beepsy.
  - A made-up K spelling avoids many "Quill..." names, but names that sound alike can still conflict. Check the App Store, Google Play, domain names and trademark registers (USPTO, EUIPO, local) before choosing.

## 12. Update: final name and address

- **Name: Kwibo Pals.** **Address: https://kwibo.kwillit.com** (subdomain of kwillit.com).
- The repo root now has a `CNAME` file (`kwibo.kwillit.com`) and `.nojekyll`, which GitHub Pages needs for the custom domain.
- Steps to go live: create the public repo, grant access, push, turn on Pages with the custom domain, add one DNS record (`CNAME kwibo -> <github-user>.github.io`), enforce HTTPS, test on devices.
- Logo files and the Robo mark are unchanged. Some older sections of this file still say "Play Pals" because they record what happened at the time; the app itself now says Kwibo Pals.

## 13. Update: live site, scorecards, avatars

- **Live:** https://kwibo.kwillit.com (HTTPS on, DNS via a Cloudflare CNAME to `abdallahfauze.github.io`). Repo: https://github.com/abdallahfauze/kwibo-pals (branch `main`; pushing to `main` redeploys within about a minute).
- **Scorecards:** each pair of players (two profiles, two guests, or a player and Robo) has a head-to-head record per game, kept in `localStorage` (`playpals.scores`) so it continues across visits. The Scorecard button on every two-player game opens totals, a per-game breakdown, "Reset this game only", "Start a new scorecard (all games)" (both need a second tap) and a "Keep score between visits" switch (off = this visit only, nothing new saved).
- **Avatars:** 16 emoji pictures plus 24 original cartoon characters (`js/avatars.js`): Brave Knight, Royal Star, Space Explorer, Shadow Ninja, Pirate Captain, Star Wizard, Sparkle Fairy, Super Hero, Ocean Mermaid, Friendly Dragon, Dino Pal, Beep Bot, Cosmo Alien, Rainbow Unicorn, Hero Cat, Pocket Panda, Jungle Explorer, Little Chef, Mad Scientist, Speedy Racer, Viking Hero, Sunny Cowboy, Forest Elf, Super Sleuth. Human characters take one of five skin tones; every avatar sits on one of eight colours. Profile avatar data: `{k: 'wizard', t: 3, c: 2}` for characters or `{e: 5, c: 2}` for emoji.
- **No licensed characters.** Characters from games, cartoons and movies are owned by their studios and can cause app-store takedowns, so only original characters are used.
- **Phase two (planned): cross-device profiles.** A grown-up family account (email and password) with kid profiles, avatars, ages, PIN hashes and scorecards stored in a cloud database, so a child can log in from a phone or an iPad. Needs a Firebase or Supabase project, strict per-family access rules, a parent-consent step, and an updated privacy page for children's data (COPPA, GDPR-K). To be built on a separate branch so the live site is never affected.

## 15. Update: phase two, cross-device family accounts (branch `cloud-sync`, NOT merged)

Owner's request: "persistent data across multiple devices like kids profiles and their avatars... they could login through my phone sometime to play or from their iPads."

**Status:** built and tested on branch `cloud-sync` only (GitHub Pages deploys `main`, so the live site is unchanged). Shipped **disabled** (`enabled = false` in `js/cloud-config.js`, empty Firebase placeholders): with the switch off there is no cloud UI and no Firebase code is loaded, so merging is safe before the Firebase project exists. The owner still has to do the steps in `docs/CLOUD_SETUP.md`.

### Design
- **Local-first.** The app always reads and writes `localStorage` exactly as before (guest/local mode is the default and unchanged). A signed-in family additionally syncs in the background.
- **Backend:** Firebase Auth (email + password) and Firestore, modular web SDK v10.7.1 loaded by dynamic `import()` from `https://www.gstatic.com/firebasejs/10.7.1/` only on a device where a grown-up signed in. A separate Firebase project (`kwibo-pals`) from the finance app.
- **Data model:** `families/{uid}` {createdAt, consent{at,version,adult:true}, kidIds[], parent{salt,hash,u}}; `families/{uid}/kids/{kidId}` (id, name, av, age, salt, pinHash, pinLen, q, aHash, theme, wins, played, best{"puzzle_level":seconds}, created, updatedAt); `families/{uid}/scores/{pairKey}` {since, games, u}. Max 8 kids (rules cap `kidIds`; the app also blocks a 9th).
- **Sync rules:** pull on app start, tab focus (min 4 s apart), after sign-in, on coming back online, and on "Sync now"; push (debounced 0.7 s) after any profile, grown-up code, score or best-time change. Last write wins per document by `updatedAt` (stamped by the app when it sees a change); best times keep the lowest, wins/played keep the highest, deletes win. There is no stored queue: "pending" means "local differs from what the cloud last confirmed", so offline edits survive reloads and retry with back-off. Cloud writes never block play.
- **Files:** `js/cloud-config.js` (switch + public config), `js/cloud.js` (adapter interface, Firebase implementation, error messages; tests inject `window.__cloudAdapter` or call `setAdapter`), `js/sync.js` (engine, link/unlink, delete account), `js/family.js` (grown-up screens), `firestore.rules`, `tests/cloud.test.js`, `docs/CLOUD_SETUP.md`. Small hooks: `store.set` in `js/ui.js` fires a `playpals:store` event; `js/profiles.js` exports sheet/pad and a few accessors; `js/main.js` has the "Family sync" entries, scores carry a `u` timestamp, and a "new scorecard" now stores an empty record instead of deleting the key (so the reset syncs).
- **UI (grown-up only, behind the grown-up code when one exists):** create account (email, password, "I am a parent or guardian", "I agree to the privacy page", nickname hint), then an explicit "which local players to upload" step; sign in on another device (pulls all kids, each child logs in with their own PIN; Firebase Auth keeps the device linked until sign-out); forgot password (reset email); manage (list kids, remove a kid, sync now, download my data as JSON, sign out this device with or without keeping the kids, delete family account and all data after re-entering the password). A small dot shows Synced / Syncing / Offline / Sync problem / Sign in again. Kid screens show no email or password fields.
- **Privacy page** updated for cloud mode (what is stored, why, no ads/analytics/sharing, how to delete, `support@kwillit.com` placeholder, guest mode stores nothing off the device).

### Known limitations
- Rules (`firestore.rules`) are written carefully but **untested against the Firebase emulator**; the real Firebase adapter (`js/cloud.js`) was not run against a live project either (no network or keys available). Only the sync engine and UI were tested, against a fake in-memory backend. Expect a small fix-up round on first real use.
- Last write wins per document: two devices editing the same kid or scorecard while apart can lose the older change (best times and win counts merge safely).
- A 3 or 4 number PIN hash stored in the cloud can be guessed offline by anyone who gets into the grown-up's account; the account password is the real lock.
- Local kids that were not uploaded stay on their device only; a kid with the same name as a family kid is shown as not uploadable. The cloud pull only refreshes the picker or home screen, never a running game.
- App Check is not wired in (listed as optional in `CLOUD_SETUP.md`).
- Needs a lawyer's review (COPPA, GDPR-K, consent wording, data location) before real launch.

## 14. Update: neutral looks and a big Art studio library

- **Looks:** the first-launch look is now **Mint** (light green, neutral). New dark looks: **Ocean** (dark blue) and **Graphite** (dark grey), alongside the existing dark Neon. Candy, Clay and Comic remain. Seven looks in all. The default look is no longer written to storage, so only a deliberate choice is saved.
- **Art studio library:** 159 original pictures (was 11) in 14 types: Heroes, Fashion, Racers, Blocks, Pixel, Animals, Dinosaurs, Vehicles, Space, Fairy tales, Food, Nature, Sports, Places. Code: `js/games/library.js` (generators for animals, heroes, fashion, race cars, toy bricks and pixel art, plus hand-built scenes) merged in `js/games/pictures.js`. Every picture has regions numbered 1 to 8 for Colour by Number, and a level from region count (Starter up to 5 regions, Easy 6 to 8, Medium 9 to 11, Hard 12+; the tiny 6x6 pixel pictures are Starter).
- **Chooser:** shows six pictures at a time. The **New pictures** button swaps in six unseen ones (no repeats until the pool is used up), there are type chips (All, Heroes, Fashion, ...) and level pills. The same drawings are also the images in Sliding Tiles and Jigsaw.
- **Licensed characters:** Spider-Man, Marvel and DC heroes, Barbie, Peppa Pig, Lego, Minecraft, Need for Speed and similar were **not** drawn: they are owned by their companies and using them or close lookalikes in an app risks takedowns and legal letters. Original characters in the same spirit were made instead (heroes with capes and emblems, doll-style fashion characters, race cars, toy-brick builds, blocky pixel art, a cartoon animal family). If the owner obtains a licence, the official artwork can be wired in.
- Gallery of all pictures (private artifact): https://claude.ai/artifact/Hh6PziAARvQD5MD96vxGA5

## 15. Update: more pictures and "My pictures"

- **Library now 205 original pictures** (was 159). New types: Castles (7), Scenery (9: lake, beach, sunset, farm, snowy village, city, desert, cabin, rainbow meadow), more Cars (16 in all: police, ambulance, convertible, jeep, tow truck, limo, vintage, ice-cream van and the earlier ones; the old "Racers" type is now "Cars"), Space (12: shuttle, mega rocket, station, lander, moon walk, alien planet and others), Ships (8: pirate, cruise, submarine, canoe, speedboat, tugboat, lighthouse, sailing boat) and Fashion (18: more outfits plus a dress, shoes, handbag, sun hat, sunglasses and tiara). Code in `js/games/library2.js`.
- **My pictures** (Colour a Picture only): a family can add their own black-and-white colouring pages (PNG or JPG) from the phone or iPad. They are shrunk to at most 1000 px on a white page and kept in this browser's IndexedDB (`playpals-mypics`). They are never uploaded. Colouring works by tap-to-fill with a tolerance so soft edges are covered; black lines are never filled. Undo (12 steps), start over, save PNG, remove picture. Code in `js/games/mypics.js`.
- **Famous characters (Spider-Man, Marvel, DC, Barbie, Peppa Pig, Lego, Minecraft, Need for Speed and so on):** the owner asked for these on the basis that the app is personal and unpublished. It is in fact on a public address with a public repo, so no studio characters were drawn into it. The "My pictures" feature is the route for them: pictures the family saves on their own device stay on that device and are not part of the public site.

## 16. Update: cloud sync wired to Firebase, My pictures import shortcuts

- **Firebase project `kwibo-pals`** config is in `js/cloud-config.js`. Checked from outside: Email/Password sign-in is enabled and the key is valid; Firestore exists and refuses anonymous access. A throwaway-account probe showed **`firestore.rules` is not published yet** (the grown-up's own family document could not be written, which is the default locked state). `enabled` is therefore `false` on main for now. **To switch cloud sync on:** publish `firestore.rules` in Firebase console > Firestore Database > Rules, then set `enabled = true` in `js/cloud-config.js` and push. All 98 cloud tests pass with `enabled = true` and the real config.
- **My pictures** can now take a whole **PDF pack** (every page becomes a picture, rendered on the device with a vendored copy of pdf.js in `vendor/pdfjs/`, Apache-2.0), **paste** (copied picture or link), **drag and drop**, **Add from link** (works only where the other site allows downloads; otherwise the app explains Copy / Save to Photos), plus the existing multi-select.

## 17. Update: cloud sync is ON

- Firestore rules were published by the owner on 23 Dec 2026 and tested live with throwaway accounts (all removed afterwards): own family readable and writable; another family, a missing adult-consent flag, a kid not listed on the family, an out-of-range age and a 9th kid are all refused.
- A real-Firebase run of the adapter (sign up, create family with consent, save kid, parent code hash, scorecard, reload on a "second device" after sign out and sign in, 8-kid cap, cleanup) passed.
- `js/cloud-config.js` now has `enabled = true`. To switch cloud off again, set it to `false` and push.
- Still to do on the owner's side: try creating a family account at https://kwibo.kwillit.com on two real devices; have a lawyer review the children's-privacy wording; replace `support@kwillit.com` in `privacy.html` if it is not the real contact.
