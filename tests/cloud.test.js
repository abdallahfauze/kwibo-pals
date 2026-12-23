// Kwibo Pals cloud-sync tests (Playwright, no network, no Firebase).
//
// How to run (from anywhere; needs Playwright with Chromium installed):
//   node tests/cloud.test.js                  # serves this repo on a random local port
//   PLAYWRIGHT=/path/to/node_modules/playwright node tests/cloud.test.js   # if playwright is not resolvable
// Exit code 0 = all passed. No static server needs to be started by hand: the script starts a tiny
// one for the repo folder. Fonts and gstatic (Firebase SDK) are blocked on purpose: the app must not
// need them here, and the test asserts the Firebase SDK is never requested.
//
// Two "devices" are two separate browser contexts (separate localStorage). They share one fake
// in-memory cloud living in this Node process (exposed to pages as window.__be), reached through a
// fake adapter injected as window.__cloudAdapter before the app loads. The fake backend also mirrors
// the key shape checks of firestore.rules so a mismatch between app data and rules shows up here.
const http = require('http'), fs = require('fs'), path = require('path');
let chromium;
try { ({ chromium } = require(process.env.PLAYWRIGHT || 'playwright')); } catch (e) { ({ chromium } = require('/opt/node-tools/node_modules/playwright')); }

const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { let f = q.url.split('?')[0]; if (f === '/') f = '/index.html'; const p = path.join(ROOT, f); if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'text/plain' }); r.end(fs.readFileSync(p)); });

