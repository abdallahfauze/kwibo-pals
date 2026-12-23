// Family sync screens for grown-ups. Everything here is hidden unless cloud is enabled
// (js/cloud-config.js) and, once enabled, sits behind the grown-up code when one exists.
// Kid-facing screens never show email or password fields.
import * as PF from './profiles.js';
import { esc, sfx } from './ui.js';
import * as Cloud from './cloud.js';
import * as Sync from './sync.js';
import { MAX_KIDS } from './cloud-config.js';

export const enabled = Cloud.isEnabled();
export const linked = () => enabled && Sync.isLinked();
export const start = () => { if (enabled) Sync.start(); };

/* ---------- small status indicator ---------- */
const LABEL = { synced: 'Synced', syncing: 'Syncing...', offline: 'Offline. Will sync later', error: 'Sync problem', signin: 'Sign in again', off: '' };
const chipInner = (s) => `<i aria-hidden="true"></i><span>${esc(LABEL[s.state] || '')}</span>`;
export const chipHtml = () => {
  if (!linked()) return '';
  const s = Sync.getStatus();
  return `<span class="syncdot" data-s="${s.state}" role="status" aria-live="polite" title="${esc(s.msg || LABEL[s.state] || '')}">${chipInner(s)}</span>`;
};
if (enabled) {
  Sync.onStatus((s) => document.querySelectorAll('.syncdot').forEach((el) => { el.dataset.s = s.state; el.title = s.msg || LABEL[s.state] || ''; el.innerHTML = chipInner(s); }));
}
/** HTML for the "Family sync" button + status chip. Empty string when cloud is off. */
export const entryHtml = () => (enabled ? `<div class="famrow"><button class="pill" id="fam">Family sync</button><button class="pill" id="lockapp">Lock</button>${chipHtml()}</div>` : '');
export function wire(root = document) {
  const b = root.querySelector('#fam'); if (b) b.addEventListener('click', () => { sfx('tap'); open(); });
  const lk = root.querySelector('#lockapp'); if (lk) lk.addEventListener('click', () => { sfx('tap'); lock(); location.hash = '#/'; window.dispatchEvent(new HashChangeEvent('hashchange')); });
}

/* ---------- the front door: Sign up / Sign in, unlocking the whole app ---------- */
const UKEY = 'kwibo.unlocked';
export const unlocked = () => { if (!enabled) return true; try { return sessionStorage.getItem(UKEY) === '1'; } catch (e) { return false; } };
const unlock = () => { try { sessionStorage.setItem(UKEY, '1'); } catch (e) { /* ignore */ } };
export const lock = () => { try { sessionStorage.removeItem(UKEY); } catch (e) { /* ignore */ } };
const hasLoginHere = () => { const A = Cloud.getAdapter(); return Sync.isLinked() && PF.hasParent() && (!A.hasSession || A.hasSession()); };

/* two-step 4 number PIN; calls done(code) when both entries match */
function askPin(title, hint, done, back) {
  const first = () => {
    const c = set(`<h2>${esc(title)}</h2><p class="hint">${esc(hint)}</p><div id="gp"></div>${back ? '<button class="btn ghost big" id="bk">Back</button>' : ''}`);
    if (back) c.querySelector('#bk').addEventListener('click', back);
    const p = PF.pad(c.querySelector('#gp'), { len: 4, label: 'Choose a 4 number PIN', onDone: (code) => again(code) }); sh.onKey((e) => p.key(e));
  };
  const again = (pin1) => {
    const c = set('<h2>One more time</h2><div id="gp"></div>');
    const p = PF.pad(c.querySelector('#gp'), { len: 4, label: 'Type the same PIN again', onDone: (code) => { if (code === pin1) done(code); else { p.error('Those did not match. Start again.'); setTimeout(first, 900); } } }); sh.onKey((e) => p.key(e));
  };
  first();
}
const finishUnlock = (done) => { unlock(); close(); if (done) done(); };

