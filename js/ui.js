// Small shared helpers: storage, random, icons, mascot, sound, confetti.
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const rand = (n) => Math.floor(Math.random() * n);
export const pick = (a) => a[rand(a.length)];
export const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export const store = {
  get(k, d) { try { const v = localStorage.getItem('playpals.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) {
    try { localStorage.setItem('playpals.' + k, JSON.stringify(v)); } catch (e) { /* private mode */ }
    // Lets the optional family sync notice a change. Nothing listens unless cloud sync is on.
    try { window.dispatchEvent(new CustomEvent('playpals:store', { detail: { key: k } })); } catch (e) { /* ignore */ }
  },
};

/* ---------- marks ---------- */
export function mark(kind) {
  return kind === 'x'
    ? '<svg class="mk" viewBox="0 0 40 40" aria-hidden="true"><path pathLength="1" d="M9 9L31 31M31 9L9 31"/></svg>'
    : '<svg class="mk" viewBox="0 0 40 40" aria-hidden="true"><circle pathLength="1" cx="20" cy="20" r="12"/></svg>';
}

/* ---------- icons (36x36, stroke only) ---------- */
const T = (t, s = 22) => `<text x="18" y="${s > 20 ? 27 : 25}" text-anchor="middle" font-size="${s}">${t}</text>`;
export const ICONS = {
  board: '<path d="M13 5v26M23 5v26M5 13h26M5 23h26"/>',
  word: '<path d="M4 27 11 8l7 19M6.5 21h9M24 12v15M24 17c0-3 7-3 7 1v9"/>',
  brain: '<path d="M18 5l3.6 8.2 8.9.8-6.7 5.9 2 8.7L18 24l-7.8 4.6 2-8.7-6.7-5.9 8.9-.8z"/>',
  quick: '<path d="M20 4 8 21h9l-2 11 13-18h-9z"/>',
  tictactoe: '<path d="M13 5v26M23 5v26M5 13h26M5 23h26"/><path d="M7.5 7.5l3 3m0-3-3 3" stroke-width="2"/>',
  connect4: '<circle cx="11" cy="11" r="5"/><circle cx="25" cy="11" r="5"/><circle cx="11" cy="25" r="5"/><circle cx="25" cy="25" r="5"/>',
  dots: '<path d="M7 7h22M7 7v22M29 7v14"/><circle cx="7" cy="7" r="2.6" fill="currentColor"/><circle cx="18" cy="7" r="2.6" fill="currentColor"/><circle cx="29" cy="7" r="2.6" fill="currentColor"/><circle cx="7" cy="18" r="2.6" fill="currentColor"/><circle cx="29" cy="18" r="2.6" fill="currentColor"/><circle cx="7" cy="29" r="2.6" fill="currentColor"/><circle cx="29" cy="29" r="2.6" fill="currentColor"/>',
  hangman: '<path d="M6 31h24M12 31V5h13v5"/><circle cx="25" cy="14" r="4"/><path d="M25 18v7"/>',
  scramble: '<rect x="3" y="9" width="13" height="16" rx="3"/><rect x="20" y="11" width="13" height="16" rx="3" transform="rotate(8 26 19)"/><path d="M8 20l2-6 2 6M9 18h2"/>',
  memory: '<rect x="4" y="9" width="14" height="19" rx="3"/><rect x="18" y="7" width="14" height="19" rx="3"/><path d="M25 12v9"/>',
  mathduel: '<path d="M6 11h10M11 6v10M20 22l9 9M29 22l-9 9"/>',
  art: '<path d="M18 4C10 4 5 10 5 17c0 8 8 14 12 14 3 0 3-3 2-5s0-4 3-4h4c4 0 6-3 6-6 0-7-6-12-14-12z"/><circle cx="12" cy="15" r="2"/><circle cx="17" cy="9.500" r="2"/><circle cx="24" cy="12" r="2"/>',
  puzzle: '<path d="M6 9h7a3.500 3.500 0 017 0h8v8a3.500 3.500 0 010 7v7H6z"/>',
  draw: '<path d="M6 30l2-8L24 6l6 6L14 28zM20 10l6 6"/>',
  paint: '<path d="M7 29c4 0 6-2 6-5 0-2 3-4 5-6l9-9a3 3 0 00-4-4l-9 9c-2 2-3 3-3 5 0 3-2 7-4 7z"/>',
  bynumber: T('123', 15),
  slide: '<rect x="5" y="5" width="11" height="11" rx="2.500"/><rect x="20" y="5" width="11" height="11" rx="2.500"/><rect x="5" y="20" width="11" height="11" rx="2.500"/>',
  jigsaw: '<path d="M6 9h7a3.500 3.500 0 017 0h8v8a3.500 3.500 0 010 7v7H6z"/>',
  sudoku: '<rect x="5" y="5" width="26" height="26" rx="3"/><path d="M18 5v26M5 18h26"/><circle cx="11.500" cy="11.500" r="1.800" fill="currentColor"/><circle cx="24.500" cy="24.500" r="1.800" fill="currentColor"/>',
  maze: '<path d="M5 5h26v26H5zM5 13h14M13 21h18M13 21v-4M23 13v4M23 27v-6"/>',
  wordsearch: '<circle cx="15" cy="15" r="9"/><path d="M22 22l9 9M10 15h10"/>',
  rps: T('✊✌️', 17),
  whack: T('🐹', 26),
  taprace: T('🏁', 26),
};
export const icon = (n) => `<svg class="ic" viewBox="0 0 36 36" aria-hidden="true">${ICONS[n] || ''}</svg>`;
export const iconSm = (n) => `<svg viewBox="0 0 36 36" aria-hidden="true">${ICONS[n] || ''}</svg>`;

/* ---------- mascot ---------- */
const FACES = {
  happy: ['<circle class="e" cx="17" cy="21" r="5.5"/><circle class="e" cx="31" cy="21" r="5.5"/><circle class="p" cx="18" cy="22" r="2.6"/><circle class="p" cx="30" cy="22" r="2.6"/>', '<path class="m" d="M17 31c3 4 11 4 14 0"/>'],
  cheer: ['<path class="m" d="M12 22c1.5-4 6-4 8 0M28 22c2-4 6.500-4 8 0"/>', '<path class="p" d="M16 29h16c0 6-4 9-8 9s-8-3-8-9z"/>'],
  sad: ['<circle class="e" cx="17" cy="22" r="5.5"/><circle class="e" cx="31" cy="22" r="5.5"/><circle class="p" cx="17" cy="24" r="2.6"/><circle class="p" cx="31" cy="24" r="2.6"/>', '<path class="m" d="M18 36c3-4 9-4 12 0"/>'],
  think: ['<circle class="e" cx="17" cy="21" r="5.5"/><circle class="e" cx="31" cy="21" r="5.5"/><circle class="p" cx="19.500" cy="20" r="2.6"/><circle class="p" cx="33" cy="20" r="2.6"/>', '<path class="m" d="M19 33h10"/>'],
};
export function mascot(mood = 'happy', cls = '') {
  const f = FACES[mood] || FACES.happy;
  return `<svg class="mas ${cls}" viewBox="0 0 48 48" aria-hidden="true"><path class="b" d="M24 4c11 0 19 8 19 20 0 11-8 20-19 20S5 35 5 24C5 12 13 4 24 4z"/><circle class="bl" cx="11" cy="30" r="3.200"/><circle class="bl" cx="37" cy="30" r="3.200"/>${f[0]}${f[1]}</svg>`;
}

/* ---------- sound ---------- */
let ac = null;
export const sound = { muted: store.get('muted', false) };
function tone(f, d, type = 'sine', vol = 0.13, when = 0, to = 0) {
  if (!ac) return;
  const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + 0.02);
}
export function sfx(n) {
  if (sound.muted) return;
  try { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { return; }
  switch (n) {
    case 'tap': tone(520, 0.08, 'triangle'); break;
    case 'p1': tone(660, 0.12, 'triangle'); break;
    case 'p2': tone(440, 0.12, 'triangle'); break;
    case 'good': tone(660, 0.1, 'sine'); tone(880, 0.14, 'sine', 0.13, 0.09); break;
    case 'bad': tone(220, 0.22, 'sawtooth', 0.07, 0, 150); break;
    case 'pop': tone(300, 0.1, 'sine', 0.18, 0, 700); break;
    case 'flip': tone(420, 0.06, 'square', 0.04); break;
    case 'win': [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.2, 'triangle', 0.14, i * 0.11)); break;
    case 'lose': [392, 330, 262].forEach((f, i) => tone(f, 0.26, 'sine', 0.12, i * 0.16)); break;
    case 'draw': tone(440, 0.15, 'sine'); tone(440, 0.2, 'sine', 0.12, 0.18); break;
    case 'tick': tone(900, 0.04, 'square', 0.03); break;
  }
}

/* ---------- confetti ---------- */
let raf = 0;
export function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.getElementById('fx'); if (!c) return;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  c.width = innerWidth * dpr; c.height = innerHeight * dpr;
  const x = c.getContext('2d'); x.scale(dpr, dpr);
  const cs = getComputedStyle(document.documentElement);
  const cols = ['--p1', '--p2', '--cat-board', '--cat-word', '--cat-brain', '--cat-quick'].map((v) => cs.getPropertyValue(v).trim() || '#fff');
  const ps = Array.from({ length: 120 }, () => ({ x: innerWidth / 2 + (Math.random() - 0.5) * 80, y: innerHeight * 0.4, vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 14 - 4, r: 4 + Math.random() * 6, c: pick(cols), a: Math.random() * 6, va: (Math.random() - 0.5) * 0.4 }));
  let t0 = performance.now(); cancelAnimationFrame(raf);
  (function step(t) {
    const age = t - t0; x.clearRect(0, 0, innerWidth, innerHeight);
    ps.forEach((p) => { p.vy += 0.38; p.x += p.vx; p.y += p.vy; p.a += p.va; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.globalAlpha = Math.max(0, 1 - age / 2200); x.fillStyle = p.c; x.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); x.restore(); });
    if (age < 2200) raf = requestAnimationFrame(step); else x.clearRect(0, 0, innerWidth, innerHeight);
  })(t0);
}

/* ---------- ages and levels ---------- */
export const LEVELS = ['starter', 'easy', 'medium', 'hard'];
export const LEVEL_NAMES = { starter: 'Starter', easy: 'Easy', medium: 'Medium', hard: 'Hard' };
export const levelForAge = (a) => (a <= 5 ? 'starter' : a <= 7 ? 'easy' : a <= 9 ? 'medium' : 'hard');
