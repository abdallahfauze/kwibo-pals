import { COLORS, NUM } from './pictures.js';
export { COLORS, NUM };
export const ink = (hex) => { const n = parseInt(hex.slice(1), 16), l = ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000; return l > 150 ? '#1F2937' : '#fff'; };
export function swatches(list, numbered) {
  return `<div class="palette" role="group" aria-label="Colours">${list.map(([nm, hex, k], i) => `<button class="sw" data-i="${i}" data-n="${k || i + 1}" data-hex="${hex}" aria-label="${nm}${numbered ? ' (number ' + (k || i + 1) + ')' : ''}" aria-pressed="false" style="background:${hex};color:${ink(hex)}">${numbered ? (k || i + 1) : ''}</button>`).join('')}</div>`;
}
export function download(canvas, name) {
  canvas.toBlob((b) => { if (!b) return; const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }, 'image/png');
}
export function svgToPng(svg, name) {
  const clone = svg.cloneNode(true); clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); clone.setAttribute('width', 800); clone.setAttribute('height', 800);
  clone.querySelectorAll('.nlab').forEach((t) => t.remove());
  const img = new Image();
  img.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 800; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 800, 800); x.drawImage(img, 0, 0, 800, 800); download(c, name); };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(clone));
}
