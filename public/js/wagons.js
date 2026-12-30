// What the train carries home: the people, and the circus itself. Every wagon
// stands with its floor on y = 230 and its wheels on y = 284. Tapping it swaps
// `.before` for `.after`, and nothing here is explained in words.
import { art, balloon, bigTop, cart, goat, signpost, stall, wheel } from './art.js';
import { cannon, magicHat, tester } from './bigtop.js';
import { frog } from './gate/frogs.js';
import { box, lantern } from './gate/trunk.js';
import { put, stand } from './photos.js';

const { p, oval, g, svg, range, flower, RED, HALDI, PAPER, MOR, DEEP, INK, PINK, SKIN, GREEN } = art;
const WOOD = '#8a5228', GREY = '#8fa9b4', NIGHT = '#2b2f55', WATER = '#9fd3e6', SAND = '#dba463', ROOM = '#c65a4a';

const word = (x, y, size, text, fill = INK) => `<text x="${x}" y="${y}" font-family="Yatra One" font-size="${size}" fill="${fill}" text-anchor="middle">${text}</text>`;
const drop = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${p('M0,-10 Q10,4 0,9 Q-10,4 0,-10Z', WATER, 3)}</g>`;
const heart = (x, y, s = 1, tilt = 0) => `<g transform="translate(${x} ${y}) rotate(${tilt}) scale(${s})">${p('M0,14 Q-24,-4 -12,-14 Q-3,-18 0,-7 Q3,-18 12,-14 Q24,-4 0,14Z', RED, 4)}</g>`;
const before = (...parts) => g('before', ...parts), after = (...parts) => g('after', ...parts);

/* ---------- Woodwork ---------- */
const floor = (w, colour = WOOD) => p(`M${w - 8},238 L${w + 14},238`, 'none', 9) + p(`M6,228 L${w - 6},228 L${w - 6},248 L6,248Z`, colour, 4.5);
// A window: whatever is inside is cut off at its edges
const pane = (x, y, w, h, fill, ...inside) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" style="overflow:hidden"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>${inside.join('')}</svg>` + p(`M${x},${y} L${x + w},${y} L${x + w},${y + h} L${x},${y + h}Z`, 'none', 6);
const coach = (w, body, roof, trim = HALDI) => p(`M14,82 L${w - 14},82 L${w - 14},230 L14,230Z`, body) + p(`M14,212 L${w - 14},212 L${w - 14},230 L14,230Z`, trim, 4) +
  p(`M2,86 Q10,62 40,58 L${w - 40},58 Q${w - 10},62 ${w - 2},86Z`, roof) + range(Math.floor((w - 40) / 34), (i) => p(`M${22 + i * 34},86 Q${39 + i * 34},104 ${56 + i * 34},86`, i % 2 ? roof : PAPER, 3.5));

/* ---------- The engine. Whoever is playing drives it, in their crown. ---------- */
const engine = ({ me, crown }) => floor(470, DEEP) +
  p('M12,150 L112,150 L112,228 L12,228Z', RED) + [[28, 144, 18], [58, 138, 22], [92, 144, 19], [44, 128, 15], [74, 122, 16]].map(([x, y, r]) => p(oval(x, y, r, r * 0.8), '#4a3a3a', 4)).join('') + flower(62, 190, 17) +
  p('M132,60 L132,228 M230,60 L230,228', 'none', 9) + put(me, 181, 218, 142, { crown }) +
  p('M124,166 L238,166 L238,228 L124,228Z', MOR) + flower(181, 198, 15, PAPER, RED) + p('M104,62 Q112,38 180,34 Q248,38 256,62Z', RED) + range(4, (i) => p(`M${108 + i * 37},62 Q${126 + i * 37},82 ${145 + i * 37},62`, i % 2 ? RED : PAPER, 3.5)) +
  p('M376,130 L370,86 L352,58 L416,58 L398,86 L392,130Z', DEEP) + p('M346,58 L422,58 L418,44 L350,44Z', HALDI, 4) + p(oval(304, 126, 23, 20), HALDI, 4) +
  p('M238,126 L410,126 Q432,130 432,170 Q432,212 410,216 L238,216Z', RED) + p('M268,127 L268,215 M352,127 L352,215', 'none', 13) + `<path d="M269,130 L269,213 M353,130 L353,213" stroke="${HALDI}" stroke-width="6"/>` + flower(311, 171, 19, PAPER, HALDI) +
  p(oval(424, 171, 17, 44), DEEP) + p('M418,112 L446,108 L446,136 L418,134Z', HALDI, 4) + p('M238,214 L440,214 L440,230 L238,230Z', HALDI, 4) + p('M432,230 L474,280 L426,280Z', MOR, 5) + p('M441,242 L438,278 M450,252 L452,278', 'none', 3);

