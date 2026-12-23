// Family sync engine. Local-first: the app always reads and writes localStorage; this module copies
// changes to the cloud in the background and merges what other devices changed.
//
//  * Nothing happens unless a grown-up linked this device (meta.uid is set).
//  * Every cycle: detect local changes (stamp updatedAt) -> pull + merge (last write wins per document,
//    best times keep the lowest, wins/played keep the highest) -> push what is still newer locally.
//  * Pending work is never stored as a queue: it is "local state differs from what the cloud last
//    confirmed" (meta.sig). So offline edits, crashes and reloads all resume by themselves.
import * as PF from './profiles.js';
import { store } from './ui.js';
import * as Cloud from './cloud.js';
import { CONSENT_VERSION, MAX_KIDS } from './cloud-config.js';

const META_KEY = 'playpals.cloud'; // raw localStorage on purpose: writing it must not look like a data change
const KID_FIELDS = ['name', 'av', 'age', 'salt', 'pinHash', 'pinLen', 'q', 'aHash', 'theme', 'wins', 'played', 'created'];
const SCORE_KEY = /^[a-z0-9]{1,16}~[a-z0-9]{1,16}$/;
const BEST = 'playpals.best.';

const blank = () => ({ uid: null, email: '', known: [], synced: [], sig: {}, stampSig: {}, parentSig: '', scoreSig: {}, first: false, lastSync: 0 });
let meta = blank();
try { const m = JSON.parse(localStorage.getItem(META_KEY)); if (m && m.uid) meta = { ...blank(), ...m }; } catch (e) { /* ignore */ }
// A link made with the old Firebase backend (uid is not a UUID) cannot work on Supabase: start unlinked, kids stay on this device.
if (meta.uid && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(meta.uid) && !(typeof window !== 'undefined' && window.__cloudAdapter)) meta = blank();
const saveMeta = () => { try { if (meta.uid) localStorage.setItem(META_KEY, JSON.stringify(meta)); else localStorage.removeItem(META_KEY); } catch (e) { /* ignore */ } };

/* ---------- status ---------- */
let status = { state: meta.uid ? 'syncing' : 'off', msg: '' };
const listeners = new Set();
function setStatus(state, msg = '') { status = { state, msg }; listeners.forEach((f) => { try { f(status); } catch (e) { /* ignore */ } }); }
export const onStatus = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
export const getStatus = () => status;
export const isLinked = () => !!meta.uid;
export const linkedEmail = () => meta.email;
const emit = (name) => { try { window.dispatchEvent(new CustomEvent(name)); } catch (e) { /* ignore */ } };

/* ---------- document shapes ---------- */
const sortKeys = (v) => (Array.isArray(v) ? v.map(sortKeys) : v && typeof v === 'object' ? Object.keys(v).sort().reduce((o, k) => { o[k] = sortKeys(v[k]); return o; }, {}) : v);
const stable = (v) => JSON.stringify(sortKeys(v));
function bestOf(id) {
  const out = {}, pre = BEST + id + '.';
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(pre)) { const v = Number(JSON.parse(localStorage.getItem(k))); if (v > 0 && isFinite(v)) out[k.slice(pre.length).replace('.', '_')] = v; }
    }
  } catch (e) { /* ignore */ }
  return out;
}
function kidContent(p) {
  const o = { id: p.id };
  KID_FIELDS.forEach((f) => { if (p[f] !== undefined && p[f] !== null) o[f] = p[f]; });
  o.wins = o.wins || 0; o.played = o.played || 0; o.best = bestOf(p.id);
  return o;
}
const kidSig = (p) => stable(kidContent(p));
const kidDoc = (p) => ({ ...kidContent(p), updatedAt: p.updatedAt || Date.now() });
const remoteSig = (r) => { const c = { id: r.id }; KID_FIELDS.forEach((f) => { if (r[f] !== undefined && r[f] !== null) c[f] = r[f]; }); c.wins = c.wins || 0; c.played = c.played || 0; c.best = r.best || {}; return stable(c); };
const parentSig = (p) => (p ? `${p.salt}:${p.hash}` : '');
const localScores = () => store.get('scores', {});

