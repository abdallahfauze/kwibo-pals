import * as PF from './profiles.js';
import * as Family from './family.js';
import { esc, store, mascot, icon, iconSm, sound, sfx, confetti, LEVELS, LEVEL_NAMES, levelForAge } from './ui.js';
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
  { id: 'mint', name: 'Mint', sw: '#2E9468' },
  { id: 'ocean', name: 'Ocean', sw: '#3B82F6' },
  { id: 'graphite', name: 'Graphite', sw: '#E5654A' },
  { id: 'candy', name: 'Candy', sw: '#FF5C8A' },
  { id: 'clay', name: 'Clay', sw: '#B7A6F2' },
  { id: 'comic', name: 'Comic', sw: '#FFE45E' },
  { id: 'neon', name: 'Neon', sw: '#2DFFC0' },
];
const ROBO = 'Robo';
const APP_NAME = 'Kwibo Pals'; // change here, in index.html and in manifest.webmanifest to rename the app
const logoMark = () => '<img class="logo" src="logo.svg" alt="" width="72" height="72">';
const app = document.getElementById('app');
const root = document.documentElement;

/* ---------- saved settings ---------- */
let names = store.get('names', ['', '']);
let ages = store.get('ages', null);
const seatP = (i) => PF.seatProfile(i);
const ageOf = (i) => (seatP(i) ? seatP(i).age : (ages && ages[i]) || 7);
const youngest = (cpu) => (cpu ? ageOf(0) : Math.min(ageOf(0), ageOf(1)));
function setAges(a) {
  ages = a; store.set('ages', a); resetLevelPrefs();
}
function resetLevelPrefs() {
  try { Object.keys(localStorage).filter((k) => /^playpals\.(prefs|plvl)\./.test(k)).forEach((k) => localStorage.removeItem(k)); } catch (e) { /* ignore */ }
}
const nameOf = (i) => (seatP(i) ? seatP(i).name : (names[i] || '').trim().slice(0, 12) || (i === 0 ? 'Player 1' : 'Player 2'));
const guestFlag = () => { try { return sessionStorage.getItem('playpals.guest') === '1'; } catch (e) { return false; } };
const setGuest = () => { try { sessionStorage.setItem('playpals.guest', '1'); } catch (e) { /* ignore */ } };
const ready = () => !!seatP(0) || (ages && (!PF.hasProfiles() || guestFlag()));
function applySeatTheme() { const p = seatP(0); if (p && p.theme && p.theme !== theme()) setTheme(p.theme); }
function setTheme(t, save = true) { root.setAttribute('data-theme', t); if (save) store.set('theme', t); const sp = PF.seatProfile(0); if (sp && sp.theme !== t) PF.update(sp.id, { theme: t }); const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = getComputedStyle(root).getPropertyValue('--bg').trim() || '#fff'; }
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
  if (!Family.unlocked()) return gateScreen();
  const [, kind, id] = (location.hash || '#/').split('/');
  if (kind === 'cat' && CATS.some((c) => c.id === id)) return catScreen(id);
  if (kind === 'game' && GAMES.some((g) => g.id === id)) return gameScreen(GAMES.find((g) => g.id === id));
  if (!ready()) return entryScreen();
  homeScreen();
}
window.addEventListener('hashchange', route);
const go = (h) => { location.hash = h; };

/* ---------- front door: grown-up Sign up / Sign in (only when cloud is on) ---------- */
function gateScreen() {
  app.innerHTML = `<header class="hero">${logoMark()}<div><h1>${APP_NAME}</h1><p>Games and colouring for kids</p></div><div class="tools">${soundBtn()}</div></header>
  <div class="stack"><button class="btn big" id="gsu">Sign up</button><button class="btn big" id="gsi">Sign in</button></div>
  <p class="hint" style="text-align:center;margin-top:14px">First time? A grown-up signs up. Already signed up? Sign in with your 4 number PIN.</p>`;
  document.getElementById('gsu').addEventListener('click', () => { sfx('tap'); Family.signUpFlow(route); });
  document.getElementById('gsi').addEventListener('click', () => { sfx('tap'); Family.signInFlow(route); });
  wireTools();
}