/* ---------- The big top is standing on something ---------- */
const tent = () => floor(380, MOR) +
  before(stand(bigTop(), 190, 228, 172), p('M30,226 L74,130 M350,226 L306,130', 'none', 3.5)) +
  after(put('auto', 196, 228, 168), stand(bigTop(), 196, 88, 78, { lean: 7, squash: 0.8 }));

/* ---------- Samosa was invited for dinner ---------- */
const plate = (x, y, wide) => p(oval(x, y, wide, wide * 0.24), '#fff', 4) + p(oval(x, y - 1, wide * 0.66, wide * 0.13), 'none', 2.5);
const fork = (x, y, tilt) => `<g transform="translate(${x} ${y}) rotate(${tilt})">${p('M0,30 L0,-6 M-7,-26 L-7,-12 Q0,-2 7,-12 L7,-26 M0,-26 L0,-8', 'none', 3.5)}</g>`;
const knife = (x, y, tilt) => `<g transform="translate(${x} ${y}) rotate(${tilt})">${p('M-3,30 L-3,4 L-5,-26 Q8,-18 5,4 L4,30Z', PAPER, 3)}</g>`;
const bib = (x, y) => p(`M${x - 20},${y - 14} Q${x},${y - 6} ${x + 20},${y - 14} L${x + 16},${y + 22} L${x},${y + 32} L${x - 16},${y + 22}Z`, '#fff', 3.5);
const afraid = p('M58,98 L104,98 L104,120 L58,120Z', '#dd9136', 0) + p('M64,112 Q70,102 76,110 Q82,118 88,108 Q93,103 97,111', 'none', 4.5) + p('M50,66 L62,60 M110,66 L98,60', 'none', 4.5) + drop(38, 64) + drop(126, 72);
const table = p('M20,186 L420,186 L420,240 L20,240Z', PAPER, 4) + plate(220, 190, 52) + plate(98, 191, 24) + plate(342, 191, 24) + fork(150, 160, -10) + knife(292, 162, 12);
const diners = put('joker', 92, 240, 142, { lean: 5, over: bib(80, 128) }) + put('ringmaster', 346, 246, 152, { lean: -5, over: bib(120, 214) });
const dinner = () => before(floor(440) + coach(440, RED, HALDI, MOR) + pane(36, 98, 368, 106, ROOM, range(8, (i) => flower(60 + i * 46, 112, 6, PAPER, HALDI)), diners, table, put('samosa', 220, 194, 90, { over: afraid }))) +
  after(put('samosa', 236, 64, 78, { lean: -8, over: drop(18, 40) + drop(140, 40) }) + floor(440) + coach(440, RED, HALDI, MOR) + pane(36, 98, 368, 106, ROOM, range(8, (i) => flower(60 + i * 46, 112, 6, PAPER, HALDI)), diners, table, p(oval(212, 188, 4, 2.5), '#dd9136', 2), p(oval(234, 191, 3), '#dd9136', 2)));

/* ---------- The cage, with the wrong one inside ---------- */
const turban = `<g transform="translate(0 -22) scale(.8)">${p('M100,22 L78,-10 Q100,-26 124,-10Z', HALDI, 4)}${p('M52,72 Q44,24 100,16 Q156,24 148,72 Q100,48 52,72Z', RED)}${p('M58,48 Q96,24 138,32 M54,62 Q100,34 146,52', 'none', 3.5)}</g>`;
const onDuty = turban + p('M22,62 L30,62 L34,170 L26,170Z', WOOD, 4) + p('M50,130 Q34,122 30,116', 'none', 9);
const cageBars = range(6, (i) => p(`M${32 + i * 40},84 L${32 + i * 40},226`, 'none', 6)) + p('M4,86 Q130,14 258,86Z', RED) + p('M60,66 Q130,34 204,66', 'none', 4);
const cage = () => floor(400, MOR) + p('M16,82 L246,82 L246,228 L16,228Z', '#5d3350') +
  before(put('chowkidar', 134, 226, 140, { lean: -9, hide: 'eyes-open' }), cageBars, put('sher', 322, 228, 168, { over: onDuty })) +
  after(put('sher', 132, 226, 136), cageBars, put('chowkidar', 326, 228, 168, { lean: -7, hide: 'eyes-open' }));

