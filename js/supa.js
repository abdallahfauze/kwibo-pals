// Tiny Supabase client (plain fetch, no SDK): one session shared by Family sync and the colouring library.
import * as cfg from './cloud-config.js';

const SKEY = 'kwibo.sb.session';
const base = () => String(cfg.url || '').replace(/\/$/, '');
const listeners = new Set();
let session = (() => { try { return JSON.parse(localStorage.getItem(SKEY) || 'null'); } catch (e) { return null; } })();
const persist = () => { try { if (session) localStorage.setItem(SKEY, JSON.stringify(session)); else localStorage.removeItem(SKEY); } catch (e) { /* private mode */ } };
const userOf = () => (session && session.user ? { uid: session.user.id, email: session.user.email } : null);
const emit = () => { const u = userOf(); listeners.forEach((f) => { try { f(u); } catch (e) { /* ignore */ } }); };
const key = () => ({ apikey: cfg.anonKey });

// GoTrue / PostgREST errors -> the codes cloud.js already has friendly messages for.
export function toError(status, body, network) {
  const m = (body && (body.msg || body.message || body.error_description || body.error)) || '';
  const c = (body && (body.error_code || body.code)) || '';
  let code = 'unknown';
  if (network) code = 'auth/network-request-failed';
  else if (c === 'user_already_exists' || /already (been )?registered/i.test(m)) code = 'auth/email-already-in-use';
  else if (c === 'weak_password' || /password should|at least \d+ char/i.test(m)) code = 'auth/weak-password';
  else if (c === 'invalid_credentials' || /invalid login/i.test(m)) code = 'auth/invalid-credential';
  else if (c === 'validation_failed' || /invalid.*email|unable to validate email/i.test(m)) code = 'auth/invalid-email';
  else if (status === 429 || c === 'over_request_rate_limit' || c === 'over_email_send_rate_limit') code = 'auth/too-many-requests';
  else if (status === 401 || status === 403 || c === '42501') code = 'permission-denied';
  return Object.assign(new Error(m || 'request failed'), { code, status });
}
async function raw(path, { method = 'GET', body, token, headers } = {}) {
  let r;
  try { r = await fetch(base() + path, { method, headers: { ...key(), Authorization: 'Bearer ' + (token || cfg.anonKey), ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(headers || {}) }, body: body !== undefined ? JSON.stringify(body) : undefined }); } catch (e) { throw toError(0, null, true); }
  const text = await r.text(); let j = null; try { j = text ? JSON.parse(text) : null; } catch (e) { /* not json */ }
  if (!r.ok && r.status !== 206) throw toError(r.status, j);
  return { status: r.status, json: j, headers: r.headers };
}
function setSession(j) { session = { access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000, user: j.user || (session && session.user) || null }; persist(); }

export const onChange = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
export const currentUser = userOf;
export const hasSession = () => !!session;

export async function signUp(email, password) {
  const { json } = await raw('/auth/v1/signup', { method: 'POST', body: { email, password } });
  if (!json || !json.access_token) throw Object.assign(new Error('Email confirmation is on in Supabase: turn "Confirm email" off.'), { code: 'confirm-email-on' });
  setSession(json); emit(); return userOf();
}
export async function signIn(email, password) {
  const { json } = await raw('/auth/v1/token?grant_type=password', { method: 'POST', body: { email, password } });
  setSession(json); emit(); return userOf();
}
export async function signOut() {
  const t = session && session.access; session = null; persist(); emit();
  if (t) { try { await raw('/auth/v1/logout', { method: 'POST', token: t, body: {} }); } catch (e) { /* already signed out locally */ } }
}
export const recover = (email) => raw('/auth/v1/recover', { method: 'POST', body: { email } });

export async function token() {
  if (!session) throw Object.assign(new Error('signed-out'), { code: 'signed-out' });
  if (Date.now() < session.exp - 60000) return session.access;
  try { const { json } = await raw('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: session.refresh } }); setSession(json); return session.access; }
  catch (e) { if (e.code === 'auth/network-request-failed') throw e; session = null; persist(); emit(); throw Object.assign(new Error('signed-out'), { code: 'signed-out' }); }
}
/** Authenticated PostgREST / RPC / storage call. */
export async function api(path, opts = {}) { return raw(path, { ...opts, token: await token() }); }
export const apiBase = base;
export const apiHeaders = async () => ({ ...key(), Authorization: 'Bearer ' + (await token()) });