/* ---------- who is playing? (profiles) ---------- */
function entryScreen() {
  const list = PF.listProfiles();
  const loggedIn = (p) => { PF.login(0, p); applySeatTheme(); route(); };
  const guest = () => { setGuest(); if (!ages) { welcomeScreen(); } else route(); };
  app.innerHTML = `<header class="hero">${logoMark()}<div><h1>${list.length ? "Who's playing?" : 'Welcome!'}</h1><p>${list.length ? 'Tap your picture to log in' : 'Make your player to save your name, picture and age'}</p></div><div class="tools">${soundBtn()}</div></header>
  ${list.length ? `<div class="plist">${list.map((p) => `<button class="pcard" data-id="${p.id}">${PF.avatarHtml(p.av, 'lg')}<b>${esc(p.name)}</b><small>Age ${p.age}</small></button>`).join('')}</div>` : ''}
  <div class="stack"><button class="btn big" id="new">${list.length ? 'New player' : 'Make my player'}</button><button class="btn ghost big" id="gst">Play as a guest</button></div>
  ${Family.entryHtml()}
  <p class="hint" style="text-align:center;margin-top:14px">${Family.linked() ? 'Your family\'s players are saved on this device and in your family account.' : 'Players are saved on this device only. Nothing is sent anywhere.'}</p>`;
  app.querySelectorAll('.pcard').forEach((b) => b.addEventListener('click', () => { sfx('tap'); PF.loginProfile(PF.listProfiles().find((p) => p.id === b.dataset.id), { done: loggedIn }); }));
  document.getElementById('new').addEventListener('click', () => { sfx('pop'); PF.createProfile({ done: loggedIn }); });
  document.getElementById('gst').addEventListener('click', () => { sfx('tap'); guest(); });
  Family.wire(app);
  wireTools();
}

/* ---------- first visit as a guest: names and ages ---------- */
function welcomeScreen() {
  const pick = [ageOf(0), ageOf(1)];
  const AGES = [4, 5, 6, 7, 8, 9, 10, 11, 12];
  const row = (i) => `<div class="prow"><span class="badge p${i + 1}" aria-hidden="true">${i + 1}</span><input class="field" id="w${i}" maxlength="12" placeholder="Player ${i + 1} name" value="${esc(names[i] || '')}" autocomplete="off" aria-label="Player ${i + 1} name"></div>
    <div class="ages" role="group" aria-label="Player ${i + 1} age">${AGES.map((a) => `<button class="pill age" data-p="${i}" data-a="${a}" aria-pressed="${pick[i] === a}">${a}</button>`).join('')}</div>`;
  app.innerHTML = `<header class="hero">${logoMark()}<div><h1>Hi there!</h1><p>Tell us your names and ages. We'll pick games and levels that fit.</p></div></header>
  <section class="card players" aria-label="Players"><h3>Player 1: how old are you?</h3>${row(0)}<h3 style="margin-top:8px">Player 2: how old are you?</h3>${row(1)}<p class="hint">You can change these any time on the home screen. Nothing leaves this device.</p></section>
  <button class="btn big" id="ok" style="margin-top:18px">Let's play!</button>`;
  app.querySelectorAll('.age').forEach((b) => b.addEventListener('click', () => { pick[+b.dataset.p] = +b.dataset.a; sfx('tap'); app.querySelectorAll(`.age[data-p="${b.dataset.p}"]`).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }));
  document.getElementById('ok').addEventListener('click', () => { setGuest(); names = [0, 1].map((i) => document.getElementById('w' + i).value.slice(0, 12)); store.set('names', names); setAges(pick); sfx('win'); route(); });
}

