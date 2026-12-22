// Player profiles: username, avatar, age, PIN, recovery. Always saved on this device first.
// Only when a grown-up links a family account (see sync.js / family.js) are they also copied to the cloud.
// PINs are stored as salted SHA-256 hashes.
import { esc, store, mascot, sfx } from './ui.js';
import { CHARS, TONES, charSvg } from './avatars.js';

const EMOJI = ['🦊', '🐼', '🐯', '🐸', '🐙', '🦄', '🐢', '🐵', '🦁', '🐰', '🐧', '🐶', '🐱', '🦖', '🚀', '⚽'];
const BGS = ['#FFB703', '#FB7185', '#38BDF8', '#4ADE80', '#A78BFA', '#F97316', '#2DD4BF', '#F472B6'];
const QUESTIONS = [['animal', 'What is your favourite animal?'], ['colour', 'What is your favourite colour?'], ['food', 'What is your favourite food?'], ['friend', "What is your best friend's name?"]];
const AGES = [4, 5, 6, 7, 8, 9, 10, 11, 12];

let profiles = store.get('profiles', []);
let parent = store.get('parent', null); // { salt, hash } grown-up code
let seats = [null, null];
try { seats = JSON.parse(sessionStorage.getItem('playpals.seats')) || [null, null]; } catch (e) { /* ignore */ }
seats = seats.map((id) => (profiles.some((p) => p.id === id) ? id : null));
const tries = {}; // id -> { n, until }

const save = () => store.set('profiles', profiles);
const saveSeats = () => { try { sessionStorage.setItem('playpals.seats', JSON.stringify(seats)); } catch (e) { /* ignore */ } };
const rid = () => Math.random().toString(36).slice(2, 10);
async function sha(s) {
  try { if (window.crypto && crypto.subtle) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join(''); } } catch (e) { /* fall through */ }
  let h = 5381; for (const ch of s) h = ((h << 5) + h + ch.charCodeAt(0)) | 0; return 'x' + h;
}
const newSalt = () => { try { return [...crypto.getRandomValues(new Uint32Array(3))].join('-'); } catch (e) { return rid() + rid(); } };
const hashPin = (salt, pin) => sha(`${salt}:pin:${pin}`);
const norm = (s) => String(s).toLowerCase().replace(/\s+/g, ' ').trim();

/* ---------- public state ---------- */
export const hasProfiles = () => profiles.length > 0;
export const listProfiles = () => profiles.slice().sort((a, b) => (b.last || 0) - (a.last || 0));
export const seatProfile = (i) => profiles.find((p) => p.id === seats[i]) || null;
export const seatIds = () => seats.slice();
export function avatarHtml(av, size = '') {
  av = av || { e: 0, c: 0 };
  const bg = BGS[(av.c || 0) % BGS.length];
  if (av.k) return `<span class="avatar ${size}" style="background:${bg}" aria-hidden="true"><span class="svgav">${charSvg(av.k, av.t || 0)}</span></span>`;
  return `<span class="avatar ${size}" style="background:${bg}" aria-hidden="true">${EMOJI[(av.e || 0) % EMOJI.length]}</span>`;
}
export function update(id, patch) { const p = profiles.find((x) => x.id === id); if (p) { Object.assign(p, patch); save(); } }
export function addStats(id, won) { const p = profiles.find((x) => x.id === id); if (!p) return; p.played = (p.played || 0) + 1; if (won) p.wins = (p.wins || 0) + 1; save(); }
function seat(i, id) { seats[i] = id; if (id) update(id, { last: Date.now() }); saveSeats(); }
export const logout = (i) => seat(i, null);

/* ---------- sheet (modal) ---------- */
export function sheet({ dismiss = true, onClose } = {}) {
  const ov = document.createElement('div'); ov.className = 'overlay sheet'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
  ov.innerHTML = '<div class="card sheetcard"></div>'; document.body.appendChild(ov);
  const card = ov.firstChild; let keyFn = null;
  const api = {
    el: card,
    set(html) { card.innerHTML = html; keyFn = null; card.scrollTop = 0; return card; },
    onKey(fn) { keyFn = fn; },
    close() { document.removeEventListener('keydown', kd); ov.remove(); if (onClose) onClose(); },
  };
  const kd = (e) => { if (e.key === 'Escape' && dismiss) { api.close(); return; } if (keyFn) keyFn(e); };
  document.addEventListener('keydown', kd);
  ov.addEventListener('pointerdown', (e) => { if (e.target === ov && dismiss) api.close(); });
  return api;
}