/* ---------- 1. detect local changes ---------- */
function plan() {
  const profiles = PF.getProfiles(), synced = new Set(meta.synced), known = new Set(meta.known);
  const now = Date.now(); let stamped = false;
  const kids = [], deletes = [];
  profiles.forEach((p) => {
    if (!(synced.has(p.id) || !known.has(p.id))) return; // local-only kid the grown-up has not uploaded
    const sig = kidSig(p);
    if (sig !== meta.stampSig[p.id]) { p.updatedAt = now; meta.stampSig[p.id] = sig; stamped = true; }
    if (sig !== meta.sig[p.id]) kids.push(p.id);
  });
  meta.synced.forEach((id) => { if (!profiles.some((p) => p.id === id)) deletes.push(id); });
  const par = PF.getParent(); let parent = false;
  if (par && parentSig(par) !== meta.parentSig) { if (!par.u) { par.u = now; PF.setParent(par); } parent = true; }
  const cloudIds = new Set(profiles.filter((p) => synced.has(p.id) || !known.has(p.id)).map((p) => p.id));
  const sc = localScores(), scores = []; let scStamped = false;
  Object.keys(sc).forEach((k) => {
    if (!SCORE_KEY.test(k)) return;
    const parts = k.split('~'); if (!parts.every((x) => x === 'robo' || cloudIds.has(x)) || parts.every((x) => x === 'robo')) return;
    if (!sc[k].u) { sc[k].u = sc[k].since || now; scStamped = true; }
    if (sc[k].u !== meta.scoreSig[k]) scores.push(k);
  });
  if (stamped) PF.saveProfiles();
  if (scStamped) store.set('scores', sc);
  return { kids, deletes, parent, scores };
}

/* ---------- 2. pull and merge ---------- */
function mergeRemote(remote) {
  const synced = new Set(meta.synced), known = new Set(meta.known);
  const rk = new Map(remote.kids.map((k) => [k.id, k]));
  let next = PF.getProfiles().slice(), changed = false;
  synced.forEach((id) => { // deleted on another device
    if (rk.has(id)) return;
    synced.delete(id); delete meta.sig[id]; delete meta.stampSig[id];
    if (next.some((p) => p.id === id)) { next = next.filter((p) => p.id !== id); wipeBest(id); changed = true; }
  });
  remote.kids.forEach((r) => {
    const i = next.findIndex((p) => p.id === r.id), local = next[i];
    if (!local && synced.has(r.id)) return; // deleted here, waiting to be deleted there
    const base = local && (local.updatedAt || 0) > (r.updatedAt || 0) ? local : r; // newest document wins
    const before = local ? stable({ ...kidContent(local), updatedAt: local.updatedAt || 0 }) : null;
    const m = { id: r.id };
    KID_FIELDS.forEach((f) => { if (base[f] !== undefined && base[f] !== null) m[f] = base[f]; });
    m.wins = Math.max((local && local.wins) || 0, r.wins || 0); m.played = Math.max((local && local.played) || 0, r.played || 0);
    m.updatedAt = base.updatedAt || 0; if (local && local.last) m.last = local.last;
    Object.keys(r.best || {}).forEach((k) => { // best times: keep the lowest
      const lk = `${BEST}${r.id}.${k.replace('_', '.')}`; let cur = 0;
      try { cur = Number(JSON.parse(localStorage.getItem(lk))) || 0; } catch (e) { /* ignore */ }
      if (!cur || r.best[k] < cur) { try { localStorage.setItem(lk, JSON.stringify(r.best[k])); } catch (e) { /* ignore */ } }
    });
    if (i >= 0) next[i] = m; else next.push(m);
    if (before !== stable({ ...kidContent(m), updatedAt: m.updatedAt })) changed = true;
    synced.add(r.id); known.add(r.id);
    const rs = remoteSig(r);
    meta.sig[r.id] = rs;
    if (kidSig(m) === rs) meta.stampSig[r.id] = rs; else delete meta.stampSig[r.id]; // still differs: stamp + push it
  });
  if (changed) PF.setProfiles(next);
  // grown-up code
  const rp = remote.family && remote.family.parent, lp = PF.getParent();
  if (rp && rp.salt && rp.hash) {
    if (meta.first || !lp || (rp.u || 0) >= (lp.u || 0)) { if (parentSig(lp) !== parentSig(rp)) { PF.setParent({ salt: rp.salt, hash: rp.hash, u: rp.u || 0 }); changed = true; } meta.parentSig = parentSig(rp); }
  }
  // scorecards
  const sc = localScores(), kidIds = new Set(remote.kids.map((k) => k.id)); let scChanged = false; const orphans = [];
  remote.scores.forEach((r) => {
    if (!r.key.split('~').every((x) => x === 'robo' || kidIds.has(x))) { orphans.push(r.key); return; }
    const l = sc[r.key];
    if (!l || (r.u || 0) > (l.u || 0)) { sc[r.key] = { since: r.since, games: r.games || {}, u: r.u || 0 }; scChanged = true; meta.scoreSig[r.key] = r.u || 0; } else if ((l.u || 0) === (r.u || 0)) meta.scoreSig[r.key] = r.u || 0;
  });
  if (scChanged) { store.set('scores', sc); changed = true; }
  meta.synced = [...synced]; meta.known = [...known]; meta.first = false;
  return { changed, orphans };
}
function wipeBest(id) {
  try { Object.keys(localStorage).filter((k) => k.startsWith(BEST + id + '.')).forEach((k) => localStorage.removeItem(k)); } catch (e) { /* ignore */ }
}

