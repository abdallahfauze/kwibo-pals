// Cloud adapter layer. The rest of the app only talks to the small interface below, so tests can
// inject a fake in-memory adapter (window.__cloudAdapter before the page loads, or setAdapter()).
// The real implementation uses Firebase Auth + Firestore (modular web SDK, loaded on demand from
// gstatic.com). Nothing here runs unless cloud-config.js has enabled:true.
//
// Adapter interface (every method returns a Promise unless noted):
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
//   deleteFamily(uid)             removes every document of the family (not the Auth user)
//   deleteUser()                  removes the Auth user (after deleteFamily)
//   subscribe(uid, cb)            optional; calls cb() when remote data changes; resolves to an unsubscribe fn
import * as cfg from './cloud-config.js';

let adapter = null;
export const setAdapter = (a) => { adapter = a; };
const injected = () => !!(adapter || (typeof window !== 'undefined' && window.__cloudAdapter));
/** True only when the owner switched cloud on AND there is something to talk to. */
export const isEnabled = () => cfg.enabled === true && (injected() || !!(cfg.firebaseConfig && cfg.firebaseConfig.apiKey));
export function getAdapter() {
  if (adapter) return adapter;
  adapter = (typeof window !== 'undefined' && window.__cloudAdapter) || firebaseAdapter();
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
  'permission-denied': 'The cloud said no (permission denied). Is firestore.rules published?',
};
export const friendlyError = (e) => (e && MESSAGES[e.code]) || (isOffline(e) ? 'No internet connection. Try again when you are online.' : 'Something went wrong. Please try again.');

/* ---------- Firebase implementation ---------- */
function firebaseAdapter() {
  let S = null, auth = null, db = null;
  const base = `https://www.gstatic.com/firebasejs/${cfg.SDK_VERSION}/`;
  const TIMEOUT = 12000;
  // Firestore queues writes while offline and never rejects them; give up waiting so the app can show "offline" and retry.
  const limit = (p) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(Object.assign(new Error('timeout'), { code: 'timeout' })), TIMEOUT))]);
  async function load() {
    if (S) return S;
    const [app, au, fs] = await Promise.all([import(base + 'firebase-app.js'), import(base + 'firebase-auth.js'), import(base + 'firebase-firestore.js')]);
    const a = app.initializeApp(cfg.firebaseConfig);
    auth = au.getAuth(a); db = fs.getFirestore(a); // Auth keeps the grown-up signed in on this device (IndexedDB) until signOut
    S = { au, fs };
    return S;
  }
  const user = (u) => (u ? { uid: u.uid, email: u.email } : null);
  const fam = (fs, uid) => fs.doc(db, 'families', uid);
  const strip = (o) => JSON.parse(JSON.stringify(o)); // Firestore rejects undefined
  return {
    async onAuth(cb) { const { au } = await load(); return au.onAuthStateChanged(auth, (u) => cb(user(u))); },
    async signUp(email, pw) { const { au } = await load(); return user((await au.createUserWithEmailAndPassword(auth, email, pw)).user); },
    async signIn(email, pw) { const { au } = await load(); return user((await au.signInWithEmailAndPassword(auth, email, pw)).user); },
    async signOut() { const { au } = await load(); await au.signOut(auth); },
    async resetPassword(email) { const { au } = await load(); await au.sendPasswordResetEmail(auth, email); },
    async reauth(pw) { const { au } = await load(); const u = auth.currentUser; await au.reauthenticateWithCredential(u, au.EmailAuthProvider.credential(u.email, pw)); },
    async loadFamily(uid) {
      const { fs } = await load();
      const f = await limit(fs.getDoc(fam(fs, uid)));
      if (!f.exists()) return { exists: false, family: null, kids: [], scores: [] };
      const [k, s] = await limit(Promise.all([fs.getDocs(fs.collection(db, 'families', uid, 'kids')), fs.getDocs(fs.collection(db, 'families', uid, 'scores'))]));
      return { exists: true, family: f.data(), kids: k.docs.map((d) => ({ ...d.data(), id: d.id })), scores: s.docs.map((d) => ({ ...d.data(), key: d.id })) };
    },
    async createFamily(uid, doc) { const { fs } = await load(); await limit(fs.setDoc(fam(fs, uid), strip(doc))); },
    async saveKid(uid, kid) {
      const { fs } = await load(); const b = fs.writeBatch(db); // the kid and the family's kidIds list change together (rules cap kidIds at 8)
      b.set(fs.doc(db, 'families', uid, 'kids', kid.id), strip(kid));
      b.set(fam(fs, uid), { kidIds: fs.arrayUnion(kid.id) }, { merge: true });
      await limit(b.commit());
    },
    async deleteKid(uid, id) {
      const { fs } = await load(); const b = fs.writeBatch(db);
      b.delete(fs.doc(db, 'families', uid, 'kids', id));
      b.set(fam(fs, uid), { kidIds: fs.arrayRemove(id) }, { merge: true });
      await limit(b.commit());
    },
    async saveParentCode(uid, parent) { const { fs } = await load(); await limit(fs.setDoc(fam(fs, uid), { parent: strip(parent) }, { merge: true })); },
    async saveScores(uid, key, rec) { const { fs } = await load(); await limit(fs.setDoc(fs.doc(db, 'families', uid, 'scores', key), strip(rec))); },
    async deleteScores(uid, key) { const { fs } = await load(); await limit(fs.deleteDoc(fs.doc(db, 'families', uid, 'scores', key))); },
    async deleteFamily(uid) {
      const { fs } = await load();
      for (const sub of ['kids', 'scores']) {
        const snap = await limit(fs.getDocs(fs.collection(db, 'families', uid, sub)));
        for (const d of snap.docs) await limit(fs.deleteDoc(d.ref));
      }
      await limit(fs.deleteDoc(fam(fs, uid)));
    },
    async deleteUser() { const { au } = await load(); await au.deleteUser(auth.currentUser); },
    async subscribe(uid, cb) {
      const { fs } = await load(); const un = [];
      for (const sub of ['kids', 'scores']) un.push(fs.onSnapshot(fs.collection(db, 'families', uid, sub), (snap) => { if (!snap.metadata.hasPendingWrites) cb(); }, () => { /* offline or rules: pulls on focus still work */ }));
      return () => un.forEach((f) => f());
    },
  };
}
