// Cloud adapter layer. The rest of the app only talks to the small interface below, so tests can
// inject a fake in-memory adapter (window.__cloudAdapter before the page loads, or setAdapter()).
// The real implementation uses Supabase Auth + Postgres over plain fetch (js/supa.js).
// Nothing here runs unless cloud-config.js has enabled:true.
//
// Adapter interface (every method returns a Promise unless noted):
//   hasSession()                  (optional, sync) true when a login is stored on this device
//   onAuth(cb)                    cb({uid, email} | null) now and on every change; resolves to an unsubscribe fn
//   signUp(email, password)       -> {uid, email}
//   signIn(email, password)       -> {uid, email}
//   signOut()
//   resetPassword(email)
//   reauth(password)              re-checks the signed-in grown-up's password (needed before deleting)
//   loadFamily(uid)               -> {exists, family:{createdAt,consent,parent,kidIds}, kids:[{id,...}], scores:[{key,...}]}
//   createFamily(uid, familyDoc)  first write of families/{uid} (consent etc.)
//   saveKid(uid, kid) / deleteKid(uid, kidId)
//   saveParentCode(uid, {salt,hash,u})
//   saveScores(uid, pairKey, rec) / deleteScores(uid, pairKey)
//   deleteFamily(uid)             removes the family's rows (not the Auth user)
//   deleteUser()                  removes the Auth user (after deleteFamily)
//   subscribe(uid, cb)            optional; calls cb() when remote data changes; resolves to an unsubscribe fn
import * as cfg from './cloud-config.js';
import * as Supa from './supa.js';

let adapter = null;
export const setAdapter = (a) => { adapter = a; };
const injected = () => !!(adapter || (typeof window !== 'undefined' && window.__cloudAdapter));
/** True only when the owner switched cloud on AND there is something to talk to. */
export const isEnabled = () => cfg.enabled === true && (injected() || !!(cfg.url && cfg.anonKey));
export function getAdapter() {
  if (adapter) return adapter;
  adapter = (typeof window !== 'undefined' && window.__cloudAdapter) || supabaseAdapter();
  return adapter;
}

/* ---------- friendly errors ---------- */
const OFFLINE_CODES = ['unavailable', 'auth/network-request-failed', 'offline', 'deadline-exceeded', 'timeout'];
export function isOffline(e) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return true;
  return !!e && (OFFLINE_CODES.includes(e.code) || /timed? ?out|network|offline/i.test(e.message || ''));
}
const MESSAGES = {
  'auth/email-already-in-use': 'That email already has a family account. Try signing in instead.',
  'auth/invalid-email': 'That email address does not look right.',
  'auth/weak-password': 'Please use a longer password (at least 8 characters).',
  'auth/wrong-password': 'The email or password is not right.',
  'auth/invalid-credential': 'The email or password is not right.',
  'auth/user-not-found': 'The email or password is not right.',
  'auth/too-many-requests': 'Too many tries. Please wait a few minutes and try again.',
  'auth/network-request-failed': 'No internet connection. Try again when you are online.',
  'auth/requires-recent-login': 'Please type your password again.',
  'permission-denied': 'The cloud said no (permission denied). Is supabase/cloud.sql run?',
  'confirm-email-on': 'Sign-up needs "Confirm email" switched off in Supabase.',
};
export const friendlyError = (e) => (e && MESSAGES[e.code]) || (isOffline(e) ? 'No internet connection. Try again when you are online.' : 'Something went wrong. Please try again.');

/* ---------- Supabase implementation (Auth + Postgres tables, see supabase/setup.sql) ---------- */
function supabaseAdapter() {
  const S = Supa;
  const uq = (uid) => `uid=eq.${encodeURIComponent(uid)}`;
  const up = { 'Prefer': 'resolution=merge-duplicates,return=minimal' };
  const rows = async (path) => (await S.api(path)).json || [];
  return {
    hasSession: () => S.hasSession(),
    onAuth(cb) { setTimeout(() => cb(S.currentUser()), 0); return S.onChange(cb); },
    signUp: (email, pw) => S.signUp(email, pw),
    signIn: (email, pw) => S.signIn(email, pw),
    signOut: () => S.signOut(),
    async resetPassword(email) { await S.recover(email); },
    async reauth(pw) { const u = S.currentUser(); await S.signIn(u.email, pw); },
    async loadFamily(uid) {
      const [f, k, s] = await Promise.all([rows(`/rest/v1/families?${uq(uid)}&select=created_at,consent,parent`), rows(`/rest/v1/kids?${uq(uid)}&select=id,doc`), rows(`/rest/v1/scores?${uq(uid)}&select=key,doc`)]);
      if (!f.length) return { exists: false, family: null, kids: [], scores: [] };
      const kids = k.map((r) => ({ ...r.doc, id: r.id }));
      return { exists: true, family: { createdAt: f[0].created_at, consent: f[0].consent, ...(f[0].parent ? { parent: f[0].parent } : {}), kidIds: kids.map((x) => x.id) }, kids, scores: s.map((r) => ({ ...r.doc, key: r.key })) };
    },
    async createFamily(uid, d) { await S.api('/rest/v1/families', { method: 'POST', headers: up, body: { uid, created_at: d.createdAt, consent: d.consent, parent: d.parent || null } }); },
    async saveKid(uid, kid) { const doc = { ...kid }; delete doc.id; await S.api('/rest/v1/kids', { method: 'POST', headers: up, body: { uid, id: kid.id, doc } }); },
    async deleteKid(uid, id) { await S.api(`/rest/v1/kids?${uq(uid)}&id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' }); },
    async saveParentCode(uid, parent) { await S.api(`/rest/v1/families?${uq(uid)}`, { method: 'PATCH', body: { parent } }); },
    async saveScores(uid, key, rec) { const doc = { ...rec }; delete doc.key; await S.api('/rest/v1/scores', { method: 'POST', headers: up, body: { uid, key, doc } }); },
    async deleteScores(uid, key) { await S.api(`/rest/v1/scores?${uq(uid)}&key=eq.${encodeURIComponent(key)}`, { method: 'DELETE' }); },
    async deleteFamily(uid) { await S.api(`/rest/v1/families?${uq(uid)}`, { method: 'DELETE' }); }, // kids and scores go with it
    async deleteUser() { await S.api('/rest/v1/rpc/delete_my_account', { method: 'POST', body: {} }); await S.signOut(); },
    // no live subscribe: the app pulls when it is opened or comes back to the front
  };
}