let pass = 0, fail = 0;
const ok = (n, c, d) => { if (c) pass++; else fail++; console.log((c ? '  ok   ' : '  FAIL ') + n + (c ? '' : '  ' + JSON.stringify(d === undefined ? '' : d))); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(fn, ms = 6000, step = 100) { const t = Date.now(); for (;;) { let v; try { v = await fn(); } catch (e) { v = false; } if (v) return v; if (Date.now() - t > ms) return false; await sleep(step); } }

/* ---------- fake cloud (one per run, shared by all "devices") ---------- */
const B = { users: {}, docs: {}, resets: [], n: 0 };
const err = (code) => ({ __err: { code } });
const KID_KEYS = ['id', 'name', 'av', 'age', 'salt', 'pinHash', 'pinLen', 'q', 'aHash', 'theme', 'wins', 'played', 'best', 'created', 'updatedAt'];
function validKid(k, id) { // mirrors firestore.rules validKid
  return Object.keys(k).every((x) => KID_KEYS.includes(x)) && ['id', 'name', 'av', 'age', 'salt', 'pinHash', 'pinLen', 'wins', 'played', 'best', 'updatedAt'].every((x) => k[x] !== undefined && k[x] !== null)
    && k.id === id && typeof k.name === 'string' && k.name.length >= 1 && k.name.length <= 12 && Number.isInteger(k.age) && k.age >= 4 && k.age <= 12 && (k.pinLen === 3 || k.pinLen === 4)
    && Number.isInteger(k.wins) && Number.isInteger(k.played) && typeof k.best === 'object' && typeof k.updatedAt === 'number' && !Object.values(k).some((v) => v === null);
}
const fam = (uid) => B.docs['families/' + uid];
const sub = (uid, s) => Object.keys(B.docs).filter((k) => k.startsWith(`families/${uid}/${s}/`));
function be(op, a) {
  const clone = (x) => (x === undefined ? x : JSON.parse(JSON.stringify(x)));
  switch (op) {
    case 'signUp': { const [email, pw] = a; if (B.users[email]) return err('auth/email-already-in-use'); if (pw.length < 6) return err('auth/weak-password'); const uid = 'u' + (++B.n); B.users[email] = { uid, pw, email }; return { uid, email }; }
    case 'signIn': { const [email, pw] = a, u = B.users[email]; if (!u || u.pw !== pw) return err('auth/invalid-credential'); return { uid: u.uid, email }; }
    case 'resetPassword': B.resets.push(a[0]); return {};
    case 'verify': { const u = Object.values(B.users).find((x) => x.uid === a[0]); return u && u.pw === a[1] ? {} : err('auth/invalid-credential'); }
    case 'loadFamily': { const uid = a[0], f = fam(uid); if (!f) return { exists: false, family: null, kids: [], scores: [] }; return clone({ exists: true, family: f, kids: sub(uid, 'kids').map((k) => B.docs[k]), scores: sub(uid, 'scores').map((k) => ({ ...B.docs[k], key: k.split('/').pop() })) }); }
    case 'createFamily': { const [uid, d] = a; if (!d.consent || d.consent.adult !== true || !Array.isArray(d.kidIds)) return err('permission-denied'); B.docs['families/' + uid] = clone(d); return {}; }
    case 'saveKid': { const [uid, k] = a, f = fam(uid); if (!f || !validKid(k, k.id)) return err('permission-denied'); if (!f.kidIds.includes(k.id)) { if (f.kidIds.length >= 8) return err('permission-denied'); f.kidIds.push(k.id); } B.docs[`families/${uid}/kids/${k.id}`] = clone(k); return {}; }
    case 'deleteKid': { const [uid, id] = a, f = fam(uid); if (!f) return err('permission-denied'); f.kidIds = f.kidIds.filter((x) => x !== id); delete B.docs[`families/${uid}/kids/${id}`]; return {}; }
    case 'saveParentCode': { const [uid, p] = a, f = fam(uid); if (!f || !p.salt || !p.hash) return err('permission-denied'); f.parent = clone(p); return {}; }
    case 'saveScores': { const [uid, key, r] = a, f = fam(uid); if (!f || !/^[a-z0-9]{1,16}~[a-z0-9]{1,16}$/.test(key) || typeof r.u !== 'number') return err('permission-denied'); if (!key.split('~').every((x) => x === 'robo' || f.kidIds.includes(x))) return err('permission-denied'); B.docs[`families/${uid}/scores/${key}`] = clone(r); return {}; }
    case 'deleteScores': delete B.docs[`families/${a[0]}/scores/${a[1]}`]; return {};
    case 'deleteFamily': Object.keys(B.docs).filter((k) => k === 'families/' + a[0] || k.startsWith(`families/${a[0]}/`)).forEach((k) => delete B.docs[k]); return {};
    case 'deleteUser': Object.keys(B.users).forEach((e) => { if (B.users[e].uid === a[0]) delete B.users[e]; }); return {};
    default: return err('unimplemented');
  }
}
/* runs inside every cloud-enabled page BEFORE the app loads (this is what a test injects) */
function fakeAdapterInit() {
  const listeners = [];
  const sess = () => { try { return JSON.parse(localStorage.getItem('fake.session')); } catch (e) { return null; } };
  const setSess = (u) => { if (u) localStorage.setItem('fake.session', JSON.stringify(u)); else localStorage.removeItem('fake.session'); listeners.forEach((f) => f(u)); };
  const call = async (op, ...a) => {
    if (window.__fakeOffline) throw Object.assign(new Error('offline'), { code: 'unavailable' });
    await new Promise((r) => setTimeout(r, 20));
    const r = await window.__be(op, a);
    if (r && r.__err) throw Object.assign(new Error(r.__err.code), { code: r.__err.code });
    return r;
  };
  window.__fakeCalls = [];
  const uidNow = () => (sess() || {}).uid;
  window.__cloudAdapter = {
    async onAuth(cb) { listeners.push(cb); setTimeout(() => cb(sess()), 0); return () => { const i = listeners.indexOf(cb); if (i >= 0) listeners.splice(i, 1); }; },
    async signUp(e, p) { const u = await call('signUp', e, p); setSess(u); return u; },
    async signIn(e, p) { const u = await call('signIn', e, p); setSess(u); return u; },
    async signOut() { setSess(null); },
    resetPassword: (e) => call('resetPassword', e),
    reauth: (p) => call('verify', uidNow(), p),
    loadFamily: (uid) => call('loadFamily', uid),
    createFamily: (uid, d) => call('createFamily', uid, d),
    saveKid: (uid, k) => { window.__fakeCalls.push('saveKid'); return call('saveKid', uid, k); },
    deleteKid: (uid, id) => call('deleteKid', uid, id),
    saveParentCode: (uid, p) => call('saveParentCode', uid, p),
    saveScores: (uid, k, r) => call('saveScores', uid, k, r),
    deleteScores: (uid, k) => call('deleteScores', uid, k),
    deleteFamily: (uid) => call('deleteFamily', uid),
    async deleteUser() { await call('deleteUser', uidNow()); setSess(null); },
  };
}
const CFG = "export const enabled=true;export const firebaseConfig={apiKey:'test',authDomain:'t',projectId:'t',storageBucket:'',messagingSenderId:'',appId:''};export const CONSENT_VERSION='test';export const MAX_KIDS=8;export const SDK_VERSION='10.7.1';export default {enabled,firebaseConfig,CONSENT_VERSION,MAX_KIDS,SDK_VERSION};";

(async () => {
  await new Promise((r) => srv.listen(0, r)); const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const browser = await chromium.launch(); const errs = [], blocked = [];
  async function device({ cloud = true, vp = { width: 390, height: 844 }, cfgOnly = false } = {}) {
    const ctx = await browser.newContext({ viewport: vp, acceptDownloads: true });
    await ctx.route(/fonts\.(googleapis|gstatic)\.com|www\.gstatic\.com/, (r) => { blocked.push(r.request().url()); r.abort(); });
    if (cloud || cfgOnly) await ctx.route('**/js/cloud-config.js', (r) => r.fulfill({ contentType: 'text/javascript', body: cfgOnly ? CFG.replace("apiKey:'test'", "apiKey:''") : CFG }));
    if (!cloud && !cfgOnly) await ctx.route('**/js/cloud-config.js', (r) => r.fulfill({ contentType: 'text/javascript', body: "export const enabled = false; export const firebaseConfig = {}; export const CONSENT_VERSION = 'x'; export const MAX_KIDS = 8; export const SDK_VERSION = '10.7.1'; export default { enabled, firebaseConfig, CONSENT_VERSION, MAX_KIDS, SDK_VERSION };" }));
    if (cloud) await ctx.addInitScript(() => { try { sessionStorage.setItem('kwibo.unlocked', '1'); } catch (e) { /* ignore */ } }); // the front door is tested in gate.test.js
    if (cloud) { await ctx.exposeFunction('__be', (op, a) => be(op, a)); await ctx.addInitScript(fakeAdapterInit); }
    const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errs.push(m.text()); });
    await p.goto(base); return { ctx, p };
  }
  const typ = async (p, d) => { for (const k of d) await p.click(`.pk[data-k="${k}"]`); };
  const okKey = (p) => p.click('.pk[data-k="ok"]');
  const text = (p, sel) => p.textContent(sel).then((t) => t.trim()).catch(() => '');
  const profiles = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('playpals.profiles') || '[]'));
  async function makeKid(p, name, { age = 7, key = 'wizard', first = false, entry = false } = {}) {
    if (entry) await p.click('#new'); else { await p.click('[data-swap="1"]'); await p.click('#nw'); }
    await p.fill('#pn', name); await p.click(`.avpick[data-k="${key}"]`); await p.click(`.age[data-a="${age}"]`); await p.click('#nx');
    await typ(p, '123'); await okKey(p); await typ(p, '123'); await okKey(p);
    await p.click('#sk');
    if (first) await p.waitForTimeout(300); // kids are never asked for a grown-up code
    await p.waitForSelector('.seatbtn');
  }
  const gate = async (p, code = '9999') => { await p.click('#fam'); await p.waitForSelector('.pk'); await typ(p, code); };

  /* ===== 1. cloud disabled: no cloud UI at all, local mode unchanged ===== */
  console.log('Cloud disabled (shipped default)');
  {
    const { ctx, p } = await device({ cloud: false });
    ok('welcome screen shows, no Family sync button', (await p.locator('#new').count()) === 1 && (await p.locator('#fam').count()) === 0);
    ok('no sync indicator and no "family" wording on the page', (await p.locator('.syncdot').count()) === 0 && !/family|cloud|sync/i.test(await text(p, 'body')));
    ok('old privacy line still shown', /saved on this device only/.test(await text(p, 'body')));
    await makeKid(p, 'Layla', { age: 5, first: true, entry: true });
    ok('local profile flow works (Layla, age 5)', /Layla/.test(await text(p, '.seatbtn')) && /Age 5/.test(await text(p, '.seatbtn')));
    ok('home has no Family sync entry', (await p.locator('#fam').count()) === 0 && (await p.locator('.syncdot').count()) === 0);
    await p.goto(base + '#/game/tictactoe'); await p.click('#mode [data-m="cpu"]'); await p.click('#start'); for (const i of [0, 3, 1, 4, 2]) await p.click(`.cell[data-i="${i}"]`).catch(() => {}); await p.waitForTimeout(1500);
    ok('a game can be played in local mode', (await p.locator('.overlay, #score').count()) > 0);
    ok('no cloud storage keys written', await p.evaluate(() => !localStorage.getItem('playpals.cloud') && !localStorage.getItem('fake.session')));
    ok('profile saved locally; kids are not asked for a grown-up code', await p.evaluate(() => /pinHash/.test(localStorage.getItem('playpals.profiles')) && !localStorage.getItem('playpals.parent')));
    ok('Firebase SDK never requested', !blocked.some((u) => /firebasejs/.test(u)), blocked);
    await ctx.close();
    const d2 = await device({ cloud: false, cfgOnly: true });
    ok('enabled:true but empty apiKey and no adapter: still no cloud UI', (await d2.p.locator('#fam').count()) === 0);
    await d2.ctx.close();
  }

  /* ===== 2. device A: create family, consent, upload ===== */
  console.log('Create family on device A');
  const A = await device(); const a = A.p;
  ok('cloud enabled: Family sync button on the picker', (await a.locator('#fam').count()) === 1);
  await makeKid(a, 'Layla', { age: 5, first: true, entry: true });
  await makeKid(a, 'Omar', { age: 8, key: 'ninja' });
  const ids = (await profiles(a)).reduce((o, p) => { o[p.name] = p.id; return o; }, {});
  ok('home shows Family sync + no status chip while not linked', (await a.locator('#fam').count()) === 1 && (await a.locator('.syncdot').count()) === 0);
  ok('kids were never asked for a grown-up code', !(await a.evaluate(() => localStorage.getItem('playpals.parent'))));
  await a.click('#fam'); await a.waitForSelector('#mk');
  ok('no email or password fields on kid screens', (await a.locator('input[type=email]').count()) === 0);
  await a.click('#mk'); await a.waitForSelector('#fe');
  ok('create form has labelled email, password, two consent boxes, nickname hint', (await a.locator('label[for=fe]').count()) === 1 && (await a.locator('label[for=fp]').count()) === 1 && (await a.locator('.chk input').count()) === 2 && /nicknames/.test(await text(a, '.sheetcard')));
  ok('inputs are 16px+', await a.evaluate(() => ['#fe', '#fp'].every((s) => parseFloat(getComputedStyle(document.querySelector(s)).fontSize) >= 16)));
  await a.fill('#fe', 'mum@example.com'); await a.fill('#fp', 'longpassword1'); await a.click('#go');
  ok('consent is required (no boxes ticked)', /tick both boxes/.test(await text(a, '#er')) && Object.keys(B.users).length === 0);
  await a.check('#c1'); await a.click('#go');
  ok('consent is required (only parent box ticked)', /tick both boxes/.test(await text(a, '#er')) && Object.keys(B.users).length === 0);
  await a.check('#c2'); await a.fill('#fp', 'short'); await a.click('#go');
  ok('short password is refused before any account is made', /8 characters/.test(await text(a, '#er')) && Object.keys(B.users).length === 0);
  await a.fill('#fp', 'longpassword1'); await a.click('#go'); await a.waitForSelector('.pk');
  ok('after first sign-up the grown-up is asked to make their code', /Make your PIN/.test(await text(a, '.sheetcard h2')));
  await typ(a, '9999'); await a.waitForTimeout(300); await typ(a, '9999'); await a.waitForSelector('.kidchk');
  ok('account made; upload step lists both local kids with Upload buttons', (await a.locator('.kidchk').count()) === 2 && (await a.locator('#up').count()) === 1);
  ok('nothing uploaded before confirm', sub('u1', 'kids').length === 0);
  ok('family doc has consent, kidIds and the grown-up code hash', await (async () => { const f = fam('u1'); return !!f && f.consent.adult === true && f.consent.version === 'test' && typeof f.consent.at === 'number' && Array.isArray(f.kidIds) && !!f.parent && /^[0-9a-f]{64}$/.test(f.parent.hash); })(), fam('u1'));
  await a.uncheck(`input[data-id="${ids.Omar}"]`); await a.click('#up'); await a.waitForSelector('.klist');
  ok('only the ticked kid (Layla) was uploaded', await until(() => sub('u1', 'kids').length === 1 && B.docs[`families/u1/kids/${ids.Layla}`]), sub('u1', 'kids'));
  const kd = B.docs[`families/u1/kids/${ids.Layla}`] || {};
  ok('kid doc holds profile fields incl. hashes and updatedAt', kd.name === 'Layla' && kd.age === 5 && kd.av && kd.av.k === 'wizard' && /^[0-9a-f]{64}$/.test(kd.pinHash) && kd.pinLen === 3 && kd.salt && typeof kd.updatedAt === 'number' && kd.wins === 0 && typeof kd.best === 'object', kd);
  ok('kid doc stores no plain PIN', !/"pin":|123"/.test(JSON.stringify(kd).replace(/\d{10,}/g, '')));
  ok('manage lists Layla and shows Omar as on this device only', /Layla/.test(await text(a, '.klist')) && /On this device only/.test(await text(a, '.sheetcard')) && /Omar/.test(await text(a, '.sheetcard')));
  ok('status chip reaches Synced', await until(async () => /Synced/.test(await text(a, '.syncdot')), 5000), await text(a, '.syncdot'));
  await a.click('#addloc'); await a.waitForSelector('#up'); await a.click('#up');
  ok('Omar added later from the manage screen', await until(() => sub('u1', 'kids').length === 2), sub('u1', 'kids'));
  ok('family doc kidIds lists both kids', fam('u1').kidIds.length === 2);
  await a.click('#cl');
  ok('home shows a status chip when linked', (await a.locator('.syncdot').count()) >= 1);

  /* ===== 3. device B: sign in, same kids, kid logs in with PIN ===== */
  console.log('Second device B');
  const Bd = await device(); const b = Bd.p;
  ok('B starts empty on the welcome screen', /Welcome/.test(await text(b, 'h1')) && (await b.locator('.pcard').count()) === 0);
  await b.click('#fam'); await b.waitForSelector('#si'); await b.click('#si'); await b.waitForSelector('#fe');
  await b.fill('#fe', 'mum@example.com'); await b.fill('#fp', 'wrongpass'); await b.click('#go');
  ok('wrong password shows a friendly error', await until(async () => /not right/.test(await text(b, '#er')), 3000), await text(b, '#er'));
  await b.fill('#fe', 'nobody@example.com'); await b.fill('#fp', 'whatever1'); await b.click('#go');
  ok('unknown email gives the same message (no account probing)', await until(async () => /not right/.test(await text(b, '#er')), 3000));
  await b.fill('#fe', 'mum@example.com'); await b.click('#fg');
  ok('forgot password sends a reset mail', await until(() => B.resets.includes('mum@example.com'), 3000) && /link to choose a new password/.test(await text(b, '#ok')), B.resets);
  await b.fill('#fp', 'longpassword1'); await b.click('#go'); await b.waitForSelector('.klist');
  ok('B signed in and pulled both kids', await until(async () => (await b.locator('.klist .krow').count()) === 2, 5000));
  await b.click('#cl'); await b.waitForSelector('.pcard');
  ok('picker shows Layla and Omar with avatars', (await b.locator('.pcard').count()) === 2 && (await b.locator('.pcard .svgav svg').count()) === 2);
  ok('B has the same kid ids and ages', await (async () => { const ps = await profiles(b); return ps.length === 2 && ps.find((p) => p.id === ids.Layla && p.age === 5) && ps.find((p) => p.id === ids.Omar && p.age === 8); })());
  await b.click(`.pcard[data-id="${ids.Layla}"]`); await b.waitForSelector('.pk'); await typ(b, '000'); await b.waitForTimeout(500);
  ok('wrong PIN on B is refused', /Not quite/.test(await text(b, '.err')));
  await typ(b, '123'); await b.waitForSelector('.seatbtn');
  ok('Layla logs in on B with her own PIN', /Layla/.test(await text(b, '.seatbtn')) && /Age 5/.test(await text(b, '.seatbtn')));
  ok('B uses the family grown-up code', await b.evaluate(() => /"hash"/.test(localStorage.getItem('playpals.parent') || '')));
  await b.click('#fam'); await b.waitForSelector('.klist');
  ok('already signed in at the front door: Family sync opens without asking for the PIN again', (await b.locator('.pk').count()) === 0);
  await b.click('#cl');

  /* ===== 4. edits travel, scorecards, best times ===== */
  console.log('Edits, scorecards, best times');
  await a.click(`.seatbtn[data-edit="0"]`).catch(async () => { await a.click('[data-swap="0"]'); });
  await a.waitForSelector('#sv');
  await a.click('.age[data-a="6"]'); await a.click('.avpick[data-k="knight"]'); await a.click('#sv');
  ok('A: edit saved to the cloud (age 6, knight)', await until(() => { const k = B.docs[`families/u1/kids/${ids.Layla}`]; return k && k.age === 6 && k.av.k === 'knight'; }, 5000), B.docs[`families/u1/kids/${ids.Layla}`]);
  await b.evaluate(() => window.__cloudSync.syncNow());
  ok('B pulls the edit (age 6 shown on the home screen)', await until(async () => /Age 6/.test(await text(b, '.seatbtn')), 5000), await text(b, '.seatbtn'));
  ok('B profile has the new avatar', (await profiles(b)).find((p) => p.id === ids.Layla).av.k === 'knight');
  // pull on tab focus
  await a.click(`.seatbtn[data-edit="0"]`); await a.click('.age[data-a="7"]'); await a.click('#sv');
  await until(() => B.docs[`families/u1/kids/${ids.Layla}`].age === 7, 5000);
  await sleep(4300); await b.evaluate(() => window.dispatchEvent(new Event('focus')));
  ok('B pulls on tab focus', await until(async () => /Age 7/.test(await text(b, '.seatbtn')), 5000), await text(b, '.seatbtn'));
  // scorecard: A plays Layla vs Omar
  ok('A: Omar already sits in seat 2 from when he was made', (await a.locator('.seatbtn[data-edit="1"]').count()) === 1);
  await a.evaluate(() => { location.hash = '#/game/tictactoe'; }); await a.waitForSelector('#mode');
  await a.click('#mode [data-m="two"]'); await a.click('#start'); for (const i of [0, 3, 1, 4, 2]) await a.click(`.cell[data-i="${i}"]`); await a.waitForSelector('#again', { timeout: 6000 });
  const pairKey = [ids.Layla, ids.Omar].sort().join('~');
  ok('A: scorecard pushed (pair doc with Layla win)', await until(() => { const r = B.docs[`families/u1/scores/${pairKey}`]; return r && r.games.tictactoe && (r.games.tictactoe.w[ids.Layla] === 1); }, 5000), B.docs[`families/u1/scores/${pairKey}`]);
  await b.evaluate(() => window.__cloudSync.syncNow());
  ok('B pulled the scorecard into localStorage', await until(() => b.evaluate((k) => { const s = JSON.parse(localStorage.getItem('playpals.scores') || '{}'); return s[k] && s[k].games.tictactoe && Object.values(s[k].games.tictactoe.w).includes(1); }, pairKey), 5000));
  await b.click('[data-swap="1"]'); await b.waitForSelector('.pcard'); await b.click(`.pcard[data-id="${ids.Omar}"]`); await b.waitForSelector('.pk'); await typ(b, '123'); await b.waitForSelector('.seatbtn[data-edit="1"]');
  await b.evaluate(() => { location.hash = '#/game/tictactoe'; }); await b.waitForSelector('#mode'); await b.click('#mode [data-m="two"]'); await b.click('#start'); await b.click('#scbtn');
  ok('B scorecard screen shows 1 - 0 for the same pair', /1\s*-\s*0/.test(await text(b, '.sctop')), await text(b, '.sctop'));
  await b.keyboard.press('Escape'); await b.evaluate(() => { document.querySelectorAll('.overlay').forEach((o) => o.remove()); location.hash = '#/'; });
  // best times: lowest wins, both ways
  await a.evaluate(async (id) => { const m = await import('./js/ui.js'); m.store.set(`best.${id}.slide.easy`, 42); }, ids.Layla);
  ok('best time pushed to the kid doc', await until(() => (B.docs[`families/u1/kids/${ids.Layla}`].best || {}).slide_easy === 42, 5000), B.docs[`families/u1/kids/${ids.Layla}`].best);
  await b.evaluate(() => window.__cloudSync.syncNow());
  ok('B receives the best time', await until(() => b.evaluate((id) => localStorage.getItem(`playpals.best.${id}.slide.easy`) === '42', ids.Layla), 5000));
  await b.evaluate(async (id) => { const m = await import('./js/ui.js'); m.store.set(`best.${id}.slide.easy`, 30); }, ids.Layla);
  ok('a better time on B reaches the cloud', await until(() => B.docs[`families/u1/kids/${ids.Layla}`].best.slide_easy === 30, 5000));
  await a.evaluate(() => window.__cloudSync.syncNow());
  ok('A keeps the lowest time (30)', await until(() => a.evaluate((id) => localStorage.getItem(`playpals.best.${id}.slide.easy`) === '30', ids.Layla), 5000));

  /* ===== 5. offline queue ===== */
  console.log('Offline queue');
  await b.evaluate(() => { window.__fakeOffline = true; });
  await b.click('.seatbtn[data-edit="0"]'); await b.click('.age[data-a="9"]'); await b.click('#sv');
  ok('B: offline edit still saved locally and shows at once', /Age 9/.test(await text(b, '.seatbtn')) && (await profiles(b)).find((p) => p.id === ids.Layla).age === 9);
  ok('B: indicator says offline', await until(async () => /Offline/.test(await text(b, '.syncdot')), 4000), await text(b, '.syncdot'));
  ok('cloud still has the old age while offline', B.docs[`families/u1/kids/${ids.Layla}`].age === 7);
  ok('B can still play while offline (game opens)', await (async () => { await b.evaluate(() => { location.hash = '#/game/tictactoe'; }); await b.waitForSelector('#mode'); await b.evaluate(() => { location.hash = '#/'; }); await b.waitForSelector('.seatbtn'); return true; })());
  await b.evaluate(() => { window.__fakeOffline = false; window.dispatchEvent(new Event('online')); });
  ok('back online: queued edit uploads by itself', await until(() => B.docs[`families/u1/kids/${ids.Layla}`].age === 9, 6000), B.docs[`families/u1/kids/${ids.Layla}`].age);
  ok('indicator returns to Synced', await until(async () => /Synced/.test(await text(b, '.syncdot')), 5000));
  // offline edit on A while B changes the same kid later: newest wins
  await a.evaluate(() => { document.querySelectorAll('.overlay').forEach((o) => o.remove()); location.hash = '#/'; }); await a.waitForSelector('.seatbtn[data-edit="0"]');
  await a.evaluate(() => { window.__fakeOffline = true; });
  await a.click('.seatbtn[data-edit="0"]'); await a.click('.age[data-a="8"]'); await a.click('#sv'); await a.waitForTimeout(1200);
  await b.click('.seatbtn[data-edit="0"]'); await b.click('.age[data-a="10"]'); await b.click('#sv'); await until(() => B.docs[`families/u1/kids/${ids.Layla}`].age === 10, 5000);
  await a.evaluate(() => { window.__fakeOffline = false; window.dispatchEvent(new Event('online')); });
  ok('last write wins: A (older offline edit) takes B\'s newer age 10', await until(async () => /Age 10/.test(await text(a, '.seatbtn')), 6000) && B.docs[`families/u1/kids/${ids.Layla}`].age === 10, await text(a, '.seatbtn'));

  /* ===== 6. remove a kid ===== */
  console.log('Remove kid');
  await a.click('#fam'); await a.waitForSelector(`[data-rm="${ids.Omar}"]`);
  await a.click(`[data-rm="${ids.Omar}"]`); await a.waitForSelector('.pk'); ok('delete asks for the grown-up PIN (not the kid PIN)', /Grown-up PIN/.test(await text(a, '.sheetcard h2')));
  await typ(a, '1111'); await a.waitForTimeout(400); ok('wrong grown-up PIN does not delete', /not right/.test(await text(a, '.err')) && (await a.locator('#y').count()) === 0);
  await typ(a, '9999'); await a.waitForSelector('#y'); ok('right PIN then asks to confirm', /Delete Omar/.test(await text(a, '.sheetcard h2')));
  await a.click('#y'); await a.waitForSelector('.klist');
  ok('Omar deleted from the cloud, kidIds updated, his scorecard removed', await until(() => !B.docs[`families/u1/kids/${ids.Omar}`] && !fam('u1').kidIds.includes(ids.Omar), 5000));
  ok('orphan scorecard doc removed after next pull', await (async () => { await a.evaluate(() => window.__cloudSync.syncNow()); return until(() => !B.docs[`families/u1/scores/${pairKey}`], 4000); })());
  ok('Omar gone from A locally', !(await profiles(a)).some((p) => p.id === ids.Omar));
  await a.click('#cl');
  await b.evaluate(() => window.__cloudSync.syncNow());
  ok('B drops Omar after pulling (picker/seat updated)', await until(async () => !(await profiles(b)).some((p) => p.id === ids.Omar), 5000));
  ok('B seat 2 no longer holds Omar', (await b.locator('[data-edit="1"]').count()) === 0);
  await a.click('#fam'); await a.waitForSelector('#dl');

  /* ===== 7. download data ===== */
  console.log('Download my data');
  const [dl] = await Promise.all([a.waitForEvent('download'), a.click('#dl')]);
  const json = JSON.parse(fs.readFileSync(await dl.path(), 'utf8'));
  ok('data file has email, kids and consent', json.email === 'mum@example.com' && json.kids.length === 1 && json.kids[0].name === 'Layla' && json.family.consent.adult === true && /\.json$/.test(dl.suggestedFilename()), Object.keys(json));

  /* ===== 8. sign out a device ===== */
  console.log('Sign out device');
  await b.click('#fam'); await b.waitForSelector('#so'); await b.click('#so'); await b.waitForSelector('#keep');
  await b.click('#keep'); await until(async () => (await b.locator('.overlay').count()) === 0, 4000);
  ok('sign out (keep copy): kids stay locally, link gone, cloud untouched', (await profiles(b)).length === 1 && (await b.evaluate(() => !localStorage.getItem('playpals.cloud') && !localStorage.getItem('fake.session'))) && sub('u1', 'kids').length === 1);
  ok('no chip once signed out', (await b.locator('.syncdot').count()) === 0);
  await b.click('#fam'); await b.waitForSelector('#si'); ok('after sign-out Family sync offers Create / Sign in again', (await b.locator('#mk').count()) === 1);
  await b.click('#si'); await b.fill('#fe', 'mum@example.com'); await b.fill('#fp', 'longpassword1'); await b.click('#go'); await b.waitForSelector('.klist');
  ok('signing in again after keeping a copy makes no duplicate kid', (await profiles(b)).length === 1 && (await b.locator('.klist .krow').count()) === 1);
  await b.click('#so'); await b.click('#wipe'); await until(async () => (await b.locator('.overlay').count()) === 0, 4000);
  ok('sign out + remove: B has no family kids left, no best times, no parent code', (await profiles(b)).length === 0 && await b.evaluate(() => !Object.keys(localStorage).some((k) => /^playpals\.(best|parent)/.test(k))));
  ok('cloud data still intact after a device sign-out', sub('u1', 'kids').length === 1 && !!fam('u1'));
  await b.waitForSelector('#new'); ok('B back on the welcome screen', /Welcome/.test(await text(b, 'h1')));

  /* ===== 9. layouts ===== */
  console.log('Layouts');
  for (const vp of [{ width: 390, height: 844 }, { width: 820, height: 1180 }, { width: 844, height: 390 }]) {
    await a.setViewportSize(vp); await a.evaluate(() => { document.querySelectorAll('.overlay').forEach((o) => o.remove()); location.hash = '#/'; location.reload(); }); await a.waitForSelector('#fam');
    const noOverflow = () => a.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 && [...document.querySelectorAll('.sheetcard')].every((c) => c.scrollWidth <= c.clientWidth + 1));
    const tag = `${vp.width}x${vp.height}`;
    ok(`${tag}: home with chip has no horizontal overflow`, await noOverflow());
    await a.click('#fam'); await a.waitForSelector('#dl');
    ok(`${tag}: manage sheet fits`, await noOverflow());
    await a.click('#dx'); await a.waitForSelector('#dp'); ok(`${tag}: delete sheet fits`, await noOverflow());
    await a.evaluate(() => document.querySelectorAll('.overlay').forEach((o) => o.remove()));
  }
  await a.setViewportSize({ width: 390, height: 844 });
  { const c = await device(); const cp = c.p; await cp.click('#fam'); await cp.waitForSelector('#mk'); await cp.click('#mk'); await cp.waitForSelector('#fe');
    for (const vp of [{ width: 390, height: 844 }, { width: 820, height: 1180 }, { width: 844, height: 390 }]) { await cp.setViewportSize(vp); ok(`${vp.width}x${vp.height}: create form fits`, await cp.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 && [...document.querySelectorAll('.sheetcard')].every((x) => x.scrollWidth <= x.clientWidth + 1))); }
    await c.ctx.close(); }

  /* ===== 10. family size limit (8 kids) ===== */
  console.log('Family cap');
  {
    const C = await device(); const c = C.p;
    await c.evaluate(() => { const ps = Array.from({ length: 9 }, (_, i) => ({ id: 'k' + (i + 1), name: 'Kid' + (i + 1), av: { k: 'wizard', t: 0, c: 0 }, age: 6, salt: 's', pinHash: 'h' + i, pinLen: 3, wins: 0, played: 0, created: 1 + i })); localStorage.setItem('playpals.profiles', JSON.stringify(ps)); sessionStorage.setItem('playpals.guest', '1'); }); // no grown-up code, so no gate
    await c.reload(); await c.waitForSelector('#fam'); await c.click('#fam'); await c.waitForSelector('#mk'); await c.click('#mk');
    await c.fill('#fe', 'big@example.com'); await c.fill('#fp', 'longpassword1'); await c.check('#c1'); await c.check('#c2'); await c.click('#go'); await c.waitForSelector('.pk, .kidchk'); if (await c.locator('.pk').count()) { await typ(c, '9999'); await c.waitForTimeout(300); await typ(c, '9999'); await c.waitForSelector('.kidchk'); }
    ok('9 local kids: the 9th box is disabled as "family is full"', (await c.locator('.kidchk input:checked').count()) === 8 && (await c.locator('.kidchk input:disabled').count()) === 1);
    await c.click('#up'); await c.waitForSelector('.klist');
    ok('cloud holds exactly 8 kids', await until(() => sub('u2', 'kids').length === 8 && fam('u2').kidIds.length === 8, 6000), sub('u2', 'kids').length);
    await c.click('#cl'); await c.reload(); await c.waitForSelector('#new'); await c.click('#new');
    ok('creating a 9th player is blocked with a clear message', await until(async () => /up to 8 kids/.test(await text(c, '.sheetcard')), 3000), await text(c, '.sheetcard'));
    await C.ctx.close();
  }

  /* ===== 11. delete family ===== */
  console.log('Delete family');
  await a.reload(); await a.waitForSelector('#fam'); await a.click('#fam'); await a.waitForSelector('#dx'); await a.click('#dx'); await a.waitForSelector('#dp');
  await a.click('#y'); ok('password is required to delete', /Type your password/.test(await text(a, '#er')) && !!fam('u1'));
  await a.fill('#dp', 'nope-nope'); await a.click('#y'); ok('wrong password does not delete', await until(async () => /not right/.test(await text(a, '#er')), 3000) && !!fam('u1'));
  await a.fill('#dp', 'longpassword1'); await a.click('#y'); await a.waitForSelector('#ok');
  ok('family doc, kids, scores and the login are all gone from the cloud', !fam('u1') && sub('u1', 'kids').length === 0 && sub('u1', 'scores').length === 0 && !B.users['mum@example.com'], Object.keys(B.docs).filter((k) => k.includes('u1')));
  ok('deletion note shown', /All deleted/.test(await text(a, '.sheetcard h2'))); await a.click('#ok');
  ok('local kid kept (not deleted from this device), link and chip cleared', (await profiles(a)).some((p) => p.name === 'Layla') && (await a.evaluate(() => !localStorage.getItem('playpals.cloud'))) && (await a.locator('.syncdot').count()) === 0);
  ok('app is back in plain local mode', (await a.locator('#fam').count()) === 1 && /Layla/.test(await text(a, 'body')));

  ok('Firebase SDK never requested (fake adapter only)', !blocked.some((u) => /firebasejs/.test(u)), blocked);
  ok('no page or console errors', errs.length === 0, errs);
  await browser.close(); srv.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('TEST CRASH', e); process.exit(2); });