/* ---------- 3. push ---------- */
async function push(A, p, orphans = []) {
  const uid = meta.uid;
  for (const id of p.deletes) { await A.deleteKid(uid, id); meta.synced = meta.synced.filter((x) => x !== id); delete meta.sig[id]; delete meta.stampSig[id]; saveMeta(); }
  const par = PF.getParent();
  if (p.parent && par) { await A.saveParentCode(uid, { salt: par.salt, hash: par.hash, u: par.u || Date.now() }); meta.parentSig = parentSig(par); saveMeta(); }
  let room = MAX_KIDS - meta.synced.length;
  for (const id of p.kids) {
    const kid = PF.getProfiles().find((x) => x.id === id); if (!kid) continue;
    if (!meta.synced.includes(id)) { if (room <= 0) { setStatus('error', `A family can have up to ${MAX_KIDS} kids.`); continue; } room--; }
    await A.saveKid(uid, kidDoc(kid)); if (!meta.synced.includes(id)) meta.synced.push(id);
    meta.sig[id] = kidSig(kid); saveMeta();
  }
  const sc = localScores();
  for (const k of p.scores) { const r = sc[k]; if (!r) continue; await A.saveScores(uid, k, { since: r.since || Date.now(), games: r.games || {}, u: r.u }); meta.scoreSig[k] = r.u; saveMeta(); }
  for (const k of orphans) await A.deleteScores(uid, k);
}

/* ---------- the cycle ---------- */
let running = false, again = null, retryTimer = null, retryMs = 4000, authUser, authReady = null, lastPull = 0, unsubs = [];
export async function syncNow({ pull = true } = {}) {
  if (!meta.uid || !Cloud.isEnabled()) return;
  if (running) { again = { pull: pull || (again && again.pull) }; return; }
  running = true; clearTimeout(retryTimer);
  try {
    setStatus('syncing');
    const A = Cloud.getAdapter();
    await Promise.race([authReady, new Promise((r) => setTimeout(r, 8000))]);
    if (!authUser || authUser.uid !== meta.uid) { setStatus('signin', 'Sign in again to keep syncing.'); return; }
    plan(); // stamp local edits before a pull can overwrite them
    let orphans = [];
    if (pull) {
      const remote = await A.loadFamily(meta.uid);
      if (!remote.exists) { setStatus('error', 'This family account is not set up. Open Family sync to finish.'); return; }
      const r = mergeRemote(remote); orphans = r.orphans; lastPull = Date.now();
      saveMeta(); if (r.changed) emit('playpals:profiles-changed');
    }
    const p = plan(); saveMeta();
    await push(A, p, orphans);
    meta.lastSync = Date.now(); saveMeta(); retryMs = 4000;
    if (status.state === 'syncing') setStatus('synced');
    emit('playpals:sync-done');
  } catch (e) {
    if (Cloud.isOffline(e)) setStatus('offline', 'Offline. Your changes are saved here and will sync later.'); else setStatus('error', Cloud.friendlyError(e));
    retryTimer = setTimeout(() => syncNow({ pull: true }), retryMs); retryMs = Math.min(retryMs * 2, 120000);
  } finally {
    running = false;
    if (again) { const a = again; again = null; setTimeout(() => syncNow(a), 50); }
  }
}

