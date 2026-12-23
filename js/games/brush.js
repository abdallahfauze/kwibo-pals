// Free colouring editor: pick a tool (pencil, brush, marker, crayon, spray, eraser), a size and a colour,
// then colour by hand. The black outlines sit on top of the paint so they never get covered.
import { COLORS, swatches, download } from './artui.js';
const TOOLS = [['pencil', 'Pencil', '✏️'], ['brush', 'Brush', '🖌️'], ['marker', 'Marker', '🖍️'], ['crayon', 'Crayon', '🟧'], ['spray', 'Spray', '💨'], ['eraser', 'Eraser', '🧽']];
const SIZES = [['Thin', 0.006], ['Medium', 0.016], ['Fat', 0.036]];
const rnd = Math.random;

/* opts: { lines: image URL of the outlines, w, h, name, file, back, backLabel, onRemove } */
export function paintEditor(root, ctx, o) {
  const { w: W, h: H } = o;
  root.innerHTML = `<div class="art big"><div class="paper" style="aspect-ratio:${W}/${H};width:min(calc(100% + 20px),760px,calc((100dvh - 170px) * ${W / H}))"><canvas id="pc" width="${W}" height="${H}" aria-label="Colouring area: ${o.name || 'picture'}"></canvas><img class="lines" alt="" src="${o.lines}" draggable="false"></div>
    <div class="row artbar"><button class="pill" id="tb" aria-expanded="false" aria-controls="tp"><span id="tbi" aria-hidden="true">🖌️</span> Tools <i class="dot" id="tbd"></i></button><button class="pill" id="un">Undo</button></div>
    <div class="toolpop" id="tp" hidden><div class="tpback"></div><div class="tpcard" role="dialog" aria-label="Colouring tools">
      <div class="row tools" role="group" aria-label="Tools">${TOOLS.map(([k, n, e]) => `<button class="pill tool" data-t="${k}" aria-pressed="false"><span aria-hidden="true">${e}</span> ${n}</button>`).join('')}</div>
      <div class="row" role="group" aria-label="Brush size">${SIZES.map(([n], i) => `<button class="pill sz" data-s="${i}" aria-pressed="false">${n}</button>`).join('')}</div>
      ${swatches(COLORS, false)}
      <div class="row"><label class="pill mycol">🎨 My colour <input type="color" id="cc" value="#ff5a36" aria-label="Choose any colour"></label><button class="pill" id="rs">Start over</button></div>
      <div class="row"><button class="pill" id="sv">Save picture</button><button class="pill" id="ot">${o.backLabel || 'More pictures'}</button>${o.onRemove ? '<button class="pill" id="rm">Remove this picture</button>' : ''}</div>
      <button class="btn ghost" id="tx">Close</button></div></div></div>`;
  const c = root.querySelector('#pc'), g = c.getContext('2d'), line = root.querySelector('.lines');
  let tool = 'brush', size = 1, color = COLORS[4][1], snaps = [], cur = null, sure = false;
  const sw = [...root.querySelectorAll('.sw')], tl = [...root.querySelectorAll('.tool')], sz = [...root.querySelectorAll('.sz')], cc = root.querySelector('#cc');
  const pop = root.querySelector('#tp'), tb = root.querySelector('#tb');
  const openPop = (v) => { pop.hidden = !v; tb.setAttribute('aria-expanded', String(v)); };
  tb.addEventListener('click', () => { ctx.sfx('tap'); openPop(pop.hidden); });
  root.querySelector('#tx').addEventListener('click', () => openPop(false)); root.querySelector('.tpback').addEventListener('click', () => openPop(false));
  const mark = () => { root.querySelector('#tbi').textContent = TOOLS.find((t) => t[0] === tool)[2]; root.querySelector('#tbd').style.background = color; tl.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.t === tool))); sz.forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.s === size))); };
  const pickColor = (hex, i) => { color = hex; sw.forEach((s, k) => s.setAttribute('aria-pressed', String(k === i))); if (tool === 'eraser') tool = 'brush'; mark(); };
  sw.forEach((b, i) => b.addEventListener('click', () => { pickColor(b.dataset.hex, i); ctx.sfx('tap'); openPop(false); }));
  cc.addEventListener('input', () => pickColor(cc.value, -1)); cc.addEventListener('change', () => openPop(false));
  tl.forEach((b) => b.addEventListener('click', () => { tool = b.dataset.t; mark(); ctx.sfx('tap'); ctx.setStatus(msg()); openPop(false); }));
  sz.forEach((b) => b.addEventListener('click', () => { size = +b.dataset.s; mark(); ctx.sfx('tap'); openPop(false); }));
  pickColor(color, 4); mark();
  const msg = () => ({ pencil: 'Pencil: thin and neat', brush: 'Brush: smooth and soft', marker: 'Marker: see-through colour', crayon: 'Crayon: chunky and scribbly', spray: 'Spray: tiny dots of colour', eraser: 'Eraser: rub colour away' }[tool]);
  const px = () => W * SIZES[size][1]; // brush width in canvas pixels
  const pos = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  function stroke(a, b, first) {
    const s = px();
    g.save(); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = color;
    if (tool === 'eraser') { g.globalCompositeOperation = 'destination-out'; g.lineWidth = s * 1.8; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
    else if (tool === 'pencil') { g.globalAlpha = 0.92; g.lineWidth = Math.max(1.5, s * 0.45); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
    else if (tool === 'brush') { g.lineWidth = s * 1.3; g.shadowColor = color; g.shadowBlur = s * 0.5; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
    else if (tool === 'crayon') {
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(d / 2)), r = s * 0.9; g.globalAlpha = 0.75;
      for (let i = 0; i < n; i++) { const t = i / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; for (let k = 0; k < 5; k++) { const an = rnd() * 6.283, rr = Math.sqrt(rnd()) * r; g.fillRect(x + Math.cos(an) * rr, y + Math.sin(an) * rr, 1.8, 1.8); } }
    } else if (tool === 'spray') {
      const r = s * 2.4; g.globalAlpha = 0.6; for (let k = 0; k < 28; k++) { const an = rnd() * 6.283, rr = Math.sqrt(rnd()) * r; g.beginPath(); g.arc(b[0] + Math.cos(an) * rr, b[1] + Math.sin(an) * rr, 0.9 + rnd() * 0.9, 0, 6.283); g.fill(); }
    } else if (tool === 'marker') { /* drawn as one see-through path, see redrawMarker */ }
    g.restore();
  }
  function redrawMarker() {
    g.putImageData(cur.snap, 0, 0); g.save(); g.globalAlpha = 0.5; g.strokeStyle = color; g.lineWidth = px() * 2; g.lineCap = g.lineJoin = 'round'; g.beginPath();
    cur.p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); if (cur.p.length === 1) g.lineTo(cur.p[0][0] + 0.1, cur.p[0][1]); g.stroke(); g.restore();
  }
  c.addEventListener('pointerdown', (e) => {
    e.preventDefault(); c.setPointerCapture(e.pointerId);
    const snap = g.getImageData(0, 0, W, H); snaps.push(snap); if (snaps.length > 15) snaps.shift();
    const p = pos(e); cur = { snap, p: [p], last: p };
    if (tool === 'marker') redrawMarker(); else stroke(p, [p[0] + 0.01, p[1]], true);
    ctx.sfx('tick');
  });
  c.addEventListener('pointermove', (e) => {
    if (!cur) return; const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    (evs.length ? evs : [e]).forEach((ev) => { const p = pos(ev); cur.p.push(p); if (tool !== 'marker') stroke(cur.last, p); cur.last = p; });
    if (tool === 'marker') redrawMarker();
  });
  const up = () => { cur = null; }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  root.querySelector('#un').addEventListener('click', () => { const s = snaps.pop(); if (s) g.putImageData(s, 0, 0); ctx.sfx('tap'); });
  root.querySelector('#rs').addEventListener('click', () => { snaps.push(g.getImageData(0, 0, W, H)); g.clearRect(0, 0, W, H); ctx.sfx('pop'); ctx.setStatus('Fresh page! Colour it in.'); openPop(false); });
  root.querySelector('#sv').addEventListener('click', () => {
    const out = document.createElement('canvas'); out.width = W; out.height = H; const x = out.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'multiply'; x.drawImage(line, 0, 0, W, H);
    download(out, (o.file || 'my-colouring') + '.png'); ctx.setStatus('Saved to your downloads!'); ctx.sfx('good');
  });
  root.querySelector('#ot').addEventListener('click', () => { ctx.sfx('tap'); o.back(); });
  const rm = root.querySelector('#rm'); if (rm) rm.addEventListener('click', async () => { if (!sure) { sure = true; rm.textContent = 'Tap again to remove'; return; } await o.onRemove(); ctx.sfx('pop'); o.back(); });
  ctx.setStatus(msg()); ctx.mood('happy');
}
