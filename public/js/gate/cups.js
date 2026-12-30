// Dadi's mask is under one of three clay cups. Follow it through three rounds
// in a row, each faster than the last.
import { art } from '../art.js';
import { h } from '../store.js';
import { play } from '../sound.js';
import { calm, say, wait } from '../ui.js';
import { face } from '../characters.js';

const { p, oval, svg, range, RED, HALDI, PAPER, MOR, INK } = art;
const behind = () => svg('0 0 300 330', p('M26,80 L26,220 M274,80 L274,220', 'none', 10), p('M22,80 L278,80 L278,214 L22,214Z', '#5d3350', 4));
const front = () => svg('0 0 300 330', range(6, (i) => p(`M${14 + i * 45.4},22 L${14 + (i + 1) * 45.4},22 L${10 + (i + 1) * 46.6},80 Q${10 + (i + 0.5) * 46.6},104 ${10 + i * 46.6},80Z`, i % 2 ? PAPER : RED, 4)), p('M8,12 L292,12 L292,28 L8,28Z', HALDI, 4),
  p('M10,216 L290,216 L290,322 L10,322Z', MOR), p('M0,204 L300,204 L300,226 L0,226Z', '#c98d4f', 4), p('M72,246 L228,246 L228,304 L72,304Z', PAPER, 4), `<text x="150" y="287" font-family="Yatra One" font-size="36" fill="${INK}" text-anchor="middle">CHAI</text>`);
const mug = () => svg('0 0 80 84', p('M22,8 L58,8 L72,78 L8,78Z', '#c4693a'), p('M12,64 L68,64 M19,22 L61,22', 'none', 3.5));
const mask = () => svg('0 0 80 44', p('M6,10 Q24,0 40,10 Q56,0 74,10 Q76,36 56,38 Q46,38 40,28 Q34,38 24,38 Q4,36 6,10Z', RED, 4), p(oval(24, 20, 8), PAPER, 3), p(oval(56, 20, 8), PAPER, 3));

const ROUNDS = [{ swaps: 5, ms: 400 }, { swaps: 7, ms: 300 }, { swaps: 10, ms: 225 }];

function build(win) {
  let at = [0, 1, 2], prizeCup = 0, streak = 0, state = 'idle', run = 0;
  const cups = [0, 1, 2].map((i) => h('button', { type: 'button', className: 'plain g-cup', ariaLabel: `Kulhad ${i + 1}`, onclick: () => tap(i) }, h('span', { className: 'under', innerHTML: mask() }), h('span', { className: 'mug', innerHTML: mug() })));
  const dadi = h('span', { className: 'g-dadi' }, face('dadi'));
  const prize = h('span', { className: 'g-prize g-dadi' }, face('superdadi'));
  const root = h('div', { className: 'act g-stall' }, h('span', { className: 'fill', ariaHidden: 'true', innerHTML: behind() }), dadi, prize, h('span', { className: 'fill', ariaHidden: 'true', innerHTML: front() }), ...cups);
  const settle = () => cups.forEach((cup, i) => { cup.style.setProperty('--at', at[i]); cup.classList.toggle('has', i === prizeCup); });

  // Every wait checks that the scene hasn't been closed meanwhile
  async function round() {
    const mine = run, gone = () => mine !== run;
    state = 'moving';
    prizeCup = Math.floor(Math.random() * 3);
    settle();
    cups[prizeCup].classList.add('up');
    say(root, streak ? `Round ${streak + 1}. Ab aur tez!` : calm ? 'Mask dekho. Jo do kulhad chamkein, woh jagah badalte hain.' : 'Mask dekho... nazar mat hatana!', 2400);
    await wait(calm ? 2600 : 1300);
    if (gone()) return;
    cups[prizeCup].classList.remove('up');
    await wait(420);
    const { swaps, ms } = ROUNDS[streak];
    for (let n = 0; n < swaps; n++) {
      if (gone()) return;
      const stay = Math.floor(Math.random() * 3);
      const [a, b] = [0, 1, 2].filter((i) => i !== stay);
      [at[a], at[b]] = [at[b], at[a]];
      play('tap');
      if (calm) {
        cups[a].classList.add('glow'); cups[b].classList.add('glow');
        await wait(ms * 2.6);
        cups[a].classList.remove('glow'); cups[b].classList.remove('glow');
        settle();
        await wait(200);
      } else {
        for (const cup of cups) cup.style.transitionDuration = `${ms}ms`;
        settle();
        cups[a].animate([{ translate: '0 0' }, { translate: '0 -34%' }, { translate: '0 0' }], ms);
        cups[b].animate([{ translate: '0 0' }, { translate: '0 22%' }, { translate: '0 0' }], ms);
        await wait(ms + 40);
      }
    }
    if (gone()) return;
    state = 'pick';
    say(root, 'Mask kahan hai?');
  }
  async function tap(i) {
    if (root.classList.contains('solved')) { play('tap'); say(cups[i], 'Ab isme sirf chai hai.'); return; }
    if (state === 'idle') { round(); return; }
    if (state !== 'pick') return;
    const mine = run;
    state = 'moving';
    cups[i].classList.add('up');
    const right = i === prizeCup;
    play(right ? 'ticket' : 'burp');
    if (right && ++streak === ROUNDS.length) {
      root.classList.add('solved');
      play('fanfare');
      win(prize, 'Mask mil gaya! Ab duniya bachayenge, phir khana banega.');
    } else if (!right) {
      streak = 0;
      say(cups[i], 'Khaali! Phir se shuru karo.');
      await wait(500);
      if (mine !== run) return;
      cups[prizeCup].classList.add('up');
    } else say(cups[i], ['Sahi! Do baar aur.', 'Phir sahi! Bas ek aur.'][streak - 1]);
    await wait(1400);
    if (mine !== run) return;
    for (const cup of cups) cup.classList.remove('up');
    await wait(350);
    if (mine !== run) return;
    state = 'idle';
    if (right && !root.classList.contains('solved')) round();
  }
  return {
    root: [root],
    ready(solved) {
      run++;
      at = [0, 1, 2];
      streak = 0;
      state = 'idle';
      root.classList.toggle('solved', solved);
      for (const cup of cups) cup.classList.remove('up', 'glow');
      settle();
    },
  };
}
export default { id: 'superdadi', clue: ['Dadi ka mask kulhad ke neeche hai. Teen baar lagataar pakdo.', 'Dadi ka mask dhoondha'], build };
