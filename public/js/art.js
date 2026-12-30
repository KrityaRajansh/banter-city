// All the drawings. Every shape is printed twice: a flat colour, then an ink
// outline that doesn't quite line up with it, like a cheap circus poster.

const RED = '#d63a26', HALDI = '#f0aa1f', PALE = '#f7d27c', PAPER = '#fdf0d3';
const MOR = '#14716f', DEEP = '#0c4a4c', INK = '#2a1713', PINK = '#ee94a1';
const SKIN = '#b8713f', GREEN = '#5d9b3c';

const p = (d, fill = 'none', w = 5, cls = '') =>
  `<g class="${cls}">` +
  (fill === 'none' ? '' : `<path d="${d}" fill="${fill}" transform="translate(3.5 3)"/>`) +
  (w ? `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>` : '') +
  '</g>';
const oval = (x, y, rx, ry = rx) =>
  `M${x - rx},${y} A${rx},${ry} 0 1 1 ${x + rx},${y} A${rx},${ry} 0 1 1 ${x - rx},${y}Z`;
const g = (cls, ...parts) => `<g class="${cls}">${parts.join('')}</g>`;
const svg = (box, ...parts) =>
  `<svg viewBox="${box}" aria-hidden="true" focusable="false"><g filter="url(#rough)">${parts.join('')}</g></svg>`;
const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');

// Truck-art flower
const flower = (x, y, r, petal = PINK, mid = HALDI) =>
  range(8, (i) => {
    const a = (i * Math.PI) / 4;
    return p(oval(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.46), petal, 2.5);
  }) + p(oval(x, y, r * 0.62), mid, 3);

// Striped roof falling from one peak, with a scalloped edge
function roof({ cx, top, left, right, eave, n, c1, c2, drop = 30, w = 5 }) {
  const step = (right - left) / n;
  const x = (i) => left + i * step;
  const ctrl = (i) => `${cx + (x(i) - cx) * 0.34},${top + (eave - top) * 0.68}`;
  const colour = (i) => (i % 2 ? c2 : c1);
  return (
    range(n, (i) =>
      p(`M${cx},${top} Q${ctrl(i)} ${x(i)},${eave} L${x(i + 1)},${eave} Q${ctrl(i + 1)} ${cx},${top}Z`, colour(i), w)) +
    range(n, (i) =>
      p(`M${x(i)},${eave} L${x(i + 1)},${eave} Q${x(i + 0.95)},${eave + drop} ${x(i + 0.5)},${eave + drop} Q${x(i + 0.05)},${eave + drop} ${x(i)},${eave}Z`, colour(i + 1), w))
  );
}

function walls({ left, right, top, base, n, c1, c2, flare = 14, w = 5 }) {
  const a = (right - left) / n;
  const b = (right - left + flare * 2) / n;
  return range(n, (i) =>
    p(`M${left + i * a},${top} L${left + (i + 1) * a},${top} L${left - flare + (i + 1) * b},${base} L${left - flare + i * b},${base}Z`, i % 2 ? c2 : c1, w));
}

const door = (cx, top, base, half, curtain) =>
  p(`M${cx - half},${base} L${cx - half},${top + 40} Q${cx - half},${top} ${cx},${top} Q${cx + half},${top} ${cx + half},${top + 40} L${cx + half},${base}Z`, '#3b1a16') +
  p(`M${cx},${top} Q${cx - half},${top} ${cx - half},${top + 40} L${cx - half - 6},${base} L${cx - half * 0.72},${base} Q${cx - half * 0.8},${top + 90} ${cx},${top}Z`, curtain) +
  p(`M${cx},${top} Q${cx + half},${top} ${cx + half},${top + 40} L${cx + half + 6},${base} L${cx + half * 0.72},${base} Q${cx + half * 0.8},${top + 90} ${cx},${top}Z`, curtain);

const pennant = (x, y, c) =>
  p(`M${x},${y + 62} L${x},${y}`, 'none', 6) + g('flag', p(`M${x},${y} L${x + 52},${y + 15} L${x},${y + 31}Z`, c, 4));

