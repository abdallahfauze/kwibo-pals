// Private colouring library kept in Supabase (see supabase/SETUP.md). Plain fetch, no SDK.
// Everything needs the family sign-in; nothing is cached anywhere public.
import * as CFG from '../supabase-config.js';
import { store } from '../ui.js';

export const enabled = () => !!(CFG.enabled && CFG.url && CFG.anonKey);
const KEY = 'sb';
const base = () => CFG.url.replace(/\/$/, '');
const hdr = (tok) => ({ apikey: CFG.anonKey, Authorization: 'Bearer ' + (tok || CFG.anonKey) });
const save = (j) => store.set(KEY, { access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000 });

export const signedIn = () => !!store.get(KEY, null);
export function signOut() { store.set(KEY, null); cache = null; }
export async function signIn(email, password) {
  const r = await fetch(`${base()}/auth/v1/token?grant_type=password`, { method: 'POST', headers: { ...hdr(), 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
  if (!r.ok) throw new Error(r.status === 400 ? 'That email or password is not right.' : 'Could not sign in. Check the internet and try again.');
  save(await r.json());
}
async function token() {
  const s = store.get(KEY, null); if (!s) throw new Error('signed-out');
  if (Date.now() < s.exp - 60000) return s.access;
  const r = await fetch(`${base()}/auth/v1/token?grant_type=refresh_token`, { method: 'POST', headers: { ...hdr(), 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: s.refresh }) });
  if (!r.ok) { signOut(); throw new Error('signed-out'); }
  const j = await r.json(); save(j); return j.access_token;
}

let cache = null;
// All page rows (about 1,000), fetched once per visit, without the heavy "data" column.
export async function catalog() {
  if (cache) return cache;
  const tok = await token(), rows = [];
  for (let from = 0; ; from += 1000) {
    const r = await fetch(`${base()}/rest/v1/pages?select=id,grp,topic,title,canvas_path,thumbnail,ages,difficulty&order=grp,topic,title`, { headers: { ...hdr(tok), Range: `${from}-${from + 999}`, 'Range-Unit': 'items' } });
    if (r.status === 401) { signOut(); throw new Error('signed-out'); }
    if (!r.ok && r.status !== 206) throw new Error('Could not load the library.');
    const part = await r.json(); rows.push(...part); if (part.length < 1000) break;
  }
  return (cache = rows);
}

const urls = new Map();
export async function fileUrl(path) {
  if (urls.has(path)) return urls.get(path);
  const tok = await token();
  const r = await fetch(`${base()}/storage/v1/object/authenticated/coloring/${path.split('/').map(encodeURIComponent).join('/')}`, { headers: hdr(tok) });
  if (r.status === 401) { signOut(); throw new Error('signed-out'); }
  if (!r.ok) throw new Error('Could not load that picture.');
  const u = URL.createObjectURL(await r.blob()); urls.set(path, u); return u;
}
export const freeUrls = () => { urls.forEach((u) => URL.revokeObjectURL(u)); urls.clear(); };
