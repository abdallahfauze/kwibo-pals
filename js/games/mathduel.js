import { shuffle, rand, pick } from '../ui.js';
const PER = 5, TIME = 12;
function question(level) {
  const ops = level === 'easy' ? ['+', '-'] : level === 'medium' ? ['+', '-', '×'] : ['+', '-', '×', '×'];
  const op = pick(ops); let a, b, ans;
  if (op === '+') { const m = level === 'easy' ? 10 : level === 'medium' ? 40 : 90; a = 1 + rand(m); b = 1 + rand(m); ans = a + b; }
  else if (op === '-') { const m = level === 'easy' ? 12 : level === 'medium' ? 40 : 90; a = 2 + rand(m); b = 1 + rand(a - 1); ans = a - b; }
  else { const m = level === 'medium' ? 5 : 10; a = 2 + rand(m - 1); b = 2 + rand(m - 1); ans = a * b; }
  const set = new Set([ans]); while (set.size < 4) { const d = 1 + rand(level === 'easy' ? 4 : 9); const v = ans + (Math.random() < 0.5 ? -d : d); if (v >= 0) set.add(v); }
  return { text: `${a} ${op} ${b}`, ans, ch: shuffle([...set]) };
}
export default {
  id: 'mathduel', name: 'Math Duel', cat: 'brain', blurb: 'Quick sums, take turns', levels: true, modes: ['cpu', 'two'],
  mount(root, ctx) {
    const pts = [0, 0]; let n = 0, over = false, timerId = 0;
    const skill = { easy: 0.5, medium: 0.7, hard: 0.88 }[ctx.level];
    const isCpu = (p) => ctx.cpu && p === 1;
    function next() {
      if (n >= PER * 2) { over = true; ctx.end({ winner: pts[0] === pts[1] ? -1 : pts[0] > pts[1] ? 0 : 1 }); return; }
      const turn = n % 2 === 0 ? ctx.first : 1 - ctx.first; n++;
      const q = question(ctx.level); let done = false;
      ctx.setTurn(turn); ctx.setSub(pts.map((p) => `${p} right`)); ctx.setStatus(isCpu(turn) ? 'Robo is thinking…' : `${ctx.names[turn]}, your turn!`); ctx.mood(isCpu(turn) ? 'think' : 'happy');
      root.innerHTML = `<div class="tabletop"><div class="hint">Question ${Math.ceil(n / 2)} of ${PER}</div><div class="timer" aria-hidden="true"><i id="tm"></i></div><div class="q" aria-live="polite">${q.text} = ?</div><div class="choices">${q.ch.map((c) => `<button class="btn ghost" data-v="${c}">${c}</button>`).join('')}</div></div>`;
      const btns = [...root.querySelectorAll('.choices .btn')], tm = root.querySelector('#tm');
      const settle = (val) => {
        if (done) return; done = true; clearInterval(timerId); const ok = val === q.ans;
        btns.forEach((b) => { b.disabled = true; if (+b.dataset.v === q.ans) b.classList.add('good'); else if (+b.dataset.v === val) b.classList.add('bad'); });
        if (ok) { pts[turn]++; ctx.sfx('good'); ctx.mood('cheer'); } else { ctx.sfx('bad'); ctx.mood('sad'); }
        ctx.setSub(pts.map((p) => `${p} right`)); ctx.later(next, 1100);
      };
      if (isCpu(turn)) { btns.forEach((b) => (b.disabled = true)); ctx.later(() => settle(Math.random() < skill ? q.ans : pick(q.ch.filter((c) => c !== q.ans))), 1500 + rand(2500)); }
      else btns.forEach((b) => b.addEventListener('click', () => settle(+b.dataset.v)));
      const t0 = Date.now();
      timerId = setInterval(() => { const f = Math.max(0, 1 - (Date.now() - t0) / (TIME * 1000)); tm.style.transform = `scaleX(${f})`; if (f <= 0) settle(-1); }, 100);
    }
    ctx.cleanup(() => clearInterval(timerId));
    next();
  },
};