export function signUpFlow(done) {
  sheetOpen();
  const form = (msg = '', keep = {}) => {
    const c = set(`<h2>Sign up</h2><p class="hint">For grown-ups. Make the family account. Kids never see this.</p>
      <label class="lbl" for="fe">Grown-up email</label><input class="field" id="fe" type="email" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" value="${esc(keep.email || '')}">
      <label class="lbl" for="fp">Password (8 or more characters)</label><input class="field" id="fp" type="password" autocomplete="new-password">
      <p class="hint">Please use nicknames for kids, not full names. Do not use last names or school names.</p>
      <label class="chk"><input type="checkbox" id="c1"><span>I am a parent or guardian</span></label>
      <label class="chk"><input type="checkbox" id="c2"><span>I agree to the <a href="privacy.html" target="_blank" rel="noopener">privacy page</a></span></label>
      <p class="err" id="er" role="alert">${esc(msg)}</p><button class="btn big" id="go">Next</button><button class="btn ghost big" id="bk">Back</button>`);
    c.querySelector('#bk').addEventListener('click', close);
    c.querySelector('#go').addEventListener('click', () => {
      const email = c.querySelector('#fe').value.trim(), pw = c.querySelector('#fp').value, er = c.querySelector('#er');
      if (!emailOk(email)) { er.textContent = 'Please type a real email address.'; return; }
      if (pw.length < 8) { er.textContent = 'Please use a password with at least 8 characters.'; return; }
      if (!c.querySelector('#c1').checked || !c.querySelector('#c2').checked) { er.textContent = 'Please tick both boxes. This account is for a parent or guardian.'; return; }
      askPin('Make your PIN', 'A 4 number PIN for grown-ups. You will use it to sign in. Please remember it.', (pin) => create(email, pw, pin), () => form('', { email }));
    });
  };
  const create = async (email, pw, pin) => {
    const prev = PF.getParent(); PF.setParent(await PF.makeParent(pin));
    try { await Sync.createFamily(email, pw, { adult: true, privacy: true }); sfx('win'); finishUnlock(done); }
    catch (e) { PF.setParent(prev); sfx('bad'); form(Cloud.friendlyError(e), { email }); }
  };
  form();
}

export function signInFlow(done) {
  sheetOpen();
  const pinScreen = () => {
    const c = set('<h2>Sign in</h2><div id="gp"></div><button class="btn ghost big" id="em">Sign in with email instead</button><button class="btn ghost big" id="cx">Cancel</button>');
    c.querySelector('#cx').addEventListener('click', close); c.querySelector('#em').addEventListener('click', () => emailForm());
    const pd = PF.pad(c.querySelector('#gp'), { len: 4, label: 'Grown-up: type your 4 number PIN', onDone: async (code) => {
      if (Date.now() < lockUntil) return pd.error('Too many tries. Wait a little.');
      if (await PF.verifyParent(code)) { wrong = 0; sfx('win'); finishUnlock(done); return; }
      if (++wrong >= 5) { wrong = 0; lockUntil = Date.now() + 30000; pd.error('Too many tries. Wait 30 seconds.'); } else pd.error('That PIN is not right');
    } });
    sh.onKey((e) => pd.key(e));
  };
  const emailForm = (msg = '', ok = '') => signInForm(msg, ok, { back: () => (hasLoginHere() ? pinScreen() : close()), after: () => parentStep(() => finishUnlock(done)), consent: () => parentStep(() => finishUnlock(done)) });
  if (hasLoginHere()) pinScreen(); else emailForm();
}

/* ---------- grown-up gate ---------- */
let wrong = 0, lockUntil = 0;
function gate(next) {
  if (!PF.hasParent() || unlocked()) return next();
  const sh = PF.sheet();
  const c = sh.set('<h2>Grown-ups only</h2><div id="gp"></div><button class="btn ghost big" id="cx">Cancel</button>');
  c.querySelector('#cx').addEventListener('click', () => sh.close());
  const pd = PF.pad(c.querySelector('#gp'), { len: 4, label: 'Grown-up: type your 4 number code', onDone: async (code) => {
    if (Date.now() < lockUntil) return pd.error('Too many tries. Wait a little.');
    if (await PF.verifyParent(code)) { wrong = 0; sh.close(); next(); return; }
    if (++wrong >= 5) { wrong = 0; lockUntil = Date.now() + 30000; pd.error('Too many tries. Wait 30 seconds.'); } else pd.error('That code is not right');
  } });
  sh.onKey((e) => pd.key(e));
}