/* ---------- The giant wheel. It turns, so it is a layer of its own. ---------- */
const wheelPart = (keep) => {
  const el = document.createElement('div');
  el.innerHTML = wheel();
  const spin = el.querySelector('.spin');
  if (keep) spin.parentNode.replaceChildren(spin); else spin.remove();
  spin.removeAttribute('class');
  return el.innerHTML;
};
export const wheelStand = () => wheelPart(false), wheelSpin = () => wheelPart(true);
const bigWheel = () => floor(300, HALDI) + stand(wheelStand(), 150, 230, 250);

/* ---------- Washing day ---------- */
const peg = (x, y) => p(`M${x - 4},${y - 9} L${x + 4},${y - 9} L${x + 4},${y + 11} L${x - 4},${y + 11}Z`, HALDI, 3);
const sheet = (x, w, h, fill = '#fff') => p(`M${x},58 L${x + w},58 L${x + w},${58 + h} L${x + w * 0.75},${50 + h} L${x + w * 0.5},${60 + h} L${x + w * 0.25},${50 + h} L${x},${58 + h}Z`, fill, 4) + peg(x + 8, 58) + peg(x + w - 8, 58);
const wetBhoot = put('bhoot', 178, 212, 160, { lean: 3, over: p('M48,48 L62,40 M100,40 L114,48', 'none', 4.5) });
const line = (cloth, bhoot) => sheet(40, 74, 110, cloth) + sheet(262, 52, 74, cloth) + bhoot + peg(160, 58) + peg(202, 58) + drop(150, 216) + drop(180, 220) + drop(206, 214);
const washing = () => floor(420, GREEN) + p('M22,34 L22,228 M398,34 L398,228', 'none', 8) + p('M22,54 Q210,64 398,54', 'none', 4) +
  before(line('#fff', wetBhoot), put('dadi', 340, 228, 128), p('M264,190 L312,190 L306,228 L270,228Z', MOR, 4), p('M266,190 Q274,172 288,184 Q300,170 311,190Z', '#fff', 4)) +
  after(line(PINK, wetBhoot.replaceAll('#fff', PINK)), put('dadi', 340, 228, 128, { over: p(oval(80, 84, 8, 9), INK, 2) }), p('M264,190 L312,190 L306,228 L270,228Z', MOR, 4), p('M270,186 Q276,150 300,160 L308,186Z', RED, 4));

/* ---------- One plug in the whole coach ---------- */
const socket = p('M196,112 L236,112 L236,150 L196,150Z', '#fff', 4) + p(oval(209, 126, 2.5), INK, 1) + p(oval(223, 126, 2.5), INK, 1);
const plugged = p('M205,122 L227,122 L225,142 L207,142Z', INK, 3);
const phone = (screen) => p('M48,40 L70,36 L76,76 L54,80Z', INK, 3) + p('M53,45 L67,42 L71,70 L58,73Z', screen, 2) + p(oval(54, 74, 8), SKIN, 4) + p('M30,98 Q46,96 54,80', 'none', 7);
const dead = p(oval(62, 48, 15), '#d9d2c3', 4) + p(oval(98, 48, 15), '#d9d2c3', 4) + p('M55,41 L69,55 M69,41 L55,55 M91,41 L105,55 M105,41 L91,55', 'none', 4.5) + p('M53,66 L107,66 L107,84 L53,84Z', '#a9bcc2', 0) + p('M62,80 Q80,68 98,80', 'none', 4.5);
const plugCoach = (...inside) => floor(420) + coach(420, HALDI, MOR, RED) + pane(34, 98, 352, 110, '#8fc4c0', socket, ...inside);
const lamps = range(6, (i) => stand(lantern([RED, HALDI, PINK, MOR][i % 4]), 48 + i * 65, 58, 44)) + p('M20,16 Q210,24 400,16', 'none', 3.5);
const onePlug = () => lamps +
  before(plugCoach(plugged, p('M216,142 Q220,190 270,166', 'none', 4), put('nana', 312, 250, 168, { over: phone('#8cc152') }), p('M150,196 Q180,176 206,196', 'none', 4.5), p('M206,188 L220,188 L220,204 L206,204Z', INK, 3), put('robot', 104, 214, 116, { lean: -14, over: dead }))) +
  after(plugCoach(plugged, p('M206,136 Q190,190 146,170', 'none', 4.5), put('nana', 312, 250, 168, { over: phone('#4a3a3a') + p('M-14,44 L14,44 L14,56 L-14,56Z', SKIN, 0) + p('M-10,54 Q0,44 10,54', 'none', 4) }), put('robot', 104, 212, 122, { over: p('M20,20 L8,8 M140,20 L152,8 M80,-14 L80,-24', 'none', 4.5) })));

