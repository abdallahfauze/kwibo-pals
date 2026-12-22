// More ORIGINAL pictures: castles, scenery, cars, spaceships, ships and fashion.
import { rect, circ, ell, poly, path, BG, eye, line, mk, starPts } from './library.js';

const flag = (x, y, n) => [poly(`${x},${y} ${x},${y - 20} ${x + 18},${y - 12}`, n)];
const pole = (x, y1, y2) => line(`M${x} ${y1}V${y2}`, 3);
const windowsGrid = (x, y, cols, rows, gx, gy) => { let s = ''; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) s += `<rect x="${x + i * gx}" y="${y + j * gy}" width="7" height="9" fill="#fde68a" stroke="#222" stroke-width="1.2"/>`; return s; };
const crenels = (x, y, w, n, k) => { const out = [], cw = w / (2 * k - 1); for (let i = 0; i < k; i++) out.push(rect(x + i * 2 * cw, y, cw, 12, n, 1)); return out; };

/* ---------------- castles ---------------- */
const CASTLES = [
  mk('ca-tiny', 'Tiny Castle', 'Castles', [BG(5), rect(0, 164, 200, 36, 4, 0, [14, 184]), rect(56, 80, 88, 86, 7), poly('48,82 100,28 152,82', 1), rect(86, 126, 28, 40, 2, 14)], '', 0),
  mk('ca-fairy', 'Fairy Castle', 'Castles', [BG(5), rect(0, 160, 200, 40, 4, 0, [14, 182]), circ(168, 30, 14, 3), rect(70, 86, 60, 76, 7), rect(24, 70, 38, 92, 6), rect(138, 70, 38, 92, 6), poly('18,72 43,26 68,72', 1), poly('132,72 157,26 182,72', 1), poly('64,88 100,34 136,88', 1), path('M86 162 V134 Q100 116 114 134 V162Z', 2), rect(36, 98, 14, 20, 3, 7), rect(150, 98, 14, 20, 3, 7), ...flag(100, 34, 8)], pole(100, 34, 12), 3),
  mk('ca-fort', 'Stone Fortress', 'Castles', [BG(5), rect(0, 160, 200, 40, 4, 0, [14, 182]), rect(14, 112, 172, 50, 7), ...crenels(14, 100, 172, 7, 6), rect(8, 66, 44, 96, 6), rect(148, 66, 44, 96, 6), poly('4,68 30,34 56,68', 1), poly('144,68 170,34 196,68', 1), path('M84 162 V132 Q100 112 116 132 V162Z', 2), rect(24, 90, 12, 20, 3, 6), rect(164, 90, 12, 20, 3, 6)], line('M92 132V162M100 126V162M108 132V162', 2), 3),
  mk('ca-ice', 'Ice Palace', 'Castles', [BG(6), rect(0, 164, 200, 36, 5, 0, [14, 184]), circ(160, 34, 16, 3), poly('40,164 40,80 60,40 80,80 80,164', 5), poly('120,164 120,80 140,40 160,80 160,164', 5), poly('74,164 74,64 100,16 126,64 126,164', 8), rect(88, 120, 24, 44, 6, 12), circ(100, 80, 8, 3)], '<g fill="#fff"><circle cx="24" cy="30" r="2"/><circle cx="60" cy="20" r="2"/><circle cx="180" cy="80" r="2"/></g>', 2),
  mk('ca-sand', 'Sandcastle', 'Castles', [BG(5), rect(0, 114, 200, 34, 6, 0, [14, 132]), rect(0, 140, 200, 60, 3, 0, [14, 180]), rect(46, 112, 108, 50, 2), rect(36, 86, 28, 76, 2), rect(136, 86, 28, 76, 2), rect(80, 66, 40, 96, 2), poly('34,88 50,56 66,88', 1), poly('134,88 150,56 166,88', 8), poly('78,68 100,34 122,68', 1), rect(88, 126, 24, 36, 6, 12)], pole(100, 34, 14) + '<path d="M100 14l14 6-14 6z" fill="#ef4444" stroke="#222" stroke-width="1.5"/>', 3),
  mk('ca-tree', 'Treehouse', 'Castles', [BG(5), rect(0, 164, 200, 36, 4, 0, [14, 184]), rect(88, 100, 24, 66, 2), circ(100, 70, 56, 4), rect(62, 56, 76, 50, 3), poly('56,58 100,22 144,58', 1), rect(90, 76, 20, 30, 6, 4), rect(70, 64, 14, 14, 5, 2), rect(116, 64, 14, 14, 5, 2)], line('M112 106L132 164M124 106L146 164M120 126h18M126 146h18', 3), 3),
];

