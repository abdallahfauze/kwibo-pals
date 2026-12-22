import { COLORS, swatches, download } from './artui.js';
const SIZES = [['Thin', 0.008], ['Medium', 0.02], ['Fat', 0.045]];
export default {
  id: 'draw', name: 'Free Draw', cat: 'art', minAge: 4, solo: true, blurb: 'A blank page to draw on',
  mount(root, ctx) {
    root.innerHTML = `<div class="art"><div class="paper"><canvas id="cv" aria-label="Drawing area"></canvas></div>
      ${swatches(COLORS.slice(0, 11), false)}
      <div class="row"><button class="pill" id="sz0" aria-pressed="false">Thin</button><button class="pill" id="sz1" aria-pressed="true">Medium</button><button class="pill" id="sz2" aria-pressed="false">Fat</button><button class="pill" id="rb" aria-pressed="false">Rainbow</button><button class="pill" id="er" aria-pressed="false">Eraser</button></div>
      <div class="row"><button class="pill" id="un">Undo</button><button class="pill" id="cl">Clear</button><button class="pill" id="sv">Save picture</button></div></div>`;
    const cv = root.querySelector('#cv'), paper = root.querySelector('.paper'), g = cv.getContext('2d');
    let strokes = [], cur = null, color = COLORS[4][1], size = 1, rainbow = false, eraser = false, W = 0;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    function fit() { const w = paper.clientWidth; if (!w) return; W = w; cv.width = Math.round(w * dpr); cv.height = Math.round(w * dpr); redraw(); }
    const col = (s, i) => (s.rb ? `hsl(${(i * 9) % 360} 90% 55%)` : s.c);
    function seg(s, i) { const p = s.p; if (!p.length) return; g.strokeStyle = col(s, i); g.fillStyle = col(s, i); g.lineWidth = s.w * W * dpr; g.lineCap = g.lineJoin = 'round'; g.beginPath(); const a = p[Math.max(0, i - 1)], b = p[i]; if (i === 0) { g.arc(b[0] * W * dpr, b[1] * W * dpr, g.lineWidth / 2, 0, 7); g.fill(); return; } g.moveTo(a[0] * W * dpr, a[1] * W * dpr); g.lineTo(b[0] * W * dpr, b[1] * W * dpr); g.stroke(); }
    function redraw() { g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); strokes.forEach((s) => s.p.forEach((_, i) => seg(s, i))); }
    const pos = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
    cv.addEventListener('pointerdown', (e) => { e.preventDefault(); cv.setPointerCapture(e.pointerId); cur = { c: eraser ? '#ffffff' : color, w: SIZES[size][1] * (eraser ? 1.6 : 1), rb: rainbow && !eraser, p: [pos(e)] }; strokes.push(cur); seg(cur, 0); ctx.sfx('tick'); });
    cv.addEventListener('pointermove', (e) => { if (!cur) return; const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; (evs.length ? evs : [e]).forEach((ev) => { cur.p.push(pos(ev)); seg(cur, cur.p.length - 1); }); });
    const up = () => { cur = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    const sw = [...root.querySelectorAll('.sw')];
    const pickSw = (b) => { sw.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); color = b.dataset.hex; eraser = false; root.querySelector('#er').setAttribute('aria-pressed', 'false'); ctx.sfx('tap'); };
    sw.forEach((b) => b.addEventListener('click', () => pickSw(b))); sw[4].setAttribute('aria-pressed', 'true');
    [0, 1, 2].forEach((i) => root.querySelector('#sz' + i).addEventListener('click', () => { size = i; [0, 1, 2].forEach((k) => root.querySelector('#sz' + k).setAttribute('aria-pressed', String(k === i))); ctx.sfx('tap'); }));
    const rb = root.querySelector('#rb'), er = root.querySelector('#er');
    rb.addEventListener('click', () => { rainbow = !rainbow; eraser = false; rb.setAttribute('aria-pressed', String(rainbow)); er.setAttribute('aria-pressed', 'false'); ctx.sfx('pop'); });
    er.addEventListener('click', () => { eraser = !eraser; er.setAttribute('aria-pressed', String(eraser)); ctx.sfx('tap'); });
    root.querySelector('#un').addEventListener('click', () => { strokes.pop(); redraw(); ctx.sfx('tap'); });
    root.querySelector('#cl').addEventListener('click', () => { strokes = []; redraw(); ctx.sfx('pop'); ctx.setStatus('Fresh page! What will you draw?'); });
    root.querySelector('#sv').addEventListener('click', () => { download(cv, 'play-pals-drawing.png'); ctx.setStatus('Saved to your downloads!'); ctx.sfx('good'); });
    const ro = new ResizeObserver(fit); ro.observe(paper); ctx.cleanup(() => ro.disconnect());
    ctx.setStatus('Pick a colour and draw!'); ctx.mood('happy'); fit();
  },
};