/* ---------- The exit gate and its bulbs ---------- */
const bulbs = (lit) => [...'PHIRAANA'].map((letter, i) => {
  const t = 0.12 + i * 0.105 + (i > 3 ? 0.03 : 0), x = 50 + 340 * t, y = 144 - 260 * t * (1 - t);
  return p(oval(x, y, 15), lit(i) ? '#ffd75e' : '#3a3447', 4) + word(x + 2, y + 9, 23, letter, lit(i) ? INK : '#a59aa8');
}).join('');
const post = (x) => p(`M${x - 26},112 L${x + 26},112 L${x + 26},228 L${x - 26},228Z`, PAPER) + range(2, (i) => p(`M${x - 26},${136 + i * 44} L${x + 26},${136 + i * 44} L${x + 26},${158 + i * 44} L${x - 26},${158 + i * 44}Z`, RED, 4)) + p(`M${x - 32},112 Q${x - 30},84 ${x},64 Q${x + 30},84 ${x + 32},112Z`, MOR);
const gate = () => floor(440, HALDI) + before(put('jaadugar', 164, 228, 118)) + after(put('jaadugar', 268, 176, 118, { part: [0, 0.55] })) + stand(magicHat(), 268, 230, 92) +
  p('M50,118 Q220,-14 390,118 L390,170 Q220,40 50,170Z', MOR) + before(bulbs(() => true)) + after(bulbs((i) => i > 3)) + post(44) + post(396);

/* ---------- The strongman's corner ---------- */
const barbell = (y) => p(`M318,${y} L422,${y}`, 'none', 8) + p(oval(318, y, 25), INK) + word(318, y + 6, 16, '1000', PAPER) + p(oval(422, y, 25), INK) + word(422, y + 6, 17, 'KG', PAPER);
const strong = () => floor(460, RED) + stand(cannon(), 116, 230, 128) + stand(tester(), 262, 230, 204) +
  before(barbell(118), stand(balloon(0), 370, 114, 118)) +
  after(barbell(204), stand(balloon(0), 382, 176, 60, { lean: 60 }), p('M200,52 L222,36 M208,74 L236,70 M190,36 L196,12', 'none', 5));

/* ---------- Love is blind, and wears dark glasses ---------- */
const flowerStem = p('M0,24 L4,-4', 'none', 4) + p(oval(5, -12, 11), RED, 4) + p('M-1,-12 Q5,-20 11,-12 Q6,-5 1,-10', 'none', 3) + p('M2,14 Q14,14 14,4 Q4,4 2,14Z', GREEN, 3);
const rose = (x, y) => `<g transform="translate(${x} ${y})">${flowerStem}</g>`;
const TRUNK = 'M428,116 Q410,28 320,28 Q214,20 196,78 Q192,98 204,106';
const love = () => floor(540, MOR) + put('haathi', 440, 228, 190, { hide: 'trunk' }) + p('M284,92 L330,92 L330,228 L284,228Z', SAND) + range(8, (i) => p(`M${i % 2 ? 304 : 288},${106 + i * 15} L${i % 2 ? 326 : 310},${106 + i * 15}`, 'none', 2.5)) + p('M276,78 L338,78 L338,94 L276,94Z', WOOD, 4) +
  `<path d="${TRUNK}" fill="none" stroke="${INK}" stroke-width="32" stroke-linecap="round"/><path d="${TRUNK}" fill="none" stroke="${GREY}" stroke-width="23" stroke-linecap="round"/>` + p('M396,56 L382,72 M352,20 L346,40 M298,18 L302,38 M240,30 L250,48 M188,66 L208,72', 'none', 3.5) +
  before(put('naag', 100, 228, 168, { lean: 4, over: p('M100,130 Q120,132 126,116', 'none', 9) }), rose(160, 134), heart(44, 44, 0.9, -12), heart(80, 26, 0.65, 10)) +
  after(put('naag', 100, 228, 168, { lean: -7, over: p(oval(56, 62, 8, 5), PINK, 0) + p(oval(104, 62, 8, 5), PINK, 0) }), rose(214, 128), heart(36, 48, 1.2, -14), heart(78, 22, 0.9, 8), heart(124, 40, 1.1, 16), heart(166, 18, 0.7, -8), heart(480, 22, 0.9, 12));

