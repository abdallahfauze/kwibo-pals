import { mark, pick, rand } from '../ui.js';
const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const win = (b) => { for (const l of LINES) if (b[l[0]] !== null && b[l[0]] === b[l[1]] && b[l[0]] === b[l[2]]) return { p: b[l[0]], l }; return null; };
const free = (b) => b.map((v, i) => (v === null ? i : -1)).filter((i) => i >= 0);
function minimax(b, turn, me) {
  const w = win(b); if (w) return w.p === me ? 10 : -10;
  const f = free(b); if (!f.length) return 0;
  let best = turn === me ? -99 : 99;
  for (const i of f) { b[i] = turn; const s = minimax(b, 1 - turn, me); b[i] = null; best = turn === me ? Math.max(best, s) : Math.min(best, s); }
  return best;
}
function cpuMove(b, me, level) {
  const f = free(b);
  const finder = (who) => f.find((i) => { b[i] = who; const w = win(b); b[i] = null; return w && w.p === who; });
  if (level === 'hard') {
    let best = -99, picks = [];
    for (const i of f) { b[i] = me; const s = minimax(b, 1 - me, me); b[i] = null; if (s > best) { best = s; picks = [i]; } else if (s === best) picks.push(i); }
    return pick(picks);
  }
  if (level === 'medium') { const w = finder(me); if (w !== undefined) return w; const bl = finder(1 - me); if (bl !== undefined) return bl; if (b[4] === null && Math.random() < 0.6) return 4; }
  return pick(f);
}
export default {
  id: 'tictactoe', name: 'Tic-tac-toe', cat: 'board', blurb: 'Three in a row wins', minAge: 4, levels: true, modes: ['cpu', 'two'],
  mount(root, ctx) {
    const b = Array(9).fill(null); let turn = ctx.first, over = false;
    root.innerHTML = `<div class="grid3">${b.map((_, i) => `<button class="cell" data-i="${i}" aria-label="Square ${i + 1}"></button>`).join('')}</div>`;
    const cells = [...root.querySelectorAll('.cell')];
    const isCpu = (p) => ctx.cpu && p === 1;
    function turnUI() { ctx.setTurn(turn); ctx.setStatus(isCpu(turn) ? 'Robo is thinking…' : `${ctx.names[turn]}'s turn`); ctx.mood(isCpu(turn) ? 'think' : 'happy'); }
    function place(i) {
      if (over || b[i] !== null) return;
      b[i] = turn; cells[i].innerHTML = mark(turn === 0 ? 'x' : 'o'); cells[i].classList.add(turn ? 'p2' : 'p1'); cells[i].disabled = true; ctx.sfx(turn ? 'p2' : 'p1');
      const w = win(b);
      if (w) { over = true; w.l.forEach((k) => cells[k].classList.add('win')); cells.forEach((c) => (c.disabled = true)); ctx.later(() => ctx.end({ winner: w.p }), 900); return; }
      if (!free(b).length) { over = true; ctx.later(() => ctx.end({ winner: -1 }), 500); return; }
      turn = 1 - turn; turnUI();
      if (isCpu(turn)) { cells.forEach((c) => (c.disabled = true)); ctx.later(() => { place(cpuMove(b, 1, ctx.level)); if (!over) cells.forEach((c, k) => (c.disabled = b[k] !== null)); }, 550 + rand(400)); }
    }
    cells.forEach((c) => c.addEventListener('click', () => { if (!isCpu(turn)) place(+c.dataset.i); }));
    turnUI();
    if (isCpu(turn)) { cells.forEach((c) => (c.disabled = true)); ctx.later(() => { place(cpuMove(b, 1, ctx.level)); if (!over) cells.forEach((c, k) => (c.disabled = b[k] !== null)); }, 700); }
  },
};
