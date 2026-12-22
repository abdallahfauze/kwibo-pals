// A big library of ORIGINAL colouring pictures (no licensed characters).
// Built from generators (animals, heroes, fashion, racers, blocks, pixel art) plus hand-built scenes.
// Every region has a colour number 1..8 (Red, Orange, Yellow, Green, Sky blue, Blue, Purple, Pink).
const R = (t, a, n, lab) => (lab ? { t, a, n, lab } : { t, a, n });
const rect = (x, y, w, h, n, rx = 0, lab) => R('rect', `x="${x}" y="${y}" width="${w}" height="${h}"${rx ? ` rx="${rx}"` : ''}`, n, lab);
const circ = (cx, cy, r, n) => R('circle', `cx="${cx}" cy="${cy}" r="${r}"`, n);
const ell = (cx, cy, rx, ry, n, rot = 0, lab) => R('ellipse', `cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"${rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : ''}`, n, lab || (rot ? [cx, cy] : undefined));
const poly = (pts, n, lab) => R('polygon', `points="${pts}"`, n, lab);
const path = (d, n, lab) => R('path', `d="${d}"`, n, lab);
const BG = (n) => rect(0, 0, 200, 200, n, 0, [14, 16]);
const eye = (x, y, r = 6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#222" stroke-width="2"/><circle cx="${x + r * 0.2}" cy="${y + r * 0.1}" r="${r * 0.45}" fill="#222"/>`;
const line = (d, w = 2.4) => `<path d="${d}" fill="none" stroke="#222" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const clean = (a) => a.filter(Boolean);
const lvOf = (regions) => { const k = regions.length; return k <= 5 ? 0 : k <= 8 ? 1 : k <= 11 ? 2 : 3; };
const mk = (id, name, cat, regions, decor = '', lv) => ({ id, name, cat, regions: clean(regions), decor, lv: lv === undefined ? lvOf(clean(regions)) : lv });

/* ---------------- animals (front faces, three levels of detail) ---------------- */
const ACC = ['bow', 'hat', 'crown', 'flower', 'star'];
const ACCN = { bow: 'a bow', hat: 'a party hat', crown: 'a crown', flower: 'a flower', star: 'a star' };
function accessory(a) {
  if (a === 'bow') return { r: [poly('118,38 146,24 146,52', 1), poly('118,38 90,24 90,52', 1), circ(118, 38, 8, 3)], d: '' };
  if (a === 'hat') return { r: [poly('100,6 70,56 130,56', 7), circ(100, 8, 8, 3), rect(66, 54, 68, 9, 3, 4)], d: '' };
  if (a === 'crown') return { r: [path('M70 56 L74 24 L90 42 L100 20 L110 42 L126 24 L130 56Z', 3), circ(100, 40, 5, 1)], d: '' };
  if (a === 'flower') return { r: [circ(130, 40, 9, 3), circ(130, 24, 8, 8), circ(144, 38, 8, 8), circ(130, 54, 8, 8), circ(116, 38, 8, 8)], d: '' };
  return { r: [poly('100,14 106,32 126,32 110,44 116,62 100,50 84,62 90,44 74,32 94,32', 3)], d: '' };
}
const SPECIES = [
  { k: 'pig', name: 'Piglet', head: 8, ear: 'tri', earN: 8, inner: 1, muzzle: 8, nose: 1, cheek: 1, bg: 5 },
  { k: 'bunny', name: 'Bunny', head: 7, ear: 'long', earN: 7, inner: 8, muzzle: 7, nose: 8, cheek: 8, bg: 4 },
  { k: 'bear', name: 'Teddy Bear', head: 2, ear: 'round', earN: 2, inner: 3, muzzle: 3, nose: 1, cheek: 8, bg: 5 },
  { k: 'cat', name: 'Kitten', head: 2, ear: 'tri', earN: 2, inner: 8, muzzle: 3, nose: 8, cheek: 8, bg: 7 },
  { k: 'dog', name: 'Puppy', head: 3, ear: 'floppy', earN: 2, inner: 0, muzzle: 3, nose: 1, cheek: 8, bg: 5 },
  { k: 'elephant', name: 'Elephant', head: 5, ear: 'big', earN: 5, inner: 8, muzzle: 5, nose: 5, cheek: 8, bg: 3, trunk: true },
  { k: 'lion', name: 'Lion Cub', head: 3, ear: 'round', earN: 3, inner: 2, muzzle: 3, nose: 1, cheek: 8, bg: 5, mane: true },
  { k: 'mouse', name: 'Mouse', head: 5, ear: 'big', earN: 5, inner: 8, muzzle: 5, nose: 8, cheek: 8, bg: 3, small: true },
  { k: 'panda', name: 'Panda', head: 5, ear: 'round', earN: 6, inner: 0, muzzle: 5, nose: 6, cheek: 8, bg: 4, patches: true },
  { k: 'fox', name: 'Fox', head: 2, ear: 'tri', earN: 2, inner: 1, muzzle: 3, nose: 1, cheek: 3, bg: 4 },
  { k: 'frog', name: 'Frog', head: 4, ear: 'bump', earN: 4, inner: 0, muzzle: 0, nose: 0, cheek: 8, bg: 5, wide: true },
  { k: 'owl', name: 'Owl', head: 2, ear: 'tri', earN: 2, inner: 0, muzzle: 0, nose: 0, cheek: 0, bg: 6, owl: true },
  { k: 'cow', name: 'Cow', head: 5, ear: 'floppy', earN: 5, inner: 0, muzzle: 8, nose: 1, cheek: 0, bg: 4, horns: true, spots: true },
  { k: 'monkey', name: 'Monkey', head: 2, ear: 'round', earN: 2, inner: 3, muzzle: 3, nose: 1, cheek: 0, bg: 4, mface: true },
  { k: 'koala', name: 'Koala', head: 5, ear: 'big', earN: 5, inner: 8, muzzle: 5, nose: 1, cheek: 8, bg: 4, bignose: true },
  { k: 'sheep', name: 'Lamb', head: 3, ear: 'floppy', earN: 3, inner: 0, muzzle: 3, nose: 8, cheek: 8, bg: 4, wool: true },
];
function animal(sp, d, acc) {
  const r = [BG(sp.bg)], decor = [];
  const ears = [];
  if (sp.mane) r.push(circ(100, 108, 78, 2));
  if (sp.wool) r.push(circ(56, 74, 28, 5), circ(100, 56, 32, 5), circ(144, 74, 28, 5), circ(46, 116, 26, 5), circ(154, 116, 26, 5));
  if (sp.ear === 'tri') ears.push(poly('50,78 58,28 98,56', sp.earN), poly('150,78 142,28 102,56', sp.earN));
  if (sp.ear === 'round') ears.push(circ(56, 62, 22, sp.earN), circ(144, 62, 22, sp.earN));
  if (sp.ear === 'long') ears.push(ell(74, 40, 16, 42, sp.earN, -8), ell(126, 40, 16, 42, sp.earN, 8));
  if (sp.ear === 'floppy') ears.push(ell(50, 98, 18, 40, sp.earN, 20), ell(150, 98, 18, 40, sp.earN, -20));
  if (sp.ear === 'big') ears.push(circ(42, 96, sp.small ? 26 : 34, sp.earN), circ(158, 96, sp.small ? 26 : 34, sp.earN));
  if (sp.ear === 'bump') ears.push(circ(66, 62, 22, sp.earN), circ(134, 62, 22, sp.earN));
  r.push(...ears);
  r.push(circ(100, 108, 56, sp.head));
  if (sp.horns) r.push(poly('68,62 62,36 82,52', 3), poly('132,62 138,36 118,52', 3));
  if (d >= 2 && sp.inner && sp.ear !== 'bump') {
    if (sp.ear === 'tri') r.push(poly('58,70 62,44 84,58', sp.inner), poly('142,70 138,44 116,58', sp.inner));
    else if (sp.ear === 'round') r.push(circ(56, 62, 11, sp.inner), circ(144, 62, 11, sp.inner));
    else if (sp.ear === 'long') r.push(ell(74, 42, 8, 28, sp.inner, -8), ell(126, 42, 8, 28, sp.inner, 8));
    else if (sp.ear === 'big') r.push(circ(42, 96, sp.small ? 15 : 22, sp.inner), circ(158, 96, sp.small ? 15 : 22, sp.inner));
  }
  if (d >= 1) {
    if (sp.owl) r.push(circ(76, 96, 22, 3), circ(124, 96, 22, 3));
    else if (sp.mface) r.push(ell(100, 118, 34, 30, 3), circ(70, 100, 20, 3), circ(130, 100, 20, 3));
    else if (sp.muzzle) r.push(ell(100, 128, 28, 22, sp.muzzle));
    if (sp.patches) r.push(ell(74, 98, 14, 18, 6, 20), ell(126, 98, 14, 18, 6, -20));
    if (sp.spots) r.push(ell(132, 74, 14, 10, 2), ell(70, 76, 10, 8, 2));
    if (sp.cheek && !sp.mface) r.push(circ(58, 124, 8, sp.cheek), circ(142, 124, 8, sp.cheek));
  }
  if (sp.trunk) r.push(path('M88 132 Q100 140 112 132 L116 178 Q100 190 84 178Z', 5));
  if (sp.bignose) r.push(ell(100, 118, 14, 18, sp.nose));
  else if (sp.owl) r.push(poly('92,116 108,116 100,134', 3));
  else if (sp.wide) { /* frog: no nose region */ }
  else if (sp.nose) r.push(ell(100, 120, 11, 8, sp.nose));
  if (d >= 2 && acc) { const a = accessory(acc); r.push(...a.r); }
  // decor: eyes and mouth
  if (sp.owl) decor.push(eye(76, 96, 11), eye(124, 96, 11), line('M100 136v4'));
  else if (sp.bignose) decor.push(eye(76, 96, 6), eye(124, 96, 6), line('M88 144q12 8 24 0'));
  else if (sp.wide) decor.push(eye(66, 60, 9), eye(134, 60, 9), line('M56 128q44 26 88 0', 3));
  else if (sp.mface) decor.push(eye(82, 104, 6), eye(118, 104, 6), line('M86 138q14 9 28 0'));
  else decor.push(eye(78, 98, 6.5), eye(122, 98, 6.5), line(`M86 ${sp.trunk ? 126 : 140}q14 9 28 0`));
  if (sp.k === 'cat' || sp.k === 'fox') decor.push(line('M54 120l-30-6M54 128l-30 8M146 120l30-6M146 128l30 8', 2));
  if (sp.k === 'pig') decor.push('<circle cx="94" cy="121" r="2.2" fill="#222"/><circle cx="106" cy="121" r="2.2" fill="#222"/>');
  return mk(`an-${sp.k}-${d}${acc ? '-' + acc : ''}`, d >= 2 && acc ? `${sp.name} with ${ACCN[acc]}` : sp.name, 'Animals', r, decor.join(''));
}
const ANIMALS = [];
SPECIES.forEach((sp, i) => { ANIMALS.push(animal(sp, 0), animal(sp, 1), animal(sp, 2, ACC[i % ACC.length])); });

/* ---------------- heroes (original characters) ---------------- */
const starPts = (cx, cy, R1, R2) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? R2 : R1; return `${(cx + r * Math.cos(a)).toFixed(0)},${(cy + r * Math.sin(a)).toFixed(0)}`; }).join(' ');
function emblem(type, n) {
  if (type === 'star') return poly(starPts(100, 108, 17, 8), n);
  if (type === 'bolt') return poly('106,86 88,112 99,112 94,134 114,104 102,104', n);
  if (type === 'flame') return path('M100 88 Q116 106 108 120 Q100 130 92 120 Q84 106 100 88Z', n);
  if (type === 'heart') return path('M100 128 L84 112 Q76 100 90 96 Q98 96 100 104 Q102 96 110 96 Q124 100 116 112Z', n);
  if (type === 'shield') return path('M100 88 L118 94 L116 116 Q112 128 100 134 Q88 128 84 116 L82 94Z', n);
  return circ(100, 108, 15, n);
}
function hero(o) {
  const { id, name, d, suit, cape, trim = 3, em, emN = 3, skin = 2, hair = 6, mask = 6, girl } = o;
  const r = [BG(o.bg || 5)];
  if (cape) r.push(poly('64,84 136,84 170,188 30,188', cape));
  if (d >= 2) r.push(rect(78, 128, 19, 54, suit, 8), rect(103, 128, 19, 54, suit, 8), rect(74, 172, 26, 14, trim, 6), rect(100, 172, 26, 14, trim, 6));
  if (girl && d >= 1) r.push(poly('68,128 132,128 146,158 54,158', trim));
  r.push(d >= 2 ? rect(70, 76, 60, 62, suit, 16) : rect(70, 76, 60, d === 0 ? 100 : 76, suit, 18));
  if (d >= 1) r.push(rect(48, 80, 20, 50, suit, 10), rect(132, 80, 20, 50, suit, 10));
  if (d >= 2) r.push(circ(58, 138, 9, skin), circ(142, 138, 9, skin), rect(70, 122, 60, 10, trim, 3));
  r.push(emblem(em, emN));
  if (girl && d >= 2) r.push(ell(138, 64, 12, 24, hair, 20));
  r.push(circ(100, 52, 25, skin));
  if (d >= 2) r.push(path('M74 50 Q74 20 100 20 Q126 20 126 50 Q112 36 100 36 Q88 36 74 50Z', hair));
  if (d >= 1) r.push(rect(75, 43, 50, 14, mask, 7));
  const dec = (d >= 1 ? '<ellipse cx="90" cy="50" rx="5" ry="3" fill="#fff"/><ellipse cx="110" cy="50" rx="5" ry="3" fill="#fff"/>' : eye(90, 50, 4.5) + eye(110, 50, 4.5)) + line('M92 64q8 6 16 0');
  return mk(id, name, 'Heroes', r, dec);
}
const HEROES = [
  hero({ id: 'he-sky', name: 'Sky Guardian', d: 0, suit: 6, cape: 1, em: 'star', emN: 3 }),
  hero({ id: 'he-lightning', name: 'Lightning Kid', d: 0, suit: 3, em: 'bolt', emN: 1, bg: 6 }),
  hero({ id: 'he-flame', name: 'Flame Hero', d: 0, suit: 1, cape: 2, em: 'flame', emN: 3, bg: 7 }),
  hero({ id: 'he-ocean', name: 'Ocean Defender', d: 1, suit: 5, cape: 4, em: 'circle', emN: 3, bg: 6 }),
  hero({ id: 'he-stargirl', name: 'Star Girl', d: 1, suit: 8, cape: 7, em: 'star', emN: 3, girl: true, trim: 7, bg: 3 }),
  hero({ id: 'he-thunder', name: 'Thunder Kid', d: 1, suit: 7, cape: 3, em: 'bolt', emN: 3, bg: 5 }),
  hero({ id: 'he-owl', name: 'Shadow Owl', d: 2, suit: 7, cape: 6, em: 'shield', emN: 3, trim: 3, hair: 6, bg: 3 }),
  hero({ id: 'he-power', name: 'Power Girl', d: 2, suit: 1, cape: 3, em: 'heart', emN: 8, girl: true, trim: 2, hair: 2, skin: 3, bg: 5 }),
  hero({ id: 'he-green', name: 'Green Guardian', d: 2, suit: 4, cape: 2, em: 'star', emN: 3, trim: 2, hair: 2, bg: 5 }),
];

/* ---------------- fashion (original doll-style characters) ---------------- */
function fashion(o) {
  const { id, name, d, dress, dress2 = 8, hair, skin = 3, bow = 1, shoe = 6, bg = 5, hairBack = true } = o;
  const r = [BG(bg)];
  if (hairBack) r.push(ell(100, 80, 44, 58, hair));
  if (d >= 1) r.push(rect(52, 102, 16, 54, skin, 8), rect(132, 102, 16, 54, skin, 8));
  r.push(path('M76 100 Q100 92 124 100 L160 186 Q100 196 40 186Z', dress));
  if (d >= 2) r.push(path('M52 150 Q76 162 100 150 Q124 162 148 150 L160 186 Q100 196 40 186Z', dress2));
  if (d >= 1) r.push(rect(76, 112, 48, 9, dress2, 4));
  if (d >= 2) r.push(ell(84, 192, 14, 6, shoe), ell(116, 192, 14, 6, shoe));
  r.push(circ(100, 62, 28, skin));
  if (d >= 1) r.push(path('M72 60 Q72 30 100 30 Q128 30 128 60 Q112 44 100 44 Q86 44 72 60Z', hair));
  if (d >= 2) r.push(poly('128,40 150,26 150,54', bow), poly('128,40 106,26 106,54', bow), circ(128, 40, 7, 3));
  const dec = eye(88, 62, 5) + eye(112, 62, 5) + line('M91 74q9 7 18 0') + '<circle cx="80" cy="72" r="4" fill="#ff7b9c" opacity=".4"/><circle cx="120" cy="72" r="4" fill="#ff7b9c" opacity=".4"/>' + (d >= 2 ? '<path d="M82 135l3 6 6 1-5 4 1 6-5-3-5 3 1-6-5-4 6-1z" fill="#fff" opacity=".7"/>' : '');
  return mk(id, name, 'Fashion', r, dec);
}
const FASHION = [
  fashion({ id: 'fa-star', name: 'Fashion Star', d: 0, dress: 8, hair: 6, bg: 3 }),
  fashion({ id: 'fa-sunny', name: 'Sunny Day', d: 0, dress: 3, hair: 2, skin: 2, bg: 5 }),
  fashion({ id: 'fa-party', name: 'Party Dress', d: 1, dress: 7, dress2: 3, hair: 1, skin: 2, bg: 8 }),
  fashion({ id: 'fa-dance', name: 'Dance Class', d: 1, dress: 5, dress2: 6, hair: 7, bg: 4 }),
  fashion({ id: 'fa-garden', name: 'Garden Party', d: 2, dress: 4, dress2: 3, hair: 2, bow: 8, bg: 5 }),
  fashion({ id: 'fa-rock', name: 'Rock Star', d: 2, dress: 1, dress2: 6, hair: 8, skin: 2, bow: 3, bg: 7 }),
  fashion({ id: 'fa-snow', name: 'Snow Day', d: 2, dress: 6, dress2: 5, hair: 1, bow: 3, bg: 5 }),
  fashion({ id: 'fa-gown', name: 'Royal Gown', d: 2, dress: 7, dress2: 8, hair: 3, bow: 3, skin: 2, bg: 6 }),
];

/* ---------------- race cars (original designs) ---------------- */
function racer(o) {
  const { id, name, d, body, win, kind, bg = 5, stripe = 3, wheel = 6 } = o;
  const r = [BG(bg), rect(0, 152, 200, 48, 4, 0, [14, 176])];
  const wy = o.big ? 150 : 156, wr = o.big ? 28 : 20;
  r.push(path(body, o.bodyN));
  r.push(path(win, 5));
  r.push(circ(o.w1, wy, wr, wheel), circ(o.w2, wy, wr, wheel));
  if (d >= 1) { r.push(circ(o.w1, wy, wr * 0.42, 3), circ(o.w2, wy, wr * 0.42, 3), path(o.stripeD, stripe), circ(o.light[0], o.light[1], 6, 3)); }
  if (d >= 2) { r.push(path(o.extra, 1)); r.push(circ(o.badge[0], o.badge[1], 11, 3)); }
  const dec = kind === 'race' ? `<text x="${o.badge[0]}" y="${o.badge[1] + 5}" text-anchor="middle" font-size="15" font-weight="800" fill="#222" font-family="Baloo 2,sans-serif">7</text>` : '';
  return mk(id, name, 'Cars', r, dec + '<path d="M0 152H200" stroke="#222" stroke-width="2"/>');
}
const RACERS = [
  racer({ id: 'ra-sport', name: 'Speed Star', d: 0, kind: 'sport', bodyN: 1, body: 'M16 146 L24 124 Q58 100 100 98 Q142 100 166 120 L186 128 L186 148Z', win: 'M70 118 Q92 102 122 106 L140 122 L66 122Z', w1: 58, w2: 146 }),
  racer({ id: 'ra-pickup', name: 'Pickup Hero', d: 0, kind: 'pickup', bodyN: 4, body: 'M14 148 V114 H90 L108 90 H142 L160 114 H186 V148Z', win: 'M96 114 L112 96 H138 L152 114Z', w1: 58, w2: 150, bg: 3 }),
  racer({ id: 'ra-rally', name: 'Rally Racer', d: 1, kind: 'rally', bodyN: 2, body: 'M14 146 L22 118 Q56 96 100 94 Q146 96 170 118 L188 126 L188 148Z', win: 'M68 116 Q90 100 124 104 L142 118 L64 118Z', stripeD: 'M20 134 H186 V140 H20Z', light: [182, 132], w1: 58, w2: 148, stripe: 3 }),
  racer({ id: 'ra-taxi', name: 'City Taxi', d: 1, kind: 'taxi', bodyN: 3, body: 'M16 148 V120 Q16 112 26 112 H60 L80 90 H128 L148 112 H178 Q188 112 188 122 V148Z', win: 'M70 112 L86 96 H124 L140 112Z', stripeD: 'M16 130 H188 V136 H16Z', light: [184, 126], w1: 58, w2: 146, stripe: 6 }),
  racer({ id: 'ra-race7', name: 'Race Car 7', d: 2, kind: 'race', bodyN: 1, body: 'M12 146 L22 122 Q60 106 104 104 Q150 104 168 120 L190 130 L190 148Z', win: 'M84 122 Q100 108 124 110 L134 122Z', stripeD: 'M24 136 H188 V142 H24Z', light: [184, 132], extra: 'M14 120 L14 96 L48 96 L48 104 L30 104 L30 120Z', badge: [106, 134], w1: 56, w2: 150, stripe: 3 }),
  racer({ id: 'ra-monster', name: 'Monster Truck', d: 2, kind: 'monster', big: true, bodyN: 4, body: 'M26 120 V96 H78 L96 72 H132 L150 96 H176 V120Z', win: 'M84 96 L100 78 H128 L142 96Z', stripeD: 'M26 108 H176 V114 H26Z', light: [172, 102], extra: 'M26 96 L26 80 L46 80 L46 96Z', badge: [60, 108], w1: 62, w2: 146, stripe: 2, wheel: 7 }),
  racer({ id: 'ra-buggy', name: 'Dune Buggy', d: 2, kind: 'buggy', bodyN: 2, body: 'M26 146 L34 122 H72 L90 104 H128 L142 122 H176 L184 146Z', win: 'M82 122 L94 108 H124 L132 122Z', stripeD: 'M30 134 H180 V139 H30Z', light: [176, 128], extra: 'M60 104 L60 84 H132 V92 H70 V104Z', badge: [108, 136], w1: 60, w2: 148, stripe: 3 }),
  racer({ id: 'ra-bus', name: 'School Bus', d: 1, kind: 'bus', bodyN: 3, body: 'M12 148 V94 Q12 88 20 88 H176 Q188 88 188 100 V148Z', win: 'M24 98 H172 V122 H24Z', stripeD: 'M12 132 H188 V138 H12Z', light: [182, 142], w1: 52, w2: 146, stripe: 1 }),
];

/* ---------------- toy bricks (generic building blocks) ---------------- */
function bricks(id, name, list, bg = 5) {
  const r = [BG(bg)]; let decor = '';
  list.forEach(([x, y, w, h, n]) => { r.push(rect(x, y, w, h, n, 3)); for (let sx = x + 10; sx < x + w - 4; sx += 20) decor += `<ellipse cx="${sx}" cy="${y - 1}" rx="7" ry="3.2" fill="#fff" fill-opacity=".45" stroke="#222" stroke-opacity=".5" stroke-width="1.4"/>`; });
  return mk(id, name, 'Blocks', r, decor);
}
const BLOCKS = [
  bricks('bl-tower', 'Block Tower', [[60, 160, 80, 30, 1], [60, 130, 80, 30, 6], [80, 100, 40, 30, 3], [80, 70, 40, 30, 4]]),
  bricks('bl-house', 'Block House', [[30, 150, 140, 36, 2], [30, 114, 140, 36, 3], [50, 78, 100, 36, 1], [70, 114, 30, 36, 6]], 5),
  bricks('bl-robot', 'Block Robot', [[70, 140, 24, 46, 6], [106, 140, 24, 46, 6], [60, 90, 80, 50, 5], [36, 96, 24, 20, 3], [140, 96, 24, 20, 3], [74, 50, 52, 40, 1]], 3),
  bricks('bl-castle', 'Block Castle', [[20, 150, 160, 36, 7], [20, 100, 40, 50, 6], [140, 100, 40, 50, 6], [60, 120, 80, 30, 2], [76, 80, 48, 40, 3], [20, 70, 40, 30, 1], [140, 70, 40, 30, 1]]),
  bricks('bl-rocket', 'Block Rocket', [[84, 160, 32, 28, 2], [76, 126, 48, 34, 1], [76, 92, 48, 34, 6], [84, 62, 32, 30, 3], [52, 146, 24, 28, 7], [124, 146, 24, 28, 7]], 6),
  bricks('bl-train', 'Block Train', [[20, 150, 70, 34, 1], [20, 116, 40, 34, 2], [100, 150, 80, 34, 6], [100, 116, 80, 34, 3], [30, 184, 20, 8, 7]], 5),
];

/* ---------------- pixel art (original blocky pictures) ---------------- */
const PIX = {
  heart: ['.11..11.', '11111111', '11111111', '11111111', '.111111.', '..1111..', '...11...', '........'],
  star: ['...33...', '...33...', '33333333', '.333333.', '..3333..', '.33..33.', '33....33', '........'],
  smiley: ['..3333..', '.333333.', '33633633', '33333333', '31333313', '33111133', '.333333.', '..3333..'],
  cat: ['2......2', '22....22', '22222222', '23222232', '22222222', '22188122', '.222222.', '..2222..'],
  fish: ['........', '..5555.6', '.555555.', '55355555', '55555556', '.555555.', '..5555.6', '........'],
  apple: ['....4...', '...44...', '.11111..', '11111111', '11111111', '11111111', '.111111.', '..1..1..'],
  house: ['...11...', '..1111..', '.111111.', '11111111', '22222222', '22633222', '22633222', '22633222'],
  tree: ['..4444..', '.444444.', '44444444', '44444444', '.444444.', '...22...', '...22...', '...22...'],
  flower: ['..8888..', '.883388.', '.883388.', '..8888..', '...44...', '..444...', '...44...', '...44...'],
  rocket: ['...11...', '..1111..', '..1551..', '..1111..', '.111111.', '.111111.', '.2.22.2.', '..2..2..'],
  ghost: ['..5555..', '.555555.', '55655655', '55555555', '55555555', '55555555', '55555555', '5.55.55.'],
  crown: ['3..33..3', '3..33..3', '33333333', '33133133', '33333333', '33333333', '........', '........'],
  car: ['........', '..6666..', '.666666.', '66666666', '66666666', '.22..22.', '.22..22.', '........'],
  cup: ['........', '.222222.', '.222222.', '.222222.', '.2222222', '.22222.2', '..2222..', '........'],
  penguin: ['..6666..', '.666666.', '66566566', '66666666', '65555556', '65555556', '.555555.', '.2....2.'],
  heart6: ['.1..1.', '111111', '111111', '.1111.', '..11..', '......'],
  smile6: ['.3333.', '336336', '333333', '313313', '.3333.', '......'],
  star6: ['..33..', '..33..', '333333', '.3333.', '.3..3.', '3....3'],
  tree6: ['.4444.', '444444', '444444', '.4444.', '..22..', '..22..'],
  house6: ['..11..', '.1111.', '111111', '226622', '226622', '226622'],
  sword: ['......66', '.....66.', '....66..', '3..66...', '.366....', '..3.....', '.3.3....', '........'],
  diamond: ['..5555..', '.555555.', '55555555', '.555555.', '..5555..', '...55...', '........', '........'],
  alien: ['.4....4.', '..4..4..', '.444444.', '44.44.44', '44444444', '.444444.', '.4.44.4.', '4......4'],
  sun: ['3..33..3', '.333333.', '33333333', '33333333', '33333333', '.333333.', '3..33..3', '........'],
  whale: ['........', '...66...', '.666666.', '66666666', '66666666', '5555555.', '.55555..', '........'],
  mushroom: ['..1111..', '.111111.', '11311311', '11111111', '..2222..', '..2222..', '..2222..', '........'],
  bird: ['........', '..333...', '.33333..', '333633..', '3333332.', '.33333..', '..3.3...', '..2.2...'],
  robot: ['...22...', '.666666.', '66566566', '66666666', '66166166', '.666666.', '.6.66.6.', '66....66'],
  snail: ['........', '..2222..', '.222222.', '2223222.', '2222222.', '4222224.', '44444444', '........'],
};
function pixel(key, name, bg, lvForce) {
  const g = PIX[key]; const n = g.length, cell = Math.floor(176 / n), off = (200 - cell * n) / 2;
  const r = [BG(bg)];
  g.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') r.push(rect(off + x * cell, off + y * cell, cell, cell, +ch, 2)); }));
  return mk(`px-${key}`, name, 'Pixel', r, '', lvForce !== undefined ? lvForce : r.length <= 32 ? 1 : r.length <= 44 ? 2 : 3);
}
const PIXELS = [['heart6', 'Tiny Heart', 5, 0], ['smile6', 'Tiny Smiley', 4, 0], ['star6', 'Tiny Star', 6, 0], ['tree6', 'Tiny Tree', 5, 0], ['house6', 'Tiny House', 5, 0], ['heart', 'Pixel Heart', 5], ['star', 'Pixel Star', 6], ['smiley', 'Pixel Smiley', 5], ['cat', 'Pixel Cat', 3], ['fish', 'Pixel Fish', 4], ['apple', 'Pixel Apple', 5], ['house', 'Pixel House', 5], ['tree', 'Pixel Tree', 5], ['flower', 'Pixel Flower', 5], ['rocket', 'Pixel Rocket', 6], ['ghost', 'Pixel Ghost', 7], ['crown', 'Pixel Crown', 6], ['car', 'Pixel Car', 3], ['cup', 'Pixel Cup', 5], ['penguin', 'Pixel Penguin', 5], ['sword', 'Pixel Sword', 4], ['diamond', 'Pixel Gem', 7], ['alien', 'Pixel Alien', 7], ['sun', 'Pixel Sun', 5], ['whale', 'Pixel Whale', 5], ['mushroom', 'Pixel Toadstool', 4], ['bird', 'Pixel Bird', 5], ['robot', 'Pixel Robot', 3], ['snail', 'Pixel Snail', 5]].map(([k, nme, bg, lv]) => pixel(k, nme, bg, lv));

/* ---------------- hand-built scenes ---------------- */
const HAND = [
  // dinosaurs and dragons
  mk('di-trex', 'T-Rex', 'Dinosaurs', [BG(5), rect(0, 160, 200, 40, 4, 0, [14, 180]), poly('30,150 10,120 70,110 90,150', 4), ell(96, 120, 52, 36, 4), path('M120 96 Q140 60 160 62 Q184 64 184 84 Q184 100 160 100 L134 106Z', 4), rect(86, 140, 16, 30, 4, 6), rect(116, 140, 16, 30, 4, 6), poly('92,90 100,72 108,90', 2), poly('112,86 120,66 128,86', 2), poly('72,92 78,76 86,92', 2)], eye(166, 76, 5) + line('M148 94q10 6 22 0') + line('M126 118l12 4M126 126l10 4'), 2),
  mk('di-tri', 'Triceratops', 'Dinosaurs', [BG(3), rect(0, 164, 200, 36, 4, 0, [14, 184]), ell(94, 128, 56, 34, 4), poly('36,140 8,150 40,118', 4), circ(150, 118, 30, 4), poly('122,96 150,60 178,96', 2), poly('158,92 186,80 178,106', 2), rect(70, 150, 18, 28, 4, 6), rect(110, 150, 18, 28, 4, 6)], eye(158, 114, 5) + line('M144 130q8 6 18 0'), 2),
  mk('di-stego', 'Stegosaurus', 'Dinosaurs', [BG(5), rect(0, 164, 200, 36, 4, 0, [14, 184]), poly('70,100 84,70 98,100', 2), poly('92,92 108,60 124,92', 2), poly('118,100 134,72 148,102', 2), ell(104, 128, 62, 32, 4), circ(172, 130, 14, 4), poly('46,132 10,150 44,150', 4), rect(80, 150, 16, 26, 4, 6), rect(118, 150, 16, 26, 4, 6)], eye(176, 126, 3.5), 2),
  mk('di-brachio', 'Long Neck', 'Dinosaurs', [BG(6), circ(164, 36, 18, 3), rect(0, 164, 200, 36, 4, 0, [14, 184]), ell(80, 134, 54, 30, 4), path('M112 126 Q150 118 146 70 Q144 52 160 50 Q176 52 172 66 Q170 76 160 74 Q166 110 128 148Z', 4), poly('30,140 6,156 38,150', 4), rect(56, 150, 16, 26, 4, 6), rect(92, 150, 16, 26, 4, 6)], eye(162, 58, 4), 2),
  mk('di-dragon', 'Friendly Dragon', 'Dinosaurs', [BG(7), path('M110 90 Q150 30 186 70 Q160 62 150 100Z', 1), ell(90, 128, 50, 36, 4), circ(130, 84, 28, 4), poly('112,64 118,38 130,60', 3), poly('138,60 150,36 156,66', 3), ell(124, 98, 16, 11, 3), poly('40,130 6,110 14,146', 4), rect(66, 156, 16, 22, 4, 6), rect(100, 156, 16, 22, 4, 6), poly('70,98 80,80 90,98', 2), poly('92,94 102,76 112,94', 2)], eye(128, 78, 5) + line('M118 100q8 6 16 0'), 3),
  // vehicles
  mk('ve-plane', 'Jet Plane', 'Vehicles', [BG(5), ell(100, 100, 80, 22, 2), poly('160,100 190,70 176,100', 1), poly('84,102 130,102 100,158', 1), poly('84,98 130,98 100,50', 1), rect(44, 92, 80, 14, 5, 7), circ(150, 98, 8, 6)], line('M26 100q-14 0-24 0', 2) + '<circle cx="60" cy="98" r="3" fill="#fff"/><circle cx="76" cy="98" r="3" fill="#fff"/><circle cx="92" cy="98" r="3" fill="#fff"/>', 1),
  mk('ve-boat', 'Sailing Boat', 'Ships', [BG(5), rect(0, 140, 200, 60, 6, 0, [14, 176]), poly('100,24 100,110 40,110', 3), poly('108,40 108,110 156,110', 8), path('M30 118 H170 L150 150 H52Z', 1), circ(70, 130, 5, 5), circ(100, 130, 5, 5), circ(130, 130, 5, 5)], line('M100 20V118', 3), 2),
  mk('ve-firetruck', 'Fire Truck', 'Vehicles', [BG(5), rect(0, 150, 200, 50, 4, 0, [14, 176]), rect(20, 98, 100, 48, 1, 4), rect(120, 80, 54, 66, 1, 4), rect(128, 88, 38, 26, 5, 3), rect(30, 76, 80, 12, 2, 4), circ(54, 150, 18, 6), circ(146, 150, 18, 6), circ(54, 150, 7, 3), circ(146, 150, 7, 3)], line('M34 76L84 40', 4), 2),
  mk('ve-train', 'Steam Train', 'Vehicles', [BG(5), rect(0, 150, 200, 50, 4, 0, [14, 176]), rect(20, 90, 100, 52, 6, 6), rect(112, 64, 46, 78, 1, 6), rect(122, 74, 26, 22, 5, 3), rect(30, 62, 18, 28, 2, 3), circ(48, 148, 17, 3), circ(92, 148, 17, 3), circ(140, 148, 17, 3), poly('160,142 188,142 188,126', 1)], '<circle cx="34" cy="50" r="8" fill="#fff" opacity=".7"/><circle cx="46" cy="38" r="11" fill="#fff" opacity=".7"/>', 3),
  mk('ve-heli', 'Helicopter', 'Vehicles', [BG(5), ell(96, 108, 56, 34, 1), path('M140 100 L190 92 L190 104 L146 118Z', 1), rect(40, 62, 120, 8, 6, 3), rect(94, 70, 8, 16, 6, 2), path('M70 100 Q74 82 104 82 L130 100Z', 5), rect(56, 144, 90, 8, 2, 4)], line('M76 144L84 130M126 144L116 130'), 2),
  mk('ve-tractor', 'Tractor', 'Vehicles', [BG(5), rect(0, 150, 200, 50, 4, 0, [14, 176]), rect(80, 76, 70, 66, 4, 6), rect(40, 100, 60, 42, 4, 6), rect(88, 84, 44, 30, 5, 4), circ(60, 140, 26, 1), circ(150, 148, 16, 1), circ(60, 140, 10, 3), circ(150, 148, 6, 3)], '', 2),
  mk('ve-bus', 'City Bus', 'Vehicles', [BG(5), rect(0, 150, 200, 50, 4, 0, [14, 176]), rect(14, 84, 172, 64, 3, 10), rect(26, 96, 34, 26, 5, 4), rect(68, 96, 34, 26, 5, 4), rect(110, 96, 34, 26, 5, 4), rect(152, 96, 24, 40, 6, 4), circ(52, 150, 16, 6), circ(150, 150, 16, 6)], '', 2),
  mk('ve-bike', 'Bicycle', 'Vehicles', [BG(5), rect(0, 160, 200, 40, 4, 0, [14, 180]), circ(52, 140, 30, 3), circ(148, 140, 30, 3), poly('52,140 90,90 130,90 148,140', 1), rect(84, 78, 30, 8, 2, 4), rect(122, 76, 8, 18, 2, 3), circ(90, 140, 9, 6)], line('M52 140L90 90M90 90L100 140L148 140M130 90L148 140M128 76h18', 3), 2),
  // space
  mk('sp-ufo', 'Flying Saucer', 'Space', [BG(6), ell(100, 112, 76, 20, 7), path('M62 108 Q64 66 100 62 Q136 66 138 108Z', 5), poly('50,122 36,170 68,128', 3), poly('150,122 164,170 132,128', 3), circ(54, 110, 6, 3), circ(100, 124, 6, 3), circ(146, 110, 6, 3)], '<g fill="#fff"><circle cx="26" cy="34" r="2"/><circle cx="170" cy="40" r="2"/><circle cx="150" cy="170" r="2"/></g>', 3),
  mk('sp-planet', 'Ringed Planet', 'Space', [BG(6), circ(100, 100, 46, 2), path('M20 120 Q100 70 180 84 Q100 96 20 120Z', 3), circ(158, 40, 10, 8), circ(40, 52, 6, 5)], '<g fill="#fff"><circle cx="30" cy="150" r="2"/><circle cx="170" cy="160" r="2"/><circle cx="90" cy="30" r="2"/></g>', 1),
  mk('sp-astro', 'Astronaut', 'Space', [BG(6), circ(100, 60, 34, 5), circ(100, 62, 24, 6), rect(66, 92, 68, 62, 5, 16), rect(42, 98, 24, 48, 5, 10), rect(134, 98, 24, 48, 5, 10), rect(72, 150, 24, 36, 5, 8), rect(104, 150, 24, 36, 5, 8), rect(84, 108, 32, 24, 1, 4)], '<g fill="#fff"><circle cx="24" cy="30" r="2"/><circle cx="176" cy="40" r="2"/></g>', 3),
  mk('sp-rover', 'Moon Rover', 'Space', [BG(6), ell(100, 190, 120, 24, 5, 0, [30, 190]), rect(50, 100, 100, 36, 7, 8), rect(110, 76, 34, 26, 5, 4), circ(66, 146, 20, 1), circ(134, 146, 20, 1), circ(66, 146, 8, 3), circ(134, 146, 8, 3), circ(166, 40, 18, 3)], line('M70 100L40 70', 3), 2),
  // fairy tales
  mk('ft-unicorn', 'Unicorn', 'Fairy tales', [BG(5), ell(96, 132, 52, 32, 8), rect(70, 152, 14, 30, 8, 5), rect(110, 152, 14, 30, 8, 5), path('M130 120 Q150 60 150 48 Q172 50 176 72 Q178 92 152 98 Q146 120 138 140Z', 8), poly('154,52 168,16 172,50', 3), path('M138 60 Q116 70 120 112 Q104 90 128 54Z', 7), path('M48 120 Q20 130 24 160 Q44 150 52 134Z', 6)], eye(162, 72, 4), 3),
  mk('ft-mermaid', 'Mermaid', 'Fairy tales', [BG(5), rect(0, 150, 200, 50, 6, 0, [14, 180]), path('M70 150 Q60 190 40 194 Q80 198 100 170 Q120 198 160 194 Q140 190 130 150Z', 4), rect(80, 100, 40, 56, 8, 14), circle(), circ(100, 70, 26, 2), path('M72 70 Q70 30 100 30 Q130 30 128 70 Q120 50 100 50 Q80 50 72 70Z', 1), poly('80,108 96,100 100,116', 3)].filter(Boolean), eye(92, 70, 4) + eye(110, 70, 4) + line('M94 82q6 5 12 0'), 3),
  mk('ft-wizard', 'Wizard Tower', 'Fairy tales', [BG(6), rect(70, 90, 60, 96, 7, 4), poly('62,92 100,26 138,92', 1), rect(86, 140, 28, 46, 2, 14), circ(100, 108, 10, 3), poly('100,10 103,18 111,18 105,23 107,31 100,26 93,31 95,23 89,18 97,18', 3), rect(40, 180, 120, 20, 4, 0, [14, 190])], '<g fill="#fff"><circle cx="30" cy="40" r="2"/><circle cx="170" cy="60" r="2"/></g>', 2),
  mk('ft-fairy', 'Little Fairy', 'Fairy tales', [BG(7), ell(64, 90, 30, 18, 5, -30), ell(136, 90, 30, 18, 5, 30), ell(68, 118, 24, 14, 5, 25), ell(132, 118, 24, 14, 5, -25), path('M78 100 H122 L136 160 H64Z', 8), circ(100, 74, 22, 2), path('M78 70 Q78 40 100 40 Q122 40 122 70 Q112 56 100 56 Q88 56 78 70Z', 3), rect(86, 156, 10, 26, 2, 4), rect(104, 156, 10, 26, 2, 4)], eye(92, 74, 4) + eye(108, 74, 4) + line('M94 84q6 5 12 0'), 3),
  // food
  mk('fo-cupcake', 'Cupcake', 'Food', [BG(8), poly('56,110 144,110 128,176 72,176', 2), path('M50 112 Q46 84 76 82 Q80 56 104 60 Q130 58 130 84 Q156 86 150 112Z', 8), circ(100, 50, 12, 1), circ(74, 96, 4, 3), circ(110, 90, 4, 5)], line('M80 120L86 172M100 120V172M120 120L114 172', 1.6), 2),
  mk('fo-pizza', 'Pizza Slice', 'Food', [BG(3), poly('100,184 28,50 172,50', 2), path('M22 50 Q100 20 178 50 L172 62 Q100 36 28 62Z', 3), circ(78, 80, 12, 1), circ(122, 84, 12, 1), circ(98, 120, 12, 1), circ(100, 70, 5, 4), circ(76, 104, 5, 4)], '', 2),
  mk('fo-donut', 'Donut', 'Food', [BG(5), circ(100, 100, 66, 2), path('M100 44 Q150 44 160 100 Q150 156 100 156 Q50 156 40 100 Q50 44 100 44Z', 8), circ(100, 100, 20, 5)], '<g stroke-linecap="round" stroke-width="5"><path d="M72 68l8-4" stroke="#facc15"/><path d="M120 62l8 4" stroke="#38bdf8"/><path d="M146 100l8 2" stroke="#22c55e"/><path d="M118 140l6 6" stroke="#8b5cf6"/><path d="M70 130l-6 6" stroke="#facc15"/><path d="M50 100l-8 2" stroke="#38bdf8"/></g>', 1),
  mk('fo-burger', 'Burger', 'Food', [BG(5), path('M36 94 Q36 40 100 40 Q164 40 164 94Z', 2), rect(32, 98, 136, 14, 4, 7), rect(30, 114, 140, 16, 1, 6), rect(36, 132, 128, 12, 3, 6), path('M36 146 H164 Q164 172 100 172 Q36 172 36 146Z', 2)], '<g fill="#fff"><ellipse cx="76" cy="62" rx="5" ry="3"/><ellipse cx="104" cy="54" rx="5" ry="3"/><ellipse cx="128" cy="68" rx="5" ry="3"/></g>', 2),
  mk('fo-cake', 'Birthday Cake', 'Food', [BG(7), rect(40, 110, 120, 60, 8, 10), path('M40 120 Q60 140 80 120 Q100 140 120 120 Q140 140 160 120 L160 110 H40Z', 3), rect(60, 78, 80, 34, 2, 8), rect(76, 52, 8, 26, 5, 3), rect(96, 52, 8, 26, 5, 3), rect(116, 52, 8, 26, 5, 3)], '<g fill="#f97316"><ellipse cx="80" cy="44" rx="5" ry="8"/><ellipse cx="100" cy="44" rx="5" ry="8"/><ellipse cx="120" cy="44" rx="5" ry="8"/></g>', 3),
  mk('fo-melon', 'Watermelon', 'Food', [BG(3), path('M20 80 H180 Q170 170 100 170 Q30 170 20 80Z', 4), path('M32 82 H168 Q158 158 100 158 Q42 158 32 82Z', 1), circ(70, 110, 5, 6), circ(100, 124, 5, 6), circ(130, 108, 5, 6)], '', 1),
  mk('fo-icepop', 'Ice Pop', 'Food', [BG(5), rect(80, 150, 40, 40, 2, 6), path('M60 150 V70 Q60 30 100 30 Q140 30 140 70 V150Z', 8), rect(60, 96, 80, 22, 7, 0)], '<path d="M76 56Q78 44 90 40" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>', 2),
  mk('fo-banana', 'Banana Bunch', 'Food', [BG(5), path('M40 150 Q30 60 110 40 Q60 70 78 150Z', 3), path('M70 156 Q60 64 140 56 Q90 84 108 158Z', 3), path('M100 160 Q92 76 166 74 Q120 100 136 160Z', 3), rect(30, 40, 30, 14, 4, 5)], '', 2),
  // nature
  mk('na-sunflower', 'Sunflower', 'Nature', [BG(5), rect(0, 160, 200, 40, 4, 0, [14, 180]), rect(95, 100, 10, 66, 4, 3), ell(70, 140, 24, 10, 4, -25), circ(100, 70, 44, 3), circ(100, 70, 24, 2)], '<g fill="#222" opacity=".4"><circle cx="92" cy="62" r="2"/><circle cx="108" cy="62" r="2"/><circle cx="100" cy="74" r="2"/><circle cx="90" cy="82" r="2"/><circle cx="110" cy="82" r="2"/></g>', 2),
  mk('na-tree', 'Apple Tree', 'Nature', [BG(5), rect(0, 160, 200, 40, 4, 0, [14, 180]), rect(88, 100, 24, 70, 2, 4), circ(100, 72, 54, 4), circ(76, 62, 8, 1), circ(122, 80, 8, 1), circ(94, 96, 8, 1), circ(160, 40, 16, 3)], '', 2),
  mk('na-ladybug', 'Ladybird', 'Nature', [BG(4), ell(100, 116, 54, 50, 1), circ(100, 56, 24, 6), circ(78, 100, 9, 6), circ(122, 100, 9, 6), circ(100, 132, 9, 6), circ(80, 140, 7, 6), circ(120, 140, 7, 6)], line('M100 70V164', 3) + line('M90 36L80 20M110 36L120 20') + eye(92, 56, 4) + eye(108, 56, 4), 2),
  mk('na-bee', 'Busy Bee', 'Nature', [BG(5), ell(66, 80, 26, 18, 5, -30), ell(122, 76, 26, 18, 5, 30), ell(100, 112, 50, 34, 3), rect(84, 80, 12, 64, 6, 0), rect(112, 82, 12, 60, 6, 0), circ(150, 108, 24, 3), poly('50,114 24,122 50,130', 2)], eye(158, 104, 4) + line('M146 118q6 5 12 0') + line('M144 88l-6-12M156 86l6-12'), 3),
  mk('na-snail', 'Garden Snail', 'Nature', [BG(5), rect(0, 150, 200, 50, 4, 0, [14, 176]), path('M20 156 Q22 134 60 134 H150 Q170 134 170 156Z', 2), circ(96, 100, 44, 7), circ(96, 100, 24, 8), rect(150, 100, 8, 34, 2, 3), rect(164, 106, 8, 28, 2, 3), circ(154, 100, 6, 3), circ(168, 106, 6, 3)], '', 2),
  mk('na-whale', 'Happy Whale', 'Nature', [BG(5), rect(0, 150, 200, 50, 6, 0, [14, 176]), path('M20 110 Q20 56 100 56 Q172 56 180 110 Q180 150 100 150 Q30 150 20 110Z', 6), poly('176,96 196,66 196,126', 6), ell(96, 142, 52, 10, 5), path('M96 56 Q96 30 80 22M96 56Q96 30 112 22', 5)], eye(52, 96, 6) + line('M36 120q18 14 40 4'), 2),
  mk('na-octopus', 'Octopus', 'Nature', [BG(5), circ(100, 80, 48, 7), path('M54 100 Q40 150 66 170 Q60 140 74 120Z', 7), path('M146 100 Q160 150 134 170 Q140 140 126 120Z', 7), path('M80 118 Q76 170 96 182 Q94 150 100 126Z', 7), path('M120 118 Q124 170 104 182 Q106 150 100 126Z', 7), circ(72, 50, 6, 8), circ(128, 50, 6, 8)], eye(84, 80, 8) + eye(116, 80, 8) + line('M88 100q12 8 24 0'), 3),
  mk('na-turtle', 'Sea Turtle', 'Nature', [BG(5), rect(0, 160, 200, 40, 3, 0, [14, 180]), ell(100, 112, 62, 40, 4), path('M60 116 Q100 64 140 116Z', 4), circ(170, 100, 20, 4), ell(60, 152, 18, 10, 4, 20), ell(140, 152, 18, 10, 4, -20), ell(52, 84, 18, 10, 4, -30), poly('36,112 20,120 38,124', 4)], eye(176, 96, 4) + line('M168 112q6 4 12 0') + line('M76 100l10 14M100 92v26M124 100l-10 14'), 3),
  // sports
  mk('sp-trophy', 'Trophy', 'Sports', [BG(5), rect(70, 160, 60, 18, 2, 4), rect(90, 124, 20, 38, 3, 2), path('M60 50 H140 V90 Q140 130 100 130 Q60 130 60 90Z', 3), path('M60 60 Q28 60 36 92 Q46 108 62 100', 3), path('M140 60 Q172 60 164 92 Q154 108 138 100', 3), poly(starPts(100, 84, 18, 8), 1)], '', 2),
  mk('sp-ball', 'Football', 'Sports', [BG(4), circ(100, 100, 66, 5), poly('100,64 134,88 122,128 78,128 66,88', 6), poly('100,24 86,52 114,52', 6), poly('160,74 138,84 148,114', 6), poly('40,74 62,84 52,114', 6), poly('78,170 86,138 114,138 122,170', 6)], '', 3),
  mk('sp-kite', 'Kite', 'Sports', [BG(5), poly('100,16 150,70 100,128 50,70', 1), poly('100,16 150,70 100,70', 3), poly('50,70 100,70 100,128', 3), poly('100,70 150,70 100,128', 8), circ(160, 160, 10, 3)], line('M100 128Q80 150 110 160Q140 172 160 160') + line('M92 150l-8-6M92 150l-8 6M120 164l-6-8M120 164l-6 8', 3), 2),
];
function circle() { return null; }

export { R, rect, circ, ell, poly, path, BG, eye, line, mk, starPts };
export const LIBRARY = [...HEROES, ...FASHION, ...RACERS, ...BLOCKS, ...PIXELS, ...ANIMALS, ...HAND];
export const CATEGORIES = ['Heroes', 'Fashion', 'Cars', 'Blocks', 'Pixel', 'Animals', 'Dinosaurs', 'Vehicles', 'Space', 'Fairy tales', 'Food', 'Nature', 'Sports'];
