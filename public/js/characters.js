// The 12 characters people can play as. One each, so 12 is also the most
// players a party can have. The same ids are listed in party/faces.js.
import { art, crown, goat, guard, parrot } from './art.js';

const { p, oval, svg, range, flower, nanaJi, bust, RED, HALDI, PAPER, MOR, INK, PINK, SKIN, GREEN } = art;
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
  p('M68,72 Q64,116 74,128 Q90,140 104,126 L96,116 Q88,122 86,112 Q86,92 92,72Z', '#8fa9b4'), p('M69,90 L86,90 M69,102 L85,102', 'none', 3), eyes(58, 102, 64, 7));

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
];

// Where a crown sits on each head: middle, bottom, width, tilt
const HEADS = {
  bakri: [161, 24, 44, 10], chowkidar: [101, 22, 84], ringmaster: [120, 18, 104], mithu: [102, 32, 66, -4], nana: [0, -26, 58], dadi: [80, 12, 46],
  haathi: [80, 28, 54], bandar: [80, 30, 54], joker: [80, -8, 40, -6], samosa: [80, 24, 46], auto: [80, 11, 50], bhoot: [80, 25, 52],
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