/* ---------- home ---------- */
const ageSelect = (i) => `<select class="field age" id="a${i}" aria-label="Player ${i + 1} age">${[4, 5, 6, 7, 8, 9, 10, 11, 12].map((a) => `<option value="${a}" ${ageOf(i) === a ? 'selected' : ''}>Age ${a}</option>`).join('')}</select>`;
function seatRow(i) {
  const p = seatP(i);
  if (p) return `<div class="prow seat"><button class="seatbtn" data-edit="${i}" aria-label="Open ${esc(p.name)}'s profile">${PF.avatarHtml(p.av, 'lg')}<span class="sn"><b>${esc(p.name)}</b><small>Age ${p.age} · ${p.wins || 0} wins</small></span></button><button class="pill" data-swap="${i}">Switch</button></div>`;
  return `<div class="prow"><span class="badge p${i + 1}" aria-hidden="true">${i + 1}</span><input class="field" id="n${i}" maxlength="12" placeholder="Player ${i + 1}" value="${esc(names[i] || '')}" autocomplete="off" aria-label="Player ${i + 1} name">${ageSelect(i)}<button class="pill" data-swap="${i}">Log in</button></div>`;
}
function seatChanged() { applySeatTheme(); resetLevelPrefs(); route(); }
function wireSeats() {
  app.querySelectorAll('[data-swap]').forEach((b) => b.addEventListener('click', () => { sfx('tap'); PF.seatSheet(+b.dataset.swap, { onChange: seatChanged, onGuest: () => { setGuest(); if (!ages) welcomeScreen(); else route(); } }); }));
  app.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => { sfx('tap'); const i = +b.dataset.edit; PF.editProfile(seatP(i), { done: (r) => { if (r.type === 'logout') PF.logout(i); seatChanged(); } }); }));
}
function homeScreen() {
  const cnt = (c) => GAMES.filter((g) => g.cat === c.id).length;
  app.innerHTML = `
  <header class="hero">${logoMark()}<div><h1>${APP_NAME}</h1><p>Games for two, or play against Robo</p></div><div class="tools">${soundBtn()}</div></header>
  <section class="card players" aria-label="Players">
    <h3>Who's playing?</h3>
    ${seatRow(0)}${seatRow(1)}
    <p class="hint">Log in to keep your name, picture, age and wins. Levels follow the younger player. When you play Robo, Robo takes Player 2's seat.</p>
  </section>
  <nav class="cats" aria-label="Game types">${CATS.map((c) => `<a class="tile ${c.id}" href="#/cat/${c.id}">${icon(c.id)}<span><b>${c.name}</b><small>${cnt(c)} games</small></span></a>`).join('')}</nav>
  <section class="looks"><h3>Pick a look</h3><div class="seg">${THEMES.map((t) => `<button class="pill" data-t="${t.id}" aria-pressed="${t.id === theme()}"><span class="sw" style="background:${t.sw}"></span>${t.name}</button>`).join('')}</div></section>${Family.entryHtml()}`;
  [0, 1].forEach((i) => {
    const n = document.getElementById('n' + i); if (n) n.addEventListener('input', (e) => { names[i] = e.target.value.slice(0, 12); store.set('names', names); });
    const a = document.getElementById('a' + i); if (a) a.addEventListener('change', (e) => { const arr = (ages || [7, 7]).slice(); arr[i] = +e.target.value; setAges(arr); sfx('tap'); });
  });
  wireSeats();
  Family.wire(app);
  app.querySelectorAll('.looks .pill').forEach((p) => p.addEventListener('click', () => { setTheme(p.dataset.t); sfx('pop'); app.querySelectorAll('.looks .pill').forEach((q) => q.setAttribute('aria-pressed', String(q === p))); }));
  app.querySelectorAll('.tile').forEach((t) => t.addEventListener('click', () => sfx('tap')));
  wireTools();
}

/* ---------- category ---------- */
const minAgeOf = (g) => g.minAge || 4;
const stretch = (g) => (minAgeOf(g) > Math.min(ageOf(0), ageOf(1)) ? 1 : 0);
const ageText = (g) => (minAgeOf(g) <= 4 ? 'All ages' : stretch(g) ? `Ages ${minAgeOf(g)}+ · with help` : `Ages ${minAgeOf(g)}+`);
function catScreen(id) {
  const cat = CATS.find((c) => c.id === id);
  app.innerHTML = `<div class="topbar"><button class="rbtn" id="back" aria-label="Back">${svgBtn('<path d="M15 5l-7 7 7 7"/>')}</button><h2>${cat.name}</h2>${themeBtn()}${soundBtn()}</div>
  <div class="games">${GAMES.filter((g) => g.cat === id).sort((a, b) => stretch(a) - stretch(b)).map((g) => `<a class="tile ${id}" href="#/game/${g.id}">${icon(g.id)}<span><b>${g.name}</b><small>${g.blurb}</small><span class="chips"><span class="chip">${g.solo ? "Just for you" : "1 or 2 players"}</span><span class="chip ${stretch(g) ? 'help' : ''}">${ageText(g)}</span></span></span></a>`).join('')}</div>`;
  document.getElementById('back').addEventListener('click', () => go('#/'));
  wireTools();
}

