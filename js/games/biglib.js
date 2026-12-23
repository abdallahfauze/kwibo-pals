// Private colouring library kept in Supabase (see supabase/SETUP.md). Plain fetch, no SDK.
// Everything needs the family sign-in; nothing is cached anywhere public.

import * as CFG from '../cloud-config.js';
import * as Supa from '../supa.js';

export const enabled = () => !!(CFG.enabled && CFG.url && CFG.anonKey);
export const signedIn = () => Supa.hasSession();
export const refresh = () => { cache = null; };
const signedOut = () => Object.assign(new Error('signed-out'), { code: 'signed-out' });
let cache = null;
// All page rows (about 1,000), fetched once per visit, without the heavy "data" column.
export async function catalog() {
  if (cache) return cache;
  const rows = [];
  for (let from = 0; ; from += 1000) {
    let part; try { part = (await Supa.api('/rest/v1/pages?select=id,grp,topic,title,canvas_path,thumbnail,ages,difficulty&order=grp,topic,title', { headers: { Range: `${from}-${from + 999}`, 'Range-Unit': 'items' } })).json || []; }
    catch (e) { throw e.code === 'signed-out' || e.status === 401 ? signedOut() : new Error('Could not load the library.'); }
    rows.push(...part); if (part.length < 1000) break;
  }
  return (cache = rows);
}

const urls = new Map();
export async function fileUrl(path) {
  if (urls.has(path)) return urls.get(path);
  let r; try { r = await fetch(`${Supa.apiBase()}/storage/v1/object/authenticated/coloring/${path.split('/').map(encodeURIComponent).join('/')}`, { headers: await Supa.apiHeaders() }); } catch (e) { throw e.code === 'signed-out' ? signedOut() : new Error('Could not load that picture.'); }
  if (r.status === 401) throw signedOut();
  if (!r.ok) throw new Error('Could not load that picture.');
  const u = URL.createObjectURL(await r.blob()); urls.set(path, u); return u;
}
export const freeUrls = () => { urls.forEach((u) => URL.revokeObjectURL(u)); urls.clear(); };