export function open() {
  if (!enabled) return;
  gate(() => (Sync.isLinked() ? manage() : welcome()));
}

/* ---------- screens ---------- */
let sh = null, redraw = null;
const sheetOpen = () => {
  if (sh) sh.close();
  const s = PF.sheet({ dismiss: false, onClose: () => { redraw = null; if (sh === s) sh = null; window.dispatchEvent(new CustomEvent('playpals:profiles-changed')); } }); // closing refreshes the picker or home behind it
  sh = s; return s;
};
const set = (html, again) => { redraw = again || null; return sh.set(html); };
const close = () => { if (sh) sh.close(); };
const emailOk = (v) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);
async function busy(btn, fn) {
  const t = btn.textContent; btn.disabled = true; btn.textContent = 'Working...';
  try { return await fn(); } finally { if (btn.isConnected) { btn.disabled = false; btn.textContent = t; } }
}
const avatarRow = (p, extra = '') => `<div class="krow"><span class="kav">${PF.avatarHtml(p.av, 'lg')}</span><span class="kn"><b>${esc(p.name)}</b><small>Age ${p.age}</small></span>${extra}</div>`;

function welcome() {
  const s = sh || sheetOpen();
  const c = set(`<h2>Family sync</h2><p class="hint">For grown-ups. Keep your kids' players, pictures and scores on all your family's phones and tablets. You need a grown-up email address and a password. Without this, everything stays on this device only.</p>
    <button class="btn big" id="mk">Create a family account</button><button class="btn ghost big" id="si">Sign in to my family</button><button class="btn ghost big" id="cx">Not now</button>`);
  c.querySelector('#mk').addEventListener('click', createForm); c.querySelector('#si').addEventListener('click', () => signInForm());
  c.querySelector('#cx').addEventListener('click', () => s.close());
}

function createForm(msg = '') {
  const c = set(`<h2>Create family account</h2>
    <label class="lbl" for="fe">Grown-up email</label><input class="field" id="fe" type="email" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false">
    <label class="lbl" for="fp">Password (8 or more characters)</label><input class="field" id="fp" type="password" autocomplete="new-password">
    <p class="hint">Please use nicknames for kids, not full names. Do not use last names or school names.</p>
    <label class="chk"><input type="checkbox" id="c1"><span>I am a parent or guardian</span></label>
    <label class="chk"><input type="checkbox" id="c2"><span>I agree to the <a href="privacy.html" target="_blank" rel="noopener">privacy page</a></span></label>
    <p class="err" id="er" role="alert">${esc(msg)}</p>
    <button class="btn big" id="go">Create account</button><button class="btn ghost big" id="bk">Back</button>`);
  c.querySelector('#bk').addEventListener('click', welcome);
  c.querySelector('#go').addEventListener('click', (ev) => {
    const email = c.querySelector('#fe').value.trim(), pw = c.querySelector('#fp').value, adult = c.querySelector('#c1').checked, privacy = c.querySelector('#c2').checked, er = c.querySelector('#er');
    if (!emailOk(email)) { er.textContent = 'Please type a real email address.'; return; }
    if (pw.length < 8) { er.textContent = 'Please use a password with at least 8 characters.'; return; }
    if (!adult || !privacy) { er.textContent = 'Please tick both boxes. This account is for a parent or guardian.'; return; }
    busy(ev.currentTarget, async () => { try { await Sync.createFamily(email, pw, { adult, privacy }); sfx('win'); parentStep(() => uploadStep(true)); } catch (e) { er.textContent = Cloud.friendlyError(e); sfx('bad'); } });
  });
}

