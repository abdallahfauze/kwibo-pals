export default {
  id: 'taprace', name: 'Tap Race', cat: 'quick', blurb: 'Tap fastest to reach the flag', minAge: 4, levels: true, modes: ['cpu', 'two'],
  mount(root, ctx) {
    const GOAL = 40, pts = [0, 0]; let live = false, over = false;
    const gap = { easy: 300, medium: 230, hard: 175 }[ctx.level];
    root.innerHTML = `<div class="tabletop"><div class="track"><div class="lane"><span class="car" id="c1">🏎️</span></div><div class="lane"><span class="car" id="c0">🚙</span></div></div><div class="tapbtns"><button class="btn t2" id="b1" ${ctx.cpu ? 'disabled' : ''}>${ctx.cpu ? 'Robo' : ctx.names[1]}</button><button class="btn t1" id="b0">${ctx.names[0]}</button></div></div>`;
    // lane 1 on top = player 2, lane 0 below = player 1
    const move = (p) => { const lane = root.querySelectorAll('.lane')[p === 1 ? 0 : 1], car = root.querySelector('#c' + p); car.style.left = `calc(8px + ${(pts[p] / GOAL)} * (100% - 100px))`; };
    const tap = (p) => { if (!live || over) return; pts[p]++; move(p); ctx.sfx(p ? 'p2' : 'p1'); ctx.setSub(pts.map((x) => `${x}/${GOAL}`)); if (pts[p] >= GOAL) { over = true; live = false; ctx.later(() => ctx.end({ winner: p }), 500); } };
    root.querySelector('#b0').addEventListener('pointerdown', (e) => { e.preventDefault(); tap(0); });
    root.querySelector('#b1').addEventListener('pointerdown', (e) => { e.preventDefault(); tap(1); });
    ctx.setTurn(null); ctx.setSub(['0/' + GOAL, '0/' + GOAL]); ctx.mood('think');
    let c = 3; const cd = setInterval(() => { ctx.setStatus(c > 0 ? `${c}…` : 'TAP TAP TAP!'); ctx.sfx('tick'); if (c-- <= 0) { clearInterval(cd); live = true; ctx.mood('happy'); if (ctx.cpu) { const iv = setInterval(() => { if (over) return clearInterval(iv); if (Math.random() < 0.85) tap(1); }, gap); ctx.cleanup(() => clearInterval(iv)); } } }, 650);
    ctx.cleanup(() => clearInterval(cd));
  },
};