/* ---------------- scenery ---------------- */
const SCENERY = [
  mk('sc-lake', 'Mountain Lake', 'Scenery', [BG(5), circ(164, 34, 16, 3), poly('0,130 62,44 126,130', 7), poly('64,130 138,36 200,130', 6), rect(0, 128, 200, 38, 6, 0, [14, 150]), rect(0, 164, 200, 36, 4, 0, [14, 184]), poly('24,164 38,120 52,164', 4), poly('150,164 166,112 182,164', 4)], '<path d="M62 44l-14 22 14-6 8 8zM138 36l-12 20 12-6 8 6z" fill="#fff" stroke="#222" stroke-width="1.6"/>', 3),
  mk('sc-beach', 'Beach Day', 'Scenery', [BG(5), circ(160, 40, 18, 3), rect(0, 90, 200, 46, 6, 0, [14, 116]), rect(0, 132, 200, 68, 3, 0, [14, 184]), path('M30 134 Q70 74 110 134Z', 1), rect(40, 150, 90, 20, 8, 4), circ(150, 160, 14, 2)], line('M70 104V170', 3) + '<path d="M50 120q20-10 40 0" fill="none" stroke="#fff" stroke-width="3"/>', 2),
  mk('sc-sunset', 'Sunset Hills', 'Scenery', [BG(3), circ(100, 118, 44, 1), ell(46, 170, 90, 44, 7), ell(160, 176, 100, 50, 4), ell(100, 190, 120, 26, 6)], '<path d="M30 40q6-6 12 0q6-6 12 0M150 60q6-6 12 0q6-6 12 0" fill="none" stroke="#222" stroke-width="2"/>', 2),
  mk('sc-farm', 'Farm Day', 'Scenery', [BG(5), circ(30, 32, 16, 3), rect(0, 140, 200, 60, 4, 0, [14, 184]), rect(26, 84, 78, 62, 1), poly('20,86 65,46 110,86', 2), rect(52, 108, 26, 38, 3, 2), rect(122, 62, 30, 84, 6, 8), path('M120 64 Q137 38 154 64Z', 2), rect(160, 112, 8, 34, 2), rect(178, 112, 8, 34, 2), rect(156, 120, 36, 6, 2)], line('M52 108L78 146M78 108L52 146', 2), 3),
  mk('sc-snow', 'Snowy Village', 'Scenery', [BG(6), rect(0, 140, 200, 60, 5, 0, [14, 184]), rect(24, 92, 56, 52, 2), poly('18,94 52,60 86,94', 1), rect(110, 100, 50, 44, 3), poly('104,102 135,70 166,102', 8), circ(172, 150, 16, 5), circ(172, 126, 12, 5), circ(172, 108, 9, 5), rect(42, 114, 16, 30, 6, 2), poly('60,146 74,100 88,146', 4)], '<g fill="#fff"><circle cx="30" cy="30" r="2"/><circle cx="90" cy="20" r="2"/><circle cx="140" cy="40" r="2"/><circle cx="60" cy="50" r="2"/></g><path d="M172 124l8 2-8 2z" fill="#f97316"/>', 3),
  mk('sc-city', 'City Skyline', 'Scenery', [BG(6), circ(158, 36, 16, 3), rect(10, 90, 36, 90, 7), rect(48, 60, 34, 120, 5), rect(84, 100, 30, 80, 8), rect(116, 50, 38, 130, 1), rect(156, 84, 34, 96, 2), rect(0, 176, 200, 24, 4, 0, [14, 190])], windowsGrid(16, 98, 3, 7, 11, 11) + windowsGrid(54, 68, 3, 9, 10, 12) + windowsGrid(122, 58, 4, 10, 8, 12), 3),
  mk('sc-desert', 'Desert Pyramids', 'Scenery', [BG(5), circ(40, 40, 20, 1), ell(100, 190, 130, 40, 3), poly('90,150 150,70 196,150', 2), poly('20,156 70,96 120,156', 3), rect(160, 112, 14, 56, 4, 7), rect(142, 126, 28, 10, 4, 4), rect(166, 136, 20, 10, 4, 4)], '', 2),
  mk('sc-cabin', 'Forest Cabin', 'Scenery', [BG(6), circ(164, 34, 14, 3), rect(0, 150, 200, 50, 4, 0, [14, 184]), poly('14,152 30,70 46,152', 4), poly('150,152 168,60 186,152', 4), rect(58, 98, 84, 54, 2), poly('50,100 100,56 150,100', 1), rect(118, 62, 14, 30, 1), rect(90, 118, 22, 34, 7, 3), rect(66, 112, 16, 16, 3, 2)], '<path d="M124 52q-6-10 4-16" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>', 3),
  mk('sc-rainbow', 'Rainbow Meadow', 'Scenery', [BG(5), rect(0, 140, 200, 60, 4, 0, [14, 184]), path('M10 150 A90 90 0 0 1 190 150 L174 150 A74 74 0 0 0 26 150Z', 1), path('M26 150 A74 74 0 0 1 174 150 L160 150 A60 60 0 0 0 40 150Z', 2), path('M40 150 A60 60 0 0 1 160 150 L146 150 A46 46 0 0 0 54 150Z', 3), path('M54 150 A46 46 0 0 1 146 150 L132 150 A32 32 0 0 0 68 150Z', 6), ell(30, 140, 26, 12, 8), ell(170, 140, 26, 12, 8), circ(40, 176, 7, 3), circ(90, 184, 7, 1), circ(140, 176, 7, 7), circ(176, 186, 7, 2)], '', 3),
];

