# Play Pals

Simple two-player and play-against-Robo games for kids. Plain HTML, CSS and JavaScript (ES modules): no build step, no accounts, no tracking, no ads.

- **Board:** Tic-tac-toe, Connect Four, Dots & Boxes
- **Word:** Hangman, Word Scramble
- **Brain:** Memory Match, Math Duel
- **Quick play:** Rock Paper Scissors, Whack-a-Mole, Tap Race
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