export const bigTop = () => svg('0 0 1000 470',
  pennant(500, -44, HALDI),
  p('M90,215 L18,452', 'none', 4), p('M910,215 L982,452', 'none', 4),
  p('M8,436 L30,466', HALDI, 9), p('M992,436 L970,466', HALDI, 9),
  pennant(92, 152, HALDI), pennant(908, 152, HALDI),
  walls({ left: 130, right: 870, top: 205, base: 455, n: 14, c1: PAPER, c2: RED, flare: 22 }),
  door(500, 236, 456, 142, HALDI),
  roof({ cx: 500, top: 20, left: 86, right: 914, eave: 212, n: 13, c1: RED, c2: PAPER, drop: 36 }),
);

const signShape = 'M46,62 Q44,34 80,34 L320,34 Q372,34 396,14 Q450,-14 504,14 Q528,34 580,34 L820,34 Q856,34 854,62 L862,250 Q860,284 822,282 L570,286 Q520,288 498,304 Q450,326 402,304 Q380,288 330,286 L78,282 Q40,284 38,250Z';
export const signBoard = () => svg('0 -90 900 420',
  p('M170,-100 L164,36', 'none', 7), p('M730,-100 L736,36', 'none', 7),
  p(signShape, MOR, 7),
  `<path d="${signShape}" fill="none" stroke="${HALDI}" stroke-width="7" stroke-dasharray="2 17" stroke-linecap="round" transform="translate(27 9.5) scale(.94)"/>`,
  flower(92, 240, 19), flower(808, 240, 19), flower(92, 80, 15, RED), flower(808, 80, 15, RED),
);

const vinyl = (x, y, r) => p(oval(x, y, r), INK) + p(oval(x, y, r * 0.78), INK, 0) +
  [0.86, 0.7, 0.54].map((k) => `<path d="${oval(x, y, r * k)}" fill="none" stroke="#6b5148" stroke-width="2.5"/>`).join('') +
  `<path d="M${x - r * 0.62},${y - r * 0.5} A${r * 0.8},${r * 0.8} 0 0 1 ${x - r * 0.1},${y - r * 0.79}" fill="none" stroke="${PALE}" stroke-width="4" stroke-linecap="round"/>` +
  p(oval(x, y, r * 0.36), RED, 4);
export const record = () => svg('0 0 200 200', vinyl(100, 100, 92), flower(100, 100, 17, PAPER), p(oval(100, 100, 4), INK, 0));

// A monkey in a hard hat, standing on y = 0. arms is drawn behind the head.
const FUR = '#8a5228', FACE = '#e9bd8c', WOOD = '#cf9250';
const worker = (x, y, arms, happy = true, flip = 1) => `<g transform="translate(${x} ${y}) scale(${flip * 0.92} .92)">` +
  p('M14,-14 Q46,-6 42,-34 Q38,-46 28,-40', 'none', 6) + p('M-10,-14 L-12,-2 M10,-14 L12,-2', 'none', 8) +
  p(oval(0, -30, 19, 22), FUR, 4) + p(oval(0, -26, 10, 13), FACE, 3) + arms +
  p(oval(-24, -66, 9), FACE, 4) + p(oval(24, -66, 9), FACE, 4) + p(oval(0, -66, 24, 23), FUR, 4) + p('M-15,-66 Q-14,-78 0,-72 Q14,-78 15,-66 Q18,-49 0,-48 Q-18,-49 -15,-66Z', FACE, 3) +
  (happy ? `<circle cx="-7" cy="-66" r="3" fill="${INK}"/><circle cx="7" cy="-66" r="3" fill="${INK}"/>` : p('M-11,-65 Q-7,-61 -3,-65 M3,-65 Q7,-61 11,-65', 'none', 3)) + p('M-8,-57 Q0,-50 8,-57', 'none', 3) +
  p('M-24,-76 Q-23,-100 0,-100 Q23,-100 24,-76 L34,-74 L-28,-74Z', HALDI, 4) + '</g>';