/* ---------------- cars (more) ---------------- */
function veh(id, name, cat, o) {
  const { body, bodyN, win, w, wr = 20, wy = 152, extra = [], decor = '', bg = 5, d = '' } = o;
  const r = [BG(bg), rect(0, 154, 200, 46, 4, 0, [14, 180]), path(body, bodyN), ...(win ? [path(win, 5)] : []), ...extra, ...w.flatMap((x) => [circ(x, wy, wr, 6), circ(x, wy, wr * 0.42, 3)])];
  return mk(id, name, cat, r, decor + '<path d="M0 154H200" stroke="#222" stroke-width="2"/>' + d);
}
const CARS2 = [
  veh('ca2-police', 'Police Car', 'Cars', { body: 'M14 150 V122 Q14 114 24 114 H60 L82 92 H128 L148 114 H178 Q188 114 188 124 V150Z', bodyN: 6, win: 'M72 114 L88 98 H124 L140 114Z', w: [58, 146], extra: [rect(96, 82, 24, 11, 1, 3), rect(14, 130, 174, 8, 3)], decor: '' }),
  veh('ca2-ambulance', 'Ambulance', 'Cars', { body: 'M12 150 V92 Q12 86 20 86 H128 L160 114 H184 Q190 114 190 122 V150Z', bodyN: 3, win: 'M134 96 L152 112 H132Z', w: [54, 148], extra: [rect(60, 98, 14, 36, 1, 2), rect(49, 109, 36, 14, 1, 2), rect(84, 76, 24, 10, 1, 3)] }),
  veh('ca2-convertible', 'Convertible', 'Cars', { body: 'M14 150 V124 Q14 118 22 118 L66 110 Q86 100 110 108 L162 114 Q188 116 188 130 V150Z', bodyN: 2, win: 'M70 112 Q90 102 108 110 L100 118 L72 120Z', w: [56, 148], extra: [rect(124, 94, 6, 22, 1, 2), circ(80, 106, 9, 8)] }),
  veh('ca2-jeep', 'Jungle Jeep', 'Cars', { body: 'M16 150 V108 H48 V86 H132 L146 108 H184 V150Z', bodyN: 4, win: 'M56 108 V92 H126 L138 108Z', w: [58, 146], wr: 24, wy: 150, extra: [rect(14, 82, 36, 6, 1, 3), circ(174, 120, 7, 3)] }),
  veh('ca2-tow', 'Tow Truck', 'Cars', { body: 'M14 150 V112 H94 L110 90 H138 L156 112 H186 V150Z', bodyN: 1, win: 'M100 112 L114 96 H134 L146 112Z', w: [56, 150], wr: 22, extra: [rect(24, 92, 62, 10, 3, 3)], d: line('M36 92L20 60L52 60M52 60V80', 3) }),
  veh('ca2-limo', 'Long Limo', 'Cars', { body: 'M6 148 V122 Q6 116 14 116 H46 L62 98 H100 L114 116 H190 V148Z', bodyN: 7, win: 'M52 116 L66 102 H98 L108 116Z', w: [38, 100, 160], wr: 17, wy: 150, extra: [rect(114, 106, 28, 12, 5, 3), rect(146, 106, 28, 12, 5, 3)] }),
  veh('ca2-vintage', 'Vintage Car', 'Cars', { body: 'M16 148 Q16 108 50 104 Q60 80 96 80 Q132 80 140 104 H176 Q186 106 186 130 V148Z', bodyN: 8, win: 'M64 104 Q70 90 96 90 Q118 90 126 104Z', w: [54, 148], extra: [circ(176, 118, 8, 3), rect(70, 126, 56, 8, 3, 3)] }),
  veh('ca2-icecream', 'Ice-cream Van', 'Cars', { body: 'M12 150 V90 Q12 84 20 84 H150 L174 112 Q190 114 190 124 V150Z', bodyN: 8, win: 'M154 96 L168 112 H150Z', w: [54, 148], extra: [rect(30, 96, 70, 30, 5, 4), poly('120,60 140,60 130,96', 2), circ(130, 54, 12, 3), circ(130, 40, 8, 1)] }),
];