function signInForm(msg = '', ok = '', opts = {}) {
  const c = set(`<h2>Sign in to my family</h2>
    <label class="lbl" for="fe">Grown-up email</label><input class="field" id="fe" type="email" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" value="${esc(Sync.linkedEmail())}">
    <label class="lbl" for="fp">Password</label><input class="field" id="fp" type="password" autocomplete="current-password">
    <p class="err" id="er" role="alert">${esc(msg)}</p><p class="okmsg" id="ok" role="status">${esc(ok)}</p>
    <button class="btn big" id="go">Sign in</button><button class="btn ghost big" id="fg">Forgot my password</button><button class="btn ghost big" id="bk">Back</button>`);
  c.querySelector('#bk').addEventListener('click', opts.back || welcome);
  c.querySelector('#fg').addEventListener('click', (ev) => {
    const email = c.querySelector('#fe').value.trim(), er = c.querySelector('#er'), okm = c.querySelector('#ok');
    okm.textContent = ''; if (!emailOk(email)) { er.textContent = 'Type your email above first.'; return; }
    busy(ev.currentTarget, async () => { try { await Sync.resetPassword(email); er.textContent = ''; okm.textContent = 'If that email has a family account, a link to choose a new password is on its way. Check your spam folder too.'; } catch (e) { if (e && e.code === 'auth/user-not-found') { er.textContent = ''; okm.textContent = 'If that email has a family account, a link to choose a new password is on its way. Check your spam folder too.'; } else er.textContent = Cloud.friendlyError(e); } });
  });
  c.querySelector('#go').addEventListener('click', (ev) => {
    const email = c.querySelector('#fe').value.trim(), pw = c.querySelector('#fp').value, er = c.querySelector('#er');
    if (!emailOk(email) || !pw) { er.textContent = 'Type your email and password.'; return; }
    busy(ev.currentTarget, async () => { try { const r = await Sync.signIn(email, pw); sfx('win'); if (r.needsConsent) consentOnly(opts.consent); else if (opts.after) opts.after(); else parentStep(() => uploadStep(false)); } catch (e) { er.textContent = Cloud.friendlyError(e); sfx('bad'); } });
  });
}

/* a signed-in account with no grown-up PIN yet (very old accounts): make one now */
function parentStep(next) {
  if (PF.hasParent()) return next();
  askPin('Make your PIN', 'A 4 number PIN for grown-ups. You will use it to sign in. Please remember it.', async (code) => {
    PF.setParent(await PF.makeParent(code)); try { await Sync.syncNow({ pull: false }); } catch (e) { /* retried later by sync */ } next();
  });
}

function consentOnly(next) {
  const c = set(`<h2>Finish setting up</h2><p class="hint">This account has no family yet. Please confirm to continue.</p>
    <label class="chk"><input type="checkbox" id="c1"><span>I am a parent or guardian</span></label>
    <label class="chk"><input type="checkbox" id="c2"><span>I agree to the <a href="privacy.html" target="_blank" rel="noopener">privacy page</a></span></label>
    <p class="err" id="er" role="alert"></p><button class="btn big" id="go">Continue</button>`);
  c.querySelector('#go').addEventListener('click', (ev) => {
    const adult = c.querySelector('#c1').checked, privacy = c.querySelector('#c2').checked, er = c.querySelector('#er');
    if (!adult || !privacy) { er.textContent = 'Please tick both boxes.'; return; }
    busy(ev.currentTarget, async () => { try { await Sync.finishSetup({ adult, privacy }); if (next) next(); else parentStep(() => uploadStep(true)); } catch (e) { er.textContent = Cloud.friendlyError(e); } });
  });
}