/* ---------- PIN pad ---------- */
export function pad(root, { len = 0, label = '', onDone }) {
  root.innerHTML = `<div class="pin"><p class="plabel">${esc(label)}</p><div class="dots" aria-live="polite" aria-label="PIN digits entered"></div><p class="err" role="alert"></p>
    <div class="keys9">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button class="pk" data-k="${n}">${n}</button>`).join('')}<button class="pk ghost" data-k="b" aria-label="Delete">⌫</button><button class="pk" data-k="0">0</button>${len ? '<span></span>' : '<button class="pk ok" data-k="ok" aria-label="Done">OK</button>'}</div></div>`;
  const dots = root.querySelector('.dots'), err = root.querySelector('.err'); let v = '';
  const slots = len || 4;
  const draw = () => { dots.innerHTML = Array.from({ length: slots }, (_, i) => `<i class="${i < v.length ? 'on' : ''}"></i>`).join(''); };
  const push = (k) => {
    err.textContent = '';
    if (k === 'b') v = v.slice(0, -1);
    else if (k === 'ok') { if (v.length >= 3) { const x = v; sfx('tap'); onDone(x); } else err.textContent = 'Use 3 or 4 numbers'; return draw(); }
    else if (v.length < slots) { v += k; sfx('tick'); }
    draw();
    if (v.length === slots) { const x = v; ctrlLock = true; setTimeout(() => { ctrlLock = false; onDone(x); }, 120); }
  };
  let ctrlLock = false;
  root.querySelectorAll('.pk').forEach((b) => b.addEventListener('click', () => { if (!ctrlLock) push(b.dataset.k); }));
  draw();
  return {
    key(e) { if (/^\d$/.test(e.key)) push(e.key); else if (e.key === 'Backspace') push('b'); else if (e.key === 'Enter' && !len) push('ok'); },
    error(m) { err.textContent = m; v = ''; draw(); sfx('bad'); },
    clear() { v = ''; draw(); },
  };
}

/* ---------- reusable pieces ---------- */
const avatarGrid = (sel) => `<div class="avtabs" role="tablist"><button class="pill" data-tab="chars" aria-pressed="${!!sel.k}">Characters</button><button class="pill" data-tab="emoji" aria-pressed="${!sel.k}">Animals</button></div>
  <div class="avgrid" role="group" aria-label="Pick a picture"></div>
  <div class="avtones" role="group" aria-label="Skin tone"></div>
  <div class="avcols" role="group" aria-label="Pick a colour">${BGS.map((c, i) => `<button class="avcol" data-c="${i}" aria-pressed="${sel.c === i}" aria-label="Colour ${i + 1}" style="background:${c}"></button>`).join('')}</div>`;
function wireAvatar(card, sel) {
  const grid = card.querySelector('.avgrid'), tones = card.querySelector('.avtones');
  const redraw = () => {
    const chars = !!sel.k;
    card.querySelectorAll('.avtabs .pill').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.tab === 'chars') === chars)));
    grid.innerHTML = chars
      ? CHARS.map((c) => `<button class="avpick" data-k="${c[0]}" aria-pressed="${sel.k === c[0]}" aria-label="${c[1]}" title="${c[1]}">${avatarHtml({ k: c[0], t: sel.t || 0, c: sel.c })}</button>`).join('')
      : EMOJI.map((_, i) => `<button class="avpick" data-e="${i}" aria-pressed="${sel.e === i}" aria-label="Picture ${i + 1}">${avatarHtml({ e: i, c: sel.c })}</button>`).join('');
    tones.innerHTML = chars ? `<span class="lbl">Skin tone</span>${TONES.map((t, i) => `<button class="avtone" data-t="${i}" aria-pressed="${(sel.t || 0) === i}" aria-label="Skin tone ${i + 1}" style="background:${t}"></button>`).join('')}` : '';
    card.querySelectorAll('.avcol').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.c === sel.c)));
    const big = card.querySelector('.avbig'); if (big) big.innerHTML = avatarHtml(sel, 'xl');
    grid.querySelectorAll('.avpick').forEach((b) => b.addEventListener('click', () => { if (b.dataset.k) { sel.k = b.dataset.k; delete sel.e; } else { sel.e = +b.dataset.e; delete sel.k; } sfx('tap'); redraw(); }));
    tones.querySelectorAll('.avtone').forEach((b) => b.addEventListener('click', () => { sel.t = +b.dataset.t; sfx('tap'); redraw(); }));
  };
  card.querySelectorAll('.avtabs .pill').forEach((b) => b.addEventListener('click', () => { if (b.dataset.tab === 'chars') { if (!sel.k) { sel.k = CHARS[0][0]; delete sel.e; } } else if (sel.k) { delete sel.k; sel.e = 0; } sfx('tap'); redraw(); }));
  card.querySelectorAll('.avcol').forEach((b) => b.addEventListener('click', () => { sel.c = +b.dataset.c; sfx('tap'); redraw(); }));
  redraw();
}
const ageRow = (age) => `<div class="ages" role="group" aria-label="Age">${AGES.map((a) => `<button class="pill age" data-a="${a}" aria-pressed="${a === age}">${a}</button>`).join('')}</div>`;
function wireAges(card, state) { card.querySelectorAll('.age').forEach((b) => b.addEventListener('click', () => { state.age = +b.dataset.a; sfx('tap'); card.querySelectorAll('.age').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); })); }

/* two-step PIN entry: choose then confirm. Calls done(pin). */
function newPin(sh, title, done, back) {
  const first = () => {
    const c = sh.set(`<h2>${esc(title)}</h2><div id="pp"></div>${back ? '<button class="btn ghost big" id="bk">Back</button>' : ''}`);
    const p = pad(c.querySelector('#pp'), { label: 'Choose 3 or 4 numbers you will remember', onDone: (pin) => second(pin) });
    sh.onKey((e) => p.key(e)); if (back) c.querySelector('#bk').addEventListener('click', back);
  };
  const second = (pin1) => {
    const c = sh.set('<h2>One more time</h2><div id="pp"></div>');
    const p = pad(c.querySelector('#pp'), { label: 'Type the same numbers again', onDone: (pin2) => { if (pin2 === pin1) done(pin1); else { p.error('Those did not match. Start again.'); setTimeout(first, 900); } } });
    sh.onKey((e) => p.key(e));
  };
  first();
}

/* ---------- create a profile ---------- */
export function createProfile({ done, onClose } = {}) {
  const sh = sheet({ onClose });
  const blocked = createGuard && createGuard();
  if (blocked) { const c = sh.set(`<h2>Family is full</h2><p class="hint">${esc(blocked)}</p><button class="btn big" id="ok">OK</button>`); c.querySelector('#ok').addEventListener('click', () => sh.close()); return sh; }
  const draft = { name: '', av: { k: CHARS[Math.floor(Math.random() * CHARS.length)][0], t: 0, c: Math.floor(Math.random() * BGS.length) }, age: 7 };
  const stepInfo = (msg = '') => {
    const c = sh.set(`<h2>Make your player</h2><div class="avbig">${avatarHtml(draft.av, 'xl')}</div><label class="lbl" for="pn">Your username</label><input class="field" id="pn" maxlength="12" value="${esc(draft.name)}" placeholder="Pick a name" autocomplete="off" autocapitalize="words"><p class="err">${esc(msg)}</p>
      <p class="lbl">Pick a picture</p>${avatarGrid(draft.av)}<p class="lbl">How old are you?</p>${ageRow(draft.age)}<div class="row"><button class="btn big" id="nx">Next</button></div><button class="btn ghost big" id="cx">Cancel</button>`);
    wireAvatar(c, draft.av); wireAges(c, draft);
    c.querySelector('#cx').addEventListener('click', () => sh.close());
    c.querySelector('#nx').addEventListener('click', () => {
      const name = c.querySelector('#pn').value.trim().slice(0, 12); draft.name = name;
      if (!name) return stepInfo('Type a username first.');
      if (profiles.some((p) => norm(p.name) === norm(name))) return stepInfo('That name is taken. Try another one.');
      stepPin();
    });
  };
  const stepPin = () => newPin(sh, 'Make a secret PIN', (pin) => { draft.pin = pin; stepQuestion(); }, () => stepInfo());
  const stepQuestion = () => {
    const c = sh.set(`<h2>If you forget your PIN</h2><p class="hint">Pick a secret question. You can answer it to make a new PIN.</p>
      <label class="lbl" for="q">Question</label><select class="field" id="q">${QUESTIONS.map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select>
      <label class="lbl" for="qa">Your answer</label><input class="field" id="qa" maxlength="30" autocomplete="off"><p class="err"></p>
      <button class="btn big" id="sv">Save</button><button class="btn ghost big" id="sk">Skip. A grown-up can reset it.</button>`);
    c.querySelector('#sv').addEventListener('click', () => { const a = norm(c.querySelector('#qa').value); if (!a) { c.querySelector('.err').textContent = 'Type an answer, or skip.'; return; } draft.q = c.querySelector('#q').value; draft.a = a; stepParent(); });
    c.querySelector('#sk').addEventListener('click', () => { draft.q = null; stepParent(); });
  };
  const stepParent = () => {
    if (parent) return finish();
    const c = sh.set('<h2>Grown-up code</h2><p class="hint">Ask a grown-up to make a 4 number code. It can reset anyone\'s PIN on this device. Grown-up: please remember it.</p><div id="gp"></div>');
    const mk = (pass) => { const p = pad(c.querySelector('#gp'), { len: 4, label: pass ? 'Type the code again' : 'Grown-up: choose a 4 number code', onDone: async (code) => { if (!pass) return mk(code); if (code !== pass) { p.error('Codes did not match'); setTimeout(() => mk(null), 900); return; } const salt = newSalt(); parent = { salt, hash: await sha(`${salt}:parent:${code}`), u: Date.now() }; store.set('parent', parent); finish(); } }); sh.onKey((e) => p.key(e)); };
    mk(null);
  };
  const finish = async () => {
    const salt = newSalt(), pinHash = await hashPin(salt, draft.pin), p = { id: rid(), name: draft.name, av: draft.av, age: draft.age, salt, pinHash, pinLen: draft.pin.length, wins: 0, played: 0, created: Date.now() };
    if (draft.q) { p.q = draft.q; p.aHash = await sha(`${salt}:ans:${draft.a}`); }
    profiles.push(p); save(); sfx('win');
    sh.close(); if (done) done(p);
  };
  stepInfo();
  return sh;
}

/* ---------- log in (PIN) and forgot PIN ---------- */
export function loginProfile(p, { done, onClose } = {}) {
  const sh = sheet({ onClose });
  const lock = () => { const t = tries[p.id]; return t && t.until > Date.now() ? Math.ceil((t.until - Date.now()) / 1000) : 0; };
  const show = () => {
    const c = sh.set(`<div class="avbig">${avatarHtml(p.av, 'xl')}</div><h2>Hi ${esc(p.name)}!</h2><div id="pp"></div><button class="btn ghost big" id="fg">Forgot my PIN</button><button class="btn ghost big" id="cx">Not me</button>`);
    const pd = pad(c.querySelector('#pp'), { len: p.pinLen || 4, label: 'Type your secret PIN', onDone: async (pin) => {
      const w = lock(); if (w) return pd.error(`Too many tries. Wait ${w} seconds, or tap Forgot my PIN.`);
      if ((await hashPin(p.salt, pin)) === p.pinHash) { tries[p.id] = null; sh.close(); done(p); return; }
      const t = tries[p.id] = tries[p.id] || { n: 0, until: 0 }; t.n++; if (t.n >= 5) { t.n = 0; t.until = Date.now() + 30000; }
      pd.error(t.until > Date.now() ? 'Too many tries. Wait 30 seconds, or tap Forgot my PIN.' : 'Not quite. Try again.'); } });
    sh.onKey((e) => pd.key(e));
    c.querySelector('#cx').addEventListener('click', () => sh.close());
    c.querySelector('#fg').addEventListener('click', forgot);
  };
  const reset = () => newPin(sh, 'Make a new PIN', async (pin) => { update(p.id, { pinHash: await hashPin(p.salt, pin), pinLen: pin.length }); sfx('win'); sh.close(); done(profiles.find((x) => x.id === p.id)); }, show);
  function forgot() {
    const has = !!p.q;
    const c = sh.set(`<h2>No problem!</h2><p class="hint">Pick a way to get back in.</p>${has ? '<button class="btn big" id="qa">Answer my secret question</button>' : ''}<button class="btn ${has ? 'ghost ' : ''}big" id="ga">Ask a grown-up</button><button class="btn ghost big" id="bk">Back</button>`);
    c.querySelector('#bk').addEventListener('click', show);
    if (has) c.querySelector('#qa').addEventListener('click', () => {
      const cc = sh.set(`<h2>Secret question</h2><p class="lbl">${esc(QUESTIONS.find((q) => q[0] === p.q)[1])}</p><input class="field" id="ans" maxlength="30" autocomplete="off"><p class="err"></p><button class="btn big" id="go">Check</button><button class="btn ghost big" id="bk">Back</button>`);
      cc.querySelector('#bk').addEventListener('click', forgot);
      cc.querySelector('#go').addEventListener('click', async () => { const a = norm(cc.querySelector('#ans').value); if ((await sha(`${p.salt}:ans:${a}`)) === p.aHash) reset(); else { cc.querySelector('.err').textContent = 'That is not the answer we saved.'; sfx('bad'); } });
    });
    c.querySelector('#ga').addEventListener('click', () => {
      if (!parent) { const cc = sh.set('<h2>Grown-up code</h2><p class="hint">No grown-up code was set. Answer the secret question instead, or make a new player.</p><button class="btn big" id="bk">Back</button>'); cc.querySelector('#bk').addEventListener('click', forgot); return; }
      const cc = sh.set('<h2>Grown-up code</h2><div id="gp"></div><button class="btn ghost big" id="bk">Back</button>'); cc.querySelector('#bk').addEventListener('click', forgot);
      const pd = pad(cc.querySelector('#gp'), { len: 4, label: 'Grown-up: type your 4 number code', onDone: async (code) => { if ((await sha(`${parent.salt}:parent:${code}`)) === parent.hash) reset(); else pd.error('That code is not right'); } });
      sh.onKey((e) => pd.key(e));
    });
  }
  show();
  return sh;
}

/* ---------- edit my profile ---------- */
export function editProfile(p, { done, onClose } = {}) {
  const sh = sheet({ onClose });
  const draft = { name: p.name, av: { ...p.av }, age: p.age };
  const main = (msg = '') => {
    const c = sh.set(`<h2>My profile</h2><div class="avbig">${avatarHtml(draft.av, 'xl')}</div><p class="hint" style="text-align:center">${p.wins || 0} wins · ${p.played || 0} games played</p>
      <label class="lbl" for="pn">Username</label><input class="field" id="pn" maxlength="12" value="${esc(draft.name)}" autocomplete="off"><p class="err">${esc(msg)}</p>
      <p class="lbl">Picture</p>${avatarGrid(draft.av)}<p class="lbl">Age</p>${ageRow(draft.age)}
      <button class="btn big" id="sv">Save</button><button class="btn ghost big" id="cp">Change my PIN</button><button class="btn ghost big" id="lo">Log out</button><button class="btn ghost big danger" id="dl">Delete this player</button><button class="btn ghost big" id="cx">Close</button>`);
    wireAvatar(c, draft.av); wireAges(c, draft);
    c.querySelector('#cx').addEventListener('click', () => sh.close());
    c.querySelector('#sv').addEventListener('click', () => { const name = c.querySelector('#pn').value.trim().slice(0, 12); if (!name) return main('Type a username.'); if (profiles.some((x) => x.id !== p.id && norm(x.name) === norm(name))) return main('That name is taken.'); update(p.id, { name, av: draft.av, age: draft.age }); sfx('good'); sh.close(); done({ type: 'saved' }); });
    c.querySelector('#lo').addEventListener('click', () => { sh.close(); done({ type: 'logout' }); });
    c.querySelector('#cp').addEventListener('click', () => verify('Type your current PIN', () => newPin(sh, 'Make a new PIN', async (pin) => { update(p.id, { pinHash: await hashPin(p.salt, pin), pinLen: pin.length }); sfx('win'); main('PIN changed.'); }, () => main())));
    c.querySelector('#dl').addEventListener('click', () => verify('Type your PIN to delete this player', () => {
      const cc = sh.set(`<h2>Delete ${esc(p.name)}?</h2><p class="hint">Their name, picture, age and wins will be gone for good.</p><button class="btn big danger" id="y">Yes, delete</button><button class="btn ghost big" id="n">No, keep it</button>`);
      cc.querySelector('#n').addEventListener('click', () => main());
      cc.querySelector('#y').addEventListener('click', () => { profiles = profiles.filter((x) => x.id !== p.id); save(); seats = seats.map((id) => (id === p.id ? null : id)); saveSeats(); sh.close(); done({ type: 'deleted' }); });
    }));
  };
  function verify(label, ok) {
    const c = sh.set('<h2>Quick check</h2><div id="pp"></div><button class="btn ghost big" id="bk">Back</button>'); c.querySelector('#bk').addEventListener('click', () => main());
    const pd = pad(c.querySelector('#pp'), { len: p.pinLen || 4, label, onDone: async (pin) => { if ((await hashPin(p.salt, pin)) === p.pinHash) ok(); else pd.error('Not quite. Try again.'); } });
    sh.onKey((e) => pd.key(e));
  }
  main();
  return sh;
}

/* ---------- choose who sits in a seat (used in games and on the home screen) ---------- */
export function seatSheet(i, { onChange, onGuest, current } = {}) {
  const sh = sheet();
  const other = seats[1 - i];
  const draw = () => {
    const list = listProfiles().filter((p) => p.id !== other);
    const c = sh.set(`<h2>${i === 0 ? 'Player 1' : 'Player 2'}: who is playing?</h2><div class="plist">${list.map((p) => `<button class="pcard ${p.id === seats[i] ? 'cur' : ''}" data-id="${p.id}">${avatarHtml(p.av, 'lg')}<b>${esc(p.name)}</b><small>Age ${p.age}</small></button>`).join('')}</div>
      <button class="btn big" id="nw">New player</button>${onGuest ? '<button class="btn ghost big" id="gs">Play as guest</button>' : ''}${seats[i] ? '<button class="btn ghost big" id="lo">Log out</button>' : ''}<button class="btn ghost big" id="cx">Cancel</button>`);
    c.querySelectorAll('.pcard').forEach((b) => b.addEventListener('click', () => { const p = profiles.find((x) => x.id === b.dataset.id); if (p.id === seats[i]) return sh.close(); sh.close(); loginProfile(p, { done: (pp) => { seat(i, pp.id); onChange && onChange(); } }); }));
    c.querySelector('#nw').addEventListener('click', () => { sh.close(); createProfile({ done: (p) => { seat(i, p.id); onChange && onChange(); } }); });
    const gs = c.querySelector('#gs'); if (gs) gs.addEventListener('click', () => { sh.close(); seat(i, null); onGuest(); });
    const lo = c.querySelector('#lo'); if (lo) lo.addEventListener('click', () => { sh.close(); seat(i, null); onChange && onChange(); });
    c.querySelector('#cx').addEventListener('click', () => sh.close());
  };
  draw();
  return sh;
}
export function login(i, p) { seat(i, p.id); }

/* ---------- hooks used by cloud sync (sync.js, family.js). Harmless when sync is off. ---------- */
let createGuard = null; // () => message | null; lets family sync cap a family at 8 kids
export const setCreateGuard = (fn) => { createGuard = fn; };
export const getProfiles = () => profiles; // live array
export function setProfiles(arr) {
  profiles = arr; save();
  seats = seats.map((id) => (profiles.some((p) => p.id === id) ? id : null)); saveSeats();
}
export const saveProfiles = () => save();
export const hasParent = () => !!parent;
export const getParent = () => parent;
export function setParent(p) { parent = p; if (p) store.set('parent', p); else { try { localStorage.removeItem('playpals.parent'); } catch (e) { /* ignore */ } } }
export async function verifyParent(code) { return !!parent && (await sha(`${parent.salt}:parent:${code}`)) === parent.hash; }
export async function makeParent(code) { const salt = newSalt(); return { salt, hash: await sha(`${salt}:parent:${code}`), u: Date.now() }; }
export function removeProfile(id) { profiles = profiles.filter((x) => x.id !== id); save(); seats = seats.map((s) => (s === id ? null : s)); saveSeats(); }