/* ---------- Dadi was in her seat all evening ---------- */
const chai = p('M96,124 L122,124 L118,146 L100,146Z', '#c4693a', 4) + p('M104,116 Q100,110 105,104 M113,116 Q109,110 114,104', 'none', 3) + p(oval(94, 138, 8), SKIN, 4);
const cup = p('M118,176 L144,176 L140,198 L122,198Z', '#c4693a', 4) + p('M126,168 Q122,162 127,156 M136,168 Q132,162 137,156', 'none', 3);
const lamp = p('M54,192 L96,192 Q92,206 75,206 Q58,206 54,192Z', RED, 4) + p('M75,190 Q62,176 75,156 Q88,176 75,190Z', PAPER, 4);
const seat = p('M30,198 L350,198 L350,214 L30,214Z', WOOD, 4);
const evening = () => floor(380) + coach(380, MOR, RED) +
  before(pane(34, 98, 312, 110, HALDI, `<path d="M75,180 L350,40 L350,230Z" fill="#f9cf6d"/>`, put('superdadi', 262, 210, 128, { shadow: true, opacity: 0.6 }), put('dadi', 156, 214, 100, { over: chai }), seat, lamp)) +
  after(pane(34, 98, 312, 110, NIGHT, seat, cup, lamp), put('superdadi', 230, 58, 104, { lean: 14 }));

/* ---------- It only rains where the frogs sing ---------- */
const tub = p('M22,176 L206,176 L194,228 L34,228Z', '#c98d4f') + p('M27,196 L202,196 M32,214 L197,214', 'none', 3);
const choir = (quiet) => [GREEN, HALDI, PINK].map((colour, i) => stand(frog(colour), 58 + i * 56, 184 - (i % 2) * 10, 52, { hide: quiet ? 'wide' : 'shut' })).join('');
const rain = () => floor(440, HALDI) + stand(signpost(), 372, 228, 150) +
  before(choir(true), tub, put('mor', 262, 228, 146)) +
  after(choir(false), tub, put('mor', 262, 220, 158, { lean: 9 }), range(14, (i) => drop(34 + ((i * 83) % 380), 70 + ((i * 47) % 130), 0.9)), p('M40,40 Q20,12 70,8 Q100,-22 160,-6 Q220,-30 274,-4 Q340,-20 370,10 Q420,16 398,42 Q340,58 290,46 Q220,62 160,48 Q90,60 40,40Z', '#6f7f9c'));

/* ---------- The game tents, on one poor cart ---------- */
const pile = () => floor(400, RED) +
  before(stand(stall.chor(), 152, 146, 104, { lean: -3 }), stand(stall.gaana(), 252, 146, 102, { lean: 4 }), stand(stall.jhootha(), 204, 50, 92, { lean: -4 }), p('M112,176 Q100,20 204,38 Q312,20 296,176', 'none', 3.5)) +
  after(stand(stall.jhootha(), 148, 146, 104, { lean: -7 }), stand(stall.chor(), 254, 146, 100, { lean: 6 }), stand(stall.gaana(), 208, -44, 94, { lean: 176 }), p('M112,176 Q100,20 204,40 Q312,20 296,176', 'none', 3.5)) +
  stand(cart(), 212, 230, 142, { hide: 'nana' });