const plank = (x1, y1, x2, y2, w = 11) => {
  const len = Math.hypot(x2 - x1, y2 - y1), dx = (-(y2 - y1) / len) * w / 2, dy = ((x2 - x1) / len) * w / 2;
  return p(`M${x1 + dx},${y1 + dy} L${x2 + dx},${y2 + dy} L${x2 - dx},${y2 - dy} L${x1 - dx},${y1 - dy}Z`, WOOD, 4);
};
// The next tent, half built: one hammers, one swings on the rope, one is on a tea break
export const site = () => svg('0 0 420 330',
  p('M210,46 L42,122 L98,122Z', RED), p('M210,46 L98,122 L154,122Z', PAPER), p('M42,122 L98,122 Q94,146 70,146 Q46,146 42,122Z', PAPER, 4), p('M98,122 L154,122 Q150,142 128,140 Q108,146 98,122Z', RED, 4),
  plank(56, 122, 56, 320), plank(364, 122, 364, 320), plank(210, 44, 210, 320), plank(212, 48, 376, 122), plank(64, 312, 202, 150, 8),
  plank(204, 122, 384, 122), plank(204, 226, 384, 226), plank(290, 230, 290, 320, 8),
  p('M208,58 L208,8', 'none', 5), g('flag', p('M208,8 L250,20 L208,32Z', HALDI, 4)),
  p('M318,216 L318,196 M306,216 L330,216', 'none', 3),
  worker(312, 118, p('M14,-42 Q30,-34 32,-14', 'none', 7) + g('hammer', p('M-14,-42 L-40,-50', 'none', 7) + p('M-40,-34 L-40,-74', WOOD, 6) + p('M-56,-84 L-26,-84 L-26,-68 L-56,-68Z', '#8fa9b4', 4))),
  p('M274,114 L274,104', 'none', 4),
  worker(326, 222, p('M-14,-42 Q-32,-34 -22,-24 M14,-42 Q32,-36 24,-26', 'none', 7) + p('M-32,-42 L-14,-42 L-17,-20 L-29,-20Z', '#c9733a', 3.5), false),
  g('steam', p('M299,172 Q293,164 299,156 M307,170 Q301,162 307,154', 'none', 2.5)),
  g('hoist', p('M134,110 L134,214', 'none', 4), p('M118,238 L150,238 L146,268 L122,268Z', RED, 4), p('M118,238 Q134,204 150,238', 'none', 3),
    worker(134, 214, p('M-12,-42 Q-26,-76 -2,-106 M12,-42 Q28,-70 4,-96', 'none', 7))),
  p('M236,262 L346,254 L350,298 L238,304Z', HALDI), `<g transform="rotate(-4 292 282)">${words(267, 278, 18, 'KAAM')}${words(248, 296, 18, 'CHALU HAI')}</g>`,
);