/* ---------------- spaceships and space ---------------- */
const SPACE2 = [
  mk('sp2-shuttle', 'Space Shuttle', 'Space', [BG(6), ell(100, 100, 74, 22, 3, -40, [100, 100]), poly('120,56 160,30 150,74', 1), poly('64,126 36,150 90,124', 1), poly('140,96 174,128 150,132', 1), circ(112, 80, 7, 5), circ(160, 40, 0.1, 3)].filter((x) => x.a.indexOf('r="0.1"') < 0), '<g fill="#fff"><circle cx="30" cy="34" r="2"/><circle cx="176" cy="150" r="2"/><circle cx="40" cy="170" r="2"/></g>', 2),
  mk('sp2-mega', 'Mega Rocket', 'Space', [BG(6), poly('50,176 30,198 72,198 80,176', 1), poly('150,176 170,198 128,198 120,176', 1), rect(78, 84, 44, 96, 8, 6), poly('78,86 100,24 122,86', 1), rect(78, 132, 44, 12, 3, 0), circ(100, 108, 10, 5), poly('86,180 100,200 114,180', 2), rect(60, 130, 18, 52, 3, 5), rect(122, 130, 18, 52, 3, 5)], '<g fill="#fff"><circle cx="26" cy="40" r="2"/><circle cx="174" cy="60" r="2"/><circle cx="170" cy="150" r="2"/></g>', 3),
  mk('sp2-station', 'Space Station', 'Space', [BG(6), rect(16, 80, 56, 34, 5, 2), rect(128, 80, 56, 34, 5, 2), rect(70, 88, 60, 18, 3, 4), circ(100, 98, 20, 7), rect(92, 50, 16, 36, 8, 4), rect(92, 112, 16, 36, 8, 4), circ(100, 98, 9, 5)], line('M44 80V114M16 97H72M156 80V114M128 97H184', 1.6) + '<g fill="#fff"><circle cx="30" cy="40" r="2"/><circle cx="170" cy="160" r="2"/></g>', 3),
  mk('sp2-lander', 'Moon Lander', 'Space', [BG(6), ell(100, 196, 130, 26, 5, 0, [30, 190]), poly('66,150 48,184 56,186 78,156', 3), poly('134,150 152,184 144,186 122,156', 3), rect(70, 100, 60, 56, 3, 12), rect(80, 84, 40, 20, 8, 6), circ(100, 124, 12, 6), circ(160, 40, 18, 5)], '<g fill="#fff"><circle cx="30" cy="40" r="2"/><circle cx="60" cy="70" r="2"/></g>', 2),
  mk('sp2-moonwalk', 'Moon Walk', 'Space', [BG(6), circ(158, 40, 20, 3), ell(100, 190, 130, 40, 5, 0, [30, 192]), circ(100, 82, 20, 5), circ(100, 84, 13, 6), rect(78, 100, 44, 50, 5, 12), rect(60, 106, 18, 34, 5, 8), rect(122, 106, 18, 34, 5, 8), rect(80, 148, 18, 30, 5, 6), rect(102, 148, 18, 30, 5, 6), poly('150,170 166,134 182,170', 7)], '<g fill="#fff"><circle cx="30" cy="40" r="2"/><circle cx="50" cy="90" r="2"/></g>', 3),
  mk('sp2-alienplanet', 'Alien Planet', 'Space', [BG(7), circ(60, 60, 28, 3), ell(100, 190, 120, 34, 4, 0, [40, 190]), poly('120,160 150,112 170,160', 8), circ(150, 110, 6, 3), path('M30 150 Q40 110 60 150Z', 2), poly('90,150 100,110 110,150', 6), ell(134, 66, 36, 11, 5), ell(134, 58, 18, 12, 6)], '<g fill="#fff"><circle cx="20" cy="30" r="2"/><circle cx="180" cy="30" r="2"/></g>', 3),
];

