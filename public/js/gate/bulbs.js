// The gate's name is written in eight bulbs, but every switch also flips the
// bulbs beside it. All eight must be on at once.
import { h } from '../store.js';
import { play, note } from '../sound.js';
import { say } from '../ui.js';
import { face } from '../characters.js';

const LETTERS = [...'PHIRAANA'];
const NOTHING = [1, 1, 0, 1, 1, 0, 1, 1]; // pressing these six changes nothing at all

function build(win) {
  let lit = [], done = false;
  const flip = (i) => { for (const j of [i - 1, i, i + 1]) if (j in lit) lit[j] = !lit[j]; };
  const bulbs = LETTERS.map((letter, i) => {
    const x = 156 + i * 71 + (i > 3 ? 31 : 0), t = (x - 110) / 620;
    const bulb = h('button', { type: 'button', className: 'plain g-bulb', ariaLabel: `Bulb ${i + 1}: ${letter}`, onclick: () => press(i) }, letter);
    bulb.style.left = `${x / 8.4}%`;
    bulb.style.top = `${(281 - 344 * t * (1 - t)) / 6}%`;
    return bulb;
  });
  const prize = face('jaadugar');
  prize.classList.add('g-prize', 'g-jaadugar');
  const draw = () => {
    bulbs.forEach((bulb, i) => { bulb.classList.toggle('lit', lit[i]); bulb.setAttribute('aria-pressed', lit[i]); });
    prize.hidden = !done;
  };
  function press(i) {
    if (done) { play('tap'); say(bulbs[i], 'Ab mat chhedo! Badi mushkil se jala hai.'); return; }
    note(i);
    flip(i);
    done = lit.every(Boolean);
    draw();
    if (done) { play('fanfare'); win(prize, 'Abra ka dabra! Light ka magic mera tha.'); }
  }
  return {
    onGate: [prize, ...bulbs],
    ready(solved) {
      done = solved;
      lit = LETTERS.map(() => true);
      if (!solved) {
        // At least four presses away from the answer, whichever way it is solved
        let presses;
        const count = (list) => list.filter(Boolean).length;
        do presses = LETTERS.map(() => Math.random() < 0.5); while (Math.min(count(presses), count(presses.map((on, i) => on !== !!NOTHING[i]))) < 4);
        presses.forEach((on, i) => { if (on) flip(i); });
      }
      draw();
    },
  };
}
export default { id: 'jaadugar', clue: ['Gate ka poora naam jalao. Par har bulb apne padosi ko bhi chhedta hai.', 'Gate ka naam jalaya'], build };