export const stall = {
  // A giant radio
  gaana: () => svg('0 0 320 330',
    p('M246,70 L292,4', 'none', 6), p(oval(293, 4, 8), RED, 4),
    p('M92,74 Q92,34 130,34 L190,34 Q228,34 228,74', 'none', 9),
    p('M40,72 L280,70 Q296,72 296,90 L298,318 L22,318 L24,90 Q24,72 40,72Z', RED),
    p('M48,94 L272,92 L272,146 L48,148Z', PAPER), range(11, (i) => p(`M${66 + i * 19},${i % 5 ? 118 : 106} L${66 + i * 19},136`, 'none', 3)), p('M196,96 L190,146', 'none', 6),
    `<path d="M196,96 L190,146" stroke="${RED}" stroke-width="3"/>`,
    vinyl(126, 236, 72), p(oval(238, 194, 22), HALDI), p('M238,194 L250,182', 'none', 5), p(oval(238, 254, 22), HALDI), p('M238,254 L224,246', 'none', 5)),
  // A liar's face: long nose, shifty eyes, a mouth to walk into, and the crow
  // from "jhooth bole kauwa kaate"
  jhootha: () => svg('0 0 320 330',
    pennant(160, -14, HALDI),
    p(oval(38, 196, 20, 27), '#e0a878'), p('M32,186 Q46,192 34,206', 'none', 3.5),
    p('M50,104 L270,104 Q284,200 280,318 L40,318 Q36,200 50,104Z', '#e0a878'),
    p(oval(72, 228, 17, 13), PINK, 0), p(oval(248, 246, 17, 13), PINK, 0),
    p(oval(108, 172, 29, 27), '#fff'), p(oval(190, 172, 29, 27), '#fff'), p(oval(92, 176, 11), INK, 0), p(oval(174, 176, 11), INK, 0),
    p('M76,140 Q104,122 134,142', 'none', 9), p('M166,134 Q194,126 222,146', 'none', 9),
    p('M82,252 Q160,274 238,252 Q250,290 232,318 L88,318 Q70,290 82,252Z', '#3b1a16'),
    p('M84,252 Q160,274 236,252 L236,268 Q160,290 84,268Z', '#fff', 4), p('M114,259 L114,277 M145,264 L145,282 M176,264 L176,282 M207,259 L207,277', 'none', 3),
    p('M122,318 Q124,292 160,292 Q196,292 198,318Z', RED, 4),
    p('M146,192 Q230,188 306,200 Q320,210 306,222 Q230,238 148,232 Q124,212 146,192Z', '#cf7f52'), p('M196,198 Q202,212 196,226 M230,199 Q236,212 230,224', 'none', 3),
    p('M282,200 L282,184 M294,201 L294,184', 'none', 4),
    p('M262,150 Q302,142 306,178 L324,196 L298,190 Q264,194 262,150Z', '#4a4258'), p(oval(268, 144, 16), '#4a4258'), p('M254,138 L232,148 L255,153Z', HALDI, 4), p('M280,160 Q298,164 302,180', 'none', 3), p(oval(265, 141, 4), '#fff', 2),
    roof({ cx: 160, top: 34, left: 26, right: 294, eave: 104, n: 7, c1: RED, c2: PAPER, drop: 20 })),
  // Small patched tent at the end of the lane
  secret: () => svg('0 0 320 330',
    p('M160,40 Q170,170 296,318 L24,318 Q150,170 160,40Z', '#7b4a7a'),
    p('M160,40 Q158,190 104,318', 'none', 4), p('M160,40 Q164,190 218,318', 'none', 4),
    p('M196,196 L232,190 L240,226 L204,232Z', HALDI, 4), p('M84,250 L114,242 L120,274 L90,280Z', PINK, 4),
    p('M202,204 L190,200 M214,234 L212,244 M236,204 L247,200', 'none', 3),
    p('M160,150 L160,318', 'none', 5), p('M142,236 L178,236 L178,266 L142,266Z', HALDI, 4), p('M149,236 Q149,214 160,214 Q171,214 171,236', 'none', 5)),
};

export const guard = () => svg('-4 -24 210 290',
  g('leg l1', p('M70,192 L66,240 L94,242 L99,192Z', PAPER), p('M94,240 L66,240 Q46,238 44,254 Q70,262 96,254Z', RED, 4)),
  g('leg l2', p('M101,192 L106,242 L134,240 L130,192Z', PAPER), p('M106,240 L134,240 Q154,238 156,254 Q130,262 104,254Z', RED, 4)),
  p('M55,134 Q100,114 145,134 L152,202 L48,202Z', HALDI),
  p('M100,128 L100,176', 'none', 3), p(oval(109, 144, 3), PAPER, 3), p(oval(109, 162, 3), PAPER, 3),
  p('M50,178 L150,178 L152,194 L48,194Z', RED), p('M90,175 L112,175 L112,197 L90,197Z', PAPER, 4),
  p('M60,137 Q26,152 40,190 L58,184 Q52,166 72,158Z', HALDI), p(oval(48, 190, 10), SKIN, 4),
  g('stick', p('M172,48 L182,48 L186,256 L176,256Z', '#8a5228', 4)),
  p('M140,137 Q176,146 186,172 L168,182 Q156,166 132,162Z', HALDI), p(oval(179, 178, 11), SKIN, 4),
  g('head',
    p('M64,85 Q64,48 100,48 Q136,48 136,85 Q136,126 100,130 Q64,126 64,85Z', SKIN),
    p('M100,22 L78,-10 Q100,-26 124,-10Z', HALDI, 4), p('M100,18 L100,-14 M100,18 L90,-12 M100,18 L112,-12', 'none', 2.5),
    p('M52,72 Q44,24 100,16 Q156,24 148,72 Q100,48 52,72Z', RED),
    p('M58,48 Q96,24 138,32 M54,62 Q100,34 146,52', 'none', 3.5),
    g('eyes-shut', p('M72,82 Q81,91 90,82 M110,82 Q119,91 128,82', 'none', 4.5)),
    g('eyes-open', p(oval(81, 82, 10), '#fff', 4), p(oval(119, 82, 10), '#fff', 4), `<circle cx="83" cy="84" r="4" fill="${INK}"/><circle cx="117" cy="84" r="4" fill="${INK}"/>`, p('M68,68 L92,75 M132,68 L108,75', 'none', 6)),
    p('M100,101 Q82,90 62,103 Q46,110 41,90 Q40,122 72,120 Q92,118 100,109 Q108,118 128,120 Q160,122 159,90 Q154,110 138,103 Q118,90 100,101Z', INK, 3),
    p('M93,84 Q88,100 100,100 Q112,100 107,84', SKIN, 4)),
);