/* ---------------- ships and boats ---------------- */
const SHIPS = [
  mk('sh-pirate', 'Pirate Ship', 'Ships', [BG(5), rect(0, 140, 200, 60, 6, 0, [14, 180]), path('M24 120 H176 L154 158 H46Z', 2), rect(96, 40, 8, 82, 2), poly('100,44 100,104 56,104', 3), poly('104,44 104,104 150,104', 3), poly('104,36 104,18 126,27', 1), circ(70, 134, 5, 5), circ(100, 134, 5, 5), circ(130, 134, 5, 5)], '<path d="M0 150q25-10 50 0t50 0t50 0t50 0" fill="none" stroke="#222" stroke-width="2"/>', 3),
  mk('sh-cruise', 'Cruise Ship', 'Ships', [BG(5), rect(0, 146, 200, 54, 6, 0, [14, 184]), path('M10 120 H190 L170 154 H34Z', 1), rect(36, 92, 128, 28, 3, 4), rect(62, 66, 76, 26, 8, 4), rect(96, 40, 16, 26, 1, 3), circ(50, 106, 5, 5), circ(76, 106, 5, 5), circ(102, 106, 5, 5), circ(128, 106, 5, 5), circ(154, 106, 5, 5)], '<path d="M0 156q25-8 50 0t50 0t50 0t50 0" fill="none" stroke="#222" stroke-width="2"/>', 3),
  mk('sh-sub', 'Yellow Submarine', 'Ships', [BG(6), ell(100, 110, 74, 34, 3), rect(88, 56, 32, 28, 3, 6), rect(96, 36, 6, 22, 3, 2), rect(96, 36, 22, 6, 3, 2), circ(70, 108, 10, 5), circ(100, 108, 10, 5), circ(130, 108, 10, 5), poly('26,110 6,90 6,130', 1)], '<g fill="#fff" opacity=".7"><circle cx="30" cy="40" r="5"/><circle cx="44" cy="62" r="3"/><circle cx="170" cy="150" r="5"/></g>', 2),
  mk('sh-canoe', 'Canoe', 'Ships', [BG(5), rect(0, 120, 200, 80, 6, 0, [14, 184]), path('M20 118 Q100 150 180 118 Q100 134 20 118Z', 2), circ(100, 82, 16, 8), rect(86, 92, 28, 30, 1, 8)], line('M130 70L84 150') + '<path d="M0 150q25-8 50 0t50 0t50 0t50 0" fill="none" stroke="#fff" stroke-width="3"/>', 1),
  mk('sh-speed', 'Speedboat', 'Ships', [BG(5), rect(0, 120, 200, 80, 6, 0, [14, 184]), path('M20 108 H170 Q186 100 190 90 L176 128 H40Z', 1), path('M70 108 L90 78 H128 L140 108Z', 5), rect(60, 118, 100, 8, 3, 3)], '<path d="M0 146q20-8 40 0t40 0t40 0t40 0t40 0" fill="none" stroke="#fff" stroke-width="3"/><path d="M10 134l-14 4M18 124l-18 2" stroke="#fff" stroke-width="3" stroke-linecap="round"/>', 2),
  mk('sh-tug', 'Little Tugboat', 'Ships', [BG(5), rect(0, 130, 200, 70, 6, 0, [14, 180]), path('M30 106 H162 L148 142 H48Z', 4), rect(70, 70, 56, 36, 3, 4), rect(80, 46, 18, 24, 1, 3), rect(108, 80, 12, 14, 5, 2), rect(80, 80, 12, 14, 5, 2), circ(116, 156, 9, 2)], '<path d="M0 148q25-8 50 0t50 0t50 0t50 0" fill="none" stroke="#222" stroke-width="2"/>', 2),
  mk('sh-lighthouse', 'Lighthouse', 'Ships', [BG(6), circ(30, 36, 14, 3), rect(0, 150, 200, 50, 6, 0, [14, 184]), ell(100, 150, 70, 14, 7), path('M76 150 L84 70 H116 L124 150Z', 1), rect(86, 52, 28, 18, 3, 3), poly('82,52 100,28 118,52', 1), rect(94, 112, 12, 38, 2, 3), poly('150,168 190,168 176,150 164,150', 2)], '<path d="M114 60L150 44M114 62L150 76" stroke="#fde047" stroke-width="3" stroke-linecap="round"/>', 3),
];

