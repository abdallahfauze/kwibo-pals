import { shuffle, rand, pick } from '../ui.js';
import { ALL } from './words.js';
const PER = 4;
const scr = (w) => { let s; let n = 0; do { s = shuffle([...w]).join(''); n++; } while (s === w && n < 20); return s; };
export default {
  id: 'scramble', name: 'Word Scramble', cat: 'word', blurb: 'Unjumble the letters', minAge: 6, lv4: true, levels: true, modes: ['cpu', 'two'],
  mount(root, ctx) {
    const maxLen = { starter: 4, easy: 5, medium: 7, hard: 10 }[ctx.level], TIME = { starter: 45, easy: 30, medium: 25, hard: 25 }[ctx.level];
    const pool = shuffle(ALL.filter((x) => x.w.length <= maxLen && x.w.length >= (ctx.level === 'hard' ? 6 : 3)));
    const pts = [0, 0]; let turn = ctx.first, n = 0, timerId = 0, left = TIME, cur = null, built = [], over = false;
    const skill = { starter: 0.3, easy: 0.4, medium: 0.65, hard: 0.85 }[ctx.level];
    const isCpu = (p) => ctx.cpu && p === 1;
    function next() {
      if (n >= PER * 2) { over = true; ctx.end({ winner: pts[0] === pts[1] ? -1 : pts[0] > pts[1] ? 0 : 1 }); return; }
      turn = n % 2 === 0 ? ctx.first : 1 - ctx.first; cur = pool[n]; n++; built = []; left = TIME;
      ctx.setTurn(turn); ctx.setSub(pts.map((p) => `${p} solved`));
      const letters = scr(cur.w);
      root.innerHTML = `<div class="tabletop"><div class="hint">Word ${Math.ceil(n / 2)} of ${PER} · hint: ${cur.cat}</div><div class="timer" aria-hidden="true"><i id="tm"></i></div><div class="tiles" id="slots"></div><div class="tiles" id="pool">${[...letters].map((l, i) => `<button class="lt" data-i="${i}">${l}</button>`).join('')}</div><div class="row"><button class="btn ghost" id="bk">Undo</button><button class="btn ghost" id="sh">Shuffle</button></div></div>`;
      const slots = root.querySelector('#slots'), pl = root.querySelector('#pool'), tm = root.querySelector('#tm');
      const sync = () => { slots.innerHTML = [...cur.w].map((_, i) => built[i] ? `<button class="lt full" disabled>${built[i].l}</button>` : '<button class="lt slot" disabled>&nbsp;</button>').join(''); pl.querySelectorAll('.lt').forEach((b) => (b.disabled = built.some((x) => x.i === +b.dataset.i))); };
      let done = false; const finish = (ok) => { if (done) return; done = true; clearInterval(timerId); if (ok) { pts[turn]++; ctx.sfx('good'); ctx.mood('cheer'); ctx.setStatus(`${ctx.names[turn]} got it!`); } else { ctx.sfx('bad'); ctx.mood('sad'); ctx.setStatus(`Time's up! It was ${cur.w}`); } ctx.setSub(pts.map((p) => `${p} solved`)); ctx.later(next, 1300); };
      const human = !isCpu(turn);
      ctx.setStatus(human ? `${ctx.names[turn]}: unscramble it!` : 'Robo is working on it…'); ctx.mood(human ? 'happy' : 'think');
      if (human) {
        pl.addEventListener('click', (e) => { const b = e.target.closest('.lt'); if (!b || b.disabled || over) return; built.push({ i: +b.dataset.i, l: b.textContent }); ctx.sfx('tap'); sync(); if (built.length === cur.w.length) { const ok = built.map((x) => x.l).join('') === cur.w; if (ok) finish(true); else { ctx.sfx('bad'); ctx.setStatus('Not quite, try again'); ctx.later(() => { built = []; sync(); }, 450); } } });
        root.querySelector('#bk').addEventListener('click', () => { built.pop(); sync(); });
        root.querySelector('#sh').addEventListener('click', () => { const bs = [...pl.children]; shuffle(bs).forEach((b) => pl.appendChild(b)); });
      } else { root.querySelectorAll('.lt,.btn').forEach((b) => (b.disabled = true)); const ok = Math.random() < skill; ctx.later(() => { if (ok) { built = [...cur.w].map((l, i) => ({ i, l })); sync(); finish(true); } }, 2500 + rand(7000)); }
      sync();
      const t0 = Date.now();
      timerId = setInterval(() => { const f = Math.max(0, 1 - (Date.now() - t0) / (TIME * 1000)); tm.style.transform = `scaleX(${f})`; if (f <= 0) finish(false); }, 100);
      ctx.cleanup(() => clearInterval(timerId));
    }
    next();
  },
};
