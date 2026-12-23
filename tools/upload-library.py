#!/usr/bin/env python3
"""Upload the extracted colouring library to YOUR private Supabase project. Run on your own computer.

  export SUPABASE_URL="https://xxxx.supabase.co"
  export SUPABASE_SERVICE_KEY="...service_role key..."     # keep secret; never paste it into a chat or commit it
  python3 upload-library.py --data ./coloring-app-data

Needs Python 3.9+, no extra packages. Safe to re-run: existing files are overwritten, rows are upserted.
"""
import argparse, json, os, pathlib, sys, mimetypes, urllib.request, urllib.error, urllib.parse, concurrent.futures as cf

def req(method, url, key, data=None, headers=None):
    h = {'apikey': key}
    if not key.startswith('sb_secret_'): h['Authorization'] = 'Bearer ' + key  # new-style secret keys go in apikey only
    h.update(headers or {})
    r = urllib.request.Request(url, data=data, method=method, headers=h)
    try:
        with urllib.request.urlopen(r, timeout=120) as resp:
            return resp.status, resp.read()
    except urllib.error.HTTPError as e:
        return e.code, e.read()

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--data', required=True, type=pathlib.Path, help='coloring-app-data folder made by prepare-app-assets.py')
    ap.add_argument('--bucket', default='coloring')
    ap.add_argument('--dry-run', action='store_true')
    ap.add_argument('--catalog-only', action='store_true', help='skip the file uploads (already done) and only write the catalog rows')
    a = ap.parse_args()
    url = os.environ.get('SUPABASE_URL', '').rstrip('/'); key = os.environ.get('SUPABASE_SERVICE_KEY', '')
    if not url or not key: sys.exit('Set SUPABASE_URL and SUPABASE_SERVICE_KEY first.')
    cat = json.loads((a.data / 'app-catalog.json').read_text(encoding='utf-8'))
    pages = cat['pages']; print(f'{len(pages)} pages in the catalog')
    files = []
    for p in pages:
        for k in ('canvas_path', 'thumbnail'):
            f = a.data / p[k]
            if not f.is_file(): sys.exit(f'Missing file: {f}')
            files.append(p[k])
    files = sorted(set(files)); print(f'{len(files)} files to upload')
    if a.dry_run: return
    def up(rel):
        mime = mimetypes.guess_type(rel)[0] or ('image/webp' if rel.endswith('.webp') else 'application/octet-stream')
        q = urllib.parse.quote(rel, safe='/')
        for _ in range(3):
            st, body = req('POST', f'{url}/storage/v1/object/{a.bucket}/{q}', key, (a.data / rel).read_bytes(), {'Content-Type': mime, 'x-upsert': 'true'})
            if st in (200, 201): return None
        return f'{rel}: {st} {body[:200]!r}'
    bad = []; done = 0
    with cf.ThreadPoolExecutor(6) as ex:
        for r in ([] if a.catalog_only else ex.map(up, files)):
            done += 1
            if r: bad.append(r)
            if done % 100 == 0: print(f'  {done}/{len(files)}')
    if bad: sys.exit('Upload errors:\n' + '\n'.join(bad[:10]))
    rows = []
    for p in pages:
        rows.append({'id': p['id'], 'grp': p.get('group') or p.get('category') or '', 'topic': p.get('topic', ''), 'title': p.get('title', p['id']),
                     'canvas_path': p['canvas_path'], 'thumbnail': p['thumbnail'], 'mime': p.get('canvas_mime_type', 'image/png'),
                     'ages': [int(x) for x in p.get('ages', [])], 'audience': p.get('audience', []), 'difficulty': p.get('difficulty', 'medium'), 'data': p})
    for i in range(0, len(rows), 200):
        st, body = req('POST', f'{url}/rest/v1/pages', key, json.dumps(rows[i:i + 200]).encode(), {'Content-Type': 'application/json', 'Prefer': 'resolution=merge-duplicates,return=minimal'})
        if st not in (200, 201, 204): sys.exit(f'Catalog insert failed: {st} {body[:300]!r}')
    print(f'Done: {len(files)} files and {len(rows)} catalog rows uploaded.')
main()
