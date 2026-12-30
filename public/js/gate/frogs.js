// Frogs call the rain, and the rain calls the peacock. Repeat their song as it
// grows from three notes to six.
import { art } from '../art.js';
import { h } from '../store.js';
import { note, play } from '../sound.js';
import { $, say, wait } from '../ui.js';
import { face } from '../characters.js';

const { p, oval, svg, HALDI, PAPER, PINK, INK, GREEN } = art;
const COLOURS = [GREEN, HALDI, PINK, PAPER], NOTES = [0, 2, 4, 7];
const water = () => svg('0 0 360 120', p('M20,70 Q8,30 90,30 Q180,10 270,30 Q354,30 344,72 Q340,112 180,112 Q24,112 20,70Z', '#2a6f9e'), p('M60,92 Q90,84 118,94 M220,96 Q250,86 290,92', 'none', 3));
export const frog = (colour) => svg('0 0 90 84', p('M12,66 Q-2,80 20,78 M78,66 Q92,80 70,78', 'none', 5), p('M10,58 Q8,28 45,28 Q82,28 80,58 Q78,78 45,78 Q12,78 10,58Z', colour), p(oval(26, 24, 12), colour, 4), p(oval(64, 24, 12), colour, 4), p(oval(26, 24, 6), '#fff', 3), p(oval(64, 24, 6), '#fff', 3),
  `<circle cx="27" cy="25" r="2.6" fill="${INK}"/><circle cx="63" cy="25" r="2.6" fill="${INK}"/>`, `<g class="shut">${p('M22,50 Q45,62 68,50', 'none', 4.5)}</g><g class="wide">${p(oval(45, 56, 17, 14), '#8f1f14', 4)}</g>`);
const FIRST = 3, LAST = 6;

function build(win) {
  let song = [], heard = 0, state = 'idle', run = 0, raining;
  const frogs = COLOURS.map((colour, i) => h('button', { type: 'button', className: 'plain g-frog', ariaLabel: `Mendhak ${i + 1}`, innerHTML: frog(colour), onclick: () => tap(i) }));
  const prize = h('span', { className: 'g-prize g-mor' }, face('mor'));
  const root = h('div', { className: 'act g-pond' }, prize, h('span', { className: 'fill', ariaHidden: 'true', innerHTML: water() }), ...frogs);
  async function croak(i, ms = 260) {
    note(NOTES[i]);
    frogs[i].classList.add('sing');
    await wait(ms);
    frogs[i].classList.remove('sing');
  }
  async function sing() {
    const mine = run;
    state = 'singing';
    await wait(700);
    for (const i of song) {
      if (mine !== run) return;
      await croak(i, 520 - song.length * 45);
      await wait(130);
    }
    if (mine !== run) return;
    heard = 0;
    state = 'listening';
  }
  const add = () => song.push(Math.floor(Math.random() * 4));
  async function tap(i) {
    if (root.classList.contains('solved')) { croak(i); return; }
    if (state === 'idle') {
      song = [];
      while (song.length < FIRST) add();
      say(root, 'Suno aur dekho... phir same gaana gao!');
      sing();
      return;
    }
    if (state !== 'listening') return;
    croak(i, 180);
    if (song[heard] !== i) {
      state = 'idle';
      play('burp');
      say(root, 'Besura! Mendhak naraz. Naya gaana, phir se dabao.', 2600);
      return;
    }
    if (++heard < song.length) return;
    if (song.length < LAST) {
      say(root, ['Sahi! Ab ek sur aur.', 'Baadal aa rahe hain...', 'Boond giri! Last gaana.'][song.length - FIRST], 1600);
      add();
      sing();
      return;
    }
    state = 'idle';
    root.classList.add('solved');
    $('gate').classList.add('raining');
    play('drum');
    raining = setTimeout(() => $('gate').classList.remove('raining'), 7000);
    win(prize, 'Baarish! Ab hoga asli dance!');
  }
  return {
    root: [root],
    ready(solved) {
      run++;
      state = 'idle';
      clearTimeout(raining);
      $('gate').classList.remove('raining');
      root.classList.toggle('solved', solved);
    },
  };
}
export default { id: 'mor', clue: ['Mor sirf baarish mein naachta hai. Aur baarish ko mendhak bulate hain.', 'Baarish karwayi'], build };
