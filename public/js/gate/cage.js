// The key to the lion's cage hangs on a sleeping guard. Hold it to slide it
// away, and let go the moment the snoring stops.
import { art, guard as guardArt } from '../art.js';
import { h } from '../store.js';
import { play } from '../sound.js';
import { pick, say } from '../ui.js';
import { face } from '../characters.js';

const { p, oval, svg, range, RED, HALDI, PAPER, MOR, INK } = art;
const back = () => svg('0 0 520 340', p('M14,80 L294,80 L294,296 L14,296Z', '#5d3350'), p('M0,82 Q150,-14 308,82Z', RED), p('M60,58 Q150,8 246,58', 'none', 4), p('M4,292 L304,292 L304,316 L4,316Z', MOR), p(oval(62, 318, 20), HALDI), p(oval(246, 318, 20), HALDI), p(oval(62, 318, 4), INK, 2), p(oval(246, 318, 4), INK, 2));
const bars = () => svg('0 0 520 340', range(7, (i) => p(`M${22 + i * 44},84 L${22 + i * 44},290`, 'none', 7)), p('M270,170 L310,170 L310,206 L270,206Z', HALDI, 4), p(oval(290, 184, 4), INK, 2), p('M290,186 L290,196', 'none', 4));
const key = () => svg('0 0 80 80', p(oval(24, 40, 17), HALDI), p(oval(24, 40, 7), PAPER, 4), p('M41,35 L74,35 L74,58 L65,58 L65,46 L58,46 L58,54 L50,54 L50,46 L41,46Z', HALDI, 4));

const NEEDED = 6000; // how long to pull in all, in milliseconds
const between = (a, b) => a + Math.random() * (b - a);

function build(win) {
  const sleeper = h('span', { className: 'g-guard', ariaHidden: 'true' }, h('span', { innerHTML: guardArt() }), h('i', { className: 'z' }, 'Zzz'));
  const keys = h('button', { type: 'button', className: 'plain g-key', ariaLabel: 'Pinjre ki chaabi. Dabaye rakho.', innerHTML: key() });
  const lion = h('button', { type: 'button', className: 'plain g-lion', ariaLabel: 'Pinjre mein sher', onclick: () => { play('burp'); say(lion, pick(['Chaabi ne kharraate wale ki kamar pakdi hai.', 'Bhook lagi hai. Jaldi karo na.', 'Shhh! Unko jagana mat.'])); } }, face('sher'));
  const prize = h('span', { className: 'g-prize g-sher-free' }, face('sher'));
  const root = h('div', { className: 'act g-cage' }, h('span', { className: 'fill', ariaHidden: 'true', innerHTML: back() }), lion, h('span', { className: 'fill bars', ariaHidden: 'true', innerHTML: bars() }), sleeper, prize, keys);

  let held = false, pull = 0, mood = 'asleep', left = 0, last = 0, running = false;
  const feel = (now, ms) => { mood = now; left = ms; sleeper.dataset.mood = now; };
  const show = () => keys.style.setProperty('--pull', pull);
  const stop = () => { held = running = false; pull = 0; feel('asleep', 0); show(); };
  function tick(now) {
    if (!running) return;
    const dt = Math.min(50, now - last);
    last = now;
    left -= dt;
    if (left <= 0) {
      if (mood === 'asleep') feel('stirring', 480);
      else if (mood === 'stirring') { feel('awake', between(900, 1500)); play('tap'); }
      else feel('asleep', between(800, 2300));
    }
    if (held && mood === 'awake') {
      held = false;
      pull = 0;
      play('whistle');
      say(sleeper, pick(['Kaun hai?! Chaabi wapas rakho!', 'Chor! Chor! ...Phir se shuru.', 'Main so nahi raha tha. Aankhen band thi bas.']));
    }
    pull = held ? pull + dt / NEEDED : Math.max(0, pull - dt / 20000);
    show();
    if (pull >= 1) {
      stop();
      root.classList.add('solved');
      play('crunch');
      win(prize, 'GHRRR! Thank you. Chowkidar kahan bhaage?');
      return;
    }
    if (!held && !pull && mood === 'asleep') { running = false; return; }
    requestAnimationFrame(tick);
  }
  const hold = () => {
    if (held || root.classList.contains('solved')) return;
    held = true;
    if (running) return;
    running = true;
    last = performance.now();
    feel('asleep', between(900, 1900));
    requestAnimationFrame(tick);
  };
  const letGo = () => { held = false; };
  keys.addEventListener('pointerdown', (e) => { keys.setPointerCapture(e.pointerId); hold(); });
  for (const type of ['pointerup', 'pointercancel', 'blur']) keys.addEventListener(type, letGo);
  keys.addEventListener('contextmenu', (e) => e.preventDefault());
  keys.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) hold(); } });
  keys.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') letGo(); });
  return { root: [root], ready(solved) { stop(); root.classList.toggle('solved', solved); } };
}
export default { id: 'sher', clue: ['Chaabi dabaye rakho, dheere dheere khiskegi. Kharraate ruke, toh haath hatao!', 'Sher ko azaad kiya'], build };