export const goat = () => svg('10 -14 220 190',
  p('M46,74 Q26,64 28,42 Q46,50 58,64Z', PAPER),
  g('hoof h1', p('M60,108 L58,160 L74,160 L78,108Z', PAPER, 4), p('M57,156 L75,156 L76,168 L55,168Z', INK, 3)),
  g('hoof h2', p('M126,108 L126,160 L142,160 L144,108Z', PAPER, 4), p('M125,156 L143,156 L144,168 L123,168Z', INK, 3)),
  g('belly',
    p('M42,80 Q44,52 90,55 L145,53 Q170,60 163,95 Q157,124 120,120 L76,120 Q40,122 42,80Z', PAPER),
    p('M62,62 Q90,50 102,70 Q104,92 80,92 Q54,88 62,62Z', '#a5552b', 0), p('M118,96 Q136,86 142,104 Q132,118 120,112Z', '#a5552b', 0)),
  g('hoof h3', p('M78,110 L80,160 L96,160 L96,110Z', PAPER, 4), p('M79,156 L97,156 L98,168 L77,168Z', INK, 3)),
  g('hoof h4', p('M144,104 L148,160 L164,160 L162,100Z', PAPER, 4), p('M147,156 L165,156 L166,168 L145,168Z', INK, 3)),
  g('goathead',
    p('M136,72 L154,28 L182,44 L166,92Z', PAPER),
    range(5, (i) => p(oval(136 + i * 8, 72 + i * 5, 7), i % 2 ? RED : HALDI, 3)),
    p('M166,18 Q152,-10 128,2 Q148,6 152,26Z', HALDI, 4),
    p('M190,54 Q192,78 178,86 Q176,68 178,54Z', PAPER, 4),
    p('M150,24 Q164,8 186,22 L212,42 Q218,56 202,58 L176,56 Q152,50 150,24Z', PAPER),
    p('M160,26 Q136,26 130,44 Q150,50 166,38Z', '#a5552b', 4),
    p(oval(181, 31, 7), '#fff', 3), `<path d="M178,32 L186,32" stroke="${INK}" stroke-width="4"/>`,
    p('M196,53 Q204,50 212,50', 'none', 3)),
);

const bust = () => [
  p('M22,296 Q26,196 88,184 L152,184 Q214,196 218,296Z', RED),
  p('M92,184 L120,262 L148,184Z', PAPER), p('M90,182 L70,210 L88,218 L76,234 L118,292 L120,262Z', HALDI, 4), p('M150,182 L170,210 L152,218 L164,234 L122,292 L120,262Z', HALDI, 4),
  p('M120,194 L94,182 L94,208Z', MOR, 4), p('M120,194 L146,182 L146,208Z', MOR, 4),
  p('M76,120 Q74,84 120,84 Q166,84 164,120 Q164,172 120,178 Q76,172 76,120Z', SKIN),
  p(oval(75, 128, 9, 13), SKIN, 4), p(oval(165, 128, 9, 13), SKIN, 4),
  p('M78,84 L66,12 Q120,-6 174,12 L162,84 Q120,70 78,84Z', DEEP),
  p('M76,72 L73,52 Q120,38 167,52 L164,72 Q120,58 76,72Z', HALDI, 4), flower(148, 50, 9, PINK, RED),
  p('M46,92 Q48,78 78,80 Q120,66 162,80 Q192,78 194,92 Q160,106 120,100 Q80,106 46,92Z', DEEP),
  p(oval(101, 118, 10, 11), '#fff', 4), p(oval(140, 118, 10, 11), '#fff', 4), `<circle cx="104" cy="119" r="4.5" fill="${INK}"/><circle cx="143" cy="119" r="4.5" fill="${INK}"/>`,
  p('M114,120 Q108,138 120,138 Q132,138 127,120', SKIN, 4),
  p('M104,152 Q120,168 138,152Z', '#fff', 4),
  p('M120,142 Q100,134 82,148 Q60,158 58,140 Q60,130 70,136 M120,142 Q140,134 158,148 Q180,158 182,140 Q180,130 170,136', 'none', 8),
].join('');
export const ringmaster = () => svg('0 0 240 290', bust());

