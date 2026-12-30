// The lost-and-found trunk opens with three numbers, all hidden in the scene:
// the hour on the clock, how many cats there are, and how many lanterns.
import { art } from '../art.js';
import { h } from '../store.js';
import { play } from '../sound.js';
import { say } from '../ui.js';
import { face } from '../characters.js';

const { p, oval, g, svg, range, RED, HALDI, PAPER, MOR, INK, PINK } = art;
const from = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const HOUR = from(1, 9), CATS = from(2, 6), LANTERNS = from(4, 8);

const clockFace = (hour) => svg('0 0 100 100', p(oval(50, 50, 44), PAPER, 6), range(12, (i) => p(oval(50 + Math.sin(i * Math.PI / 6) * 35, 50 - Math.cos(i * Math.PI / 6) * 35, i % 3 ? 1.4 : 3), INK, 1)),
  `<g transform="rotate(${hour * 30} 50 50)">${p('M50,54 L50,30', 'none', 7)}</g>`, p('M50,54 L50,20', 'none', 3.5), p(oval(50, 50, 4), RED, 2));
const cat = () => svg('0 0 70 64', p('M52,58 Q72,56 64,34', 'none', 6), p('M16,60 Q14,34 34,32 Q56,34 54,60Z', '#3b2a44', 4), p('M16,8 L25,14 Q34,11 43,14 L52,8 L52,28 Q50,40 34,40 Q18,40 16,28Z', '#3b2a44', 4), p(oval(27, 25, 4), HALDI, 2), p(oval(42, 25, 4), HALDI, 2));
export const lantern = (colour) => svg('0 0 50 90', p('M25,0 L25,20', 'none', 3), p('M12,20 L38,20 L44,46 L36,70 L14,70 L6,46Z', colour, 4), p('M18,24 Q12,46 20,68 M32,24 Q38,46 30,68', 'none', 2.5), p('M18,70 L16,86 M25,70 L25,88 M32,70 L34,86', 'none', 3));
export const box = () => svg('0 0 340 230', g('lid', p('M8,92 Q8,28 58,22 L282,22 Q332,28 332,92Z', '#a8431d'), p('M52,40 L288,40 L288,78 L52,78Z', PAPER, 4), `<text x="170" y="69" font-family="Yatra One" font-size="29" fill="${INK}" text-anchor="middle">KHOYA-PAYA</text>`),
  p('M8,92 L332,92 L332,222 L8,222Z', '#8a5228'), p('M8,92 L30,92 L30,222 L8,222Z M310,92 L332,92 L332,222 L310,222Z', HALDI, 4));

function build(win) {
  const answer = [HOUR, CATS, LANTERNS];
  let numbers = [0, 0, 0];
  const root = h('div', { className: 'act g-trunk' }, h('span', { className: 'fill', ariaHidden: 'true', innerHTML: box() }));
  const dials = [[clockFace(10), 'Ghadi'], [cat(), 'Billi'], [lantern(RED), 'Laalten']].map(([drawing, name], i) => {
    const number = h('b', {});
    const dial = h('button', { type: 'button', className: 'plain g-dial', onclick: () => turn(i) }, h('span', { ariaHidden: 'true', innerHTML: drawing }), number);
    return { dial, show: () => { number.textContent = numbers[i]; dial.setAttribute('aria-label', `${name} wala number: ${numbers[i]}`); } };
  });
  const prize = h('span', { className: 'g-prize g-robot' }, face('robot'));
  root.append(h('div', { className: 'g-dials' }, ...dials.map((d) => d.dial)), prize);
  function turn(i) {
    if (root.classList.contains('solved')) return;
    numbers[i] = (numbers[i] + 1) % 10;
    play('tap');
    dials[i].show();
    if (!numbers.every((n, k) => n === answer[k])) return;
    root.classList.add('solved');
    play('crunch');
    win(prize, 'BEEP BOOP. 12 saal se koi lene nahi aaya.');
  }
  const clock = h('button', { type: 'button', className: 'plain g-clock', ariaLabel: `Ghadi. ${HOUR} baje hain.`, innerHTML: clockFace(HOUR), onclick: () => { play('tap'); say(clock, 'Ruki hui hai. Par din mein do baar sahi hoti hai.'); } });
  const lamps = Array.from({ length: LANTERNS }, (_, i) => {
    const x = 196 + (i * 448) / (LANTERNS - 1), t = (x - 110) / 620;
    const lamp = h('i', { className: 'g-lantern', ariaHidden: 'true', innerHTML: lantern([RED, HALDI, PINK, MOR][(i * 3) % 4]) });
    lamp.style.left = `${x / 8.4}%`;
    lamp.style.top = `${(334 - 344 * t * (1 - t)) / 6}%`;
    return lamp;
  });
  // Six places to sit. Two of them move with the gate.
  const cats = ['cage', 'stall', 'moon', 'grass', 'arch', 'road'].sort(() => Math.random() - 0.5).slice(0, CATS).map((spot) => ({ spot, el: h('i', { className: `g-cat on-${spot}`, ariaHidden: 'true', innerHTML: cat() }) }));
  const up = ({ spot }) => spot === 'arch' || spot === 'road';
  return {
    root: [root, ...cats.filter((c) => !up(c)).map((c) => c.el)],
    onGate: [clock, ...lamps, ...cats.filter(up).map((c) => c.el)],
    ready(solved) {
      numbers = solved ? [...answer] : [0, 0, 0];
      for (const d of dials) d.show();
      root.classList.toggle('solved', solved);
    },
  };
}
export default { id: 'robot', clue: ['Peti par teen nishaan hain. Teeno ke number isi scene mein bikhre hain. Upar bhi dekho.', 'Khoya-Paya peti kholi'], build };