/* ---------- game ---------- */
/* ---------- scorecards: head-to-head wins per pair of players, kept between visits ---------- */
const memScores = {};
const keepScores = () => store.get('keepScore', true);
const allScores = () => (keepScores() ? store.get('scores', {}) : memScores);
const saveScores = (s) => { if (keepScores()) store.set('scores', s); };
const sideId = (i, cpu) => (i === 1 && cpu ? 'robo' : seatP(i) ? seatP(i).id : 'g:' + nameOf(i).toLowerCase());
const pairKey = (cpu) => [sideId(0, cpu), sideId(1, cpu)].sort().join('~');
function pairRec(cpu) { const all = allScores(), k = pairKey(cpu); if (!all[k]) all[k] = { since: Date.now(), games: {} }; return [all, all[k]]; }
const fresh = () => ({ since: Date.now(), games: {}, u: Date.now() }); // u = last change, lets cloud sync keep the newest copy
function gameWins(cpu, gid) { const [, r] = pairRec(cpu), g = r.games[gid] || { w: {}, d: 0 }; return [g.w[sideId(0, cpu)] || 0, g.w[sideId(1, cpu)] || 0, g.d || 0]; }
function addResult(cpu, gid, winner) { const [all, r] = pairRec(cpu); const g = r.games[gid] = r.games[gid] || { w: {}, d: 0 }; if (winner < 0) g.d++; else { const id = sideId(winner, cpu); g.w[id] = (g.w[id] || 0) + 1; } r.u = Date.now(); saveScores(all); }
function soloScreen(game) {
  app.innerHTML = `<div class="topbar"><button class="rbtn" id="back" aria-label="Back">${svgBtn('<path d="M15 5l-7 7 7 7"/>')}</button><h2>${esc(game.name)}</h2>${themeBtn()}${soundBtn()}</div><div class="statusbar"><span id="mas">${mascot('happy')}</span><div class="bubble" id="status" aria-live="polite"></div></div><div class="stage" id="stage"></div>`;
  document.getElementById('back').addEventListener('click', () => go('#/cat/' + game.cat));
  wireTools();
  const timers = [], extra = [];
  cleanups.push(() => { timers.forEach(clearTimeout); extra.forEach((f) => f()); });
  const ctx = {
    names: [nameOf(0), nameOf(1)], age: Math.min(ageOf(0), ageOf(1)), uid: (seatP(0) || {}).id || 'guest', sfx, confetti,
    setStatus: (t) => { const s = document.getElementById('status'); if (s) s.textContent = t; },
    mood: (x) => { const e = document.getElementById('mas'); if (e) e.innerHTML = mascot(x); },
    later: (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); return id; },
    cleanup: (fn) => extra.push(fn),
  };
  game.mount(document.getElementById('stage'), ctx);
}
function gameScreen(game) {
  if (game.solo) return soloScreen(game);
  const prefs = store.get('prefs.' + game.id, { mode: 'cpu', level: null });
  const LV = game.lv4 ? LEVELS : ['easy', 'medium', 'hard'];
  const autoLevel = () => { const l = levelForAge(youngest(prefs.mode === 'cpu')); return LV.includes(l) ? l : 'easy'; };
  const effLevel = () => (prefs.level && LV.includes(prefs.level) ? prefs.level : autoLevel());
  app.innerHTML = `<div class="topbar"><button class="rbtn" id="back" aria-label="Back to ${esc(game.cat)} games">${svgBtn('<path d="M15 5l-7 7 7 7"/>')}</button><h2>${esc(game.name)}</h2>${themeBtn()}${soundBtn()}</div>
  <div class="score" id="score"></div><div class="row" style="margin:-2px 0 10px"><button class="pill" id="scbtn">Scorecard</button></div><div class="statusbar"><span id="mas">${mascot('happy')}</span><div class="bubble" id="status" aria-live="polite"></div></div><div class="stage" id="stage"></div>`;
  document.getElementById('back').addEventListener('click', () => go('#/cat/' + game.cat));
  wireTools();
  document.getElementById('scbtn').addEventListener('click', () => { sfx('tap'); scorecardSheet(); });
  const stage = document.getElementById('stage');
  let round = 0, running = false;
  const timers = [], extra = [];
  const clearAll = () => { timers.forEach(clearTimeout); timers.length = 0; extra.forEach((f) => f()); extra.length = 0; };
  cleanups.push(clearAll);

  const P = () => [nameOf(0), prefs.mode === 'cpu' ? ROBO : nameOf(1)];
  const sess = () => gameWins(prefs.mode === 'cpu', game.id);
  function scoreboard(turn = null, sub = ['', '']) {
    const nm = P(), w = sess();
    document.getElementById('score').innerHTML = [0, 1].map((i) => {
      const pr = prefs.mode === 'cpu' && i === 1 ? null : seatP(i);
      const badge = pr ? PF.avatarHtml(pr.av) : `<span class="badge p${i + 1}" aria-hidden="true">${i + 1}</span>`;
      const label = i === 1 && prefs.mode === 'cpu' ? 'Add a second player' : `Switch ${nm[i]}`;
      return `<div class="pl p${i + 1} ${turn === i ? 'on' : ''}" id="pl${i}">${badge}<span class="nm">${esc(nm[i])}<small>${esc(sub[i] || '')}</small></span><span class="wins" aria-label="${w[i]} wins">${w[i]}</span><button class="swap" data-seat="${i}" aria-label="${label}" title="${label}">${i === 1 && prefs.mode === 'cpu' ? '+' : '⇄'}</button></div>`;
    }).join('');
    document.querySelectorAll('#score .swap').forEach((b) => b.addEventListener('click', () => { sfx('tap'); openSeat(+b.dataset.seat); }));
  }
  function openSeat(i) {
    PF.seatSheet(i, { onChange: () => seatChangedInGame(i), onGuest: () => seatChangedInGame(i) });
  }
  function seatChangedInGame(i) {
    applySeatTheme(); resetLevelPrefs();
    if (i === 1 && prefs.mode === 'cpu' && seatP(1)) { prefs.mode = 'two'; store.set('prefs.' + game.id, prefs); }
    if (running) { round = 0; play(); } else setup();
  }
  function scorecardSheet() {
    const cpu = prefs.mode === 'cpu', nm = P();
    const ov = document.createElement('div'); ov.className = 'overlay sheet'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); document.body.appendChild(ov);
    let confirmAll = false, confirmOne = false;
    const draw = () => {
      const [, r] = pairRec(cpu), ids = [sideId(0, cpu), sideId(1, cpu)];
      const tot = [0, 0, 0]; Object.values(r.games).forEach((g) => { tot[0] += g.w[ids[0]] || 0; tot[1] += g.w[ids[1]] || 0; tot[2] += g.d || 0; });
      const rows = GAMES.filter((g) => r.games[g.id]).map((g) => { const x = r.games[g.id]; return `<div class="scrow"><span>${esc(g.name)}</span><b>${x.w[ids[0]] || 0} - ${x.w[ids[1]] || 0}</b><small>${x.d ? x.d + ' draw' + (x.d > 1 ? 's' : '') : ''}</small></div>`; }).join('');
      const av = (i) => { const p = cpu && i === 1 ? null : seatP(i); return p ? PF.avatarHtml(p.av, 'lg') : `<span class="badge p${i + 1}" aria-hidden="true">${i + 1}</span>`; };
      ov.innerHTML = `<div class="card sheetcard"><h2>Scorecard</h2>
        <div class="sctop"><div>${av(0)}<b>${esc(nm[0])}</b></div><div class="scbig">${tot[0]} <span>-</span> ${tot[1]}</div><div>${av(1)}<b>${esc(nm[1])}</b></div></div>
        <p class="hint" style="text-align:center">${tot[2] ? tot[2] + ' draw' + (tot[2] > 1 ? 's' : '') + ' · ' : ''}counting since ${new Date(r.since).toLocaleDateString()}</p>
        <div class="scrows">${rows || '<p class="hint" style="text-align:center">No games played yet. Win one and it shows up here.</p>'}</div>
        <button class="pill" id="keep" aria-pressed="${keepScores()}">Keep score between visits: ${keepScores() ? 'on' : 'off'}</button>
        <button class="btn ghost big" id="r1">${confirmOne ? 'Tap again to reset ' + esc(game.name) : 'Reset ' + esc(game.name) + ' only'}</button>
        <button class="btn ghost big danger" id="rall">${confirmAll ? 'Tap again to start a new scorecard' : 'Start a new scorecard (all games)'}</button>
        <button class="btn big" id="cl">Close</button></div>`;
      ov.querySelector('#cl').addEventListener('click', () => { ov.remove(); scoreboard(null); });
      ov.querySelector('#keep').addEventListener('click', () => { const on = !keepScores(); if (on) { const mine = JSON.parse(JSON.stringify(memScores)); store.set('keepScore', true); const all = store.get('scores', {}); Object.keys(mine).forEach((k) => { if (!all[k]) all[k] = mine[k]; }); store.set('scores', all); } else { const all = store.get('scores', {}); Object.keys(all).forEach((k) => { memScores[k] = all[k]; }); store.set('keepScore', false); } sfx('tap'); draw(); });
      ov.querySelector('#r1').addEventListener('click', () => { if (!confirmOne) { confirmOne = true; confirmAll = false; return draw(); } const [all, rr] = pairRec(cpu); delete rr.games[game.id]; rr.u = Date.now(); saveScores(all); confirmOne = false; sfx('pop'); draw(); });
      ov.querySelector('#rall').addEventListener('click', () => { if (!confirmAll) { confirmAll = true; confirmOne = false; return draw(); } const [all] = pairRec(cpu); all[pairKey(cpu)] = fresh(); saveScores(all); confirmAll = false; sfx('pop'); draw(); });
    };
    ov.addEventListener('pointerdown', (e) => { if (e.target === ov) { ov.remove(); scoreboard(null); } });
    draw();
  }
  function setup() {
    clearAll(); running = false;
    scoreboard(null); document.getElementById('status').textContent = 'Ready when you are!';
    document.getElementById('mas').innerHTML = mascot('happy');
    const nm = P();
    stage.innerHTML = `<div class="card setup"><h3>How do you want to play?</h3>
      <div class="seg" id="mode">${game.modes.map((m) => `<button class="pill" data-m="${m}" aria-pressed="${prefs.mode === m}">${m === 'cpu' ? 'Play Robo' : '2 players'}</button>`).join('')}</div>
      ${game.levels ? `<div><p>${prefs.mode === 'cpu' ? 'How clever is Robo?' : 'How hard?'}</p><div class="seg" id="lvl">${LV.map((l) => `<button class="pill" data-l="${l}" aria-pressed="${effLevel() === l}">${LEVEL_NAMES[l]}</button>`).join('')}</div><p class="hint" style="margin-top:8px">${prefs.level ? 'You picked this level.' : `Picked to fit ${esc(prefs.mode === 'cpu' || ageOf(0) <= ageOf(1) ? nm[0] : nm[1])}, age ${youngest(prefs.mode === 'cpu')}.`}</p></div>` : ''}
      <div class="vs">${esc(nm[0])} <span style="opacity:.6">vs</span> ${esc(nm[1])}</div>
      <div class="friend">${prefs.mode === 'two' ? (seatP(1) ? `<button class="pill" id="p2">Player 2 is ${esc(seatP(1).name)}. Switch</button>` : '<button class="pill" id="p2">Player 2: log in</button>') : (game.modes.includes('two') ? '<button class="pill" id="p2">Invite a friend to play</button>' : '')}</div>
      <button class="btn big" id="start">Let's play!</button></div>`;
    stage.querySelectorAll('#mode .pill').forEach((b) => b.addEventListener('click', () => { prefs.mode = b.dataset.m; store.set('prefs.' + game.id, prefs); sfx('tap'); setup(); }));
    stage.querySelectorAll('#lvl .pill').forEach((b) => b.addEventListener('click', () => { prefs.level = b.dataset.l; store.set('prefs.' + game.id, prefs); sfx('tap'); setup(); }));
    document.getElementById('start').addEventListener('click', () => { sfx('pop'); round = 0; play(); });
    const p2 = document.getElementById('p2'); if (p2) p2.addEventListener('click', () => { sfx('tap'); const two = () => { prefs.mode = 'two'; store.set('prefs.' + game.id, prefs); resetLevelPrefs(); setup(); }; PF.seatSheet(1, { onChange: () => { applySeatTheme(); if (seatP(1)) two(); else setup(); }, onGuest: two }); });
  }
  function play() {
    clearAll(); running = true; document.querySelector('.overlay')?.remove();
    const nm = P(), first = prefs.mode === 'cpu' ? round % 2 : round % 2;
    scoreboard(null); stage.innerHTML = '';
    const ctx = {
      names: nm, cpu: prefs.mode === 'cpu', level: effLevel(), age: youngest(prefs.mode === 'cpu'), round, first,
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
    const nm = P(); addResult(prefs.mode === 'cpu', game.id, winner);
    const humanWon = winner >= 0 && !(prefs.mode === 'cpu' && winner === 1);
    [0, 1].forEach((i) => { const sp = seatP(i); if (sp && !(prefs.mode === 'cpu' && i === 1)) PF.addStats(sp.id, winner === i); });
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

setTheme(theme(), false);
route();
// Cloud family sync: does nothing at all unless cloud-config.js is enabled and this device is linked.
Family.start();
window.addEventListener('playpals:profiles-changed', () => { // a sync brought new or changed kids: refresh the picker or home, never a game
  if (document.querySelector('.overlay')) return;
  if (!location.hash || location.hash === '#' || location.hash === '#/') route();
});