export const sun = () => svg('0 0 200 200',
  g('rays', range(14, (i) => {
    const a = (i / 14) * Math.PI * 2, r = i % 2 ? 92 : 82;
    const at = (t, d) => `${100 + Math.cos(t) * d},${100 + Math.sin(t) * d}`;
    return p(`M${at(a - 0.2, 56)} L${at(a, r)} L${at(a + 0.2, 56)}Z`, i % 2 ? HALDI : RED, 4);
  })),
  p(oval(100, 100, 54), HALDI), p(oval(70, 112, 9), PINK, 0), p(oval(130, 112, 9), PINK, 0),
  p('M72,94 Q81,84 90,94 M110,94 Q119,84 128,94', 'none', 5),
  p('M100,116 Q88,108 74,118 M100,116 Q112,108 126,118', 'none', 7), p('M88,126 Q100,138 112,126', 'none', 4),
  g('shades', p('M64,82 L97,82 Q96,106 80,106 Q64,104 64,82Z', INK, 4), p('M103,82 L136,82 Q136,104 120,106 Q104,106 103,82Z', INK, 4), p('M50,80 L150,80', 'none', 6)),
);

export const parrot = () => svg('0 0 200 210',
  p('M84,146 L56,206 L82,196 L92,208 L112,152Z', DEEP),
  p('M58,66 Q62,18 106,20 Q146,24 142,82 Q140,148 98,162 Q46,140 58,66Z', GREEN),
  p('M60,74 Q100,94 142,74 L142,86 Q100,106 58,88Z', RED, 4),
  p('M72,98 Q112,92 118,136 Q104,156 86,152 Q64,130 72,98Z', '#3d7a34'), p('M84,116 Q98,122 102,138', 'none', 3),
  p('M136,42 Q170,42 162,78 Q150,66 134,68Z', RED), p(oval(116, 48, 11), '#fff', 4), `<circle cx="119" cy="49" r="5" fill="${INK}"/>`,
  p('M96,160 L94,176 M112,156 L114,172', 'none', 5),
);

export const wheel = () => svg('0 0 400 440',
  p('M200,200 L110,432 M200,200 L290,432 M84,432 L316,432', 'none', 9),
  g('spin',
    p(oval(200, 200, 160), 'none', 6), p(oval(200, 200, 138), 'none', 3),
    range(4, (i) => { const a = (i * Math.PI) / 4, c = Math.cos(a) * 160, s = Math.sin(a) * 160; return p(`M${200 - c},${200 - s} L${200 + c},${200 + s}`, 'none', 4); }),
    range(8, (i) => {
      const a = (i * Math.PI) / 4, x = 200 + Math.cos(a) * 160, y = 200 + Math.sin(a) * 160;
      return `<g transform="translate(${x} ${y})">` + g('cabin', p('M-24,8 L24,8 Q24,38 0,38 Q-24,38 -24,8Z', [RED, HALDI, MOR, PINK][i % 4], 4), p('M-22,8 L0,-6 L22,8', 'none', 4)) + '</g>';
    })),
  p(oval(200, 200, 17), RED),
);

export const rope = () => svg('0 0 90 260',
  p('M45,0 Q36,60 46,120 Q54,150 45,176', 'none', 8),
  `<path d="M45,0 Q36,60 46,120 Q54,150 45,176" fill="none" stroke="${PALE}" stroke-width="4" stroke-dasharray="9 6"/>`,
  p('M12,176 L80,172 L84,232 L8,236Z', PAPER));

