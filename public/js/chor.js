// Paints a chor. The names of the kinds come from party/chor.js.
// Every kind of a detail sits in the same place, so any mix of them works.
import { art } from './art.js';

const { p, oval, g, svg, range, flower, RED, HALDI, PAPER, MOR, INK, PINK, GREEN } = art;
const SKIN = '#e3a870'; // light enough for a til to show
const WHITE = '#fffaf0', GREY = '#9aa5ab', BLUE = '#4a76a8', BROWN = '#8a5228', CLAY = '#c9733a', NIGHT = '#4a4258';
const dot = (x, y, r = 4, c = INK) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const L = 95, R = 145; // where the eyes are

const face = {
  gol: () => p(oval(120, 140, 64, 62), SKIN),
  lamba: () => p(oval(120, 142, 51, 74), SKIN),
  chaukor: () => p('M64,84 Q120,72 176,84 Q184,140 176,192 Q120,210 64,192 Q56,140 64,84Z', SKIN),
  mota: () => p('M84,92 Q120,66 156,92 Q168,130 190,160 Q192,208 120,210 Q48,208 50,160 Q72,130 84,92Z', SKIN),
};
const ear = (x, big, s) => p(oval(x + (big ? 14 * s : 0), 138, big ? 25 : 12, big ? 34 : 16), SKIN) + p(oval(x + (big ? 14 * s : 0), 140, big ? 12 : 5, big ? 18 : 7), PINK, 0);
const ears = {
  chhote: () => ear(62, false, -1) + ear(178, false, 1),
  bade: () => ear(62, true, -1) + ear(178, true, 1),
  ek: () => ear(62, true, -1) + ear(178, false, 1),
  baali: () => ear(62, false, -1) + ear(178, false, 1) + p(oval(56, 168, 11), 'none', 8) + p(oval(184, 168, 11), 'none', 8) + `<circle cx="56" cy="168" r="11" fill="none" stroke="${HALDI}" stroke-width="4"/><circle cx="184" cy="168" r="11" fill="none" stroke="${HALDI}" stroke-width="4"/>`,
};
const top = {
  ganja: () => p('M108,76 Q100,56 90,54 M120,74 L120,46 M132,76 Q140,56 150,54', 'none', 5),
  phugga: () => p('M66,104 Q30,96 44,62 Q42,28 80,28 Q100,2 130,14 Q172,8 182,44 Q214,62 174,104 Q160,84 120,84 Q80,84 66,104Z', '#5a3420') + p('M72,58 q8,-10 16,0 M108,40 q8,-10 16,0 M146,56 q8,-10 16,0', 'none', 4),
  pagdi: () => p('M60,98 Q40,48 96,30 Q140,10 178,46 Q194,70 180,98 Q120,76 60,98Z', RED) + p('M64,78 Q110,34 172,44 M62,90 Q120,48 182,70', 'none', 4) + p('M112,30 Q104,-2 126,-8 Q142,2 130,28Z', HALDI, 4),
  kadhai: () => p('M52,88 Q58,18 120,18 Q182,18 188,88Z', GREY) + p('M46,82 L194,82 L194,94 L46,94Z', GREY, 5) + p('M50,72 Q24,66 30,84 Q34,94 48,88 M190,72 Q216,66 210,84 Q206,94 192,88', 'none', 6) + p('M84,54 Q96,34 116,32', 'none', 4),
  juda: () => p(oval(120, 30, 27, 25), INK) + p('M62,104 Q58,58 120,56 Q182,58 178,104 Q150,80 120,78 Q90,80 62,104Z', INK) + `<path d="M104,28 Q116,14 130,20 M82,76 Q98,66 114,66" fill="none" stroke="#7a5a50" stroke-width="4" stroke-linecap="round"/>` + flower(146, 44, 11, PINK, HALDI),
  matka: () => p('M92,34 L148,34 L144,46 Q192,58 178,92 Q120,104 62,92 Q48,58 96,46Z', CLAY) + p('M86,24 Q120,16 154,24 L150,36 L90,36Z', CLAY) + p('M62,72 L76,64 L90,74 L104,64 L118,74 L132,64 L146,74 L160,64 L176,72', 'none', 4),
  topi: () => p('M78,88 L124,-12 L164,88 Q120,74 78,88Z', MOR) + p('M96,52 L146,42 M88,72 L156,64', 'none', 5) + p(oval(124, -12, 11), HALDI, 4),
  khade: () => p('M62,100 L46,58 L74,72 L70,28 L98,58 L108,10 L124,54 L148,12 L150,58 L180,32 L172,72 L198,60 L178,100 Q120,72 62,100Z', INK),
};
const brow = (d, w) => p(d, 'none', w);
const brows = {
  judi: () => brow('M76,108 Q98,94 120,108 Q142,94 164,108', 9),
  gussa: () => brow('M78,96 L110,110 M162,96 L130,110', 8),
  ek: () => brow('M78,108 L110,108 M130,96 Q146,80 164,94', 7),
  moti: () => p('M72,104 Q92,86 112,102 Q92,114 72,104Z M128,102 Q148,86 168,104 Q148,114 128,102Z', '#5a3420', 5),
};
const ball = (x, r = 13) => p(oval(x, 126, r), '#fff', 4);
const eyes = {
  badi: () => ball(L, 16) + ball(R, 16) + dot(L + 3, 128, 6) + dot(R - 3, 128, 6),
  neend: () => ball(L) + ball(R) + dot(L, 133, 4.5) + dot(R, 133, 4.5) + p(`M${L - 14},127 Q${L},108 ${L + 14},127Z M${R - 14},127 Q${R},108 ${R + 14},127Z`, SKIN, 4),
  ghoom: () => [L, R].map((x) => ball(x, 16) + p(`M${x},126 q5,-4 6,3 q-3,9 -11,3 q-6,-12 6,-15 q15,1 12,15`, 'none', 3)).join(''),
  patti: () => ball(L) + dot(L + 1, 127, 5) + p('M66,104 L176,134', 'none', 5) + p('M128,114 L162,116 Q162,146 145,146 Q128,144 128,114Z', INK),
  chhoti: () => dot(L, 126, 5) + dot(R, 126, 5),
  palkein: () => ball(L) + ball(R) + dot(L + 1, 127, 5) + dot(R - 1, 127, 5) + p(`M${L - 13},120 l-9,-7 M${L - 7},114 l-5,-9 M${L + 1},112 l1,-10 M${R + 13},120 l9,-7 M${R + 7},114 l5,-9 M${R - 1},112 l-1,-10`, 'none', 4),
};
const rim = (d) => p(d, 'none', 9) + `<path d="${d}" fill="none" stroke="${HALDI}" stroke-width="4"/>`;
const heart = (x) => `M${x},148 Q${x - 30},128 ${x - 20},108 Q${x - 6},98 ${x},112 Q${x + 6},98 ${x + 20},108 Q${x + 30},128 ${x},148Z`;
const square = (x) => `M${x - 21},108 L${x + 21},108 L${x + 20},146 L${x - 20},146Z`;
const glasses = {
  nahi: () => '',
  gol: () => rim(`${oval(L, 126, 22)} ${oval(R, 126, 22)} M117,124 L123,124`),
  chaukor: () => rim(`${square(L)} ${square(R)} M116,124 L124,124`),
  toota: () => rim(`${oval(L, 126, 22)} ${oval(R, 126, 22)} M117,124 L123,124`) + p('M132,110 L144,124 L138,130 L156,146 M144,124 L160,116', 'none', 3) + p('M113,116 L127,114 L128,132 L114,134Z', WHITE, 3),
  dil: () => { const d = `${heart(L)} ${heart(R)} M116,124 L124,124`; return p(d, 'none', 10) + `<path d="${d}" fill="none" stroke="${RED}" stroke-width="5"/>`; },
};
const nose = {
  samosa: () => p('M120,122 L140,158 L100,158Z', '#c26f1a') + p('M103,153 L110,148 M116,154 L122,148 M130,153 L135,148', 'none', 3),
  aloo: () => p(oval(120, 146, 18, 16), '#a8623a') + dot(113, 142, 2) + dot(126, 150, 2),
  tota: () => p('M108,130 Q134,122 136,150 Q132,166 120,170 Q124,152 108,150Z', RED),
  nath: () => p('M112,136 Q104,156 120,156 Q136,156 128,136', SKIN) + p(oval(104, 160, 11), 'none', 7) + `<circle cx="104" cy="160" r="11" fill="none" stroke="${HALDI}" stroke-width="3.5"/>`,
  lambi: () => p('M112,128 L128,128 Q138,164 130,178 Q120,186 110,178 Q102,164 112,128Z', SKIN),
};
const curl = (s) => `M120,166 Q${120 + s * 20},156 ${120 + s * 44},166 Q${120 + s * 68},178 ${120 + s * 74},160 Q${120 + s * 72},142 ${120 + s * 58},150 Q${120 + s * 52},162 ${120 + s * 64},162`;
const tache = {
  nahi: () => '',
  jalebi: () => { const d = `${curl(1)} ${curl(-1)}`; return p(d, 'none', 11) + `<path d="${d}" fill="none" stroke="#ea8a1c" stroke-width="5" stroke-linecap="round"/>`; },
  patli: () => p('M118,166 Q80,164 36,188 M122,166 Q160,164 204,188', 'none', 5),
  jhaadu: () => p('M82,162 L158,162 L170,186 L160,180 L152,190 L142,181 L132,190 L120,181 L108,190 L98,181 L88,190 L80,180 L70,186Z', '#c99a3e', 4) + p('M96,166 L92,180 M120,166 L120,178 M144,166 L148,180', 'none', 3),
  taav: () => p('M120,164 Q92,158 74,170 Q54,172 50,142 Q40,182 70,186 Q104,188 120,172 Q136,188 170,186 Q200,182 190,142 Q186,172 166,170 Q148,158 120,164Z', INK, 3),
};
const grin = (d) => p(d, '#5b1712', 4);
const mouth = {
  sona: () => grin('M92,182 Q120,190 148,182 Q142,206 120,206 Q98,206 92,182Z') + p('M104,186 L118,188 L118,198 L105,196Z', WHITE, 3) + p('M121,188 L135,186 L134,197 L121,198Z', HALDI, 3),
  gayab: () => p('M90,182 Q120,190 150,182 L146,198 Q120,206 94,198Z', WHITE, 4) + p('M106,186 L106,201 M134,186 L134,201', 'none', 3) + p('M114,187 L127,187 L127,203 L114,203Z', INK, 2),
  jeebh: () => p('M96,184 Q120,194 144,184', 'none', 6) + p('M108,190 L134,189 Q138,220 122,222 Q106,220 108,190Z', PINK, 4) + p('M121,194 L121,210', 'none', 3),
  paan: () => p('M90,190 Q106,176 120,184 Q134,176 150,190 Q120,212 90,190Z', RED) + p('M92,190 Q120,196 148,190', 'none', 4) + p('M106,204 L104,218', 'none', 5) + `<path d="M106,204 L104,217" stroke="${RED}" stroke-width="3"/>`,
  seeti: () => p(oval(120, 192, 9, 10), INK) + p('M144,186 L158,180 M146,196 L160,198', 'none', 4),
  battisi: () => p('M80,180 Q120,192 160,180 L156,200 Q120,214 84,200Z', WHITE) + p('M82,192 Q120,204 158,192 M96,185 L98,204 M112,188 L112,208 M128,188 L128,208 M144,185 L142,204', 'none', 3),
};
const mark = {
  til: () => dot(162, 156, 8) + p('M164,150 L170,141', 'none', 2.5),
  nishan: () => p('M152,144 L170,170 M151,160 L163,150 M160,171 L172,160', 'none', 4.5),
  bandage: () => `<g transform="translate(0 -8) rotate(-28 162 164)">${p('M142,156 L182,156 Q188,164 182,172 L142,172 Q136,164 142,156Z', '#f1c79a', 4) + dot(156, 164, 2) + dot(162, 164, 2) + dot(168, 164, 2)}</g>`,
  kiss: () => `<g transform="translate(0 -8) rotate(18 162 164)">${p('M144,164 Q154,150 162,158 Q170,150 180,164 Q162,180 144,164Z', '#c2185b', 2) + p('M146,164 Q162,168 178,164', 'none', 2.5)}</g>`,
  laal: () => `<circle cx="74" cy="156" r="14" fill="${RED}" opacity=".85"/><circle cx="166" cy="156" r="14" fill="${RED}" opacity=".85"/>`,
  aansu: () => p('M160,146 Q174,166 164,174 Q148,176 160,146Z', '#7cc4e8', 4),
};
const BODY = 'M22,300 Q24,234 84,222 L156,222 Q216,234 218,300Z';
const inBody = (inside) => `<clipPath id="chor-body"><path d="${BODY}"/></clipPath><g clip-path="url(#chor-body)">${inside}</g>${p(BODY)}`;
const throat = () => p('M96,188 L144,188 L150,228 Q120,244 90,228Z', SKIN);
const shirt = {
  dhari: () => p(BODY, WHITE) + inBody(range(5, (i) => `<path d="M0,${232 + i * 17} L240,${232 + i * 17}" stroke="${INK}" stroke-width="8"/>`)) + throat(),
  dots: () => p(BODY, PINK) + inBody(range(18, (i) => dot(30 + (i % 6) * 36 + (i > 5 && i < 12 ? 18 : 0), 240 + Math.floor(i / 6) * 24, 7, RED))) + throat(),
  check: () => p(BODY, HALDI) + inBody(range(8, (i) => `<path d="M${10 + i * 32},210 L${10 + i * 32},300" stroke="${MOR}" stroke-width="8"/>`) + range(3, (i) => `<path d="M0,${242 + i * 26} L240,${242 + i * 26}" stroke="${MOR}" stroke-width="8"/>`)) + throat(),
  banyan: () => p(BODY, SKIN) + p('M58,300 L70,226 L90,222 Q120,262 150,222 L170,226 L182,300Z', WHITE) + throat(),
};
const neck = {
  gamchha: () => p('M74,212 Q120,238 166,212 L172,232 Q120,258 68,232Z', RED) + p('M92,240 L84,290 L112,292 L114,246Z', RED) + p('M80,226 Q120,246 160,226 M88,272 L112,274', 'none', 3) + p('M86,290 l-2,8 M98,292 l0,8 M110,292 l1,8', 'none', 3),
  mala: () => range(11, (i) => { const a = Math.PI * i / 10; return p(oval(120 - Math.cos(a) * 56, 222 + Math.sin(a) * 54, 10), i % 2 ? HALDI : '#ea7a1c', 3.5); }),
  bow: () => p('M120,230 L82,212 L82,252Z M120,230 L158,212 L158,252Z', MOR) + p(oval(120, 231, 9), HALDI, 4),
  tie: () => p('M106,218 L134,218 L128,234 L112,234Z', BLUE) + p('M112,234 L128,234 L142,284 L120,300 L98,284Z', BLUE) + p('M106,264 L136,256 M102,278 L140,270', 'none', 4),
  chain: () => { const d = 'M72,218 Q84,276 120,278 Q156,276 168,218'; return p(d, 'none', 14) + `<path d="${d}" fill="none" stroke="${HALDI}" stroke-width="8" stroke-dasharray="11 4"/>` + p(oval(120, 284, 14), HALDI, 4); },
};
const fist = () => p(oval(34, 268, 15, 13), SKIN, 4);
const loot = {
  kela: () => p('M30,206 Q-4,214 2,258 Q12,284 42,280 Q18,262 22,238 Q24,222 38,214Z', HALDI) + p('M30,206 l4,-10', 'none', 7) + fist(),
  cooker: () => p('M-2,214 L60,214 L56,262 L2,262Z', GREY) + p('M-6,204 L64,204 L62,215 L-4,215Z', GREY, 4) + p('M22,204 L22,192 L36,192 L36,204', RED, 4) + p('M60,226 L82,222', 'none', 8) + fist(),
  ghadi: () => p('M8,196 L0,184 M50,196 L58,184', 'none', 6) + p(oval(29, 224, 31), RED) + p(oval(29, 224, 22), WHITE, 4) + p('M29,224 L29,208 M29,224 L40,230', 'none', 4) + fist(),
  joota: () => p('M6,196 L34,192 L38,218 Q64,222 70,242 L68,256 L6,258Z', BROWN) + p('M2,250 L72,248 L72,262 L2,264Z', INK, 3) + p('M38,216 l-12,6 M48,222 l-10,8', 'none', 4) + fist(),
  cup: () => p('M4,194 L54,194 Q56,232 29,238 Q2,232 4,194Z', HALDI) + p('M4,202 Q-18,202 -8,220 Q-2,226 8,222 M54,202 Q76,202 66,220 Q60,226 50,222', 'none', 5) + p('M29,238 L29,256', 'none', 8) + fist(),
};
const bird = (body, beak) => p('M186,236 Q182,196 208,186 Q236,190 234,214 L244,244 L222,236 Q206,246 186,236Z', body) + p(oval(204, 184, 16), body) + p(`M190,178 L174,186 L190,192Z`, beak, 4) + p(oval(201, 180, 5), '#fff', 3) + dot(200, 181, 2.4);
const friend = {
  nahi: () => '',
  tota: () => bird(GREEN, RED) + p('M208,206 Q224,208 226,228', 'none', 4),
  kauwa: () => bird(NIGHT, HALDI) + p('M208,206 Q224,208 226,228', 'none', 4),
  murgi: () => p('M178,214 Q180,248 210,246 Q240,244 240,200 Q226,222 208,214 L206,186 Q182,180 178,214Z', WHITE) + p(oval(194, 190, 16), WHITE) + p('M184,176 Q184,162 193,170 Q198,158 203,170 Q212,164 206,180', RED, 4) + p('M179,188 L166,194 L180,199Z', HALDI, 4) + p('M182,202 Q178,214 186,212', RED, 3) + dot(190, 188, 3),
  chuha: () => p('M232,238 Q256,234 246,206', 'none', 5) + p(oval(208, 226, 28, 18), GREY) + p(oval(188, 214, 9), PINK, 4) + p(oval(202, 208, 9), PINK, 4) + p('M176,226 Q186,212 200,218 Q206,232 190,236Z', GREY, 4) + dot(175, 227, 4) + dot(188, 222, 2.8) + p('M178,230 l-12,-2 M179,233 l-10,5', 'none', 2),
};
const DETAILS = { friend, shirt, neck, ears, face, mouth, tache, mark, brows, eyes, glasses, nose, top, loot }; // back to front

export const paintChor = (chor) => svg('-14 -26 272 328', Object.entries(DETAILS).map(([part, kinds]) => g(part, kinds[chor[part]]())).join(''));
export const KINDS = Object.fromEntries(Object.entries(DETAILS).map(([part, kinds]) => [part, Object.keys(kinds)]));
