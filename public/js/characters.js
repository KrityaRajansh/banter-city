// The characters people can play as, one each. Twelve are free. The last six
// are locked until their puzzle at the exit gate is solved on this device.
// The same ids are listed in party/faces.js.
import { art, crown, goat, guard, parrot } from './art.js';
import { load, save } from './store.js';

const { p, oval, g, svg, range, flower, nanaJi, bust, RED, HALDI, PAPER, MOR, INK, PINK, SKIN, GREEN } = art;
const BOX = '0 -6 160 186'; // everyone stands on y = 172

const dot = (x, y, r = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/>`;
const eyes = (a, b, y, r = 8) => p(oval(a, y, r), '#fff', 3.5) + p(oval(b, y, r), '#fff', 3.5) + dot(a + 1, y + 1) + dot(b - 1, y + 1);
const feet = (a, b, y, colour) => p(`M${a},${y} L${a},166 M${b},${y} L${b},166`, 'none', 7) + p(oval(a - 4, 168, 11, 6), colour, 4) + p(oval(b + 4, 168, 11, 6), colour, 4);
const cheeks = (a, b, y) => p(oval(a, y, 7, 5), PINK, 0) + p(oval(b, y, 7, 5), PINK, 0);

const master = () => svg('-20 -8 280 372',
  p('M84,290 L82,346 L108,346 L114,290Z M128,290 L132,346 L158,346 L156,290Z', PAPER), p('M108,342 L78,342 Q58,342 58,358 L108,358Z M132,342 L162,342 Q182,342 182,358 L132,358Z', INK, 3), bust());

const nana = () => svg('-80 -48 160 228',
  p('M-34,104 L-38,166 L-4,166 L0,120 L6,166 L38,166 L34,104Z', '#fff'), p('M-20,108 L-16,160 M20,108 L18,160', 'none', 3),
  p(oval(-24, 170, 15, 7), RED, 4), p(oval(24, 170, 15, 7), RED, 4),
  nanaJi(0, 0), p('M62,176 L62,84 Q62,68 48,70', 'none', 7));

const dadi = () => svg(BOX, feet(66, 94, 156, RED),
  p('M44,162 Q42,110 80,98 Q118,110 116,162Z', PINK), p('M60,104 Q92,126 114,162 L88,162 Q70,132 50,118Z', HALDI),
  p(oval(80, 16, 15, 12), '#fff'), p(oval(80, 62, 31, 35), SKIN),
  p('M48,64 Q44,24 80,24 Q116,24 112,64 Q104,42 80,38 Q56,42 48,64Z', '#fff'), p(oval(80, 47, 4), RED, 0),
  p(oval(67, 64, 11), '#fff', 4), p(oval(94, 64, 11), '#fff', 4), p('M78,63 L83,63', 'none', 4), dot(69, 65), dot(92, 65),
  p('M68,83 Q80,93 92,83', 'none', 4), p(oval(47, 76, 4), HALDI, 3), p(oval(113, 76, 4), HALDI, 3));

const haathi = () => svg(BOX,
  p('M46,120 L44,170 L68,170 L70,150 L90,150 L92,170 L116,170 L114,120Z', '#8fa9b4'), p('M50,164 L62,164 M98,164 L110,164', 'none', 3),
  p('M42,130 Q42,104 80,102 Q118,104 118,130 L114,150 L46,150Z', '#8fa9b4'), p('M54,106 L106,106 L102,134 L80,142 L58,134Z', RED, 4), flower(80, 120, 7, HALDI, PAPER),
  p('M50,36 Q12,26 8,62 Q8,96 44,92Z', '#8fa9b4'), p('M110,36 Q148,26 152,62 Q152,96 116,92Z', '#8fa9b4'), p('M42,48 Q22,46 20,64 Q22,80 40,80Z', PINK, 0), p('M118,48 Q138,46 140,64 Q138,80 120,80Z', PINK, 0),
  p(oval(80, 60, 39, 38), '#8fa9b4'), p('M54,34 Q80,18 106,34 L80,58Z', HALDI, 4), p(oval(80, 38, 5), RED, 3),
  p('M56,86 L50,104 L64,96Z M104,86 L110,104 L96,96Z', '#fff', 4),
  g('trunk', p('M68,72 Q64,116 74,128 Q90,140 104,126 L96,116 Q88,122 86,112 Q86,92 92,72Z', '#8fa9b4'), p('M69,90 L86,90 M69,102 L85,102', 'none', 3)), eyes(58, 102, 64, 7));

const bandar = () => svg(BOX,
  p('M110,150 Q150,150 144,112 Q138,92 122,104', 'none', 8), feet(66, 94, 156, '#8a5228'),
  p('M48,162 Q44,112 80,102 Q116,112 112,162Z', '#8a5228'), p(oval(80, 138, 18, 21), '#e9bd8c', 4),
  p(oval(40, 60, 14), '#e9bd8c'), p(oval(120, 60, 14), '#e9bd8c'), p(oval(80, 60, 38, 37), '#8a5228'), p('M74,24 Q78,8 88,16', 'none', 5),
  p('M54,58 Q56,38 80,48 Q104,38 106,58 Q112,88 80,92 Q48,88 54,58Z', '#e9bd8c', 4), eyes(69, 91, 58, 7), p('M62,74 Q80,92 98,74', 'none', 4.5), dot(77, 69, 2.5), dot(83, 69, 2.5),
  p('M34,96 Q26,128 52,136 Q42,122 44,96Z', HALDI, 4), p('M54,118 Q36,122 40,130', 'none', 7));

const joker = () => svg(BOX, feet(64, 96, 154, HALDI),
  p('M44,160 Q42,116 80,104 Q118,116 116,160Z', MOR), p(oval(80, 126, 6), HALDI, 3.5), p(oval(80, 146, 6), HALDI, 3.5),
  range(6, (i) => p(oval(50 + i * 12, 106 + (i === 0 || i === 5 ? -3 : 1), 9), i % 2 ? RED : PAPER, 3.5)),
  p(oval(42, 58, 17), RED), p(oval(118, 58, 17), RED), p(oval(80, 62, 34, 36), PAPER),
  p('M58,34 L86,-14 L106,36 Q80,26 58,34Z', HALDI), p(oval(86, -14, 7), RED, 3.5), p('M70,14 L94,8', 'none', 4),
  eyes(67, 93, 56, 8), p('M67,42 L67,46 M93,42 L93,46', 'none', 4), p(oval(80, 70, 9), RED, 4), p('M56,78 Q80,108 104,78 Q80,90 56,78Z', RED, 4));

const samosa = () => svg(BOX, feet(60, 100, 142, MOR),
  p('M30,96 Q14,94 12,112 M130,96 Q148,90 150,74', 'none', 7),
  p('M80,10 Q92,10 142,128 Q146,146 128,146 L32,146 Q14,146 18,128 Q68,10 80,10Z', '#dd9136'),
  p('M24,134 Q34,126 44,135 Q54,126 64,135 Q74,126 84,135 Q94,126 104,135 Q114,126 124,135 Q132,128 138,134', 'none', 4),
  p('M76,28 L68,46 M88,34 L92,46', 'none', 3.5), eyes(66, 94, 80, 10), cheeks(50, 110, 98), p('M66,100 Q80,116 94,100Z', RED, 4));

const auto = () => svg(BOX,
  p('M26,142 L26,166 L42,166 L42,142Z M118,142 L118,166 L134,166 L134,142Z', INK, 3), p('M70,146 L70,172 L90,172 L90,146Z', INK, 3),
  p('M18,150 L20,84 Q24,68 80,68 Q136,68 140,84 L142,150Z', GREEN),
  p('M22,86 Q24,18 80,18 Q136,18 138,86Z', HALDI), p('M38,82 Q40,38 80,38 Q120,38 122,82Z', '#d5ebe6', 4),
  eyes(62, 98, 62, 11), p('M10,88 L22,92 M150,88 L138,92', 'none', 6), p(oval(80, 104, 12), PAPER, 4), p('M44,124 Q80,146 116,124', 'none', 5), cheeks(40, 120, 112),
  p('M66,18 L66,6 L94,6 L94,18Z', PAPER, 4));

const bhoot = () => svg(BOX,
  // A bhoot's feet point backwards, as every cousin knows
  p('M66,150 L66,166 M94,150 L94,166', 'none', 6), p(oval(74, 168, 11, 5), SKIN, 4), p(oval(86, 168, 11, 5), SKIN, 4),
  p('M38,82 Q18,72 14,90 Q20,108 40,108Z M122,82 Q142,72 146,90 Q140,108 120,108Z', '#fff'),
  p('M34,156 Q30,18 80,16 Q130,18 126,156 L111,144 L96,158 L80,144 L64,158 L49,144Z', '#fff'),
  p(oval(64, 64, 9, 13), INK, 0), p(oval(98, 64, 9, 13), INK, 0), `<circle cx="67" cy="59" r="3" fill="#fff"/><circle cx="101" cy="59" r="3" fill="#fff"/>`,
  cheeks(48, 114, 84), p(oval(81, 94, 12, 14), INK, 0), p('M74,98 Q81,92 88,98 L87,110 Q81,116 75,110Z', RED, 3));

/* ---------- The locked six ---------- */
const PURPLE = '#6a4390', BLUE = '#2a6f9e', TIN = '#a9bcc2';
const turn = (deg, x, y, ...parts) => `<g transform="rotate(${deg} ${x} ${y})">${parts.join('')}</g>`;
const star = (x, y, r, fill = HALDI, w = 3) => p('M' + Array.from({ length: 10 }, (_, i) => {
  const a = (i * Math.PI) / 5 - Math.PI / 2, far = i % 2 ? r * 0.45 : r;
  return `${(x + Math.cos(a) * far).toFixed(1)},${(y + Math.sin(a) * far).toFixed(1)}`;
}).join(' L') + 'Z', fill, w);

const mor = () => svg(BOX,
  range(9, (i) => turn((i - 4) * 25, 80, 112,
    p('M80,112 Q58,64 66,34 Q80,16 94,34 Q102,64 80,112Z', i % 2 ? GREEN : MOR, 4), p(oval(80, 42, 10, 12), HALDI, 3), p(oval(80, 44, 5.5, 7), BLUE, 2.5))),
  p('M70,150 L68,166 M90,150 L92,166 M58,169 L68,165 L78,169 M82,169 L92,165 L102,169', 'none', 5),
  p('M80,84 Q108,96 110,126 Q108,154 80,154 Q52,154 50,126 Q52,96 80,84Z', BLUE),
  p('M62,122 Q80,136 98,122 M66,136 Q80,147 94,136', 'none', 3), range(5, (i) => p(oval(62 + i * 9, 102 + [0, 4, 5, 4, 0][i], 5), i % 2 ? RED : HALDI, 2.5)),
  p('M80,46 L80,22 M72,48 L64,27 M88,48 L96,27', 'none', 3.5), p(oval(80, 19, 5), HALDI, 3), p(oval(62, 24, 5), RED, 3), p(oval(98, 24, 5), RED, 3),
  p(oval(80, 70, 25, 26), BLUE), eyes(70, 90, 66, 8), p('M72,78 L88,78 L80,91Z', HALDI, 4), cheeks(60, 100, 80));

const sher = () => svg(BOX,
  p('M112,146 Q150,150 146,116', 'none', 8), p('M146,120 Q130,104 146,92 Q162,104 146,120Z', '#a8431d', 4), feet(64, 96, 156, HALDI),
  p('M46,162 Q44,118 80,108 Q116,118 114,162Z', HALDI), p('M62,160 Q64,130 80,126 Q96,130 98,160Z', PAPER, 0),
  range(14, (i) => { const a = (i * Math.PI) / 7; return p(oval(80 + Math.cos(a) * 42, 62 + Math.sin(a) * 40, 15), i % 2 ? '#a8431d' : RED, 4); }), p(oval(80, 62, 43, 41), '#a8431d', 0),
  p(oval(52, 36, 10), HALDI, 4), p(oval(108, 36, 10), HALDI, 4), p(oval(80, 64, 33, 32), HALDI),
  p('M56,46 L72,51 M104,46 L88,51', 'none', 5), eyes(67, 93, 60, 8), p(oval(70, 78, 13, 11), PAPER, 3.5), p(oval(90, 78, 13, 11), PAPER, 3.5),
  p('M71,68 L89,68 L80,78Z', INK, 3), p('M74,89 L77,97 L80,90 L83,97 L86,89', '#fff', 3), p('M58,78 L42,75 M58,83 L43,86 M102,78 L118,75 M102,83 L117,86', 'none', 2.5),
  p('M80,116 L58,106 L58,128Z M80,116 L102,106 L102,128Z', MOR, 4), p(oval(80, 117, 6), PAPER, 3.5));

const jaadugar = () => svg(BOX, feet(66, 94, 158, HALDI),
  p('M52,102 Q18,124 14,164 L146,164 Q142,124 108,102Z', PURPLE), star(31, 148, 8), star(128, 142, 8), star(37, 126, 5, PAPER, 2.5), star(121, 122, 5, PAPER, 2.5),
  p('M58,104 Q80,116 102,104 L106,164 L54,164Z', RED), p('M80,112 L80,162', 'none', 3), range(3, (i) => p(oval(80, 122 + i * 15, 4), HALDI, 3)),
  p(oval(80, 74, 30, 32), SKIN), p('M48,60 Q38,24 66,12 Q98,0 114,30 Q120,48 112,60 Q80,42 48,60Z', PURPLE), p('M50,54 Q74,20 112,26 M58,30 Q78,10 104,18', 'none', 3.5),
  p('M80,28 Q66,2 82,-14 Q104,-6 92,28Z', PAPER, 4), p('M86,24 Q84,4 83,-8', 'none', 2.5), p('M84,24 L95,36 L84,49 L73,36Z', HALDI, 4), p(oval(84, 36, 4), RED, 2.5),
  eyes(68, 92, 72, 8), p('M58,60 L74,63 M102,60 L86,63', 'none', 4), p('M80,86 Q66,80 54,90 Q44,94 44,80 M80,86 Q94,80 106,90 Q116,94 116,80', 'none', 6), p('M72,96 Q80,102 88,96', 'none', 3.5), p('M74,104 L86,104 L80,117Z', INK, 3),
  p('M118,118 L142,82', 'none', 6), star(146, 72, 14), p('M146,46 L146,52 M126,58 L131,62 M160,92 L155,87', 'none', 3), p(oval(120, 116, 8), SKIN, 4));

const superdadi = () => svg(BOX,
  p('M56,98 Q22,116 4,160 Q26,150 34,166 Q56,150 80,164 Q104,150 126,166 Q134,150 152,158 Q138,116 104,98Z', RED), feet(66, 94, 156, HALDI),
  p('M48,162 Q46,112 80,98 Q114,112 112,162Z', MOR), p('M50,146 L110,146 L112,162 L48,162Z', HALDI, 4), p('M80,106 L99,114 L80,140 L61,114Z', HALDI, 4), p('M75,112 L75,127 Q88,125 88,119.5 Q88,113 75,112Z', RED, 3),
  p('M52,112 Q36,122 40,140 L54,134', MOR, 5), p('M106,114 Q136,112 144,88 L131,82 Q124,98 102,100', MOR, 5),
  turn(100, 140, 54, p('M120,46 L160,46 L160,62 L120,62Z', '#c98d4f', 4), p('M112,50 L120,50 L120,58 L112,58Z M160,50 L168,50 L168,58 L160,58Z', '#8a5228', 3)), p(oval(138, 78, 9), SKIN, 4),
  p(oval(80, 10, 15, 12), '#fff'), p(oval(80, 58, 31, 35), SKIN), p('M48,60 Q44,20 80,20 Q116,20 112,60 Q104,38 80,34 Q56,38 48,60Z', '#fff'), p(oval(80, 42, 4), RED, 0),
  p('M46,52 Q64,44 80,53 Q96,44 114,52 Q116,72 96,73 Q86,73 80,65 Q74,73 64,73 Q44,72 46,52Z', RED, 4), p(oval(65, 60, 10), '#fff', 4), p(oval(95, 60, 10), '#fff', 4), dot(68, 61), dot(98, 61),
  p('M66,80 Q82,90 96,76', 'none', 4.5), p(oval(47, 74, 4), HALDI, 3), p(oval(113, 74, 4), HALDI, 3));

const naag = () => svg(BOX,
  p('M62,142 Q50,116 66,100 L98,100 Q88,116 100,142Z', GREEN), p('M70,112 L88,112 M68,126 L88,126', 'none', 3.5),
  p('M80,-2 Q128,6 126,54 Q122,98 80,112 Q38,98 34,54 Q32,6 80,-2Z', GREEN), p('M80,12 Q112,18 111,54 Q108,86 80,98 Q52,86 49,54 Q48,18 80,12Z', HALDI, 4), p('M59,84 L101,84 M68,93 L92,93', 'none', 3),
  p('M80,18 Q112,18 111,48 Q108,78 80,80 Q52,78 49,48 Q48,18 80,18Z', '#8cc152', 4), p('M48,36 L112,36 L110,44 Q106,55 95,55 Q84,54 82,43 L78,43 Q76,54 65,55 Q54,55 50,44Z', INK, 3), '<path d="M57,42 L64,42 M89,42 L96,42" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>',
  dot(76, 60, 1.8), dot(84, 60, 1.8), p('M62,63 Q82,76 99,61', 'none', 4), p('M84,69 L85,78 L79,85 M85,78 L92,84', 'none', 3), p('M80,20 L86,26 L80,32 L74,26Z', RED, 2.5),
  range(7, (i) => p(oval(60 + i * 7, 104 + [0, 5, 8, 9, 8, 5, 0][i], 4.5), HALDI, 2.5)), p(oval(81, 121, 8), HALDI, 3), 
  p('M20,132 Q80,150 140,132 L128,170 Q80,180 32,170Z', '#c98d4f'), p('M20,132 Q80,116 140,132 Q80,150 20,132Z', 'none', 5), p('M27,150 Q80,166 133,150 M44,140 L50,172 M68,143 L70,175 M92,143 L90,175 M116,140 L110,172', 'none', 3));

const robot = () => svg(BOX,
  p('M126,112 L146,112 M146,112 Q136,92 150,92 Q162,100 146,112 Q136,132 150,132 Q162,124 146,112Z', HALDI, 4),
  p('M58,146 L58,162 M102,146 L102,162', 'none', 9), p('M40,160 L72,160 L72,172 L36,172Z M88,160 L120,160 L124,172 L88,172Z', RED, 4),
  p('M38,104 Q16,110 20,136', 'none', 7), p('M12,134 Q20,126 28,134 L27,148 L21,141 L13,147Z', HALDI, 4), p('M122,104 Q134,86 128,72', 'none', 7), p('M119,72 Q127,80 135,72 L136,57 L128,64 L119,57Z', HALDI, 4),
  p('M38,92 L122,92 L118,150 L42,150Z', MOR), p('M52,104 L88,104 L88,126 L52,126Z', PAPER, 4), p('M56,116 L64,116 L68,108 L74,122 L78,116 L84,116', 'none', 3), p(oval(104, 108, 6), RED, 3), p(oval(104, 126, 6), HALDI, 3), p('M52,138 L108,138', 'none', 3), range(5, (i) => dot(56 + i * 12, 144, 2)),
  p('M80,22 L80,4', 'none', 5), p(oval(80, 0, 8), RED, 4), p('M32,48 L22,48 L22,68 L32,68Z M128,48 L138,48 L138,68 L128,68Z', RED, 4),
  p('M34,24 Q80,14 126,24 L126,86 Q80,94 34,86Z', TIN), p(oval(62, 48, 15), HALDI, 4), p(oval(98, 48, 15), HALDI, 4), p(oval(62, 48, 8), '#fff', 3), p(oval(98, 48, 8), '#fff', 3), dot(64, 49), dot(96, 49),
  p('M56,69 L104,69 L104,81 L56,81Z', PAPER, 4), p('M68,69 L68,81 M80,69 L80,81 M92,69 L92,81', 'none', 3), dot(42, 31, 2.2), dot(118, 31, 2.2), dot(42, 79, 2.2), dot(118, 79, 2.2));

export const CHARACTERS = [
  { id: 'bakri', name: 'Bakri', draw: goat },
  { id: 'chowkidar', name: 'Chowkidar', draw: guard },
  { id: 'ringmaster', name: 'Ringmaster', draw: master },
  { id: 'mithu', name: 'Mithu', draw: parrot },
  { id: 'nana', name: 'Nana ji', draw: nana },
  { id: 'dadi', name: 'Dadi', draw: dadi },
  { id: 'haathi', name: 'Haathi', draw: haathi },
  { id: 'bandar', name: 'Bandar', draw: bandar },
  { id: 'joker', name: 'Joker', draw: joker },
  { id: 'samosa', name: 'Samosa', draw: samosa },
  { id: 'auto', name: 'Auto', draw: auto },
  { id: 'bhoot', name: 'Bhoot', draw: bhoot },
  { id: 'mor', name: 'Mor', draw: mor, locked: true },
  { id: 'sher', name: 'Sher', draw: sher, locked: true },
  { id: 'jaadugar', name: 'Jaadugar', draw: jaadugar, locked: true },
  { id: 'superdadi', name: 'Super Dadi', draw: superdadi, locked: true },
  { id: 'naag', name: 'Naagraj', draw: naag, locked: true },
  { id: 'robot', name: 'Robot', draw: robot, locked: true },
];

// Once won, an avatar stays won on this device, like the crown.
const won = load('avatars', []);
export const isLocked = (id) => !!byId[id]?.locked && !won.includes(id);
export function unlock(id) {
  if (!isLocked(id)) return false;
  won.push(id);
  save('avatars', won);
  return true;
}

// Where a crown sits on each head: middle, bottom, width, tilt
const HEADS = {
  bakri: [161, 24, 44, 10], chowkidar: [101, 22, 84], ringmaster: [120, 18, 104], mithu: [102, 32, 66, -4], nana: [0, -26, 58], dadi: [80, 12, 46],
  haathi: [80, 28, 54], bandar: [80, 30, 54], joker: [80, -8, 40, -6], samosa: [80, 24, 46], auto: [80, 11, 50], bhoot: [80, 25, 52],
  mor: [80, 18, 44], sher: [80, 24, 58], jaadugar: [82, 2, 42, -4], superdadi: [80, 5, 46], naag: [80, 6, 50], robot: [80, 22, 56],
};

const byId = Object.fromEntries(CHARACTERS.map((c) => [c.id, c]));
export const face = (id, crowned = 0) => {
  const el = document.createElement('span');
  el.className = `face face-${id}`;
  el.innerHTML = (byId[id] ?? CHARACTERS[0]).draw();
  if (crowned) {
    const [x, y, width, tilt = 0] = HEADS[id] ?? HEADS.bakri;
    const hat = new DOMParser().parseFromString(crown(crowned).replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'), 'image/svg+xml').documentElement;
    const [left, top, wide, high] = hat.getAttribute('viewBox').split(' ').map(Number);
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'hat');
    g.setAttribute('transform', `translate(${x} ${y}) rotate(${tilt}) scale(${width / wide}) translate(${-left - wide / 2} ${-top - high})`);
    g.append(...hat.childNodes);
    el.firstElementChild.append(g);
  }
  return el;
};
