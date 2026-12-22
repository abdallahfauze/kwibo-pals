import { picturesFor, NUM } from './pictures.js';
import { rand, pick, shuffle, store, esc, LEVELS, LEVEL_NAMES, levelForAge } from '../ui.js';
import { WORDS } from './words.js';

const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function pictureUrl(pic) {
  const body = pic.regions.map((r) => `<${r.t} ${r.a} fill="${NUM[r.n - 1][1]}" stroke="#222" stroke-width="2.2" stroke-linejoin="round"/>`).join('');
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${body}${pic.decor || ''}</svg>`);
}
// Every puzzle shares this shell: level pills, timer, best time, "New puzzle".
function shell(def) {
  return {
    id: def.id, name: def.name, cat: 'puzzle', solo: true, blurb: def.blurb, minAge: def.minAge || 4,
    mount(root, ctx) {
      let level = store.get('plvl.' + def.id, null) || levelForAge(ctx.age), t0 = 0, tick = 0, done = false;
      const stop = () => clearInterval(tick); ctx.cleanup(stop);
      function build() {
        stop(); done = false;
        const bestKey = `best.${ctx.uid}.${def.id}.${level}`, best = store.get(bestKey, 0);
        root.innerHTML = `<div class="pz"><div class="row">${LEVELS.map((l) => `<button class="pill" data-l="${l}" aria-pressed="${l === level}">${LEVEL_NAMES[l]}</button>`).join('')}</div>
          <div class="row pzbar" style="gap:18px;font-weight:800"><span>Time <b id="tm">0:00</b></span><span id="info"></span><span>Best <b>${best ? fmt(best) : '-'}</b></span></div>
          <div class="pz" id="area"></div><div class="row"><button class="pill" id="newp">New puzzle</button></div></div>`;
        root.querySelectorAll('[data-l]').forEach((b) => b.addEventListener('click', () => { level = b.dataset.l; store.set('plvl.' + def.id, level); ctx.sfx('tap'); build(); }));
        root.querySelector('#newp').addEventListener('click', () => { ctx.sfx('pop'); build(); });
        const tm = root.querySelector('#tm'), info = root.querySelector('#info');
        t0 = Date.now(); tick = setInterval(() => { tm.textContent = fmt((Date.now() - t0) / 1000); }, 500);
        const api = {
          info: (t) => { info.textContent = t; },
          win(extra = '') {
            if (done) return; done = true; stop(); const s = Math.round((Date.now() - t0) / 1000); tm.textContent = fmt(s);
            const nb = !best || s < best; if (nb) store.set(bestKey, s);
            ctx.setStatus(`Solved in ${fmt(s)}!${nb ? ' New best time!' : ''} ${extra}`.trim()); ctx.mood('cheer'); ctx.sfx('win'); ctx.confetti();
            root.querySelector('#newp').textContent = 'Play another';
          },
          ctx,
        };
        ctx.setStatus(def.hint); ctx.mood('think');
        def.build(root.querySelector('#area'), level, api);
      }
      build();
    },
  };
}

/* ---------- sliding tiles (with a picture) ---------- */
export const slide = shell({
  id: 'slide', name: 'Sliding Tiles', blurb: 'Slide the tiles to make the picture', hint: 'Tap a tile next to the gap to slide it',
  build(el, level, api) {
    const n = { starter: 3, easy: 3, medium: 4, hard: 5 }[level], pic = pick(picturesFor(level)), url = pictureUrl(pic);
    let pos = Array.from({ length: n * n }, (_, i) => i); // pos[slot] = tile id; tile n*n-1 is the gap
    let blank = n * n - 1, last = -1, moves = 0;
    const nb = (b) => { const r = Math.floor(b / n), c = b % n, o = []; if (r > 0) o.push(b - n); if (r < n - 1) o.push(b + n); if (c > 0) o.push(b - 1); if (c < n - 1) o.push(b + 1); return o; };
    for (let i = 0; i < (level === 'starter' ? 7 : n * n * 14); i++) { const o = nb(blank).filter((x) => x !== last); const m = pick(o); [pos[blank], pos[m]] = [pos[m], pos[blank]]; last = blank; blank = m; }
    if (pos.every((v, i) => v === i)) { [pos[blank], pos[blank - 1]] = [pos[blank - 1], pos[blank]]; blank--; }
    el.innerHTML = `<div class="board-sq slide" role="group" aria-label="Sliding puzzle"></div>`;
    const bd = el.firstChild, pct = 100 / n;
    const tiles = {};
    for (let t = 0; t < n * n - 1; t++) { const d = document.createElement('button'); d.className = 't'; d.style.cssText = `width:${pct}%;height:${pct}%;background-image:url("${url}");background-size:${n * 100}% ${n * 100}%;background-position:${(t % n) / (n - 1) * 100}% ${Math.floor(t / n) / (n - 1) * 100}%`; d.setAttribute('aria-label', `Tile ${t + 1}`); d.textContent = t + 1; d.style.fontSize = n > 4 ? '18px' : '24px'; bd.appendChild(d); tiles[t] = d; d.addEventListener('click', () => move(pos.indexOf(t))); }
    const place = () => pos.forEach((t, s) => { if (t !== n * n - 1) { tiles[t].style.left = (s % n) * pct + '%'; tiles[t].style.top = Math.floor(s / n) * pct + '%'; } });
    function move(s) {
      if (!nb(blank).includes(s)) { api.ctx.sfx('bad'); return; }
      [pos[blank], pos[s]] = [pos[s], pos[blank]]; blank = s; moves++; api.info(`${moves} moves`); api.ctx.sfx('tap'); place();
      if (pos.every((v, i) => v === i)) { Object.values(tiles).forEach((d) => (d.disabled = true)); api.win(); }
    }
    place(); api.info('0 moves');
  },
});

/* ---------- jigsaw (tap two pieces to swap them) ---------- */
export const jigsaw = shell({
  id: 'jigsaw', name: 'Jigsaw', blurb: 'Swap the pieces to rebuild the picture', hint: 'Tap one piece, then another, to swap them',
  build(el, level, api) {
    const n = { starter: 2, easy: 3, medium: 4, hard: 5 }[level], pic = pick(picturesFor(level)), url = pictureUrl(pic);
    let perm; do perm = shuffle(Array.from({ length: n * n }, (_, i) => i)); while (perm.every((v, i) => v === i) || perm.filter((v, i) => v === i).length > (n === 2 ? 0 : 1));
    let sel = -1, swaps = 0;
    el.innerHTML = `${level === 'hard' ? '' : `<img alt="The finished picture" src="${url}" style="width:84px;height:84px;border-radius:12px;background:#fff;border:2px solid var(--line)">`}<div class="board-sq jig" style="grid-template-columns:repeat(${n},1fr)">${perm.map((_, i) => `<div class="slot" data-s="${i}" role="button" tabindex="0" aria-label="Piece ${i + 1}"><div class="pc"></div></div>`).join('')}</div>`;
    const slots = [...el.querySelectorAll('.slot')];
    const paint = () => slots.forEach((s, i) => { const p = perm[i], pc = s.firstChild; pc.style.backgroundImage = `url("${url}")`; pc.style.setProperty('--bsz', `${n * 100}% ${n * 100}%`); pc.style.backgroundSize = `${n * 100}% ${n * 100}%`; pc.style.backgroundPosition = `${(p % n) / (n - 1) * 100}% ${Math.floor(p / n) / (n - 1) * 100}%`; s.classList.toggle('ok', p === i); pc.classList.toggle('sel', sel === i); });
    const tap = (i) => {
      if (perm[i] === i) { api.ctx.sfx('bad'); return; }
      if (sel < 0) { sel = i; api.ctx.sfx('tap'); paint(); return; }
      if (sel === i) { sel = -1; paint(); return; }
      [perm[sel], perm[i]] = [perm[i], perm[sel]]; sel = -1; swaps++; api.info(`${swaps} swaps`); api.ctx.sfx(perm.some((v, k) => v === k && false) ? 'good' : 'pop'); paint();
      if (perm.every((v, k) => v === k)) api.win();
    };
    slots.forEach((s, i) => { s.addEventListener('click', () => tap(i)); s.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(i); } }); });
    paint(); api.info('0 swaps');
  },
});

/* ---------- sudoku: 4x4 (three levels) and 6x6 ---------- */
export const sudoku = shell({
  id: 'sudoku', name: 'Mini Sudoku', blurb: 'Fill each number once in every row, column and box', hint: 'Tap a square, then a number', minAge: 6,
  build(el, level, api) {
    const six = level === 'hard', N = six ? 6 : 4, br = 2, bc = six ? 3 : 2, hide = { starter: 3, easy: 6, medium: 9, hard: 16 }[level];
    const bandR = shuffle([...Array(N / br).keys()]).flatMap((b) => shuffle([...Array(br).keys()]).map((r) => b * br + r));
    const bandC = shuffle([...Array(N / bc).keys()]).flatMap((b) => shuffle([...Array(bc).keys()]).map((c) => b * bc + c));
    const dig = shuffle(Array.from({ length: N }, (_, i) => i + 1));
    const g = bandR.map((r) => bandC.map((c) => dig[(bc * (r % br) + Math.floor(r / br) + c) % N]));
    const given = Array(N * N).fill(true); shuffle([...Array(N * N).keys()]).slice(0, hide).forEach((i) => { g[Math.floor(i / N)][i % N] = 0; given[i] = false; });
    let sel = -1;
    el.innerHTML = `<div class="sud" style="grid-template-columns:repeat(${N},1fr);width:min(100%,${six ? 420 : 360}px,calc(100dvh - 400px))" role="grid" aria-label="Sudoku">${g.flat().map((v, i) => { const r = Math.floor(i / N), c = i % N; return `<div class="c ${given[i] ? 'g' : ''} ${c % bc === bc - 1 && c < N - 1 ? 'b2' : ''} ${r % br === br - 1 && r < N - 1 ? 'r2' : ''}" style="${six ? 'font-size:24px' : ''}" data-i="${i}" role="gridcell" tabindex="0"></div>`; }).join('')}</div>
      <div class="numpad">${Array.from({ length: N }, (_, k) => `<button class="btn" data-v="${k + 1}">${k + 1}</button>`).join('')}<button class="btn ghost" data-v="0" aria-label="Erase">⌫</button></div>`;
    const cells = [...el.querySelectorAll('.c')], val = (i) => g[Math.floor(i / N)][i % N];
    const groups = []; for (let k = 0; k < N; k++) { groups.push(Array.from({ length: N }, (_, c) => k * N + c), Array.from({ length: N }, (_, r) => r * N + k)); }
    for (let r0 = 0; r0 < N; r0 += br) for (let c0 = 0; c0 < N; c0 += bc) { const cs = []; for (let a = 0; a < br; a++) for (let d = 0; d < bc; d++) cs.push((r0 + a) * N + c0 + d); groups.push(cs); }
    const conflicts = () => { const bad = new Set(); groups.forEach((cs) => cs.forEach((a) => cs.forEach((b) => { if (a < b && val(a) && val(a) === val(b)) { bad.add(a); bad.add(b); } }))); return bad; };
    const draw = () => { const bad = conflicts(); cells.forEach((c, i) => { c.textContent = val(i) || ''; c.classList.toggle('sel', i === sel); c.classList.toggle('bad', bad.has(i)); }); return bad; };
    cells.forEach((c, i) => c.addEventListener('click', () => { if (given[i]) return; sel = i; api.ctx.sfx('tap'); draw(); }));
    el.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => {
      if (sel < 0) { api.ctx.setStatus('Tap a square first'); return; } g[Math.floor(sel / N)][sel % N] = +b.dataset.v; api.ctx.sfx(+b.dataset.v ? 'pop' : 'tap'); const bad = draw();
      if (bad.size) { api.ctx.mood('think'); api.ctx.setStatus('Two of the same number are touching in red'); } else api.ctx.setStatus('Tap a square, then a number');
      if (!bad.size && g.flat().every((v) => v)) api.win();
    }));
    draw(); api.info(`${N} by ${N}`);
  },
});

/* ---------- maze ---------- */
export const maze = shell({
  id: 'maze', name: 'Maze', blurb: 'Find the way to the star', hint: 'Drag your finger from the dot to the star (or use the arrows)',
  build(el, level, api) {
    const n = { starter: 4, easy: 6, medium: 9, hard: 14 }[level], S = 20, M = 4, W = n * S + M * 2;
    const R = Array.from({ length: n }, () => Array(n).fill(true)), B = Array.from({ length: n }, () => Array(n).fill(true)), seen = Array.from({ length: n }, () => Array(n).fill(false));
    const stack = [[0, 0]]; seen[0][0] = true;
    while (stack.length) { const [r, c] = stack[stack.length - 1]; const o = [[r - 1, c, 'u'], [r + 1, c, 'd'], [r, c - 1, 'l'], [r, c + 1, 'r']].filter(([a, b]) => a >= 0 && b >= 0 && a < n && b < n && !seen[a][b]);
      if (!o.length) { stack.pop(); continue; } const [a, b, d] = pick(o); seen[a][b] = true; if (d === 'r') R[r][c] = false; if (d === 'l') R[a][b] = false; if (d === 'd') B[r][c] = false; if (d === 'u') B[a][b] = false; stack.push([a, b]); }
    let lines = ''; const ln = (x1, y1, x2, y2) => { lines += `<line class="w" x1="${M + x1 * S}" y1="${M + y1 * S}" x2="${M + x2 * S}" y2="${M + y2 * S}"/>`; };
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { if (R[r][c] && c < n - 1) ln(c + 1, r, c + 1, r + 1); if (B[r][c] && r < n - 1) ln(c, r + 1, c + 1, r + 1); }
    ln(0, 0, n, 0); ln(0, n, n, n); ln(0, 1, 0, n); ln(n, 0, n, n - 1);
    el.innerHTML = `<svg class="mz" viewBox="0 0 ${W} ${W}" role="img" aria-label="Maze">${lines}<text x="${M + (n - 0.5) * S}" y="${M + (n - 0.5) * S}" font-size="${S * 0.8}" text-anchor="middle" dominant-baseline="central">⭐</text><polyline class="trail" points=""/><circle id="me" r="${S * 0.3}" fill="var(--p2)" stroke="#fff" stroke-width="2"/></svg>
      <div class="row" aria-label="Move buttons"><button class="pill" data-d="u" aria-label="Up">↑</button><button class="pill" data-d="l" aria-label="Left">←</button><button class="pill" data-d="d" aria-label="Down">↓</button><button class="pill" data-d="r" aria-label="Right">→</button></div>`;
    const svg = el.querySelector('svg'), me = el.querySelector('#me'), tr = el.querySelector('.trail');
    let path = [[0, 0]], over = false; const ctr = ([r, c]) => [M + (c + 0.5) * S, M + (r + 0.5) * S];
    const show = () => { const pts = path.map(ctr); tr.setAttribute('points', pts.map((p) => p.join(',')).join(' ')); const [x, y] = pts[pts.length - 1]; me.setAttribute('cx', x); me.setAttribute('cy', y); };
    const open = ([r, c], [a, b]) => (a === r && b === c + 1 ? !R[r][c] : a === r && b === c - 1 ? !R[a][b] : b === c && a === r + 1 ? !B[r][c] : b === c && a === r - 1 ? !B[a][b] : false);
    function go(cell) {
      if (over || cell[0] < 0 || cell[1] < 0 || cell[0] >= n || cell[1] >= n) return; const cur = path[path.length - 1];
      if (path.length > 1 && cell[0] === path[path.length - 2][0] && cell[1] === path[path.length - 2][1]) { path.pop(); api.ctx.sfx('tick'); show(); return; }
      if (!open(cur, cell) || path.some((p) => p[0] === cell[0] && p[1] === cell[1])) return;
      path.push(cell); api.ctx.sfx('tick'); show(); api.info(`${path.length - 1} steps`);
      if (cell[0] === n - 1 && cell[1] === n - 1) { over = true; api.win(); }
    }
    const at = (e) => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(svg.getScreenCTM().inverse()); return [Math.floor((q.y - M) / S), Math.floor((q.x - M) / S)]; };
    let drag = false; svg.addEventListener('pointerdown', (e) => { drag = true; svg.setPointerCapture(e.pointerId); });
    svg.addEventListener('pointermove', (e) => {
      if (!drag) return; const [r, c] = at(e); if (r < 0 || c < 0 || r >= n || c >= n) return;
      for (let guard = 0; guard < 6; guard++) {
        const cur = path[path.length - 1], dr = r - cur[0], dc = c - cur[1]; if (!dr && !dc) break;
        const steps = Math.abs(dr) >= Math.abs(dc) ? [[Math.sign(dr), 0], [0, Math.sign(dc)]] : [[0, Math.sign(dc)], [Math.sign(dr), 0]];
        const len = path.length, lastCell = path[len - 1]; let moved = false;
        for (const [a, b] of steps) { if (!a && !b) continue; go([cur[0] + a, cur[1] + b]); if (path.length !== len || path[path.length - 1] !== lastCell) { moved = true; break; } }
        if (!moved) break;
      }
    });
    svg.addEventListener('pointerup', () => { drag = false; });
    const dv = { u: [-1, 0], d: [1, 0], l: [0, -1], r: [0, 1] };
    el.querySelectorAll('[data-d]').forEach((b) => b.addEventListener('click', () => { const c = path[path.length - 1], d = dv[b.dataset.d]; go([c[0] + d[0], c[1] + d[1]]); }));
    const key = (e) => { const m = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r' }[e.key]; if (m) { e.preventDefault(); const c = path[path.length - 1], d = dv[m]; go([c[0] + d[0], c[1] + d[1]]); } };
    window.addEventListener('keydown', key); api.ctx.cleanup(() => window.removeEventListener('keydown', key));
    show(); api.info('0 steps');
  },
});

/* ---------- word search ---------- */
export const wordsearch = shell({
  id: 'wordsearch', name: 'Word Search', blurb: 'Find the hidden words', minAge: 6, hint: 'Drag across the letters to circle a word',
  build(el, level, api) {
    const n = { starter: 5, easy: 7, medium: 9, hard: 11 }[level], count = { starter: 3, easy: 5, medium: 6, hard: 9 }[level];
    const dirs = level === 'starter' ? [[0, 1]] : level === 'easy' ? [[0, 1], [1, 0]] : level === 'medium' ? [[0, 1], [1, 0], [1, 1]] : [[0, 1], [1, 0], [1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1], [-1, 1]];
    const pool = shuffle(Object.values(WORDS).flat().filter((w) => w.length >= 3 && w.length <= (level === 'starter' ? 4 : n))).slice(0, count);
    const g = Array.from({ length: n }, () => Array(n).fill('')); const placed = [];
    for (const w of pool) { for (let t = 0; t < 300; t++) { const [dr, dc] = pick(dirs), r = rand(n), c = rand(n), er = r + dr * (w.length - 1), ec = c + dc * (w.length - 1); if (er < 0 || ec < 0 || er >= n || ec >= n) continue; let ok = true; for (let k = 0; k < w.length; k++) { const v = g[r + dr * k][c + dc * k]; if (v && v !== w[k]) { ok = false; break; } } if (!ok) continue; for (let k = 0; k < w.length; k++) g[r + dr * k][c + dc * k] = w[k]; placed.push(w); break; } }
    const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (!g[r][c]) g[r][c] = A[rand(26)];
    const found = new Set();
    el.innerHTML = `<div class="wlist" aria-label="Words to find">${placed.map((w) => `<span data-w="${w}">${w}</span>`).join('')}</div><div class="ws" style="grid-template-columns:repeat(${n},1fr)">${g.flat().map((ch, i) => `<div class="c" data-r="${Math.floor(i / n)}" data-c="${i % n}">${ch}</div>`).join('')}</div>`;
    const grid = el.querySelector('.ws'), cell = (r, c) => grid.children[r * n + c];
    let start = null, line = [];
    const under = (e) => { const t = document.elementFromPoint(e.clientX, e.clientY); return t && t.classList && t.classList.contains('c') && grid.contains(t) ? [+t.dataset.r, +t.dataset.c] : null; };
    const clear = () => { line.forEach(([r, c]) => cell(r, c).classList.remove('on')); line = []; };
    grid.addEventListener('pointerdown', (e) => { const p = under(e); if (!p) return; start = p; line = [p]; cell(p[0], p[1]).classList.add('on'); grid.setPointerCapture(e.pointerId); });
    grid.addEventListener('pointermove', (e) => { if (!start) return; const p = under(e); if (!p) return; const dr = p[0] - start[0], dc = p[1] - start[1]; if (!(dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc))) return; const len = Math.max(Math.abs(dr), Math.abs(dc)); clear(); for (let k = 0; k <= len; k++) { const q = [start[0] + Math.sign(dr) * k, start[1] + Math.sign(dc) * k]; line.push(q); cell(q[0], q[1]).classList.add('on'); } });
    const end = () => { if (!start) return; const word = line.map(([r, c]) => g[r][c]).join(''), rev = [...word].reverse().join(''), hit = placed.find((w) => !found.has(w) && (w === word || w === rev));
      if (hit && word.length > 1) { found.add(hit); line.forEach(([r, c]) => { const x = cell(r, c); x.classList.remove('on'); x.classList.add('found'); }); el.querySelector(`[data-w="${hit}"]`).classList.add('done'); api.ctx.sfx('good'); api.ctx.mood('cheer'); api.info(`${found.size} of ${placed.length}`); if (found.size === placed.length) api.win(); } else { if (line.length > 1) api.ctx.sfx('bad'); clear(); } start = null; line = []; };
    grid.addEventListener('pointerup', end); grid.addEventListener('pointercancel', end);
    api.info(`0 of ${placed.length}`);
  },
});