let pushTimer = null;
function schedulePush() { if (!meta.uid) return; clearTimeout(pushTimer); pushTimer = setTimeout(() => { const p = plan(); if (p.kids.length || p.deletes.length || p.parent || p.scores.length) syncNow({ pull: false }); }, 700); }
function watch() {
  const A = Cloud.getAdapter();
  authReady = new Promise((res) => { Promise.resolve(A.onAuth((u) => { authUser = u; res(); if (meta.uid && u && u.uid === meta.uid && status.state === 'signin') syncNow(); })).then((un) => unsubs.push(un), () => res()); });
  watching = true;
  if (A.subscribe) Promise.resolve(A.subscribe(meta.uid, () => syncNow({ pull: true }))).then((un) => unsubs.push(un), () => { /* optional */ });
}
let listening = false, watching = false;
function listen() {
  if (listening) return; listening = true;
  window.addEventListener('playpals:store', (e) => { const k = (e.detail && e.detail.key) || ''; if (meta.uid && (k === 'profiles' || k === 'parent' || k === 'scores' || k.startsWith('best.'))) schedulePush(); });
  const wake = () => { if (meta.uid && document.visibilityState !== 'hidden' && Date.now() - lastPull > 4000) syncNow({ pull: true }); };
  window.addEventListener('focus', wake); document.addEventListener('visibilitychange', wake);
  window.addEventListener('online', () => { clearTimeout(retryTimer); retryMs = 4000; syncNow({ pull: true }); });
  window.addEventListener('offline', () => { if (meta.uid) setStatus('offline', 'Offline. Your changes are saved here and will sync later.'); });
}
/** Call once when the app opens. Does nothing (and loads nothing) unless cloud is enabled and this device is linked. */
export function start() {
  if (!Cloud.isEnabled()) return;
  listen();
  if (meta.uid && !watching) { watch(); syncNow({ pull: true }); }
}

/* ---------- link / unlink (called from family.js) ---------- */
function newMeta(user) {
  meta = { ...blank(), uid: user.uid, email: user.email, known: PF.getProfiles().map((p) => p.id), first: true };
  saveMeta();
}
async function link(user) { if (meta.uid === user.uid) { meta.email = user.email; meta.first = false; saveMeta(); } else newMeta(user); listen(); if (!watching) watch(); await syncNow({ pull: true }); }
const consentDoc = () => ({ at: Date.now(), version: CONSENT_VERSION, adult: true });
export async function createFamily(email, password, { adult, privacy }) {
  if (!adult || !privacy) throw Object.assign(new Error('consent'), { code: 'consent' });
  const A = Cloud.getAdapter(), user = await A.signUp(email, password), par = PF.getParent();
  try { await A.createFamily(user.uid, { createdAt: Date.now(), consent: consentDoc(), kidIds: [], ...(par ? { parent: { salt: par.salt, hash: par.hash, u: par.u || Date.now() } } : {}) }); } catch (e) { try { await A.deleteUser(); } catch (x) { /* ignore */ } throw e; }
  await link(user); return user;
}
/** Sign in an existing family. Returns {needsConsent:true, user} when the account has no family document yet. */
export async function signIn(email, password) {
  const A = Cloud.getAdapter(), user = await A.signIn(email, password), r = await A.loadFamily(user.uid);
  if (!r.exists) { pendingUser = user; return { needsConsent: true }; }
  await link(user); return { needsConsent: false };
}
let pendingUser = null;
export async function finishSetup({ adult, privacy }) {
  if (!adult || !privacy) throw Object.assign(new Error('consent'), { code: 'consent' });
  const A = Cloud.getAdapter(), par = PF.getParent();
  await A.createFamily(pendingUser.uid, { createdAt: Date.now(), consent: consentDoc(), kidIds: [], ...(par ? { parent: { salt: par.salt, hash: par.hash, u: par.u || Date.now() } } : {}) });
  await link(pendingUser);
}
export const resetPassword = (email) => Cloud.getAdapter().resetPassword(email);

