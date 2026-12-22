import { esc, store, mascot, icon, iconSm, sound, sfx, confetti } from './ui.js';
import tictactoe from './games/tictactoe.js';
import connect4 from './games/connect4.js';
import dots from './games/dots.js';
import hangman from './games/hangman.js';
import scramble from './games/scramble.js';
import memory from './games/memory.js';
import mathduel from './games/mathduel.js';
import rps from './games/rps.js';
import whack from './games/whack.js';
import taprace from './games/taprace.js';
import draw from './games/draw.js';
import { paint, bynumber } from './games/paint.js';
import { slide, jigsaw, sudoku, maze, wordsearch } from './games/puzzles.js';

const GAMES = [tictactoe, connect4, dots, hangman, scramble, memory, mathduel, rps, whack, taprace, draw, paint, bynumber, slide, jigsaw, sudoku, maze, wordsearch];
const CATS = [
  { id: 'board', name: 'Board', blurb: 'Take turns on the board' },
  { id: 'word', name: 'Word', blurb: 'Letters and spelling' },
  { id: 'brain', name: 'Brain', blurb: 'Memory and maths' },
  { id: 'quick', name: 'Quick play', blurb: 'Fast and fun' },
  { id: 'art', name: 'Art studio', blurb: 'Draw and colour' },
  { id: 'puzzle', name: 'Puzzles', blurb: 'Solve them all' },
];
const THEMES = [
  { id: 'candy', name: 'Candy', sw: '#FF5C8A' },
  { id: 'clay', name: 'Clay', sw: '#B7A6F2' },
  { id: 'comic', name: 'Comic', sw: '#FFE45E' },
  { id: 'neon', name: 'Neon', sw: '#2DFFC0' },
];
const ROBO = 'Robo';
const app = document.getElementById('app');
const root = document.documentElement;

/* ---------- saved settings ---------- */
let names = store.get('names', ['', '']);
const nameOf = (i) => (names[i] || '').trim().slice(0, 12) || (i === 0 ? 'Player 1' : 'Player 2');
function setTheme(t) { root.setAttribute('data-theme', t); store.set('theme', t); const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = getComputedStyle(root).getPropertyValue('--bg').trim() || '#fff'; }
const theme = () => root.getAttribute('data-theme');
function cycleTheme() { const i = THEMES.findIndex((t) => t.id === theme()); setTheme(THEMES[(i + 1) % THEMES.length].id); }

