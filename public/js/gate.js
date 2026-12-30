// The third scene: the circus exit gate at night. It takes the circus's place
// once 14 tickets are found. Each puzzle here is hard, and frees one avatar.
import { art, bigTop, parrot, wheel } from './art.js';
import { h } from './store.js';
import { $, calm, pick, say } from './ui.js';
import { play } from './sound.js';
import bulbs from './gate/bulbs.js';
import cage from './gate/cage.js';
import cups from './gate/cups.js';
import frogs from './gate/frogs.js';
import basket from './gate/basket.js';
import trunk from './gate/trunk.js';

const { p, oval, g, svg, range, flower, RED, HALDI, PAPER, MOR, DEEP, INK, PINK } = art;

// Each puzzle: { id, clue, build(win) }. The id is also the avatar it frees, and
// win(element, line) is called with what they say when they are out.
// build() gives { root } for the ground or { onGate } for the gate itself, and
// ready(solved), which sets the puzzle up again.
const PUZZLES = [bulbs, cage, cups, frogs, basket, trunk];
export const GATE_CLUES = Object.fromEntries(PUZZLES.map((x) => [x.id, x.clue]));

/* ---------- Drawings ---------- */
const word = (x, y, size, text) => `<text x="${x}" y="${y}" font-family="Yatra One" font-size="${size}" fill="${INK}" text-anchor="middle">${text}</text>`;
const tower = () => g('', p('M36,190 L150,190 L150,596 L36,596Z', PAPER), range(4, (i) => p(`M36,${262 + i * 88} L150,${262 + i * 88} L150,${306 + i * 88} L36,${306 + i * 88}Z`, RED, 4)),
  p('M93,84 L93,40', 'none', 5), p('M93,42 L140,54 L93,68Z', HALDI, 4), p('M30,186 Q22,130 93,82 Q164,130 156,186Z', MOR), p('M62,184 Q62,130 93,84 M124,184 Q124,130 93,84', 'none', 3),
  p('M24,186 L162,186 L162,206 L24,206Z', HALDI, 4), flower(93, 372, 17), p('M22,574 L164,574 L164,598 L22,598Z', MOR, 4));
const house = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${p('M0,0 L0,-44 L34,-70 L68,-44 L68,0Z', DEEP, 5)}${p('M12,-38 L28,-38 L28,-20 L12,-20Z M40,-38 L56,-38 L56,-20 L40,-20Z', HALDI, 4)}</g>`;
const gateArt = () => svg('0 0 840 600',
  p('M-900,452 L36,452 L36,590 L-900,590Z', PINK), p('M804,452 L1740,452 L1740,590 L804,590Z', PINK), range(16, (i) => flower(-20 - i * 56, 520, 11, PAPER) + flower(860 + i * 56, 520, 11, PAPER)),
  p('M-900,436 L36,436 L36,458 L-900,458Z M804,436 L1740,436 L1740,458 L804,458Z', HALDI, 4),
  p('M150,470 Q420,410 690,470 L690,592 L150,592Z', DEEP, 4), house(196, 474, 0.9), house(262, 462, 0.7), house(520, 462, 0.8), house(588, 474, 1),
  p('M300,592 L396,444 L444,444 L540,592Z', '#c98d4f', 4), p('M420,452 L420,468 M420,490 L420,512 M420,540 L420,570', 'none', 4),
  tower(), `<g transform="translate(840 0) scale(-1 1)">${tower()}</g>`, word(93, 429, 36, 'EXIT'), word(747, 429, 36, 'EXIT'),
  p('M346,176 Q352,70 420,34 Q488,70 494,176Z', RED), p(oval(420, 26, 9), HALDI, 4),
  p('M110,232 Q420,60 730,232 L730,330 Q420,158 110,330Z', MOR), range(12, (i) => { const t = (i + 0.5) / 12; return flower(110 + t * 620, 336 - 344 * t * (1 - t), 9, i % 2 ? HALDI : RED, PAPER); }));
const moon = () => svg('0 0 120 120', p('M74,8 Q22,16 20,62 Q22,108 78,112 Q46,90 48,58 Q50,26 74,8Z', '#fbe7a8'), p('M30,62 Q35,67 40,62', 'none', 4), p('M36,80 Q42,84 47,80', 'none', 3.5));
const lights = () => svg('0 0 1400 90', p('M-10,10 Q230,110 470,14 Q700,110 930,14 Q1170,110 1410,10', 'none', 4), range(21, (i) => { const t = ((i % 7) + 0.5) / 7; return p(oval(-10 + (Math.floor(i / 7) + t) * 473, 22 + 200 * t * (1 - t), 9), [HALDI, RED, PAPER][i % 3], 3); }));
const stars = () => svg('0 0 1400 400', range(46, (i) => `<circle cx="${(i * 397) % 1400}" cy="${(i * 173) % 330}" r="${1.6 + (i % 3)}" fill="${PAPER}"/>`));

/* ---------- The scene ---------- */
const place = $('gate');
const decor = (className, drawing) => h('div', { className, ariaHidden: 'true', innerHTML: drawing });
const moonButton = h('button', { type: 'button', className: 'plain act g-moon', ariaLabel: 'Chaand', innerHTML: moon() });
moonButton.onclick = () => { play('tap'); say(moonButton, pick(['Itni raat ho gayi. Ghar nahi jaana?', 'Dheere bolo. So raha hoon.', 'Gate band hone wala hai. Shayad.'])); };
const mithu = h('button', { type: 'button', className: 'plain act mithu', ariaLabel: 'Mithu Maharaj: future aur certificate' },
  h('span', { innerHTML: parrot() }), h('span', { className: 'hoarding' }, h('b', {}, 'Mithu Maharaj'), h('small', {}, 'Last show!')));
const arch = h('div', { className: 'g-arch' }, decor('', gateArt()));

let give = () => {};
const built = PUZZLES.map(({ id, build }) => ({ id, ...build((from, line) => {
  give(id, from);
  setTimeout(() => say(from, line, 3000), calm ? 0 : 750); // once they have popped up
}) }));
for (const { onGate = [] } of built) arch.append(...onGate);
place.append(decor('g-stars', stars()), decor('g-back one', bigTop()), decor('g-back two', wheel()), decor('g-lights', lights()), moonButton,
  decor('g-ground', ''), decor('g-road', ''), arch, ...built.flatMap(({ root = [] }) => root), mithu, decor('g-rain', ''));

export function raiseGate(award, meetMithu, found) {
  give = award;
  mithu.onclick = meetMithu;
  place.hidden = false;
  for (const { id, ready } of built) ready(found.includes(id));
}
export function dropGate() {
  if (place.hidden) return;
  place.hidden = true;
  for (const { ready } of built) ready(true); // stops whatever is still running
}
