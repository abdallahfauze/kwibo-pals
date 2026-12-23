import { picturesFor, COLORS, NUM, PIC_CATEGORIES } from './pictures.js';
import { listPics, addPic, prepare, preparePdf, isPdf, editRaster } from './mypics.js';
import { store, levelForAge, LEVELS, LEVEL_NAMES, esc, shuffle } from '../ui.js';
import { swatches, svgToPng } from './artui.js';
import { paintEditor } from './brush.js';
import * as Lib from './biglib.js';

// Outlines only (no fills) as an image, so the kid's paint shows through underneath.
const linesUrl = (p) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="800" height="800"><g fill="none" stroke="#222" stroke-width="2.2" stroke-linejoin="round">${p.regions.map((r) => `<${r.t} ${r.a}/>`).join('')}</g><g>${p.decor || ''}</g></svg>`);
const svgOf = (p, labels) => `<svg viewBox="0 0 200 200" role="img" aria-label="${p.name} to colour">${p.regions.map((r, i) => `<${r.t} ${r.a} class="rg" data-i="${i}" data-n="${r.n}" fill="#ffffff"/>`).join('')}<g class="decor" pointer-events="none">${p.decor || ''}</g>${labels ? '<g class="labs"></g>' : ''}</svg>`;
function make(mode) {
  const num = mode === 'num';
  return {
    id: num ? 'bynumber' : 'paint', name: num ? 'Colour by Number' : 'Colour a Picture', cat: 'art', solo: true, minAge: num ? 5 : 4,
    blurb: num ? 'Match the numbers to colours' : 'Pick a picture and colour it in',
    mount(root, ctx) {
      let level = store.get('plvl.' + (num ? 'bynumber' : 'paint'), null) || levelForAge(ctx.age);
      let cat = 'All', shown = [], seen = new Set();
      const PER = 6;
      const refresh = (keepSeen) => {
        const pool = picturesFor(level, cat);
        if (!keepSeen) seen = new Set();
        let fresh = pool.filter((p) => !seen.has(p.id));
        if (fresh.length < Math.min(PER, pool.length)) { seen = new Set(); fresh = pool.slice(); }
        shown = shuffle(fresh).slice(0, PER); shown.forEach((p) => seen.add(p.id));
      };
      async function mineChooser(msg = '') {
        ctx.setStatus('Your own colouring pages'); ctx.mood('happy');
        let list = [], failed = false;
        try { list = await listPics(); } catch (e) { failed = true; }
        const urls = list.map((r) => URL.createObjectURL(r.blob));
        root.innerHTML = `<div class="pz"><div class="chips2" role="group" aria-label="Picture types">${(Lib.enabled() ? ['Library', 'My pictures'] : ['All', ...PIC_CATEGORIES, 'My pictures']).map((c) => `<button class="pill sm" data-cat="${c}" aria-pressed="${c === cat}">${c}</button>`).join('')}</div>
          <div class="card" style="width:100%;text-align:center;display:grid;gap:10px"><b>Add your own colouring pages</b><p class="hint" style="margin:0">Pick black-and-white line drawings (PNG, JPG or a whole PDF pack of pages) from your phone or iPad, such as printable colouring pages you have saved. They stay on this device only and are never uploaded.</p>
          <label class="btn big" style="cursor:pointer">Add pictures<input id="addf" type="file" accept="image/*,application/pdf,.pdf" multiple style="position:absolute;opacity:0;width:1px;height:1px"></label>
          <p class="hint" style="margin:0"><b>Quicker from the web:</b> on a picture you find online, press and hold, choose <b>Copy</b> (or <b>Copy image</b>), then press and hold in the box below and choose <b>Paste</b>. You can also paste a picture link, or drag pictures onto this card.</p>
          <div class="row" style="flex-wrap:nowrap"><input class="field" id="pastebox" placeholder="Paste a picture or a picture link here" autocomplete="off" aria-label="Paste a picture or a picture link"><button class="pill" id="addlink">Add</button></div><p class="err" id="mmsg" role="status">${failed ? 'This browser cannot keep pictures (private mode?).' : msg}</p></div>
          <div class="pics">${list.map((r, i) => `<button class="pic" data-id="${r.id}" aria-label="${esc(r.name)}"><span class="thumb"><img alt="" src="${urls[i]}" style="width:100%;height:100%;object-fit:contain"></span><b>${esc(r.name)}</b></button>`).join('')}</div></div>`;
        root.querySelectorAll('[data-cat]').forEach((b) => b.addEventListener('click', () => { cat = b.dataset.cat; seen = new Set(); urls.forEach((u) => URL.revokeObjectURL(u)); ctx.sfx('tap'); chooser(); }));
        const card = root.querySelector('.card'), box = root.querySelector('#pastebox'), say = (t) => { const m = root.querySelector('#mmsg'); if (m) m.textContent = t; };
        const ingest = async (blobs) => { let n = 0, bad = 0; for (const f of blobs) { try { if (isPdf(f)) { const pages = await preparePdf(f, (i, t) => say(`Importing page ${i} of ${t}…`)); for (const r of pages) { await addPic(r); n++; } } else { await addPic(await prepare(f)); n++; } } catch (err) { bad++; } } ctx.sfx(n ? 'good' : 'bad'); mineChooser(n ? `Added ${n} picture${n > 1 ? 's' : ''}.${bad ? ` ${bad} could not be read.` : ''}` : 'That could not be read as a picture.'); };
        const fromUrl = async (u) => {
          u = (u || '').trim().split(/\s+/)[0]; if (!/^https?:\/\//i.test(u)) return say('Paste a link that starts with http, or paste the picture itself.');
          say('Fetching…');
          try { const r = await fetch(u, { mode: 'cors' }); if (!r.ok) throw new Error('bad'); const b = await r.blob(); if (!/^image\//.test(b.type)) throw new Error('not an image'); const f = new File([b], decodeURIComponent((u.split('?')[0].split('/').pop() || 'picture')).replace(/\.[^.]+$/, '') || 'picture', { type: b.type }); await ingest([f]); }
          catch (e) { ctx.sfx('bad'); say("That site doesn't let this page download its pictures. Press and hold the picture, choose Copy (or Save to Photos), then paste it or use Add pictures."); }
        };
        box.addEventListener('paste', (e) => { const files = [...(e.clipboardData ? e.clipboardData.files : [])].filter((f) => /^image\//.test(f.type) || isPdf(f)); if (files.length) { e.preventDefault(); ingest(files); return; } const t = e.clipboardData && e.clipboardData.getData('text'); if (t && /^https?:/i.test(t.trim())) { e.preventDefault(); box.value = t.trim(); fromUrl(t); } });
        box.addEventListener('keydown', (e) => { if (e.key === 'Enter') fromUrl(box.value); });
        root.querySelector('#addlink').addEventListener('click', () => fromUrl(box.value));
        ['dragenter', 'dragover'].forEach((ev) => card.addEventListener(ev, (e) => { e.preventDefault(); card.style.outline = '3px dashed var(--btn)'; }));
        ['dragleave', 'drop'].forEach((ev) => card.addEventListener(ev, () => { card.style.outline = ''; }));
        card.addEventListener('drop', (e) => { e.preventDefault(); const dt = e.dataTransfer, files = [...(dt.files || [])].filter((f) => /^image\//.test(f.type) || isPdf(f)); if (files.length) ingest(files); else { const u = dt.getData('text/uri-list') || dt.getData('text/plain'); if (u) fromUrl(u); } });
        root.querySelector('#addf').addEventListener('change', (e) => { const files = [...e.target.files]; if (files.length) ingest(files); });
        root.querySelectorAll('.pic').forEach((b) => b.addEventListener('click', () => { const r = list.find((x) => x.id === b.dataset.id); ctx.sfx('pop'); editRaster(root, ctx, r, () => mineChooser()); }));
      }
      /* ---- the private colouring library (Supabase) ---- */
      const L = { grp: 'All', topic: 'All', age: true, diff: 'All', shown: [], seen: new Set() };
      const DIFFS = [['All', 'All'], ['easy', 'Easy'], ['medium', 'Medium'], ['advanced', 'Advanced']];
      ctx.cleanup(() => Lib.freeUrls());
      function libSignIn(msg = '', ok = '') {
        ctx.setStatus('Grown-up: sign in to open the library'); ctx.mood('happy');
        root.innerHTML = `<div class="pz"><div class="chips2" role="group" aria-label="Picture types"><button class="pill sm" aria-pressed="true">Library</button><button class="pill sm" data-cat="My pictures" aria-pressed="false">My pictures</button></div>
          <div class="card" style="width:100%;display:grid;gap:10px"><b>Open the colouring library</b><p class="hint" style="margin:0">For grown-ups. Use your own email. If you are new, tap Create account, then confirm the email we send you. The library opens once your email is approved.</p>
          <label class="lbl" for="le">Email</label><input class="field" id="le" type="email" autocomplete="email" inputmode="email" autocapitalize="off">
          <label class="lbl" for="lp">Password</label><input class="field" id="lp" type="password" autocomplete="current-password"><p class="err" id="ler" role="alert">${esc(msg)}</p><p class="okmsg" role="status">${esc(ok)}</p>
          <button class="btn big" id="lg">Sign in</button><button class="btn ghost big" id="lc">Create account</button><button class="btn ghost big" id="lf">Forgot my password</button></div></div>`;
        root.querySelector('[data-cat]').addEventListener('click', () => { cat = 'My pictures'; chooser(); });
        const val = () => [root.querySelector('#le').value.trim(), root.querySelector('#lp').value];
        const run = async (btn, fn) => { btn.disabled = true; try { await fn(); } catch (e) { ctx.sfx('bad'); libSignIn(e.message); } };
        const go = (ev) => run(root.querySelector('#lg'), async () => { const [e, pw] = val(); await Lib.signIn(e, pw); ctx.sfx('win'); libChooser(); });
        root.querySelector('#lg').addEventListener('click', go); root.querySelector('#lp').addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
        root.querySelector('#lc').addEventListener('click', () => run(root.querySelector('#lc'), async () => { const [e, pw] = val(); if (!e || pw.length < 8) throw new Error('Type your email and a password with at least 8 characters.'); const r = await Lib.signUp(e, pw); ctx.sfx('win'); if (r === 'in') libChooser(); else libSignIn('', 'Almost there! We sent an email to ' + e + '. Tap the link in it, then come back and sign in.'); }));
        root.querySelector('#lf').addEventListener('click', () => run(root.querySelector('#lf'), async () => { const [e] = val(); if (!e) throw new Error('Type your email above first.'); await Lib.forgot(e); libSignIn('', 'If that email has an account, a link to choose a new password is on its way.'); }));
      }
      async function libChooser(reshuffle = true) {
        if (!Lib.signedIn()) return libSignIn();
        ctx.setStatus('Opening the library…'); ctx.mood('happy');
        let rows; try { rows = await Lib.catalog(); } catch (e) { return e.message === 'signed-out' ? libSignIn('Please sign in again.') : (root.innerHTML = `<div class="pz"><p class="hint">${esc(e.message)}</p><button class="btn big" id="rt">Try again</button></div>`, root.querySelector('#rt').addEventListener('click', () => libChooser())); }
        if (!rows.length) { ctx.setStatus('Waiting for approval'); root.innerHTML = `<div class="pz"><div class="card" style="width:100%;display:grid;gap:10px;text-align:center"><b>Your email is not approved yet</b><p class="hint" style="margin:0">Ask the library owner to approve your email address, then try again.</p><button class="btn big" id="rt">Try again</button><button class="btn ghost big" id="lso">Use a different account</button><button class="pill" data-cat="My pictures">My pictures</button></div></div>`; root.querySelector('#rt').addEventListener('click', () => { Lib.refresh(); libChooser(); }); root.querySelector('#lso').addEventListener('click', () => { Lib.signOut(); libSignIn(); }); root.querySelector('[data-cat]').addEventListener('click', () => { cat = 'My pictures'; chooser(); }); return; }
        const groups = [...new Set(rows.map((r) => r.grp))], topics = [...new Set(rows.filter((r) => L.grp === 'All' || r.grp === L.grp).map((r) => r.topic))];
        const pool = rows.filter((r) => (L.grp === 'All' || r.grp === L.grp) && (L.topic === 'All' || r.topic === L.topic) && (!L.age || !r.ages || !r.ages.length || r.ages.includes(ctx.age)) && (L.diff === 'All' || r.difficulty === L.diff));
        if (reshuffle) { let fresh = pool.filter((r) => !L.seen.has(r.id)); if (fresh.length < Math.min(PER, pool.length)) { L.seen = new Set(); fresh = pool.slice(); } L.shown = shuffle(fresh).slice(0, PER); L.shown.forEach((r) => L.seen.add(r.id)); }
        const reset = () => { L.seen = new Set(); libChooser(); };
        ctx.setStatus('Pick a picture to colour');
        root.innerHTML = `<div class="pz"><div class="chips2" role="group" aria-label="Picture types">${['All', ...groups].map((g) => `<button class="pill sm" data-g="${esc(g)}" aria-pressed="${g === L.grp}">${esc(g)}</button>`).join('')}<button class="pill sm" data-cat="My pictures" aria-pressed="false">My pictures</button></div>
          <div class="chips2" role="group" aria-label="Topics">${['All', ...topics].map((t) => `<button class="pill sm" data-t="${esc(t)}" aria-pressed="${t === L.topic}">${esc(t)}</button>`).join('')}</div>
          <div class="row">${DIFFS.map(([k, n]) => `<button class="pill" data-d="${k}" aria-pressed="${k === L.diff}">${n}</button>`).join('')}<button class="pill" id="lage" aria-pressed="${L.age}">${L.age ? 'Just for age ' + ctx.age : 'All ages'}</button></div>
          <button class="btn big" id="more">New pictures</button>
          <div class="pics">${L.shown.map((r) => `<button class="pic" data-id="${esc(r.id)}" aria-label="${esc(r.title)}"><span class="thumb"><img alt="" data-p="${esc(r.thumbnail)}" style="width:100%;height:100%;object-fit:contain"></span><b>${esc(r.title)}</b></button>`).join('') || '<p class="hint">No pictures match. Try All ages or another topic.</p>'}</div>
          <p class="hint" style="margin:0;text-align:center">${pool.length} pictures to choose from. <button class="pill sm" id="lso">Sign out of library</button></p></div>`;
        root.querySelectorAll('[data-g]').forEach((b) => b.addEventListener('click', () => { L.grp = b.dataset.g; L.topic = 'All'; ctx.sfx('tap'); reset(); }));
        root.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => { L.topic = b.dataset.t; ctx.sfx('tap'); reset(); }));
        root.querySelectorAll('[data-d]').forEach((b) => b.addEventListener('click', () => { L.diff = b.dataset.d; ctx.sfx('tap'); reset(); }));
        root.querySelector('#lage').addEventListener('click', () => { L.age = !L.age; ctx.sfx('tap'); reset(); });
        root.querySelector('[data-cat]').addEventListener('click', () => { cat = 'My pictures'; chooser(); });
        root.querySelector('#more').addEventListener('click', () => { ctx.sfx('pop'); libChooser(); });
        root.querySelector('#lso').addEventListener('click', () => { Lib.signOut(); ctx.sfx('tap'); libSignIn(); });
        root.querySelectorAll('img[data-p]').forEach((im) => Lib.fileUrl(im.dataset.p).then((u) => { if (im.isConnected) im.src = u; }).catch(() => {}));
        root.querySelectorAll('.pic').forEach((b) => b.addEventListener('click', async () => {
          const r = L.shown.find((x) => x.id === b.dataset.id); ctx.sfx('pop'); ctx.setStatus('Getting your picture…');
          try {
            const u = await Lib.fileUrl(r.canvas_path), img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = u; });
            const sc = Math.min(1, 1100 / Math.max(img.naturalWidth, img.naturalHeight));
            paintEditor(root, ctx, { lines: u, w: Math.round(img.naturalWidth * sc), h: Math.round(img.naturalHeight * sc), name: r.title, file: 'kwibo-' + r.id, back: () => libChooser(false), backLabel: 'Other pictures' });
          } catch (e) { ctx.sfx('bad'); ctx.setStatus(e.message === 'signed-out' ? 'Please sign in again.' : 'Could not load that picture. Try again.'); if (e.message === 'signed-out') libSignIn('Please sign in again.'); }
        }));
      }
      function chooser(redo = true) {
        if (cat === 'My pictures' && !num) return mineChooser();
        if (!num && Lib.enabled()) return libChooser();
        if (redo) refresh(true);
        ctx.setStatus(num ? 'Pick a picture to colour by number' : 'Pick a picture to colour'); ctx.mood('happy');
        const pool = picturesFor(level, cat);
        root.innerHTML = `<div class="pz"><div class="row">${LEVELS.map((l) => `<button class="pill" data-l="${l}" aria-pressed="${l === level}">${LEVEL_NAMES[l]}</button>`).join('')}</div>
          <div class="chips2" role="group" aria-label="Picture types">${['All', ...PIC_CATEGORIES, ...(num ? [] : ['My pictures'])].map((c) => `<button class="pill sm" data-cat="${c}" aria-pressed="${c === cat}">${c}</button>`).join('')}</div>
          <button class="btn big" id="more">New pictures</button>
          <div class="pics">${shown.map((p) => `<button class="pic" data-id="${p.id}" aria-label="${esc(p.name)}"><span class="thumb">${svgOf(p, false).replace('<svg ', '<svg class="th" ')}</span><b>${esc(p.name)}</b></button>`).join('') || '<p class="hint">No pictures here at this level. Try a harder level or another type.</p>'}</div>
          <p class="hint" style="margin:0;text-align:center">${pool.length} pictures to choose from. Tap New pictures for more.</p></div>`;
        root.querySelectorAll('[data-l]').forEach((b) => b.addEventListener('click', () => { level = b.dataset.l; store.set('plvl.' + (num ? 'bynumber' : 'paint'), level); seen = new Set(); ctx.sfx('tap'); chooser(); }));
        root.querySelectorAll('[data-cat]').forEach((b) => b.addEventListener('click', () => { cat = b.dataset.cat; seen = new Set(); ctx.sfx('tap'); chooser(); }));
        root.querySelector('#more').addEventListener('click', () => { ctx.sfx('pop'); chooser(); });
        root.querySelectorAll('.pic').forEach((b) => b.addEventListener('click', () => { ctx.sfx('pop'); editor(shown.find((p) => p.id === b.dataset.id)); }));
      }
      function editor(pic) {
        if (!num) return paintEditor(root, ctx, { lines: linesUrl(pic), w: 800, h: 800, name: pic.name, file: 'kwibo-' + pic.id, back: () => chooser(false), backLabel: 'Other pictures' });
        const used = [...new Set(pic.regions.map((r) => r.n))].sort((x, y) => x - y);
        const list = num ? used.map((k) => [NUM[k - 1][0], NUM[k - 1][1], k]) : COLORS; let sel = 0; const undo = [];
        root.innerHTML = `<div class="art"><div class="paper">${svgOf(pic, num)}</div>${swatches(list, num)}<div class="row"><button class="pill" id="un">Undo</button><button class="pill" id="rs">Start over</button><button class="pill" id="sv">Save picture</button><button class="pill" id="ot">Other pictures</button></div></div>`;
        const svg = root.querySelector('svg'), regs = [...svg.querySelectorAll('.rg')], sw = [...root.querySelectorAll('.sw')];
        const need = (n) => regs.filter((r) => +r.dataset.n === n && r.getAttribute('fill') === '#ffffff').length;
        if (num) { const labs = svg.querySelector('.labs'); regs.forEach((r, i) => { const d = pic.regions[i]; let x, y, s; try { const b = r.getBBox(); x = b.x + b.width / 2; y = b.y + b.height / 2; s = Math.max(7, Math.min(15, Math.min(b.width, b.height) * 0.5)); } catch (e) { x = 100; y = 100; s = 11; } if (d.lab) [x, y] = d.lab; labs.insertAdjacentHTML('beforeend', `<text class="nlab" data-i="${i}" x="${x}" y="${y}" font-size="${s}">${d.n}</text>`); }); svg.querySelectorAll('.rg').forEach((r) => r.setAttribute('fill', '#ffffff')); }
        const total = regs.length; const left = () => regs.filter((r) => r.getAttribute('fill') === '#ffffff').length;
        const status = () => ctx.setStatus(num ? `${total - left()} of ${total} filled. Use colour ${list[sel][2]}!` : 'Pick a colour, then tap a shape');
        function pick(i) { sel = i; sw.forEach((s, k) => s.setAttribute('aria-pressed', String(k === i))); if (num) ctx.setStatus(`${total - left()} of ${total} filled. Colour ${list[i][2]} is ${list[i][0]}`); }
        sw.forEach((b, i) => b.addEventListener('click', () => { pick(i); ctx.sfx('tap'); })); pick(0); status();
        svg.addEventListener('click', (e) => {
          const r = e.target.closest('.rg'); if (!r) return; const n = +r.dataset.n;
          if (num) {
            if (r.getAttribute('fill') !== '#ffffff') return;
            if (n !== list[sel][2]) { ctx.sfx('bad'); ctx.mood('think'); r.classList.remove('shake'); void r.getBoundingClientRect(); r.classList.add('shake'); ctx.setStatus(`That's a ${n}! Pick ${NUM[n - 1][0]}.`); const t = sw[list.findIndex((x) => x[2] === n)]; t.classList.add('need'); ctx.later(() => t.classList.remove('need'), 900); return; }
          }
          undo.push([r, r.getAttribute('fill')]); r.setAttribute('fill', list[sel][1]); ctx.sfx('pop');
          if (num) { svg.querySelector(`.nlab[data-i="${r.dataset.i}"]`)?.setAttribute('visibility', 'hidden'); ctx.mood('happy');
            if (!left()) { ctx.mood('cheer'); ctx.setStatus('You finished it. Beautiful!'); ctx.sfx('win'); ctx.confetti(); } else if (!need(list[sel][2])) { ctx.setStatus(`All the ${list[sel][0]} bits are done. Next number!`); const nx = list.findIndex((x) => need(x[2]) > 0); if (nx >= 0) pick(nx); } else status(); }
        });
        root.querySelector('#un').addEventListener('click', () => { const u = undo.pop(); if (!u) return; u[0].setAttribute('fill', u[1]); if (num) svg.querySelector(`.nlab[data-i="${u[0].dataset.i}"]`)?.removeAttribute('visibility'); ctx.sfx('tap'); status(); });
        root.querySelector('#rs').addEventListener('click', () => { regs.forEach((r) => r.setAttribute('fill', '#ffffff')); svg.querySelectorAll('.nlab').forEach((t) => t.removeAttribute('visibility')); undo.length = 0; ctx.sfx('pop'); status(); });
        root.querySelector('#sv').addEventListener('click', () => { svgToPng(svg, 'play-pals-' + pic.id + '.png'); ctx.setStatus('Saved to your downloads!'); ctx.sfx('good'); });
        root.querySelector('#ot').addEventListener('click', () => { ctx.sfx('tap'); chooser(false); });
      }
      chooser();
    },
  };
}
export const paint = make('free');
export const bynumber = make('num');