const svgBtn = (path) => `<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
const soundBtn = () => `<button class="rbtn" id="snd" aria-label="Sound" aria-pressed="${!sound.muted}"><span class="on">${svgBtn('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.500a5 5 0 010 7M19 6a8.500 8.500 0 010 12"/>')}</span><span class="off">${svgBtn('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/>')}</span></button>`;
const themeBtn = () => `<button class="rbtn" id="thm" aria-label="Change look">${svgBtn('<path d="M12 3a9 9 0 000 18c1.500 0 2-1 2-2 0-1.500-1-2-1-3s1-2 2.500-2H18a3 3 0 003-3c0-4.500-4-8-9-8z"/><circle cx="7.500" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7" r="1"/>')}</button>`;
function wireTools() {
  const s = document.getElementById('snd'); if (s) s.addEventListener('click', () => { sound.muted = !sound.muted; store.set('muted', sound.muted); s.setAttribute('aria-pressed', String(!sound.muted)); sfx('tap'); });
  const t = document.getElementById('thm'); if (t) t.addEventListener('click', () => { cycleTheme(); sfx('pop'); const lk = document.querySelector('.looks'); if (lk) lk.querySelectorAll('.pill').forEach((p) => p.setAttribute('aria-pressed', String(p.dataset.t === theme()))); });
}

/* ---------- router ---------- */
let cleanups = [];
function leave() { cleanups.forEach((f) => { try { f(); } catch (e) { /* ignore */ } }); cleanups = []; }
function route() {
  leave(); window.scrollTo(0, 0);
  const [, kind, id] = (location.hash || '#/').split('/');
  if (kind === 'cat' && CATS.some((c) => c.id === id)) return catScreen(id);
  if (kind === 'game' && GAMES.some((g) => g.id === id)) return gameScreen(GAMES.find((g) => g.id === id));
  homeScreen();
}
window.addEventListener('hashchange', route);
const go = (h) => { location.hash = h; };

/* ---------- home ---------- */
function homeScreen() {
  const cnt = (c) => GAMES.filter((g) => g.cat === c.id).length;
  app.innerHTML = `
  <header class="hero">${mascot('happy')}<div><h1>Play Pals</h1><p>Games for two, or play against Robo</p></div><div class="tools">${soundBtn()}</div></header>
  <section class="card players" aria-label="Players">
    <h3>Who's playing?</h3>
    <div class="prow"><span class="badge p1" aria-hidden="true">1</span><input class="field" id="n0" maxlength="12" placeholder="Player 1" value="${esc(names[0] || '')}" autocomplete="off" aria-label="Player 1 name"></div>
    <div class="prow"><span class="badge p2" aria-hidden="true">2</span><input class="field" id="n1" maxlength="12" placeholder="Player 2" value="${esc(names[1] || '')}" autocomplete="off" aria-label="Player 2 name"></div>
    <p class="hint">Names are saved on this device. When you play Robo, Robo takes Player 2's seat.</p>
  </section>
  <nav class="cats" aria-label="Game types">${CATS.map((c) => `<a class="tile ${c.id}" href="#/cat/${c.id}">${icon(c.id)}<span><b>${c.name}</b><small>${cnt(c)} games</small></span></a>`).join('')}</nav>
  <section class="looks"><h3>Pick a look</h3><div class="seg">${THEMES.map((t) => `<button class="pill" data-t="${t.id}" aria-pressed="${t.id === theme()}"><span class="sw" style="background:${t.sw}"></span>${t.name}</button>`).join('')}</div></section>`;
  [0, 1].forEach((i) => document.getElementById('n' + i).addEventListener('input', (e) => { names[i] = e.target.value.slice(0, 12); store.set('names', names); }));
  app.querySelectorAll('.looks .pill').forEach((p) => p.addEventListener('click', () => { setTheme(p.dataset.t); sfx('pop'); app.querySelectorAll('.looks .pill').forEach((q) => q.setAttribute('aria-pressed', String(q === p))); }));
  app.querySelectorAll('.tile').forEach((t) => t.addEventListener('click', () => sfx('tap')));
  wireTools();
}

/* ---------- category ---------- */
function catScreen(id) {
  const cat = CATS.find((c) => c.id === id);
  app.innerHTML = `<div class="topbar"><button class="rbtn" id="back" aria-label="Back">${svgBtn('<path d="M15 5l-7 7 7 7"/>')}</button><h2>${cat.name}</h2>${themeBtn()}${soundBtn()}</div>
  <div class="games">${GAMES.filter((g) => g.cat === id).map((g) => `<a class="tile ${id}" href="#/game/${g.id}">${icon(g.id)}<span><b>${g.name}</b><small>${g.blurb}</small><span class="chips"><span class="chip">${g.solo ? "Just for you" : "1 or 2 players"}</span></span></span></a>`).join('')}</div>`;
  document.getElementById('back').addEventListener('click', () => go('#/'));
  wireTools();
}

/* ---------- game ---------- */
const sessions = {}; // wins per game + mode, kept until the page closes
function soloScreen(game) {
  app.innerHTML = `<div class="topbar"><button class="rbtn" id="back" aria-label="Back">${svgBtn('<path d="M15 5l-7 7 7 7"/>')}</button><h2>${esc(game.name)}</h2>${themeBtn()}${soundBtn()}</div><div class="statusbar"><span id="mas">${mascot('happy')}</span><div class="bubble" id="status" aria-live="polite"></div></div><div class="stage" id="stage"></div>`;
  document.getElementById('back').addEventListener('click', () => go('#/cat/' + game.cat));
  wireTools();
  const timers = [], extra = [];
  cleanups.push(() => { timers.forEach(clearTimeout); extra.forEach((f) => f()); });
  const ctx = {
    names: [nameOf(0), nameOf(1)], sfx, confetti,
    setStatus: (t) => { const s = document.getElementById('status'); if (s) s.textContent = t; },
    mood: (x) => { const e = document.getElementById('mas'); if (e) e.innerHTML = mascot(x); },
    later: (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); return id; },
    cleanup: (fn) => extra.push(fn),
  };
  game.mount(document.getElementById('stage'), ctx);
}
function gameScreen(game) {
  if (game.solo) return soloScreen(game);
  const prefs = store.get('prefs.' + game.id, { mode: 'cpu', level: 'medium' });
  const sk = () => game.id + ':' + prefs.mode;
  app.innerHTML = `<div class="topbar"><button class="rbtn" id="back" aria-label="Back to ${esc(game.cat)} games">${svgBtn('<path d="M15 5l-7 7 7 7"/>')}</button><h2>${esc(game.name)}</h2>${themeBtn()}${soundBtn()}</div>
  <div class="score" id="score"></div><div class="statusbar"><span id="mas">${mascot('happy')}</span><div class="bubble" id="status" aria-live="polite"></div></div><div class="stage" id="stage"></div>`;
  document.getElementById('back').addEventListener('click', () => go('#/cat/' + game.cat));
  wireTools();
  const stage = document.getElementById('stage');
  let round = 0, running = false;
  const timers = [], extra = [];
  const clearAll = () => { timers.forEach(clearTimeout); timers.length = 0; extra.forEach((f) => f()); extra.length = 0; };
  cleanups.push(clearAll);

  const P = () => [nameOf(0), prefs.mode === 'cpu' ? ROBO : nameOf(1)];
  const sess = () => (sessions[sk()] = sessions[sk()] || [0, 0]);
  function scoreboard(turn = null, sub = ['', '']) {
    const nm = P(), w = sess();
    document.getElementById('score').innerHTML = [0, 1].map((i) => `<div class="pl p${i + 1} ${turn === i ? 'on' : ''}" id="pl${i}"><span class="badge p${i + 1}" aria-hidden="true">${i + 1}</span><span class="nm">${esc(nm[i])}<small>${esc(sub[i] || '')}</small></span><span class="wins" aria-label="${w[i]} wins">${w[i]}</span></div>`).join('');
  }
  function setup() {
    clearAll(); running = false;
    scoreboard(null); document.getElementById('status').textContent = 'Ready when you are!';
    document.getElementById('mas').innerHTML = mascot('happy');
    const nm = P();
    stage.innerHTML = `<div class="card setup"><h3>How do you want to play?</h3>
      <div class="seg" id="mode">${game.modes.map((m) => `<button class="pill" data-m="${m}" aria-pressed="${prefs.mode === m}">${m === 'cpu' ? 'Play Robo' : '2 players'}</button>`).join('')}</div>
      ${game.levels ? `<div><p>${prefs.mode === 'cpu' ? 'How clever is Robo?' : 'How hard?'}</p><div class="seg" id="lvl">${['easy', 'medium', 'hard'].map((l) => `<button class="pill" data-l="${l}" aria-pressed="${prefs.level === l}">${l[0].toUpperCase() + l.slice(1)}</button>`).join('')}</div></div>` : ''}
      <div class="vs">${esc(nm[0])} <span style="opacity:.6">vs</span> ${esc(nm[1])}</div>
      <button class="btn big" id="start">Let's play!</button></div>`;
    stage.querySelectorAll('#mode .pill').forEach((b) => b.addEventListener('click', () => { prefs.mode = b.dataset.m; store.set('prefs.' + game.id, prefs); sfx('tap'); setup(); }));
    stage.querySelectorAll('#lvl .pill').forEach((b) => b.addEventListener('click', () => { prefs.level = b.dataset.l; store.set('prefs.' + game.id, prefs); sfx('tap'); setup(); }));
    document.getElementById('start').addEventListener('click', () => { sfx('pop'); round = 0; play(); });
  }
  function play() {
    clearAll(); running = true; document.querySelector('.overlay')?.remove();
    const nm = P(), first = prefs.mode === 'cpu' ? round % 2 : round % 2;
    scoreboard(null); stage.innerHTML = '';
    const ctx = {
      names: nm, cpu: prefs.mode === 'cpu', level: prefs.level, round, first,
      setStatus: (t) => { const s = document.getElementById('status'); if (s) s.textContent = t; },
      setTurn: (i) => { [0, 1].forEach((k) => document.getElementById('pl' + k)?.classList.toggle('on', i === k)); },
      setSub: (a) => { [0, 1].forEach((k) => { const s = document.querySelector(`#pl${k} small`); if (s) s.textContent = a[k] || ''; }); },
      mood: (m) => { const e = document.getElementById('mas'); if (e) e.innerHTML = mascot(m); },
      sfx,
      later: (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); return id; },
      cleanup: (fn) => extra.push(fn),
      end: ({ winner, text }) => finish(winner, text),
    };
    game.mount(stage, ctx);
  }
  function finish(winner, text) {
    if (!running) return; running = false; clearAll();
    const nm = P(); const w = sess(); if (winner >= 0) w[winner]++;
    const humanWon = winner >= 0 && !(prefs.mode === 'cpu' && winner === 1);
    scoreboard(winner >= 0 ? winner : null, ['', '']);
    sfx(winner < 0 ? 'draw' : humanWon ? 'win' : 'lose'); if (humanWon) confetti();
    const title = winner < 0 ? "It's a draw!" : `${esc(nm[winner])} wins!`;
    document.getElementById('mas').innerHTML = mascot(winner < 0 ? 'happy' : humanWon ? 'cheer' : 'sad');
    const ov = document.createElement('div'); ov.className = 'overlay'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Game over');
    ov.innerHTML = `<div class="card">${mascot(winner < 0 ? 'happy' : humanWon ? 'cheer' : 'sad')}<h2>${title}</h2><p style="margin:0;color:var(--muted)">${esc(text || (winner < 0 ? 'Nobody won this time.' : humanWon ? 'Great game!' : 'Robo got this one. Rematch?'))}</p><button class="btn big" id="again">Play again</button><button class="btn big ghost" id="menu">Back to games</button></div>`;
    document.body.appendChild(ov);
    ov.querySelector('#again').addEventListener('click', () => { round++; play(); });
    ov.querySelector('#menu').addEventListener('click', () => { ov.remove(); go('#/cat/' + game.cat); });
    ov.querySelector('#again').focus();
    cleanups.push(() => ov.remove());
  }
  setup();
}

setTheme(theme());
route();
