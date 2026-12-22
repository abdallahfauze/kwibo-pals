import { picturesFor, COLORS, NUM, PIC_CATEGORIES } from './pictures.js';
import { store, levelForAge, LEVELS, LEVEL_NAMES, esc, shuffle } from '../ui.js';
import { swatches, svgToPng } from './artui.js';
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
      function chooser(redo = true) {
        if (redo) refresh(true);
        ctx.setStatus(num ? 'Pick a picture to colour by number' : 'Pick a picture to colour'); ctx.mood('happy');
        const pool = picturesFor(level, cat);
        root.innerHTML = `<div class="pz"><div class="row">${LEVELS.map((l) => `<button class="pill" data-l="${l}" aria-pressed="${l === level}">${LEVEL_NAMES[l]}</button>`).join('')}</div>
          <div class="chips2" role="group" aria-label="Picture types">${['All', ...PIC_CATEGORIES].map((c) => `<button class="pill sm" data-cat="${c}" aria-pressed="${c === cat}">${c}</button>`).join('')}</div>
          <button class="btn big" id="more">New pictures</button>
          <div class="pics">${shown.map((p) => `<button class="pic" data-id="${p.id}" aria-label="${esc(p.name)}"><span class="thumb">${svgOf(p, false).replace('<svg ', '<svg class="th" ')}</span><b>${esc(p.name)}</b></button>`).join('') || '<p class="hint">No pictures here at this level. Try a harder level or another type.</p>'}</div>
          <p class="hint" style="margin:0;text-align:center">${pool.length} pictures to choose from. Tap New pictures for more.</p></div>`;
        root.querySelectorAll('[data-l]').forEach((b) => b.addEventListener('click', () => { level = b.dataset.l; store.set('plvl.' + (num ? 'bynumber' : 'paint'), level); seen = new Set(); ctx.sfx('tap'); chooser(); }));
        root.querySelectorAll('[data-cat]').forEach((b) => b.addEventListener('click', () => { cat = b.dataset.cat; seen = new Set(); ctx.sfx('tap'); chooser(); }));
        root.querySelector('#more').addEventListener('click', () => { ctx.sfx('pop'); chooser(); });
        root.querySelectorAll('.pic').forEach((b) => b.addEventListener('click', () => { ctx.sfx('pop'); editor(shown.find((p) => p.id === b.dataset.id)); }));
      }
      function editor(pic) {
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
