// "My pictures": colouring pages the family adds on their own device (kept in this browser only, never uploaded).
import { COLORS, swatches, download } from './artui.js';
const DB = 'playpals-mypics', ST = 'pics';
const open = () => new Promise((res, rej) => { if (!window.indexedDB) return rej(new Error('no indexedDB')); const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(ST, { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const tx = async (mode, fn) => { const db = await open(); return new Promise((res, rej) => { const t = db.transaction(ST, mode), s = t.objectStore(ST); const out = fn(s); t.oncomplete = () => { db.close(); res(out && out.result !== undefined ? out.result : undefined); }; t.onerror = () => rej(t.error); }); };
export const listPics = async () => (await tx('readonly', (s) => s.getAll())) || [];
export const addPic = (rec) => tx('readwrite', (s) => s.put(rec));
export const delPic = (id) => tx('readwrite', (s) => s.delete(id));

// Shrink a picked image to at most 1000 px on its long side, on a white page, as PNG.
export async function prepare(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Could not read ' + file.name)); i.src = url; });
    const sc = Math.min(1, 1000 / Math.max(img.naturalWidth, img.naturalHeight)), w = Math.max(1, Math.round(img.naturalWidth * sc)), h = Math.max(1, Math.round(img.naturalHeight * sc));
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(img, 0, 0, w, h);
    const blob = await new Promise((res) => c.toBlob(res, 'image/png'));
    return { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: file.name.replace(/\.[^.]+$/, '').slice(0, 30) || 'My picture', blob, w, h, added: Date.now() };
  } finally { URL.revokeObjectURL(url); }
}

const hexRgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
// Scanline flood fill with a tolerance so soft (anti-aliased) edges are covered. Lines (dark pixels) are never filled.
export function floodFill(c, sx, sy, rgb, tol = 170) {
  const g = c.getContext('2d'), w = c.width, h = c.height, img = g.getImageData(0, 0, w, h), d = img.data, i0 = (sy * w + sx) * 4;
  const r0 = d[i0], g0 = d[i0 + 1], b0 = d[i0 + 2];
  if (0.299 * r0 + 0.587 * g0 + 0.114 * b0 < 90) return false;
  if (Math.abs(r0 - rgb[0]) + Math.abs(g0 - rgb[1]) + Math.abs(b0 - rgb[2]) < 8) return false;
  const seen = new Uint8Array(w * h), ok = (p) => { const i = p * 4; return !seen[p] && Math.abs(d[i] - r0) + Math.abs(d[i + 1] - g0) + Math.abs(d[i + 2] - b0) <= tol; };
  const stack = [sx, sy];
  while (stack.length) {
    const y = stack.pop(), x0 = stack.pop(); let x = x0;
    while (x >= 0 && ok(y * w + x)) x--; x++;
    let up = false, dn = false;
    while (x < w && ok(y * w + x)) {
      const p = y * w + x, i = p * 4; seen[p] = 1; d[i] = rgb[0]; d[i + 1] = rgb[1]; d[i + 2] = rgb[2]; d[i + 3] = 255;
      if (y > 0) { const o = ok(p - w); if (o && !up) { stack.push(x, y - 1); up = true; } else if (!o) up = false; }
      if (y < h - 1) { const o = ok(p + w); if (o && !dn) { stack.push(x, y + 1); dn = true; } else if (!o) dn = false; }
      x++;
    }
  }
  g.putImageData(img, 0, 0); return true;
}

let pdfReady = null;
function loadPdfJs() {
  if (!pdfReady) pdfReady = new Promise((res, rej) => {
    if (window.pdfjsLib) return res(window.pdfjsLib);
    const s = document.createElement('script'); s.src = 'vendor/pdfjs/pdf.min.js';
    s.onload = () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdfjs/pdf.worker.min.js'; res(window.pdfjsLib); };
    s.onerror = () => { pdfReady = null; rej(new Error('pdf')); }; document.head.appendChild(s);
  });
  return pdfReady;
}
export const isPdf = (f) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name || '');
// One PDF (for example "50 free printable pages") becomes one picture per page.
export async function preparePdf(file, onPage, max = 80) {
  const lib = await loadPdfJs(), doc = await lib.getDocument({ data: await file.arrayBuffer() }).promise, out = [], base = (file.name || 'pages').replace(/\.[^.]+$/, '').slice(0, 24);
  for (let i = 1; i <= Math.min(doc.numPages, max); i++) {
    if (onPage) onPage(i, Math.min(doc.numPages, max));
    const page = await doc.getPage(i), v0 = page.getViewport({ scale: 1 }), vp = page.getViewport({ scale: 1000 / Math.max(v0.width, v0.height) });
    const c = document.createElement('canvas'); c.width = Math.round(vp.width); c.height = Math.round(vp.height); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    await page.render({ canvasContext: x, viewport: vp }).promise;
    const blob = await new Promise((res) => c.toBlob(res, 'image/png'));
    out.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6) + i, name: `${base} ${i}`, blob, w: c.width, h: c.height, added: Date.now() + i });
  }
  return out;
}