/* ---------- The last coach is somebody's lunch ---------- */
const BITES = [[[176, 78, 26], [190, 116, 30], [172, 150, 26]], [[214, 66, 28], [236, 104, 32], [214, 146, 32], [186, 184, 26]], [[262, 60, 30], [288, 100, 34], [270, 146, 34], [236, 186, 32], [196, 214, 24]], [[320, 62, 34], [342, 106, 36], [326, 152, 36], [288, 190, 34], [240, 214, 26]]];
const lastCoach = () => `<mask id="bitten-coach" maskUnits="userSpaceOnUse" x="100" y="-60" width="480" height="320"><rect x="100" y="-60" width="480" height="320" fill="#fff"/>${BITES.map((bites, i) => `<g class="bite b${i + 1}">${bites.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`).join('')}</mask>` +
  floor(560, MOR) + `<g mask="url(#bitten-coach)"><g transform="translate(170 0)">${stand(box(), 270, 62, 82)}${coach(380, HALDI, RED)}${pane(238, 100, 112, 70, '#8fc4c0', stand(lantern(RED), 294, 168, 62))}${word(122, 134, 27, 'HORN OK')}${word(122, 166, 27, 'PLEASE')}${flower(122, 192, 11)}${word(294, 200, 19, 'phir milenge')}</g></g>` +
  g('eater', stand(goat(), 92, 230, 118));

/* ---------- The train, engine first ---------- */
// wheels: [where, radius]. draw is a function, so it can be drawn again.
const four = (w) => [[52, 25], [104, 25], [w - 104, 25], [w - 52, 25]];
export const WAGONS = [
  { id: 'engine', wide: 470, about: 'Engine, aap chala rahe hain. Seeti bajao!', draw: engine, wheels: [[36, 21], [88, 21], [166, 33], [242, 33], [318, 33], [388, 21]], sound: 'toot' },
  { id: 'dinner', wide: 440, about: 'Dining coach. Samosa plate mein baithe ghabra rahe hain', draw: dinner, wheels: four(440), sound: 'boing' },
  { id: 'tent', wide: 380, about: 'Circus ka bada tent. Neeche kuch hai', draw: tent, wheels: four(380), sound: 'thud' },
  { id: 'cage', wide: 400, about: 'Chowkidar pinjre mein so rahe hain, aur Sher pehra de rahe hain', draw: cage, wheels: four(400), sound: 'whistle' },
  { id: 'wheel', wide: 300, about: 'Bada jhoola, train par bhi ghoom raha hai', draw: bigWheel, wheels: [[54, 25], [246, 25]], sound: 'whistle' },
  { id: 'washing', wide: 420, about: 'Dadi ne kapdon ke saath Bhoot ko bhi sukha diya', draw: washing, wheels: four(420), sound: 'boing' },
  { id: 'plug', wide: 420, about: 'Nana ji ne phone charge karne ke liye Robot ka plug nikaal diya', draw: onePlug, wheels: four(420), sound: 'pop' },
  { id: 'gate', wide: 440, about: 'Exit gate, aur uske neeche Jaadugar apni topi ke saath', draw: gate, wheels: four(440), sound: 'ticket' },
  { id: 'strong', wide: 460, about: 'Top, taakat ka meter, aur 1000 kilo ka wazan ek gubbare se latka hua', draw: strong, wheels: four(460), sound: 'thud' },
  { id: 'love', wide: 540, about: 'Naagraj deewar ke paar se aayi Haathi ki soond ko gulaab de rahe hain', draw: love, wheels: four(540), sound: 'ticket' },
  { id: 'evening', wide: 380, about: 'Dadi chai pee rahi hain. Deewar par unki parchhai Super Dadi ki hai', draw: evening, wheels: four(380), sound: 'boing' },
  { id: 'rain', wide: 440, about: 'Mendhak ki tanki, aur Mor baadal ka intezaar kar rahe hain', draw: rain, wheels: four(440), sound: 'drum' },
  { id: 'pile', wide: 400, about: 'Games ke tent, ek chhoti si gaadi par', draw: pile, wheels: four(400), sound: 'crunch' },
  { id: 'last', wide: 560, about: 'Aakhri coach, jise Bakri kha rahi hai', draw: lastCoach, wheels: [[40, 20], [130, 20], [236, 25], [290, 25], [456, 25], [508, 25]], sound: 'crunch' },
];
export const drawWagon = (wagon, who) => svg(`0 0 ${wagon.wide} 300`, wagon.draw(who));
export const wheelArt = () => svg('0 0 60 60', p(oval(30, 30, 25), HALDI, 6), p('M5,30 L55,30 M30,5 L30,55 M12,12 L48,48 M48,12 L12,48', 'none', 3.5), p(oval(30, 30, 7), RED, 4));
