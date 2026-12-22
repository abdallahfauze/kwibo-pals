import { pick, rand } from '../ui.js';
const R = 6, C = 7;
const emptyB = () => Array.from({ length: R }, () => Array(C).fill(null));
function winAt(b) {
  const D = [[0,1],[1,0],[1,1],[1,-1]];
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const p = b[r][c]; if (p === null) continue;
    for (const [dr, dc] of D) { const cells = [[r, c]]; for (let k = 1; k < 4; k++) { const rr = r + dr * k, cc = c + dc * k; if (rr < 0 || rr >= R || cc < 0 || cc >= C || b[rr][cc] !== p) break; cells.push([rr, cc]); } if (cells.length === 4) return { p, cells }; } }
  return null;
}
const rowFor = (b, c) => { for (let r = R - 1; r >= 0; r--) if (b[r][c] === null) return r; return -1; };
const cols = (b) => [3, 2, 4, 1, 5, 0, 6].filter((c) => rowFor(b, c) >= 0);
function score(b, me) {
  let s = 0; const op = 1 - me;
  const win4 = (cells) => { const m = cells.filter((x) => x === me).length, o = cells.filter((x) => x === op).length, e = cells.filter((x) => x === null).length; if (m === 4) return 1000; if (o === 4) return -1000; if (m === 3 && e === 1) return 6; if (m === 2 && e === 2) return 2; if (o === 3 && e === 1) return -8; return 0; };
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { if (c + 3 < C) s += win4([0,1,2,3].map((k) => b[r][c + k])); if (r + 3 < R) s += win4([0,1,2,3].map((k) => b[r + k][c])); if (r + 3 < R && c + 3 < C) s += win4([0,1,2,3].map((k) => b[r + k][c + k])); if (r + 3 < R && c - 3 >= 0) s += win4([0,1,2,3].map((k) => b[r + k][c - k])); }
  for (let r = 0; r < R; r++) if (b[r][3] === me) s += 3;
  return s;
}
function negamax(b, d, a, be, turn, me) {
  const w = winAt(b); if (w) return w.p === me ? 100000 + d : -100000 - d;
  const mv = cols(b); if (!mv.length) return 0; if (d === 0) return score(b, me);
  let best = turn === me ? -Infinity : Infinity;
  for (const c of mv) {
    const r = rowFor(b, c); b[r][c] = turn; const v = negamax(b, d - 1, a, be, 1 - turn, me); b[r][c] = null;
    if (turn === me) { best = Math.max(best, v); a = Math.max(a, v); } else { best = Math.min(best, v); be = Math.min(be, v); }
    if (a >= be) break;
  }
  return best;
}
function cpuMove(b, me, level) {
  const mv = cols(b);
  const tryWin = (who) => mv.find((c) => { const r = rowFor(b, c); b[r][c] = who; const w = winAt(b); b[r][c] = null; return w && w.p === who; });
  if (level === 'easy') { if (Math.random() < 0.4) { const w = tryWin(me); if (w !== undefined) return w; } return pick(mv); }
  if (level === 'medium') { const w = tryWin(me); if (w !== undefined) return w; const bl = tryWin(1 - me); if (bl !== undefined) return bl; return pick(mv.slice(0, 5)); }
  let best = -Infinity, picks = [];
  for (const c of mv) { const r = rowFor(b, c); b[r][c] = me; const v = negamax(b, 4, -Infinity, Infinity, 1 - me, me); b[r][c] = null; if (v > best) { best = v; picks = [c]; } else if (v === best) picks.push(c); }
  return pick(picks);
}
export default {
  id: 'connect4', name: 'Connect Four', cat: 'board', blurb: 'Drop discs, get four in a row', minAge: 5, levels: true, modes: ['cpu', 'two'],
  mount(root, ctx) {
    const b = emptyB(); let turn = ctx.first, over = false, busy = false;
    root.innerHTML = `<div class="c4wrap"><div class="c4">${Array.from({ length: C }, (_, c) => `<button class="c4col" data-c="${c}" aria-label="Drop in column ${c + 1}">${Array.from({ length: R }, () => '<div class="disc"></div>').join('')}</button>`).join('')}</div></div>`;
    const colEls = [...root.querySelectorAll('.c4col')];
    const disc = (r, c) => colEls[c].children[r];
    const isCpu = (p) => ctx.cpu && p === 1;
    function turnUI() { ctx.setTurn(turn); ctx.setStatus(isCpu(turn) ? 'Robo is thinking…' : `${ctx.names[turn]}'s turn`); ctx.mood(isCpu(turn) ? 'think' : 'happy'); }
    function drop(c) {
      if (over || busy) return; const r = rowFor(b, c); if (r < 0) return;
      busy = true; b[r][c] = turn; const d = disc(r, c); d.classList.add(turn ? 'p2f' : 'p1f', 'f'); d.style.setProperty('--fall', r + 1); ctx.sfx(turn ? 'p2' : 'p1');
      const w = winAt(b);
      ctx.later(() => {
        if (w) { over = true; w.cells.forEach(([rr, cc]) => disc(rr, cc).classList.add('w')); ctx.later(() => ctx.end({ winner: w.p }), 1000); return; }
        if (!cols(b).length) { over = true; ctx.end({ winner: -1 }); return; }
        turn = 1 - turn; busy = false; turnUI();
        if (isCpu(turn)) { busy = true; ctx.later(() => { busy = false; drop(cpuMove(b, 1, ctx.level)); }, 400 + rand(300)); }
      }, 420);
    }
    colEls.forEach((el) => el.addEventListener('click', () => { if (!isCpu(turn)) drop(+el.dataset.c); }));
    turnUI();
    if (isCpu(turn)) { busy = true; ctx.later(() => { busy = false; drop(cpuMove(b, 1, ctx.level)); }, 700); }
  },
};
