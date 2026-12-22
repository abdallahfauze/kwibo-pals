import { pick } from '../ui.js';
const H = [['rock', '✊'], ['paper', '✋'], ['scissors', '✌️']];
const beats = { rock: 'scissors', paper: 'rock', scissors: 'paper' };
export default {
  id: 'rps', name: 'Rock Paper Scissors', cat: 'quick', blurb: 'Best of five', minAge: 4, levels: false, modes: ['cpu', 'two'],
  mount(root, ctx) {
    const pts = [0, 0]; let rounds = 0, choice = [null, null], who = 0, lock = false;
    const NEED = 3;
    const isCpu = (p) => ctx.cpu && p === 1;
    function ask() {
      choice = [null, null]; who = 0; lock = false; show();
    }
    function show() {
      ctx.setTurn(who); ctx.setSub(pts.map((p) => `${p} point${p === 1 ? '' : 's'}`)); ctx.setStatus(`${ctx.names[who]}, choose!`); ctx.mood('happy');
      root.innerHTML = `<div class="tabletop"><div class="hint">First to ${NEED} wins${ctx.cpu ? '' : ' · pass the device, no peeking'}</div><div class="arena"><div><span class="big">❔</span></div><div class="vs">VS</div><div><span class="big">❔</span></div></div><div class="hands">${H.map(([k, e]) => `<button class="hand" data-k="${k}" aria-label="${k}">${e}</button>`).join('')}</div></div>`;
      root.querySelectorAll('.hand').forEach((b) => b.addEventListener('click', () => { if (lock) return; ctx.sfx('tap'); choice[who] = b.dataset.k;
        if (ctx.cpu) { choice[1] = pick(H)[0]; reveal(); } else if (who === 0) { who = 1; show(); } else reveal(); }));
    }
    function reveal() {
      lock = true; const [a, b] = choice; const em = (k) => H.find((h) => h[0] === k)[1];
      root.innerHTML = `<div class="tabletop"><div class="arena"><div><span class="big shake">✊</span></div><div class="vs">VS</div><div><span class="big shake">✊</span></div></div></div>`;
      ctx.setStatus('Rock, paper, scissors…'); ctx.sfx('pop');
      ctx.later(() => {
        const bigs = root.querySelectorAll('.big'); bigs[0].textContent = em(a); bigs[1].textContent = em(b); bigs.forEach((x) => x.classList.remove('shake'));
        let w = -1; if (a !== b) w = beats[a] === b ? 0 : 1; rounds++;
        if (w >= 0) { pts[w]++; ctx.sfx('good'); ctx.setStatus(`${ctx.names[w]} wins the round!`); ctx.mood(isCpu(w) ? 'sad' : 'cheer'); } else { ctx.sfx('draw'); ctx.setStatus('Same! Go again'); }
        ctx.setSub(pts.map((p) => `${p} point${p === 1 ? '' : 's'}`));
        ctx.later(() => { if (pts[0] >= NEED || pts[1] >= NEED) ctx.end({ winner: pts[0] > pts[1] ? 0 : 1 }); else ask(); }, 1500);
      }, 1100);
    }
    ask();
  },
};