/* offer to copy this device's own players into the family; nothing is uploaded without a tap on Upload */
function uploadStep(fresh) {
  const kids = Sync.localOnlyKids();
  if (!kids.length) return manage(fresh ? 'Family account created.' : 'Signed in. Your family is on this device.');
  const names = new Set(Sync.familyKids().map((k) => k.name.toLowerCase()));
  const room = () => MAX_KIDS - Sync.familyKids().length;
  const c = set(`<h2>Add players to your family?</h2><p class="hint">These players are saved on this device. Tick the ones to also keep in your family account, so they work on other devices. We upload each kid's nickname, picture, age, PIN lock, scores and best times. Nothing is uploaded until you tap the button.</p>
    <div class="kidchks">${kids.map((k, i) => { const clash = names.has(k.name.toLowerCase()); return `<label class="chk kidchk">${'<input type="checkbox" data-id="' + k.id + '"' + (clash || i >= room() ? ' disabled' : ' checked') + '>'}<span class="kav">${PF.avatarHtml(k.av)}</span><span class="kn"><b>${esc(k.name)}</b><small>Age ${k.age}${clash ? ' · same name already in family' : i >= room() ? ' · family is full' : ''}</small></span></label>`; }).join('')}</div>
    <p class="err" id="er" role="alert"></p><button class="btn big" id="up">Upload selected players</button><button class="btn ghost big" id="no">Not now, keep them on this device only</button>`);
  c.querySelector('#no').addEventListener('click', () => manage(fresh ? 'Family account created.' : 'Signed in.'));
  c.querySelector('#up').addEventListener('click', (ev) => {
    const ids = [...c.querySelectorAll('input[data-id]:checked')].map((x) => x.dataset.id);
    if (!ids.length) { c.querySelector('#er').textContent = 'Tick at least one player, or tap Not now.'; return; }
    busy(ev.currentTarget, async () => { try { const r = await Sync.uploadKids(ids); sfx('win'); manage(`Uploaded ${r.uploaded} player${r.uploaded === 1 ? '' : 's'}.`); } catch (e) { c.querySelector('#er').textContent = Cloud.friendlyError(e); } });
  });
}

function manage(note = '') {
  if (!sh) sheetOpen();
  const draw = () => {
    const fam = Sync.familyKids(), loc = Sync.localOnlyKids(), s = Sync.getStatus();
    const c = set(`<h2>Family sync</h2><p class="hint">Signed in as <b>${esc(Sync.linkedEmail())}</b></p>
      <div class="famrow">${chipHtml()}</div>${s.msg ? `<p class="hint">${esc(s.msg)}</p>` : ''}${note ? `<p class="okmsg" role="status">${esc(note)}</p>` : ''}
      <p class="lbl">Kids in your family (${fam.length} of ${MAX_KIDS})</p>
      <div class="klist">${fam.length ? fam.map((p) => avatarRow(p, `<button class="pill" data-rm="${p.id}" aria-label="Delete ${esc(p.name)}">Delete</button>`)).join('') : '<p class="hint">No kids yet. Make a player on the picker screen and it will appear here.</p>'}</div>
      ${loc.length ? `<p class="lbl">On this device only</p><div class="klist">${loc.map((p) => avatarRow(p, `<button class="pill" data-rm="${p.id}" aria-label="Delete ${esc(p.name)}">Delete</button>`)).join('')}</div><button class="pill" id="addloc">Add these to the family</button>` : ''}
      <button class="btn big" id="sy">Sync now</button><button class="btn ghost big" id="dl">Download my data</button><button class="btn ghost big" id="so">Sign out this device</button><button class="btn ghost big danger" id="dx">Delete family account and all data</button><button class="btn ghost big" id="cl">Close</button>`, draw);
    c.querySelector('#cl').addEventListener('click', close);
    c.querySelector('#sy').addEventListener('click', (ev) => { note = ''; busy(ev.currentTarget, () => Sync.syncNow({ pull: true })); });
    c.querySelectorAll('[data-rm]').forEach((b) => b.addEventListener('click', () => removeKid(b.dataset.rm, draw)));
    const al = c.querySelector('#addloc'); if (al) al.addEventListener('click', () => uploadStep(false));
    c.querySelector('#dl').addEventListener('click', (ev) => busy(ev.currentTarget, async () => { try { download(await Sync.exportData()); } catch (e) { note = Cloud.friendlyError(e); draw(); } }));
    c.querySelector('#so').addEventListener('click', () => signOutAsk(draw));
    c.querySelector('#dx').addEventListener('click', () => deleteAsk(draw));
  };
  draw();
}
// refresh the open manage screen when a sync brings changes
const refresh = () => { if (sh && redraw && Sync.isLinked()) redraw(); };
if (enabled) { window.addEventListener('playpals:profiles-changed', refresh); window.addEventListener('playpals:sync-done', refresh); }

