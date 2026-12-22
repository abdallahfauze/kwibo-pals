import { pick, rand } from '../ui.js';
const N = 4, S = 64, M = 26, W = N * S + M * 2;
export default {
  id: 'dots', name: 'Dots & Boxes', cat: 'board', blurb: 'Close boxes to win them', minAge: 6, levels: true, modes: ['cpu', 'two'],
  mount(root, ctx) {
    const taken = {}; // key -> player
    const boxes = {}; let turn = ctx.first, over = false, pts = [0, 0], lock = false;
    const keys = []; for (let r = 0; r <= N; r++) for (let c = 0; c < N; c++) keys.push(`h${r}-${c}`); for (let r = 0; r < N; r++) for (let c = 0; c <= N; c++) keys.push(`v${r}-${c}`);
    const sides = (r, c) => [`h${r}-${c}`, `h${r + 1}-${c}`, `v${r}-${c}`, `v${r}-${c + 1}`];
    const coords = (k) => { const t = k[0], [r, c] = k.slice(1).split('-').map(Number); return t === 'h' ? [M + c * S, M + r * S, M + (c + 1) * S, M + r * S] : [M + c * S, M + r * S, M + c * S, M + (r + 1) * S]; };
    let svg = `<svg class="dots" viewBox="0 0 ${W} ${W}" role="group" aria-label="Dots and boxes board">`;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) svg += `<rect class="bx" id="b${r}-${c}" x="${M + c * S + 4}" y="${M + r * S + 4}" width="${S - 8}" height="${S - 8}" rx="8" fill="none"/><text class="bt" id="t${r}-${c}" x="${M + c * S + S / 2}" y="${M + r * S + S / 2}"></text>`;
    keys.forEach((k) => { const [x1, y1, x2, y2] = coords(k); svg += `<g data-k="${k}"><line class="hit" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><line class="ln" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/></g>`; });
    for (let r = 0; r <= N; r++) for (let c = 0; c <= N; c++) svg += `<circle class="dt" cx="${M + c * S}" cy="${M + r * S}" r="5.5"/>`;
    root.innerHTML = svg + '</svg>';
    const g = (k) => root.querySelector(`[data-k="${k}"]`);
    const isCpu = (p) => ctx.cpu && p === 1;
    const free = () => keys.filter((k) => taken[k] === undefined);
    const completes = (k) => { const out = []; const [t, rc] = [k[0], k.slice(1).split('-').map(Number)]; const [r, c] = rc; const cand = t === 'h' ? [[r - 1, c], [r, c]] : [[r, c - 1], [r, c]]; cand.forEach(([rr, cc]) => { if (rr < 0 || cc < 0 || rr >= N || cc >= N) return; if (sides(rr, cc).filter((s) => s !== k && taken[s] !== undefined).length === 3) out.push([rr, cc]); }); return out; };
    const makesThird = (k) => { const [t, rc] = [k[0], k.slice(1).split('-').map(Number)]; const [r, c] = rc; const cand = t === 'h' ? [[r - 1, c], [r, c]] : [[r, c - 1], [r, c]]; return cand.some(([rr, cc]) => { if (rr < 0 || cc < 0 || rr >= N || cc >= N) return false; return sides(rr, cc).filter((s) => s !== k && taken[s] !== undefined).length === 2; }); };
    function turnUI() { ctx.setTurn(turn); ctx.setSub(pts.map((p) => `${p} box${p === 1 ? '' : 'es'}`)); ctx.setStatus(isCpu(turn) ? 'Robo is thinking…' : `${ctx.names[turn]}'s turn`); ctx.mood(isCpu(turn) ? 'think' : 'happy'); }
    function play(k) {
      if (over || taken[k] !== undefined) return;
      taken[k] = turn; g(k).querySelector('.ln').classList.add(turn ? 'p2' : 'p1'); ctx.sfx(turn ? 'p2' : 'p1');
      let got = 0;
      const t = k[0], [r, c] = k.slice(1).split('-').map(Number);
      (t === 'h' ? [[r - 1, c], [r, c]] : [[r, c - 1], [r, c]]).forEach(([rr, cc]) => {
        if (rr < 0 || cc < 0 || rr >= N || cc >= N || boxes[`${rr}-${cc}`] !== undefined) return;
        if (sides(rr, cc).every((s) => taken[s] !== undefined)) { boxes[`${rr}-${cc}`] = turn; got++; pts[turn]++; const el = root.querySelector(`#b${rr}-${cc}`); el.classList.add(turn ? 'p2' : 'p1'); el.removeAttribute('fill'); root.querySelector(`#t${rr}-${cc}`).textContent = turn ? ctx.names[1][0].toUpperCase() : ctx.names[0][0].toUpperCase(); }
      });
      if (got) ctx.sfx('good');
      if (Object.keys(boxes).length === N * N) { over = true; ctx.setSub(pts.map((p) => `${p} boxes`)); ctx.later(() => ctx.end({ winner: pts[0] === pts[1] ? -1 : pts[0] > pts[1] ? 0 : 1 }), 700); return; }
      if (!got) turn = 1 - turn;
      turnUI();
      if (isCpu(turn)) { lock = true; ctx.later(() => { lock = false; play(cpuChoose()); }, 600 + rand(300)); }
    }
    function cpuChoose() {
      const f = free(); const take = f.filter((k) => completes(k).length);
      if (ctx.level === 'easy') { if (take.length && Math.random() < 0.5) return pick(take); return pick(f); }
      if (take.length) return pick(take);
      const safe = f.filter((k) => !makesThird(k)); if (safe.length) return pick(safe);
      if (ctx.level === 'medium') return pick(f);
      // hard: give away as little as possible (count boxes that become completable)
      let best = 99, picks = []; f.forEach((k) => { let n = 0; const t = k[0], [r, c] = k.slice(1).split('-').map(Number); (t === 'h' ? [[r - 1, c], [r, c]] : [[r, c - 1], [r, c]]).forEach(([rr, cc]) => { if (rr < 0 || cc < 0 || rr >= N || cc >= N) return; if (sides(rr, cc).filter((s) => s !== k && taken[s] !== undefined).length === 2) n++; }); if (n < best) { best = n; picks = [k]; } else if (n === best) picks.push(k); });
      return pick(picks);
    }
    root.querySelectorAll('[data-k]').forEach((el) => el.addEventListener('click', () => { if (!isCpu(turn) && !lock) play(el.dataset.k); }));
    turnUI();
    if (isCpu(turn)) ctx.later(() => play(cpuChoose()), 700);
  },
};