/* ---------- what the UI needs ---------- */
export const familyKids = () => PF.getProfiles().filter((p) => meta.synced.includes(p.id));
export const localOnlyKids = () => PF.getProfiles().filter((p) => meta.known.includes(p.id) && !meta.synced.includes(p.id));
export const familyFull = () => PF.getProfiles().filter((p) => meta.synced.includes(p.id) || !meta.known.includes(p.id)).length >= MAX_KIDS;
PF.setCreateGuard(() => (meta.uid && PF.getProfiles().length >= MAX_KIDS ? `A family can have up to ${MAX_KIDS} kids.` : null));
export async function uploadKids(ids) {
  const room = MAX_KIDS - PF.getProfiles().filter((p) => meta.synced.includes(p.id) || !meta.known.includes(p.id)).length;
  const take = ids.slice(0, Math.max(0, room));
  meta.known = meta.known.filter((id) => !take.includes(id)); saveMeta();
  await syncNow({ pull: false });
  return { uploaded: take.length, skipped: ids.length - take.length };
}
export async function removeKid(id) { PF.removeProfile(id); wipeBest(id); emit('playpals:profiles-changed'); await syncNow({ pull: false }); }
export async function exportData() {
  const r = await Cloud.getAdapter().loadFamily(meta.uid);
  return { app: 'Kwibo Pals', exportedAt: new Date().toISOString(), email: meta.email, family: r.family, kids: r.kids, scores: r.scores };
}
function dropLocal(keepCopy) {
  if (!keepCopy) {
    const ids = new Set(meta.synced), sc = localScores();
    PF.setProfiles(PF.getProfiles().filter((p) => !ids.has(p.id)));
    ids.forEach(wipeBest);
    Object.keys(sc).forEach((k) => { if (k.split('~').some((x) => ids.has(x))) delete sc[k]; });
    store.set('scores', sc);
    if (!PF.getProfiles().length) PF.setParent(null);
  }
  clearTimeout(pushTimer); clearTimeout(retryTimer);
  unsubs.forEach((f) => { try { f(); } catch (e) { /* ignore */ } }); unsubs = [];
  meta = blank(); saveMeta(); authUser = undefined; watching = false; setStatus('off');
  emit('playpals:profiles-changed');
}
/** Sign this device out. keepCopy=false also removes the family's kids from this device. */
export async function signOutDevice({ keepCopy }) {
  if (meta.uid && !Cloud.isOffline() ) { try { await syncNow({ pull: false }); } catch (e) { /* best effort */ } }
  try { await Cloud.getAdapter().signOut(); } catch (e) { /* ignore */ }
  dropLocal(keepCopy);
}
export async function deleteAccount(password, { keepCopy = true } = {}) {
  const A = Cloud.getAdapter(), uid = meta.uid;
  await A.reauth(password); await A.deleteFamily(uid); await A.deleteUser();
  try { await A.signOut(); } catch (e) { /* user is gone already */ }
  dropLocal(keepCopy);
}

if (typeof window !== 'undefined' && window.__cloudAdapter) window.__cloudSync = { syncNow, getMeta: () => JSON.parse(JSON.stringify(meta)) }; // test hook, only with an injected fake adapter
