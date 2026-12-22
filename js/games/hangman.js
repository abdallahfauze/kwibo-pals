import { pick, esc } from '../ui.js';
import { ALL } from './words.js';
const LIVES = { starter: 10, easy: 8, medium: 7, hard: 6 };
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const FIG = `<svg class="gallows" viewBox="0 0 120 130" aria-hidden="true">
<path d="M14 120h92M34 120V12h54v16"/>
<g class="part" data-s="1"><circle class="hd" cx="88" cy="40" r="12"/><path d="M84 38v.1M92 38v.1M84 45c2 2 6 2 8 0" stroke-width="3"/></g>
<path class="part" data-s="2" d="M88 52v32"/><path class="part" data-s="3" d="M88 60 74 74"/><path class="part" data-s="4" d="M88 60l14 14"/><path class="part" data-s="5" d="M88 84 76 104"/><path class="part" data-s="6" d="M88 84l12 20"/>
<path class="part" data-s="7" d="M80 36l6 6M86 36l-6 6M90 36l6 6M96 36l-6 6" stroke-width="3"/></svg>`;
export default {
  id: 'hangman', name: 'Hangman', cat: 'word', blurb: 'Guess the secret word', minAge: 6, lv4: true, levels: true, modes: ['cpu', 'two'],
  mount(root, ctx) {
    // 2 players: the other player types the secret word. Roles swap each round.
    const guesser = ctx.cpu ? 0 : ctx.round % 2 === 0 ? 1 : 0;
    const setter = 1 - guesser;
    function start(word, cat, giveFirst) {
      const MAX = LIVES[ctx.level]; let wrong = 0, over = false; const used = new Set();
      root.innerHTML = `<div class="tabletop">${FIG}<div class="hword" id="hw" aria-live="polite"></div><div class="hint" id="hc"></div><div class="keys" id="kb">${LETTERS.map((l) => `<button class="key" data-l="${l}">${l}</button>`).join('')}</div></div>`;
      const wEl = root.querySelector('#hw'), kb = root.querySelector('#kb');
      root.querySelector('#hc').textContent = cat ? `Hint: ${cat}` : '';
      const parts = [...root.querySelectorAll('.part')];
      if (giveFirst) { used.add(word[0]); const k0 = kb.querySelector(`.key[data-l="${word[0]}"]`); k0.disabled = true; k0.classList.add('good'); }
      const draw = () => { wEl.innerHTML = [...word].map((ch) => `<span>${used.has(ch) || over && wrong >= MAX ? ch : '&nbsp;'}</span>`).join(''); const shown = wrong >= MAX ? 7 : Math.floor((wrong * 6) / MAX); parts.forEach((p) => p.classList.toggle('on', +p.dataset.s <= shown)); };
      // the face part is shown from the first wrong guess; gallows is always visible
      ctx.setTurn(guesser); ctx.setStatus(`${ctx.names[guesser]}, guess the word!`); ctx.mood('happy'); draw();
      kb.addEventListener('click', (e) => {
        const k = e.target.closest('.key'); if (!k || over || k.disabled) return;
        const l = k.dataset.l; used.add(l); k.disabled = true;
        if (word.includes(l)) { k.classList.add('good'); ctx.sfx('good'); ctx.mood('cheer'); } else { wrong++; k.classList.add('bad'); ctx.sfx('bad'); ctx.mood('sad'); }
        ctx.setSub(guesser === 0 ? [`${MAX - wrong} lives`, ''] : ['', `${MAX - wrong} lives`]);
        const solved = [...word].every((ch) => used.has(ch));
        if (solved) { over = true; draw(); ctx.later(() => ctx.end({ winner: guesser, text: `${ctx.names[guesser]} got it: ${word}` }), 800); }
        else if (wrong >= MAX) { over = true; draw(); kb.querySelectorAll('.key').forEach((x) => (x.disabled = true)); ctx.later(() => ctx.end({ winner: setter, text: `The word was ${word}` }), 1100); }
        else draw();
      });
      ctx.setSub(guesser === 0 ? [`${MAX} lives`, ''] : ['', `${MAX} lives`]);
    }
    if (ctx.cpu) { const lim = { starter: [3, 4], easy: [3, 5], medium: [4, 7], hard: [6, 12] }[ctx.level]; const x = pick(ALL.filter((y) => y.w.length >= lim[0] && y.w.length <= lim[1])); start(x.w, x.cat, ctx.level === 'starter' || ctx.level === 'easy'); return; }
    ctx.setTurn(setter); ctx.setStatus(`${ctx.names[setter]}, type a secret word`); ctx.mood('think');
    root.innerHTML = `<div class="secret card"><h3>${esc(ctx.names[guesser])}, look away!</h3><p>${esc(ctx.names[setter])}, type a secret word (3 to 12 letters).</p><input class="field" id="sw" type="password" maxlength="12" autocomplete="off" autocapitalize="characters" aria-label="Secret word"><p class="err" id="se"></p><button class="btn big" id="go">Hide it and start</button></div>`;
    const inp = root.querySelector('#sw'), er = root.querySelector('#se');
    const go = () => { const w = inp.value.trim().toUpperCase(); if (!/^[A-Z]{3,12}$/.test(w)) { er.textContent = 'Use 3 to 12 letters (A to Z), no spaces.'; return; } start(w, ''); };
    root.querySelector('#go').addEventListener('click', go); inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
  },
};
