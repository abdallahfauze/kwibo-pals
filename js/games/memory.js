import { shuffle, rand, pick } from '../ui.js';
const FACES = ['🐶','🐱','🐸','🦊','🐼','🐵','🦁','🐙','🐢','🦄','🍎','🍌'];
export default {
  id: 'memory', name: 'Memory Match', cat: 'brain', blurb: 'Find the matching pairs', minAge: 4, lv4: true, levels: true, modes: ['cpu', 'two'],
  mount(root, ctx) {
    const pairs = { starter: 3, easy: 6, medium: 8, hard: 10 }[ctx.level], cols = ctx.level === 'starter' ? 3 : 4;
    const deck = shuffle([...FACES.slice(0, pairs), ...FACES.slice(0, pairs)]);
    const state = deck.map(() => 'down'); // down | up | done
    const known = new Set(); const owner = [];
    let turn = ctx.first, picked = [], busy = false, pts = [0, 0], over = false;
    const recall = { starter: 0.2, easy: 0.35, medium: 0.7, hard: 0.95 }[ctx.level];
    root.innerHTML = `<div class="mem" style="grid-template-columns:repeat(${cols},1fr)">${deck.map((f, i) => `<button class="card3d" data-i="${i}" aria-label="Card ${i + 1}"><div><span class="back">?</span><span class="face">${f}</span></div></button>`).join('')}</div>`;
    const els = [...root.querySelectorAll('.card3d')];
    const isCpu = (p) => ctx.cpu && p === 1;
    function turnUI() { ctx.setTurn(turn); ctx.setSub(pts.map((p) => `${p} pair${p === 1 ? '' : 's'}`)); ctx.setStatus(isCpu(turn) ? 'Robo is looking…' : `${ctx.names[turn]}: flip two cards`); ctx.mood(isCpu(turn) ? 'think' : 'happy'); }
    function flip(i) {
      if (busy || over || state[i] !== 'down') return;
      state[i] = 'up'; els[i].classList.add('up'); ctx.sfx('flip'); picked.push(i); known.add(i);
      if (picked.length < 2) { if (isCpu(turn)) ctx.later(cpuPick, 650); return; }
      busy = true;
      const [a, b] = picked; picked = [];
      ctx.later(() => {
        if (deck[a] === deck[b]) {
          state[a] = state[b] = 'done'; [a, b].forEach((k) => { els[k].classList.add('done', turn ? 'mine2' : 'mine1'); known.delete(k); }); pts[turn]++; ctx.sfx('good'); ctx.mood('cheer');
          if (pts[0] + pts[1] === pairs) { over = true; ctx.setSub(pts.map((p) => `${p} pairs`)); ctx.later(() => ctx.end({ winner: pts[0] === pts[1] ? -1 : pts[0] > pts[1] ? 0 : 1 }), 700); return; }
          busy = false; turnUI(); if (isCpu(turn)) ctx.later(cpuPick, 600);
        } else {
          state[a] = state[b] = 'down'; els[a].classList.remove('up'); els[b].classList.remove('up'); ctx.sfx('bad');
          turn = 1 - turn; busy = false; turnUI(); if (isCpu(turn)) ctx.later(cpuPick, 700);
        }
      }, 850);
    }
    function cpuPick() {
      if (over || busy) return;
      const downs = state.map((s, i) => (s === 'down' ? i : -1)).filter((i) => i >= 0);
      if (picked.length === 0) {
        // use memory: a known pair?
        for (const i of known) for (const j of known) if (i < j && state[i] === 'down' && state[j] === 'down' && deck[i] === deck[j] && Math.random() < recall) { flip(i); return; }
        const unknown = downs.filter((i) => !known.has(i)); flip(pick(unknown.length ? unknown : downs));
      } else {
        const first = picked[0];
        const mate = [...known].find((j) => j !== first && state[j] === 'down' && deck[j] === deck[first]);
        if (mate !== undefined && Math.random() < recall) { flip(mate); return; }
        const rest = downs.filter((i) => i !== first && !known.has(i)); flip(pick(rest.length ? rest : downs.filter((i) => i !== first)));
      }
    }
    els.forEach((el) => el.addEventListener('click', () => { if (!isCpu(turn)) flip(+el.dataset.i); }));
    turnUI(); if (isCpu(turn)) ctx.later(cpuPick, 800);
  },
};
