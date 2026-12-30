// The snake is bored of the been. It wants a word played on the letters of the
// big title at the top of the page, which is also a harmonium.
import { art } from '../art.js';
import { h } from '../store.js';
import { play } from '../sound.js';
import { calm, say, wait } from '../ui.js';
import { face } from '../characters.js';

const { p, oval, svg, RED, HALDI, PAPER, INK, GREEN } = art;
const body = () => svg('0 0 200 170', p('M14,60 Q100,86 186,60 L168,150 Q100,170 32,150Z', '#c98d4f'), p('M22,98 Q100,122 178,98 M28,126 Q100,148 172,126 M58,72 L66,158 M100,78 L100,164 M142,72 L134,158', 'none', 3.5));
const eyesArt = () => svg('0 0 120 60', p('M10,60 Q8,8 60,8 Q112,8 110,60Z', GREEN), p(oval(40, 34, 11), '#fff', 4), p(oval(80, 34, 11), '#fff', 4), `<circle cx="42" cy="36" r="4.5" fill="${INK}"/><circle cx="78" cy="36" r="4.5" fill="${INK}"/>`);
const lid = () => svg('0 0 200 60', p('M8,50 Q20,14 100,10 Q180,14 192,50 Q100,68 8,50Z', '#dba463'), p(oval(100, 9, 9), RED, 4), p('M34,38 Q100,24 166,38', 'none', 3.5));
// A pinned note with a lit firecracker on it, and no words
const paper = () => svg('0 0 90 100', p('M6,10 L84,4 L86,92 L10,96Z', PAPER, 4), p(oval(46, 8, 5), RED, 3), p('M30,48 L58,48 L58,86 L30,86Z', RED, 4), p('M30,60 L58,60 M30,74 L58,74', 'none', 3), p('M44,48 Q42,34 56,32', 'none', 3.5), p('M64,18 L64,26 M54,22 L59,27 M75,22 L69,27 M76,33 L69,32', HALDI, 3.5));

const TUNE = 'PATAKA';
const LINES = ['Been? Bahut purana ho gaya. Kuch naya bajao.', 'Mera favourite gaana Diwali mein bajta hai. Dhadaam!', 'Us naam par bajao jo sabse upar likha hai. Har akshar ek sur hai.'];
let listen = () => {};
// main.js calls this for every letter played on the title
export const heard = (letter) => listen(letter);

function build(win) {
  let taps = 0, played = '';
  const root = h('button', { type: 'button', className: 'plain act g-basket', ariaLabel: 'Tokri. Andar koi hai.' },
    h('span', { className: 'g-peek', innerHTML: eyesArt() }), h('span', { className: 'g-body', innerHTML: body() }), h('span', { className: 'g-lid', innerHTML: lid() }), h('span', { className: 'g-note', innerHTML: paper() }),
    h('span', { className: 'g-prize g-naag' }, face('naag')));
  root.onclick = async () => {
    if (root.classList.contains('solved')) { play('tap'); say(root, 'Ek baar aur bajao na. DJ wale!'); return; }
    play('boing');
    root.classList.add('open');
    say(root, LINES[taps++ % LINES.length], 3200);
    await wait(2200);
    root.classList.remove('open');
  };
  async function hear(letter) {
    if (root.classList.contains('solved')) return;
    played = (played + letter).slice(-TUNE.length);
    if (played !== TUNE) return;
    played = '';
    root.classList.add('solved');
    await wait(500);
    root.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
    await wait(calm ? 100 : 1000);
    play('pop');
    setTimeout(() => play('thud'), 150);
    win(root, 'PATAKAAA! Ye hui na baat!');
  }
  return {
    root: [root],
    ready(solved) {
      played = '';
      listen = solved ? () => {} : hear;
      root.classList.remove('open');
      root.classList.toggle('solved', solved);
    },
  };
}
export default { id: 'naag', clue: ['Tokri mein koi been se bore ho gaya hai. Diwali ka dhamaka bajao. Baja kahan? Jahan sab shuru hua.', 'Naagraj ka gaana bajaya'], build };