export async function editRaster(root, ctx, rec, back) {
  const url = URL.createObjectURL(rec.blob);
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
  const W = img.naturalWidth, H = img.naturalHeight;
  root.innerHTML = `<div class="art"><div class="paper" style="aspect-ratio:${W}/${H};width:min(100%,640px,calc((100dvh - 360px) * ${W / H}))"><canvas id="rc" width="${W}" height="${H}" aria-label="${rec.name}"></canvas></div>${swatches(COLORS, false)}
    <div class="row"><button class="pill" id="un">Undo</button><button class="pill" id="rs">Start over</button><button class="pill" id="sv">Save picture</button><button class="pill" id="ot">My pictures</button><button class="pill" id="rm">Remove this picture</button></div></div>`;
  const c = root.querySelector('#rc'), g = c.getContext('2d'); g.drawImage(img, 0, 0); URL.revokeObjectURL(url);
  const snaps = []; let color = COLORS[0][1], sure = false;
  const sw = [...root.querySelectorAll('.sw')]; const pick = (i) => { color = sw[i].dataset.hex; sw.forEach((s, k) => s.setAttribute('aria-pressed', String(k === i))); };
  sw.forEach((b, i) => b.addEventListener('click', () => { pick(i); ctx.sfx('tap'); })); pick(0);
  c.addEventListener('pointerdown', (e) => {
    const r = c.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) * W / r.width), y = Math.floor((e.clientY - r.top) * H / r.height);
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const before = g.getImageData(0, 0, W, H);
    if (floodFill(c, x, y, hexRgb(color))) { snaps.push(before); if (snaps.length > 12) snaps.shift(); ctx.sfx('pop'); } else ctx.sfx('bad');
  });
  root.querySelector('#un').addEventListener('click', () => { const s = snaps.pop(); if (s) g.putImageData(s, 0, 0); ctx.sfx('tap'); });
  root.querySelector('#rs').addEventListener('click', () => { snaps.length = 0; const u = URL.createObjectURL(rec.blob), i2 = new Image(); i2.onload = () => { g.drawImage(i2, 0, 0); URL.revokeObjectURL(u); }; i2.src = u; ctx.sfx('pop'); });
  root.querySelector('#sv').addEventListener('click', () => { download(c, 'my-colouring.png'); ctx.setStatus('Saved to your downloads!'); ctx.sfx('good'); });
  root.querySelector('#ot').addEventListener('click', () => { ctx.sfx('tap'); back(); });
  const rm = root.querySelector('#rm'); rm.addEventListener('click', async () => { if (!sure) { sure = true; rm.textContent = 'Tap again to remove'; return; } await delPic(rec.id); ctx.sfx('pop'); back(); });
  ctx.setStatus('Pick a colour, then tap inside a shape'); ctx.mood('happy');
}