/* ---------------- fashion (more) ---------------- */
function outfit(id, name, regions, decor = '', lv) { return mk(id, name, 'Fashion', regions, decor, lv); }
const FASHION2 = [
  outfit('fa2-dress', 'Dress on a Hanger', [BG(7), poly('100,28 76,52 124,52', 3), path('M70 52 H130 L142 82 L128 86 V108 L166 184 H34 L72 108 V86 L58 82Z', 8), rect(70, 100, 60, 8, 1, 3)], line('M100 28V16Q100 8 108 8') + '<circle cx="86" cy="140" r="3" fill="#fff"/><circle cx="110" cy="150" r="3" fill="#fff"/><circle cx="126" cy="132" r="3" fill="#fff"/>'),
  outfit('fa2-shoes', 'Party Shoes', [BG(8), path('M30 150 Q30 106 62 104 L74 104 Q82 128 106 130 Q118 132 118 150Z', 1), rect(26, 148, 94, 10, 2, 5), path('M104 160 Q104 116 136 114 L148 114 Q156 138 180 140 Q192 142 192 160Z', 6), rect(100, 158, 94, 10, 2, 5)], '<circle cx="70" cy="112" r="6" fill="#facc15" stroke="#222" stroke-width="1.6"/><circle cx="146" cy="122" r="6" fill="#facc15" stroke="#222" stroke-width="1.6"/>', 1),
  outfit('fa2-bag', 'Handbag', [BG(7), path('M60 80 Q60 30 100 30 Q140 30 140 80', 3).t ? ell(100, 56, 38, 36, 8) : null, rect(40, 80, 120, 90, 1, 14), rect(40, 80, 120, 28, 3, 14), circ(100, 108, 10, 2)].filter(Boolean), line('M70 80Q70 36 100 36Q130 36 130 80', 5) + '<rect x="40" y="80" width="120" height="90" rx="14" fill="none" stroke="#222" stroke-width="2.2"/>', 1),
  outfit('fa2-hat', 'Sun Hat', [BG(5), ell(100, 118, 84, 26, 3), path('M54 118 Q54 56 100 56 Q146 56 146 118Z', 3), rect(54, 98, 92, 16, 8, 3), circ(146, 98, 12, 1), circ(146, 98, 5, 3)], '', 1),
  outfit('fa2-glasses', 'Cool Sunglasses', [BG(3), rect(26, 70, 66, 52, 6, 22), rect(108, 70, 66, 52, 6, 22), rect(92, 84, 16, 12, 2, 4)], line('M26 86L8 76M174 86L192 76') + '<path d="M40 84l16 0M120 84l16 0" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>', 0),
  outfit('fa2-tiara', 'Sparkle Tiara', [BG(7), path('M30 140 Q100 112 170 140 L170 152 Q100 126 30 152Z', 3), poly('52,134 62,84 80,126', 3), poly('84,124 100,60 116,124', 3), poly('120,126 138,84 148,134', 3), circ(100, 62, 9, 8), circ(62, 84, 7, 5), circ(138, 84, 7, 5)], '', 2),
  fashion2('fa2-ballet', 'Ballet Tutu', { dress: 8, dress2: 7, hair: 2, bow: 3, bg: 7, d: 2 }),
  fashion2('fa2-summer', 'Summer Beach', { dress: 3, dress2: 5, hair: 2, skin: 2, bow: 1, bg: 5, d: 2 }),
  fashion2('fa2-school', 'School Day', { dress: 6, dress2: 1, hair: 1, skin: 3, bow: 8, bg: 3, d: 1 }),
  fashion2('fa2-winter', 'Winter Coat', { dress: 1, dress2: 3, hair: 7, bow: 5, bg: 6, d: 2 }),
];
// small doll generator copy (kept local so library.js stays untouched)
function fashion2(id, name, o) {
  const { dress, dress2 = 8, hair, skin = 3, bow = 1, shoe = 6, bg = 5, d } = o;
  const r = [BG(bg), ell(100, 80, 44, 58, hair)];
  if (d >= 1) r.push(rect(52, 102, 16, 54, skin, 8), rect(132, 102, 16, 54, skin, 8));
  r.push(path('M76 100 Q100 92 124 100 L160 186 Q100 196 40 186Z', dress));
  if (d >= 2) r.push(path('M52 150 Q76 162 100 150 Q124 162 148 150 L160 186 Q100 196 40 186Z', dress2));
  if (d >= 1) r.push(rect(76, 112, 48, 9, dress2, 4));
  if (d >= 2) r.push(ell(84, 192, 14, 6, shoe), ell(116, 192, 14, 6, shoe));
  r.push(circ(100, 62, 28, skin));
  if (d >= 1) r.push(path('M72 60 Q72 30 100 30 Q128 30 128 60 Q112 44 100 44 Q86 44 72 60Z', hair));
  if (d >= 2) r.push(poly('128,40 150,26 150,54', bow), poly('128,40 106,26 106,54', bow), circ(128, 40, 7, 3));
  return mk(id, name, 'Fashion', r, eye(88, 62, 5) + eye(112, 62, 5) + line('M91 74q9 7 18 0') + '<circle cx="80" cy="72" r="4" fill="#ff7b9c" opacity=".4"/><circle cx="120" cy="72" r="4" fill="#ff7b9c" opacity=".4"/>');
}

export const LIBRARY2 = [...CASTLES, ...SCENERY, ...CARS2, ...SPACE2, ...SHIPS, ...FASHION2];
