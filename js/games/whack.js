import { rand } from '../ui.js';
const SECS = 20;
export default {
  id: 'whack', name: 'Whack-a-Mole', cat: 'quick', blurb: 'Tap the moles on your side', minAge: 4, levels: true, modes: ['cpu', 'two'],
  mount(root, ctx) {
    const pts = [0, 0]; let over = false, left = SECS, started = false;
    const skill = { easy: 0.35, medium: 0.55, hard: 0.78 }[ctx.level];
    const half = (p) => `<div class="half p${p + 1}"><h4><span>${ctx.names[p]}</span><span id="s${p}">0</span></h4><div class="holes" id="h${p}">${Array.from({ length: 6 }, (_, i) => `<button class="hole" data-p="${p}" data-i="${i}" aria-label="Hole ${i + 1}"><span class="mole">🐹</span></button>`).join('')}</div></div>`;
    root.innerHTML = `<div class="tabletop"><div class="timer" aria-hidden="true"><i id="tm"></i></div>${half(1)}${half(0)}</div>`;
    const tm = root.querySelector('#tm');
    const sc = (p) => root.querySelector(`#s${p}`);
    ctx.setStatus('Get ready…'); ctx.mood('think'); ctx.setTurn(null);
    function pop(p) {
      if (over) return; const holes = [...root.querySelectorAll(`#h${p} .hole`)].filter((h) => !h.classList.contains('up'));
      if (!holes.length) return; const h = holes[rand(holes.length)]; h.classList.remove('hit'); h.classList.add('up'); ctx.sfx('pop');
      const life = 750 + rand(450); h._t = ctx.later(() => h.classList.remove('up'), life);
      if (ctx.cpu && p === 1 && Math.random() < skill) ctx.later(() => { if (h.classList.contains('up') && !over) whack(h); }, 280 + rand(life - 350));
    }
    function whack(h) { if (over || !h.classList.contains('up')) return; const p = +h.dataset.p; h.classList.remove('up'); h.classList.add('hit'); pts[p]++; sc(p).textContent = pts[p]; ctx.setSub(pts.map((x) => `${x}`)); if (!(ctx.cpu && p === 1)) ctx.sfx('good'); }
    root.addEventListener('pointerdown', (e) => { const h = e.target.closest('.hole'); if (!h || !started) return; if (ctx.cpu && h.dataset.p === '1') return; whack(h); });
    // 3-2-1 then go
    let c = 3; const cd = setInterval(() => { ctx.setStatus(c > 0 ? `${c}…` : 'GO!'); ctx.sfx('tick'); if (c-- <= 0) { clearInterval(cd); begin(); } }, 650);
    ctx.cleanup(() => clearInterval(cd));
    function begin() {
      started = true; ctx.mood('happy'); ctx.setStatus('Whack the moles!'); const t0 = Date.now();
      const spawn = (p) => { if (over) return; pop(p); ctx.later(() => spawn(p), 450 + rand(500)); };
      spawn(0); spawn(1);
      const iv = setInterval(() => { const f = Math.max(0, 1 - (Date.now() - t0) / (SECS * 1000)); tm.style.transform = `scaleX(${f})`; if (f <= 0) { clearInterval(iv); over = true; root.querySelectorAll('.hole').forEach((h) => h.classList.remove('up')); ctx.later(() => ctx.end({ winner: pts[0] === pts[1] ? -1 : pts[0] > pts[1] ? 0 : 1 }), 600); } }, 100);
      ctx.cleanup(() => clearInterval(iv));
    }
  },
};