export const bunting = () => {
  const colours = [RED, HALDI, MOR, PINK, PAPER];
  const y = (x) => 16 + 52 * Math.sin((((x % 400) + 400) % 400) / 400 * Math.PI);
  return `<svg viewBox="0 0 1600 130" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><g filter="url(#rough)">` +
    range(4, (k) => p(`M${k * 400},16 Q${k * 400 + 200},120 ${k * 400 + 400},16`, 'none', 4)) +
    range(32, (i) => { const x = i * 50 + 8; return p(`M${x},${y(x)} L${x + 34},${y(x + 34)} L${x + 17},${y(x + 17) + 42}Z`, colours[i % 5], 3.5); }) + '</g></svg>';
};

// Scalloped canvas edge between the games and the fairground
export const awning = () =>
  '<svg viewBox="0 0 1600 90" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><g filter="url(#rough)">' +
  range(22, (i) => { const x = i * 80 - 80; return p(`M${x},-14 L${x + 80},-14 L${x + 80},42 Q${x + 76},82 ${x + 40},82 Q${x + 4},82 ${x},42Z`, i % 2 ? PAPER : RED); }) + '</g></svg>';

// The lamp inside the Jhootha tent, with its cone of light
export const lamp = () => svg('0 0 300 190',
  `<path d="M118,112 L20,190 L280,190 L182,112Z" fill="${PALE}" opacity=".35"/>`,
  p('M150,0 L150,56', 'none', 5), p(oval(150, 116, 17), HALDI, 4), p('M136,56 L164,56 L200,112 Q150,124 100,112Z', MOR));

export const arrow = () => svg('0 0 90 80', p('M8,26 L46,24 L44,6 L84,40 L46,74 L47,55 L9,57Z', HALDI, 5));

export const hills = () =>
  `<svg viewBox="0 0 1600 130" preserveAspectRatio="none" aria-hidden="true"><path d="M0,70 Q200,8 420,52 T860,44 T1260,56 T1600,34 L1600,132 L0,132Z" fill="${MOR}"/><path d="M0,64 Q200,2 420,46 T860,38 T1260,50 T1600,28" fill="none" stroke="${INK}" stroke-width="5"/></svg>`;

// Grass and flowers around the last tent
const tuft = (x, y) => p(`M${x - 14},${y - 16} L${x - 5},${y} L${x},${y - 24} L${x + 6},${y} L${x + 17},${y - 15}`, 'none', 4);
export const ground = () =>
  `<svg viewBox="0 0 1600 460" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g filter="url(#rough)">` +
  [[150, 130], [480, 420], [540, 170], [1060, 150], [1400, 100], [1480, 380]].map(([x, y]) => tuft(x, y)).join('') +
  [[230, 90, PINK], [90, 330, PAPER], [580, 400, HALDI], [1080, 410, PINK], [1520, 200, PAPER]].map(([x, y, c]) => flower(x, y, 14, c, RED)).join('') + '</g></svg>';

const nanaJi = (x, y) => `<g transform="translate(${x} ${y})">` +
  p('M-52,110 Q-48,62 0,60 Q48,62 52,110Z', PAPER) +
  p('M-40,8 Q-40,-38 0,-38 Q40,-38 40,8 Q40,58 0,64 Q-40,58 -40,8Z', SKIN) +
  p('M-40,2 Q-58,-10 -46,-26 Q-42,-12 -34,-12Z M40,2 Q58,-10 46,-26 Q42,-12 34,-12Z', '#fff', 4) +
  p(oval(-16, 6, 14), '#fff', 4) + p(oval(17, 6, 14), '#fff', 4) + p('M-2,5 L3,5 M-30,3 L-40,0 M31,3 L40,0', 'none', 4) +
  `<circle cx="-14" cy="8" r="4" fill="${INK}"/><circle cx="15" cy="8" r="4" fill="${INK}"/>` +
  p('M-28,-14 Q-16,-22 -6,-13 M8,-13 Q18,-22 30,-14', 'none', 5) +
  p('M0,30 Q-14,22 -30,34 Q-22,46 0,38 Q22,46 30,34 Q14,22 0,30Z', '#fff', 4) + p('M-5,12 Q-8,26 0,26 Q8,26 5,12', SKIN, 3.5) + p('M-9,47 Q0,53 9,47', 'none', 4) + '</g>';
export const nana = () => svg('-60 -44 120 160', nanaJi(0, 0));

