// Original cartoon character avatars (SVG, drawn for this app). No licensed characters.
// Humans take a skin tone (t); the rest ignore it. Every avatar sits on a colour chosen by the player.
export const TONES = ['#FFDDBA', '#F3BA8C', '#CE9061', '#955F3B', '#5E3B28'];
const INK = '#241B36';
const eyes = (y = 35, dx = 6.5) => `<circle cx="${32 - dx}" cy="${y}" r="2.6" fill="${INK}"/><circle cx="${32 + dx}" cy="${y}" r="2.6" fill="${INK}"/><circle cx="${32 - dx + .9}" cy="${y - .9}" r=".9" fill="#fff"/><circle cx="${32 + dx + .9}" cy="${y - .9}" r=".9" fill="#fff"/>`;
const smile = (y = 42, w = 5) => `<path d="M${32 - w} ${y}q${w} ${w} ${w * 2} 0" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
const cheeks = '<circle cx="21" cy="40" r="2.6" fill="#FF7B9C" opacity=".35"/><circle cx="43" cy="40" r="2.6" fill="#FF7B9C" opacity=".35"/>';
const face = (skin, r = 17, cy = 36) => `<circle cx="32" cy="${cy}" r="${r}" fill="${skin}"/>`;
const std = (skin) => face(skin) + eyes() + smile() + cheeks;

// key, display name, human (uses skin tone), draw(skin)
export const CHARS = [
  ['knight', 'Brave Knight', true, (s) => `<path d="M32 12q10-2 14 6q-8 0-14-2z" fill="#EF4444"/><circle cx="32" cy="36" r="19" fill="#B6BFCB"/>${face(s, 14, 38)}${eyes(37)}${smile(44, 4)}<path d="M13 34a19 19 0 0138 0v-4a19 19 0 00-38 0z" fill="#8B95A5"/><rect x="29.500" y="18" width="5" height="12" rx="2.500" fill="#6B7280"/>`],
  ['royal', 'Royal Star', true, (s) => `<path d="M11 42c0-17 8-26 21-26s21 9 21 26c0 9-3 14-7 17V42H18v17c-4-3-7-8-7-17z" fill="#7C3AED"/>${std(s)}<path d="M19 24l3.500-9 5.500 6 4-9 4 9 5.500-6 3.500 9z" fill="#FACC15"/><circle cx="32" cy="22" r="1.800" fill="#EF4444"/>`],
  ['astro', 'Space Explorer', true, (s) => `<circle cx="32" cy="34" r="26" fill="#E5E7EB"/><circle cx="32" cy="35" r="20" fill="#1E3A8A"/>${face(s, 15, 36)}${eyes()}${smile()}<path d="M22 24q6-5 14-3" stroke="#fff" stroke-width="2.500" fill="none" stroke-linecap="round" opacity=".6"/><rect x="26" y="55" width="12" height="6" rx="3" fill="#EF4444"/>`],
  ['ninja', 'Shadow Ninja', true, (s) => `<circle cx="32" cy="35" r="21" fill="#1F2937"/><rect x="14" y="29" width="36" height="13" rx="6.500" fill="${s}"/>${eyes(35.500, 7)}<rect x="12" y="23" width="40" height="5.500" rx="2.500" fill="#EF4444"/><path d="M50 24l8 4-8 2z" fill="#EF4444"/>`],
  ['pirate', 'Pirate Captain', true, (s) => `${std(s)}<path d="M13 27C18 11 46 11 51 27z" fill="#1F2937"/><rect x="11" y="25" width="42" height="5" rx="2.500" fill="#374151"/><circle cx="32" cy="20" r="3" fill="#F3F4F6"/><circle cx="25.500" cy="35" r="5" fill="#111827"/><path d="M15 29l11 6" stroke="#111827" stroke-width="2"/>`],
  ['wizard', 'Star Wizard', true, (s) => `<path d="M19 46q13 22 26 0z" fill="#F3F4F6"/>${std(s)}<path d="M16 27L32 3l16 24z" fill="#4F46E5"/><rect x="11" y="25" width="42" height="6" rx="3" fill="#4338CA"/><path d="M32 11l1.600 3.400 3.600.4-2.700 2.500.8 3.600-3.300-1.900-3.300 1.900.8-3.600-2.700-2.500 3.600-.4z" fill="#FACC15"/>`],
  ['fairy', 'Sparkle Fairy', true, (s) => `<ellipse cx="12" cy="30" rx="9" ry="14" fill="#C4B5FD" opacity=".75" transform="rotate(-20 12 30)"/><ellipse cx="52" cy="30" rx="9" ry="14" fill="#C4B5FD" opacity=".75" transform="rotate(20 52 30)"/><circle cx="32" cy="17" r="7" fill="#F472B6"/>${face(s)}<path d="M15 33c4-14 30-14 34 0-6-6-28-6-34 0z" fill="#F472B6"/>${eyes()}${smile()}${cheeks}<circle cx="24" cy="21" r="2.200" fill="#FACC15"/><circle cx="32" cy="19" r="2.200" fill="#34D399"/><circle cx="40" cy="21" r="2.200" fill="#FACC15"/>`],
  ['hero', 'Super Hero', true, (s) => `<path d="M12 56l20-9 20 9v8H12z" fill="#2563EB"/>${face(s)}<path d="M14 21c4-10 32-10 36 0-4-3-32-3-36 0z" fill="#1F2937"/><path d="M14 30q18-8 36 0v7q-18 4-36 0z" fill="#EF4444"/><circle cx="25.500" cy="34" r="3.200" fill="#fff"/><circle cx="38.500" cy="34" r="3.200" fill="#fff"/><circle cx="26" cy="34.500" r="1.600" fill="${INK}"/><circle cx="39" cy="34.500" r="1.600" fill="${INK}"/>${smile(43)}`],
  ['mermaid', 'Ocean Mermaid', true, (s) => `<path d="M11 42c0-17 8-26 21-26s21 9 21 26c0 9-4 15-9 18V42H20v18c-5-3-9-9-9-18z" fill="#14B8A6"/>${std(s)}<path d="M22 22q-6 0-6 6 5 0 6-6z" fill="#FBCFE8"/><path d="M42 22q6 0 6 6-5 0-6-6z" fill="#FBCFE8"/><circle cx="32" cy="20" r="3.500" fill="#F9A8D4"/>`],
  ['dragon', 'Friendly Dragon', false, () => `<path d="M16 22l-5-12 11 6zM48 22l5-12-11 6z" fill="#FACC15"/><path d="M24 17l3-7 3 7zM34 17l3-7 3 7z" fill="#16A34A"/>${face('#4ADE80')}<ellipse cx="32" cy="43" rx="10" ry="7" fill="#86EFAC"/><circle cx="28" cy="43" r="1.400" fill="${INK}"/><circle cx="36" cy="43" r="1.400" fill="${INK}"/>${eyes(33)}<path d="M26 48q6 4 12 0" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>`],
  ['dino', 'Dino Pal', false, () => `<path d="M20 22l3-8 3 7 3-9 3 9 3-7 3 8z" fill="#F97316"/>${face('#84CC16')}<circle cx="24" cy="30" r="2" fill="#65A30D"/><circle cx="41" cy="44" r="2.500" fill="#65A30D"/>${eyes(35)}<path d="M25 43q7 6 14 0" stroke="${INK}" stroke-width="2.200" fill="none" stroke-linecap="round"/><path d="M29 45l1.500 2.500L32 45zM33 45l1.500 2.500L36 45z" fill="#fff"/>`],
  ['robot', 'Beep Bot', false, () => `<path d="M32 18V9" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="8" r="3.500" fill="#F43F5E"/><rect x="11" y="30" width="6" height="12" rx="3" fill="#FACC15"/><rect x="47" y="30" width="6" height="12" rx="3" fill="#FACC15"/><rect x="14" y="18" width="36" height="34" rx="11" fill="#6366F1"/><rect x="19" y="25" width="26" height="19" rx="8" fill="#E0E7FF"/><circle cx="26" cy="33" r="3.500" fill="none" stroke="#6366F1" stroke-width="2.600"/><path d="M35 30l7 7M42 30l-7 7" stroke="#F43F5E" stroke-width="2.600" stroke-linecap="round"/><path d="M26 40q6 4 12 0" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>`],
  ['alien', 'Cosmo Alien', false, () => `<path d="M24 20L18 7M40 20l6-13" stroke="#15803D" stroke-width="2.600" stroke-linecap="round"/><circle cx="18" cy="6" r="3.600" fill="#F472B6"/><circle cx="46" cy="6" r="3.600" fill="#F472B6"/><ellipse cx="32" cy="36" rx="19" ry="20" fill="#86EFAC"/><ellipse cx="24" cy="35" rx="6" ry="8" fill="${INK}" transform="rotate(12 24 35)"/><ellipse cx="40" cy="35" rx="6" ry="8" fill="${INK}" transform="rotate(-12 40 35)"/><circle cx="26" cy="32" r="2" fill="#fff"/><circle cx="42" cy="32" r="2" fill="#fff"/><path d="M27 48q5 3 10 0" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>`],
  ['unicorn', 'Rainbow Unicorn', false, () => `<path d="M32 3l4 15h-8z" fill="#FACC15"/><path d="M12 30c-3-12 4-20 12-20-6 8-6 16-5 22zM52 30c3-12-4-20-12-20 6 8 6 16 5 22z" fill="#F472B6"/><path d="M14 26c-1-8 3-13 8-15-3 6-3 12-3 17z" fill="#60A5FA"/><path d="M50 26c1-8-3-13-8-15 3 6 3 12 3 17z" fill="#60A5FA"/>${face('#FFFFFF')}<path d="M20 16l-4-9 9 5zM44 16l4-9-9 5z" fill="#E5E7EB"/>${eyes()}${smile()}<circle cx="21" cy="40" r="2.800" fill="#F9A8D4" opacity=".6"/><circle cx="43" cy="40" r="2.800" fill="#F9A8D4" opacity=".6"/>`],
  ['cat', 'Hero Cat', false, () => `<path d="M14 28l-1-18 14 9zM50 28l1-18-14 9z" fill="#F97316"/><path d="M17 24l-.5-8 6 4zM47 24l.5-8-6 4z" fill="#FBCFE8"/>${face('#FDBA74')}<path d="M28 31l4 3 4-3" fill="none"/><path d="M13 28q19-8 38 0v6q-19 4-38 0z" fill="#1F2937" opacity=".0"/>${eyes()}<path d="M29 40l3 2.500 3-2.500z" fill="#F43F5E"/><path d="M32 42.500q-3 4-6 2M32 42.500q3 4 6 2" stroke="${INK}" stroke-width="1.800" fill="none" stroke-linecap="round"/><path d="M14 38l-9-2M14 42l-9 3M50 38l9-2M50 42l9 3" stroke="${INK}" stroke-width="1.500" stroke-linecap="round"/>`],
  ['panda', 'Pocket Panda', false, () => `<circle cx="16" cy="19" r="7.500" fill="${INK}"/><circle cx="48" cy="19" r="7.500" fill="${INK}"/>${face('#fff', 19)}<ellipse cx="24" cy="35" rx="5.500" ry="7" fill="${INK}" transform="rotate(18 24 35)"/><ellipse cx="40" cy="35" rx="5.500" ry="7" fill="${INK}" transform="rotate(-18 40 35)"/><circle cx="24.500" cy="34.500" r="2" fill="#fff"/><circle cx="39.500" cy="34.500" r="2" fill="#fff"/><ellipse cx="32" cy="43" rx="3.500" ry="2.500" fill="${INK}"/><path d="M27 47q5 4 10 0" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>`],
  ['explorer', 'Jungle Explorer', true, (s) => `${std(s)}<path d="M14 27C18 12 46 12 50 27z" fill="#D6A25C"/><ellipse cx="32" cy="27" rx="24" ry="4.500" fill="#C28A43"/><rect x="17" y="21" width="30" height="4.500" rx="2" fill="#7C4A1D"/>`],
  ['chef', 'Little Chef', true, (s) => `${std(s)}<path d="M18 26c-6-1-8-10-1-12 1-7 12-9 15-3 3-6 14-4 15 3 7 2 5 11-1 12z" fill="#fff" stroke="#E5E7EB" stroke-width="1.500"/><rect x="19" y="24" width="26" height="5" rx="2" fill="#F3F4F6"/>`],
  ['scientist', 'Mad Scientist', true, (s) => `<path d="M12 30c-4-6 0-18 8-14-4-6 8-12 12-6 4-6 16 0 12 6 8-4 12 8 8 14z" fill="#F3F4F6"/>${std(s)}<rect x="15" y="22" width="34" height="9" rx="4.500" fill="#374151"/><circle cx="25" cy="26.500" r="3.800" fill="#7DD3FC"/><circle cx="39" cy="26.500" r="3.800" fill="#7DD3FC"/>`],
  ['racer', 'Speedy Racer', true, (s) => `${face(s, 16, 38)}${eyes(38)}${smile(45, 4)}<path d="M12 38C12 20 22 14 32 14s20 6 20 24c-3-6-8-8-20-8s-17 2-20 8z" fill="#EF4444"/><path d="M30 14h4v14h-4z" fill="#fff"/><rect x="17" y="30" width="30" height="7" rx="3.500" fill="#1F2937" opacity=".0"/><path d="M14 36q18-9 36 0" stroke="#fff" stroke-width="2.200" fill="none" opacity=".5"/>`],
  ['viking', 'Viking Hero', true, (s) => `<path d="M17 44q15 24 30 0z" fill="#EA580C"/>${std(s)}<path d="M13 28a19 19 0 0138 0z" fill="#9CA3AF"/><path d="M14 27q-10-1-9-13 5 4 10 8zM50 27q10-1 9-13-5 4-10 8z" fill="#F3F4F6"/><rect x="29.500" y="12" width="5" height="16" rx="2.500" fill="#6B7280"/>`],
  ['cowboy', 'Sunny Cowboy', true, (s) => `${std(s)}<path d="M17 27c0-11 6-14 15-14s15 3 15 14z" fill="#B45309"/><path d="M6 27q26-9 52 0-26 7-52 0z" fill="#92400E"/><path d="M18 22h28" stroke="#FCD34D" stroke-width="2.500"/>`],
  ['elf', 'Forest Elf', true, (s) => `<path d="M14 36L3 28l12-2zM50 36l11-8-12-2z" fill="${s}"/>${std(s)}<path d="M14 28C16 10 40 4 52 18c-6-2-14 0-20 3-6 2-12 4-18 7z" fill="#16A34A"/><path d="M52 18l6-4-2 8z" fill="#FACC15"/>`],
  ['detective', 'Super Sleuth', true, (s) => `${std(s)}<path d="M15 28c0-12 8-16 17-16s17 4 17 16z" fill="#9A7B4F"/><path d="M32 12c-4 0-6-4-4-6 4 2 8 2 8 0-2 4 0 6-4 6z" fill="#7C5E36"/><rect x="13" y="26" width="38" height="4.500" rx="2" fill="#6B5230"/><circle cx="48" cy="46" r="7" fill="none" stroke="#6B7280" stroke-width="3"/><path d="M53 51l6 6" stroke="#6B7280" stroke-width="3.500" stroke-linecap="round"/><circle cx="48" cy="46" r="5" fill="#BAE6FD" opacity=".5"/>`],
];

// ---- original superheroes (no licensed characters): male and female, many colour schemes ----
const emb = (kind, c) => ({
  star: `<path d="M32 53l1.800 3.800 4.200.5-3.100 2.900.8 4.100-3.700-2-3.700 2 .8-4.100-3.100-2.900 4.200-.5z" fill="${c}"/>`,
  bolt: `<path d="M34 52l-6 8h4l-2 6 7-9h-4z" fill="${c}"/>`,
  flame: `<path d="M32 52q6 6 3 11-3 3-6 0-3-5 3-11z" fill="${c}"/>`,
  circle: `<circle cx="32" cy="58" r="5" fill="${c}"/>`,
  shield: `<path d="M26 53h12v6q0 4-6 7-6-3-6-7z" fill="${c}"/>`,
  wave: `<path d="M24 58q4-5 8 0t8 0" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  heart: `<path d="M32 64l-6-6q-2-4 2-5 3 0 4 3 1-3 4-3 4 1 2 5z" fill="${c}"/>`,
}[kind]);
function superhero(o) {
  const { skin, suit, cape, hair, hairStyle = 'short', mask, em = 'star', emc = '#FACC15', cowl, goggles, helmet, visor } = o;
  let back = '', front = '';
  back += `<path d="M4 64Q6 42 32 40Q58 42 60 64Z" fill="${cape}"/>`;
  if (hairStyle === 'long') back += `<path d="M12 42c0-18 8-28 20-28s20 10 20 28v16H12z" fill="${hair}"/>`;
  if (hairStyle === 'pony') back += `<ellipse cx="50" cy="34" rx="6" ry="12" fill="${hair}" transform="rotate(-18 50 34)"/>`;
  if (hairStyle === 'pigtails') back += `<circle cx="13" cy="38" r="7" fill="${hair}"/><circle cx="51" cy="38" r="7" fill="${hair}"/>`;
  let body = `<path d="M10 64Q12 50 32 50Q52 50 54 64Z" fill="${suit}"/>` + emb(em, emc);
  let head = `<circle cx="32" cy="35" r="17" fill="${skin}"/>`;
  if (helmet) head = `<circle cx="32" cy="35" r="19" fill="${helmet}"/><path d="M17 36q0-9 15-9t15 9v6q-15 7-30 0z" fill="${visor || '#1E293B'}"/><ellipse cx="25" cy="36" rx="4.500" ry="2.600" fill="#7DD3FC"/><ellipse cx="39" cy="36" rx="4.500" ry="2.600" fill="#7DD3FC"/><path d="M32 16v10" stroke="${emc}" stroke-width="3" stroke-linecap="round"/>`;
  else {
    if (cowl) head = `<circle cx="32" cy="35" r="19" fill="${cowl}"/><ellipse cx="32" cy="40" rx="13" ry="11" fill="${skin}"/>`;
    const eyes = mask ? `<path d="M16 31Q32 24 48 31V39Q32 43 16 39Z" fill="${mask}"/><ellipse cx="25" cy="35" rx="4.200" ry="2.800" fill="#fff"/><ellipse cx="39" cy="35" rx="4.200" ry="2.800" fill="#fff"/>` : goggles ? `<rect x="14" y="29" width="36" height="12" rx="6" fill="#374151"/><circle cx="24" cy="35" r="4.800" fill="${goggles}"/><circle cx="40" cy="35" r="4.800" fill="${goggles}"/>` : `<circle cx="25.500" cy="35" r="2.600" fill="${INK}"/><circle cx="38.500" cy="35" r="2.600" fill="${INK}"/>`;
    head += eyes + `<path d="M27 44q5 4.500 10 0" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    if (!cowl) {
      if (hairStyle === 'short') head += `<path d="M15 32c0-12 8-17 17-17s17 5 17 17c-4-6-10-9-17-9s-13 3-17 9z" fill="${hair}"/>`;
      if (hairStyle === 'spiky') head += `<path d="M15 32L17 18 23 24 26 11 32 21 38 11 41 24 47 18 49 32c-4-5-10-8-17-8s-13 3-17 8z" fill="${hair}"/>`;
      if (hairStyle === 'long' || hairStyle === 'pony' || hairStyle === 'pigtails') head += `<path d="M15 33c0-12 8-18 17-18s17 6 17 18c-4-7-10-10-17-10s-13 3-17 10z" fill="${hair}"/>`;
    } else head += `<path d="M25 24l7-5 7 5" stroke="${emc}" stroke-width="2.400" fill="none" stroke-linecap="round"/>`;
  }
  return back + body + head + (o.extra || '');
}
const HEROES = [
  ['hero-sky', 'Sky Guardian', true, (s) => superhero({ skin: s, suit: '#2563EB', cape: '#DC2626', hair: '#241B36', mask: '#1E3A8A', em: 'star' })],
  ['hero-stargirl', 'Star Girl', true, (s) => superhero({ skin: s, suit: '#EC4899', cape: '#7C3AED', hair: '#FACC15', hairStyle: 'pony', mask: '#BE185D', em: 'star', emc: '#fff' })],
  ['hero-lightning', 'Lightning Kid', true, (s) => superhero({ skin: s, suit: '#FACC15', cape: '#B45309', hair: '#7C2D12', hairStyle: 'spiky', goggles: '#38BDF8', em: 'bolt', emc: '#DC2626' })],
  ['hero-thunder', 'Thunder Girl', true, (s) => superhero({ skin: s, suit: '#7C3AED', cape: '#312E81', hair: '#FDE68A', hairStyle: 'long', mask: '#4C1D95', em: 'bolt', emc: '#FDE047' })],
  ['hero-flame', 'Flame Hero', true, (s) => superhero({ skin: s, suit: '#DC2626', cape: '#7F1D1D', cowl: '#B91C1C', em: 'flame', emc: '#FB923C', mask: null })],
  ['hero-flamegirl', 'Flame Girl', true, (s) => superhero({ skin: s, suit: '#F97316', cape: '#C2410C', hair: '#7F1D1D', hairStyle: 'pigtails', mask: '#9A3412', em: 'flame', emc: '#FEF08A' })],
  ['hero-owl', 'Shadow Owl', true, (s) => superhero({ skin: s, suit: '#4C1D95', cape: '#1E1B4B', cowl: '#312E81', em: 'circle', emc: '#FDE047', extra: '<circle cx="22" cy="17" r="4" fill="#312E81"/><circle cx="42" cy="17" r="4" fill="#312E81"/>' })],
  ['hero-nightstar', 'Night Star', true, (s) => superhero({ skin: s, suit: '#1E3A8A', cape: '#0F172A', hair: '#E5E7EB', hairStyle: 'long', mask: '#0F172A', em: 'star', emc: '#E5E7EB' })],
  ['hero-steel', 'Steel Guardian', false, () => superhero({ suit: '#B91C1C', cape: '#1F2937', helmet: '#E5E7EB', visor: '#1E293B', em: 'circle', emc: '#FACC15' })],
  ['hero-shield', 'Shield Defender', true, (s) => superhero({ skin: s, suit: '#15803D', cape: '#166534', hair: '#7C2D12', mask: '#14532D', em: 'shield', emc: '#FACC15' })],
  ['hero-wave', 'Wave Rider', true, (s) => superhero({ skin: s, suit: '#0D9488', cape: '#0F766E', hair: '#0F172A', hairStyle: 'spiky', mask: '#115E59', em: 'wave', emc: '#CFFAFE' })],
  ['hero-wind', 'Wind Girl', true, (s) => superhero({ skin: s, suit: '#38BDF8', cape: '#E0F2FE', hair: '#7C2D12', hairStyle: 'long', goggles: '#FDE047', em: 'heart', emc: '#fff' })],
];
CHARS.push(...HEROES);

export const charKeys = CHARS.map((c) => c[0]);
export function charSvg(key, tone = 0) {
  const c = CHARS.find((x) => x[0] === key) || CHARS[0];
  return `<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">${c[3](TONES[tone % TONES.length])}</svg>`;
}