function removeKid(id, back) {
  const p = PF.getProfiles().find((x) => x.id === id); if (!p) return back();
  const confirmIt = () => {
    const c = set(`<h2>Delete ${esc(p.name)}?</h2><p class="hint">${esc(p.name)}'s player, scores and best times will be deleted from this device and, if they are in the family account, from the cloud too. Other devices drop them the next time they sync. This cannot be undone.</p><button class="btn big danger" id="y">Yes, delete ${esc(p.name)}</button><button class="btn ghost big" id="n">No, keep ${esc(p.name)}</button>`);
    c.querySelector('#n').addEventListener('click', back);
    c.querySelector('#y').addEventListener('click', (ev) => busy(ev.currentTarget, async () => { await Sync.removeKid(id); sfx('pop'); manage(`${p.name} was deleted.`); }));
  };
  // the device may be unlocked while kids play, so deleting asks for the grown-up PIN again (the kid's own PIN is not needed)
  if (!PF.hasParent()) return confirmIt();
  const c = set(`<h2>Grown-up PIN</h2><p class="hint">Type your PIN to delete ${esc(p.name)}.</p><div id="gp"></div><button class="btn ghost big" id="n">Cancel</button>`);
  c.querySelector('#n').addEventListener('click', back);
  const pd = PF.pad(c.querySelector('#gp'), { len: 4, label: 'Grown-up: type your 4 number PIN', onDone: async (code) => {
    if (Date.now() < lockUntil) return pd.error('Too many tries. Wait a little.');
    if (await PF.verifyParent(code)) { wrong = 0; confirmIt(); return; }
    if (++wrong >= 5) { wrong = 0; lockUntil = Date.now() + 30000; pd.error('Too many tries. Wait 30 seconds.'); } else pd.error('That PIN is not right');
  } });
  sh.onKey((e) => pd.key(e));
}

function signOutAsk(back) {
  const c = set(`<h2>Sign out this device?</h2><p class="hint">Your family stays safe in the cloud. Choose what happens to the kids' players on this device.</p>
    <button class="btn big" id="keep">Sign out, keep a copy here</button><button class="btn big" id="wipe">Sign out and remove family kids from this device</button><button class="btn ghost big" id="n">Cancel</button>`);
  c.querySelector('#n').addEventListener('click', back);
  const go = (keepCopy) => (ev) => busy(ev.currentTarget, async () => { await Sync.signOutDevice({ keepCopy }); close(); });
  c.querySelector('#keep').addEventListener('click', go(true)); c.querySelector('#wipe').addEventListener('click', go(false));
}

function deleteAsk(back) {
  const c = set(`<h2>Delete everything?</h2><p class="hint">This permanently deletes your family account, every kid's cloud profile, scores and best times, and your email login. It cannot be undone. Players saved on this device stay here unless you tick the box.</p>
    <button class="pill" id="dl2">Download my data first</button>
    <label class="lbl" for="dp">Type your password to confirm</label><input class="field" id="dp" type="password" autocomplete="current-password">
    <label class="chk"><input type="checkbox" id="rm"><span>Also remove the kids from this device</span></label>
    <p class="err" id="er" role="alert"></p><button class="btn big danger" id="y">Delete family account and all data</button><button class="btn ghost big" id="n">Cancel</button>`);
  c.querySelector('#n').addEventListener('click', back);
  c.querySelector('#dl2').addEventListener('click', (ev) => busy(ev.currentTarget, async () => { try { download(await Sync.exportData()); } catch (e) { c.querySelector('#er').textContent = Cloud.friendlyError(e); } }));
  c.querySelector('#y').addEventListener('click', (ev) => {
    const pw = c.querySelector('#dp').value, er = c.querySelector('#er'); if (!pw) { er.textContent = 'Type your password to confirm.'; return; }
    busy(ev.currentTarget, async () => {
      try { await Sync.deleteAccount(pw, { keepCopy: !c.querySelector('#rm').checked }); } catch (e) { er.textContent = Cloud.friendlyError(e); sfx('bad'); return; }
      const d = set('<h2>All deleted</h2><p class="hint">Your family account and all its cloud data are gone. Players on this device are not affected unless you chose to remove them.</p><button class="btn big" id="ok">OK</button>');
      d.querySelector('#ok').addEventListener('click', close);
    });
  });
}

function download(data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'kwibo-pals-family-data.json';
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