// The hay cart, with someone in it
export const cart = () => svg('220 90 340 284',
  g('nana', nanaJi(355, 160)),
  g('hay', p('M250,262 Q290,190 350,214 Q420,170 460,262Z', HALDI), p('M290,240 L306,218 M340,244 L346,214 M390,240 L400,206 M424,248 L432,226', 'none', 3)),
  p('M226,262 L484,258 L470,318 L244,320Z', RED), p('M484,284 L556,306', 'none', 8), p('M236,290 L476,288', 'none', 3),
  ...[300, 418].map((x) => p(oval(x, 332, 38), PAPER, 6) + p(`M${x - 38},332 L${x + 38},332 M${x},294 L${x},370 M${x - 27},305 L${x + 27},359 M${x + 27},305 L${x - 27},359`, 'none', 3.5) + p(oval(x, 332, 9), RED, 4)));

export const dial = () => svg('0 0 760 96',
  p('M10,10 L750,6 L752,86 L8,90Z', PAPER), range(35, (i) => p(`M${40 + i * 20},${i % 5 ? 34 : 24} L${40 + i * 20},50`, 'none', 3)),
  p('M40,66 L720,66', 'none', 3), `<g class="needle"><path d="M60,14 L60,82" stroke="${RED}" stroke-width="8" stroke-linecap="round"/></g>`);

const words = (x, y, size, text) => `<text x="${x}" y="${y}" font-family="Yatra One" font-size="${size}" fill="${INK}">${text}</text>`;
export const signpost = () => svg('1100 190 230 210',
  p('M1210,396 L1210,200', 'none', 10),
  g('plank', p('M1130,212 L1290,206 L1320,232 L1292,258 L1132,262Z', PAPER), words(1146, 242, 23, 'Khana udhar')),
  g('plank', p('M1296,276 L1140,280 L1112,304 L1142,330 L1296,326Z', HALDI), words(1150, 311, 20, 'Nana ji idhar')));

// The way out of a tent: an arrow hanging on two ropes
export const exitSign = () => svg('0 0 168 84', p('M56,-30 L58,16 M136,-30 L134,14', 'none', 4),
  p('M40,14 L160,10 L162,72 L42,76 L6,45Z', HALDI, 5), words(48, 54, 32, 'Bahar'));

// The second crown has jewels and two marigolds
export const crown = (level = 1) => svg('0 0 120 78', p('M12,66 L6,20 L34,42 L60,6 L86,42 L114,20 L108,66Z', HALDI, 5),
  p('M12,66 L108,66 L107,76 L13,76Z', RED, 4), p(oval(60, 8, 6), RED, 3), p(oval(7, 20, 5), MOR, 3), p(oval(113, 20, 5), MOR, 3),
  level > 1 ? flower(14, 68, 9, RED, PAPER) + flower(106, 68, 9, RED, PAPER) + p('M60,34 L71,48 L60,62 L49,48Z', PINK, 4) + p(oval(33, 55, 5), MOR, 3) + p(oval(87, 55, 5), MOR, 3) : '');

export const balloon = (i) => svg('0 0 80 150', p('M40,92 Q30,112 42,126 Q50,138 40,150', 'none', 3), p('M40,4 Q76,6 74,44 Q70,76 40,88 Q10,76 6,44 Q4,6 40,4Z', [RED, HALDI, MOR, PINK][i % 4]), p('M40,88 L32,98 L48,98Z', [RED, HALDI, MOR, PINK][i % 4], 4), `<path d="M22,30 Q26,18 36,16" fill="none" stroke="${PAPER}" stroke-width="5" stroke-linecap="round"/>`);

export const ticketShape = (fill) => svg('0 0 340 110',
  p('M10,10 L330,8 L332,38 Q314,40 314,55 Q314,70 332,72 L330,102 L10,100 L8,72 Q26,70 26,55 Q26,40 8,38Z', fill),
  `<path d="M62,14 L62,98 M278,14 L278,98" stroke="${INK}" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round"/>`);

export const flowerArt = () => svg('0 0 60 60', flower(30, 30, 15, Math.random() < 0.5 ? HALDI : RED));
export const TICKET_RED = RED, TICKET_YELLOW = HALDI;

// The brushes, for characters.js
export const art = { p, oval, g, svg, range, flower, nanaJi, bust, RED, HALDI, PAPER, MOR, DEEP, INK, PINK, SKIN, GREEN };
