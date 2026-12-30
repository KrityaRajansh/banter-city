// The last scene, once every ticket is found. Nothing is hidden here: the whole
// circus is going home by train at sunrise. It rolls past the platform, wagon by
// wagon, then comes round again. It can be pulled along by hand.
import { art, parrot, sun } from './art.js';
import { h, load } from './store.js';
import { $, calm, say } from './ui.js';
import { play } from './sound.js';
import { face } from './characters.js';
import { drawn, picture } from './certificate.js';
import { groupPhoto } from './photos.js';
import { shower } from './win.js';
import { WAGONS, drawWagon, wheelArt, wheelSpin } from './wagons.js';

const { p, oval, svg, range, RED, HALDI, PAPER, MOR, DEEP, INK, GREEN } = art;
const place = $('train');
const who = () => ({ me: load('face', 'bakri'), crown: Number(load('crown', 0)) });

/* ---------- The hills ---------- */
const tree = (x, y, s, colour) => `<g transform="translate(${x} ${y}) scale(${s})">${p('M-5,0 L-4,-34 L5,-34 L6,0Z', '#8a5228', 4)}${p('M0,-104 Q34,-100 32,-70 Q42,-40 0,-32 Q-42,-40 -32,-70 Q-34,-100 0,-104Z', colour, 4.5)}</g>`;
const hut = (x, y, s, roof) => `<g transform="translate(${x} ${y}) scale(${s})">${p('M-34,0 L-34,-34 L34,-34 L34,0Z', PAPER, 4)}${p('M-46,-32 L0,-66 L46,-32Z', roof, 4)}${p('M-9,0 L-9,-22 L9,-22 L9,0Z', DEEP, 3.5)}</g>`;
const far = () => svg('0 0 1400 200', p('M-900,110 Q-300,10 120,96 Q420,0 800,92 Q1120,10 1460,96 Q1900,20 2300,100 L2300,240 L-900,240Z', '#e0a487', 4), p('M-900,160 Q-200,70 300,146 Q720,70 1080,150 Q1420,90 2300,156 L2300,240 L-900,240Z', '#a9b36a', 4),
  hut(214, 146, 0.8, RED), hut(286, 152, 0.6, MOR), hut(1008, 148, 0.7, HALDI), tree(150, 146, 0.6, GREEN), tree(930, 140, 0.55, GREEN), tree(1070, 150, 0.7, GREEN));
const cloud = () => svg('0 0 220 90', p('M24,72 Q-4,48 30,38 Q44,2 92,20 Q136,-8 158,28 Q208,24 202,58 Q198,80 158,74 Q90,86 24,72Z', '#fffaf0', 4));
const station = () => svg('0 0 300 150', p('M44,60 L44,150 M256,60 L256,150', 'none', 10), p('M8,12 L292,8 L294,92 L6,96Z', HALDI), p('M18,21 L282,18 L284,83 L16,87Z', 'none', 3), `<text x="150" y="68" font-family="Yatra One" font-size="43" fill="${INK}" text-anchor="middle">BAKAITPUR</text>`);
const camera = () => svg('0 0 190 200', p('M94,96 L48,194 M94,96 L96,194 M94,96 L142,194', 'none', 8), p('M46,36 L126,36 L126,100 L46,100Z', '#8a5228'), p('M126,48 L146,44 L146,92 L126,88Z', INK, 4), p('M146,42 L166,36 L166,100 L146,94Z', HALDI), p(oval(168, 68, 7, 26), DEEP, 4), p('M48,30 Q8,34 4,122 Q20,134 38,120 Q46,82 62,34Z', INK, 4), p('M96,36 L96,14 L128,14 L128,28 L96,28', MOR, 4));

const decor = (className, drawing = '') => h('div', { className, ariaHidden: 'true', innerHTML: drawing });
const ground = decor('t-ground');

/* ---------- The wagons ---------- */
const cars = WAGONS.map((wagon) => {
  const body = h('span', { className: 't-body', innerHTML: drawWagon(wagon, who()) });
  const el = h('button', { type: 'button', className: `plain t-car t-${wagon.id}`, ariaLabel: wagon.about }, body);
  if (wagon.id === 'wheel') el.append(h('span', { className: 't-spin', innerHTML: wheelSpin() }));
  if (wagon.id === 'engine') el.append(h('span', { className: 't-smoke' }, h('i'), h('i'), h('i'), h('i')));
  for (const [x, r] of wagon.wheels) {
    const wheel = h('span', { className: 't-tyre', innerHTML: wheelArt() });
    wheel.style.cssText = `left:${((x - r) / wagon.wide) * 100}%;top:${((284 - r * 2) / 300) * 100}%;width:${((r * 2) / wagon.wide) * 100}%`;
    el.append(wheel);
  }
  return { ...wagon, el, body };
});
const byId = Object.fromEntries(cars.map((car) => [car.id, car]));
const LENGTH = cars.reduce((sum, car) => sum + car.wide, 0);

/* ---------- Where everything is ---------- */
// The train is measured in the units of its drawings, 300 to a wagon's height.
let wide = 0, unit = 1, rail = 0, loop = 1;
let gone = 0; // how far the front of the engine has come, from the left edge
function arrange() {
  const high = place.clientHeight;
  if (!high) return;
  const first = !wide;
  wide = place.clientWidth;
  rail = ground.offsetTop;
  unit = Math.min(0.45 * high, wide * 0.55) / 300; // on a phone, one whole wagon fits the width
  loop = Math.max(LENGTH + 500, wide / unit + 600); // so the engine never meets the last coach
  for (const { el, wide: w } of cars) { el.style.width = `${w * unit}px`; el.style.height = `${300 * unit}px`; }
  place.style.setProperty('--em', `${unit * 17}px`);
  if (first) gone = ((wide > high ? 0.6 : 0.95) * wide) / unit;
  draw();
}
const wrap = (x) => ((x % loop) + loop) % loop;
function draw() {
  let front = gone;
  for (const car of cars) {
    car.x = (wrap(front) - car.wide) * unit;
    front -= car.wide;
    car.seen = car.x < wide;
    car.el.style.transform = `translate(${car.seen ? car.x.toFixed(1) : -9999}px, ${(rail - 284 * unit).toFixed(1)}px)`;
  }
}

/* ---------- Moving ---------- */
const CRUISE = calm ? 0 : 58; // units in a second
let speed = CRUISE, hurry = 0, over = false, held = null, thrown = 0, last = 0, moving = false, meal = 0, turning = 1;
function turnWheels() {
  const rate = Math.round((speed / 58) * 4) / 4;
  if (rate === turning) return;
  turning = rate;
  for (const el of place.querySelectorAll('.t-tyre')) for (const a of el.getAnimations()) a.updatePlaybackRate(rate);
}
function roll(now) {
  if (!moving) return;
  const dt = Math.min(50, now - last) / 1000;
  last = now;
  hurry = Math.max(0, hurry - dt);
  thrown *= Math.exp(-dt * 2.2);
  const reading = place.querySelector('.t-car:focus-visible'); // it waits for the keyboard
  const goal = held?.pulling || reading ? 0 : hurry ? 620 : over ? CRUISE * 0.25 : CRUISE;
  speed += (goal - speed) * Math.min(1, dt * (hurry ? 2 : 4));
  if (!held?.pulling) gone = wrap(gone + (speed + thrown) * dt);
  turnWheels();
  draw();
  if (byId.last.seen && (meal += dt) > 7) eat();
  requestAnimationFrame(roll);
}
// Brings a wagon to the middle
function reach(car) {
  let ahead = 0;
  for (const other of cars) { if (other === car) break; ahead += other.wide; }
  gone = wrap(wide / unit / 2 + car.wide / 2 + ahead);
  draw();
}

place.addEventListener('pointerover', (e) => { over = e.pointerType === 'mouse' && !!e.target.closest('.t-car'); });
place.addEventListener('pointerleave', () => { over = false; });
// Pulling the train by hand. A short press is still a tap.
let pulledAt = 0;
place.addEventListener('pointerdown', (e) => { if (e.target.closest('.t-car, .t-ground')) held = { id: e.pointerId, from: e.clientX, x: e.clientX, at: e.timeStamp, pulling: false }; });
addEventListener('pointermove', (e) => {
  if (held?.id !== e.pointerId) return;
  if (!held.pulling && Math.abs(e.clientX - held.from) < 9) return;
  held.pulling = true;
  const by = (e.clientX - held.x) / unit, ms = Math.max(1, e.timeStamp - held.at);
  gone = wrap(gone + by);
  thrown = calm ? 0 : Math.max(-1500, Math.min(1500, (by / ms) * 1000));
  held.x = e.clientX;
  held.at = e.timeStamp;
  draw();
});
for (const type of ['pointerup', 'pointercancel']) addEventListener(type, (e) => { if (held?.id !== e.pointerId) return; if (held.pulling) pulledAt = e.timeStamp; held = null; });
place.addEventListener('click', (e) => { if (pulledAt && e.timeStamp - pulledAt < 80) { e.stopPropagation(); e.preventDefault(); } }, true);

/* ---------- Poking the wagons ---------- */
let bites = 0;
function eat() {
  meal = 0;
  bites = (bites + 1) % 5;
  byId.last.el.dataset.bites = bites;
  return bites;
}
for (const car of cars) {
  car.el.addEventListener('focus', () => { if (car.el.matches(':focus-visible')) reach(car); });
  car.el.onclick = () => {
    if (car.id === 'last') play(eat() ? 'crunch' : 'burp');
    else play(car.sound);
    if (car.id === 'engine') {
      hurry = 2.6;
      if (calm) { gone = wrap(gone + (wide / unit) * 0.6); draw(); }
    } else if (car.id === 'wheel') {
      const spin = car.el.querySelector('.t-spin').getAnimations()[0];
      spin?.updatePlaybackRate(14);
      clearTimeout(car.slow);
      car.slow = setTimeout(() => spin?.updatePlaybackRate(1), 2600);
    } else {
      car.el.classList.toggle('on');
      if (car.id === 'strong' && car.el.classList.contains('on')) shower(26, place);
    }
    car.body.classList.remove('hop');
    void car.body.offsetWidth;
    car.body.classList.add('hop');
  };
}

/* ---------- The platform ---------- */
const sky = h('button', { type: 'button', className: 'plain sun cool t-sun', ariaLabel: 'Suraj', innerHTML: sun(), onclick: () => { play('boing'); say(sky, 'Ruko, main bhi aa raha hoon!'); } });
const shutter = h('button', { type: 'button', className: 'plain shutter', ariaLabel: 'Bandar photographer: sabki group photo lo' }, face('bandar'), h('span', { innerHTML: camera() }), h('span', { className: 'hoarding' }, h('b', {}, 'Ek photo aur!')));
const mithu = h('button', { type: 'button', className: 'plain mithu', ariaLabel: 'Mithu Maharaj: future aur certificate' }, h('span', { innerHTML: parrot() }), h('span', { className: 'hoarding' }, h('b', {}, 'Certificate')));
place.append(decor('t-cloud', cloud()), decor('t-cloud', cloud()), sky, decor('t-far', far()), ground, ...cars.map((car) => car.el), decor('t-station', station()), h('div', { className: 't-platform' }, shutter, mithu));

export function raiseTrain(meetMithu) {
  mithu.onclick = meetMithu;
  place.hidden = false;
  arrange();
  seat();
}
export function dropTrain() { place.hidden = true; }
// The avatar in the engine may have been changed meanwhile
let driver = '';
function seat() {
  const now = JSON.stringify(who());
  if (now === driver) return;
  driver = now;
  byId.engine.body.innerHTML = drawWagon(byId.engine, who());
}
new ResizeObserver(arrange).observe(place);
// The train only moves while someone can see it
new IntersectionObserver((news) => {
  const seen = news.at(-1).isIntersecting;
  if (seen) seat();
  place.classList.toggle('still', !seen);
  if (seen && !moving && !calm) { moving = true; last = performance.now(); requestAnimationFrame(roll); }
  if (!seen) moving = false;
}).observe(place);

/* ---------- The group photo ---------- */
const ORDERS = ['Smile! ...Phir se koi hil gaya.', 'Sab camera mein dekho. Meri taraf nahi!', 'Lambe log peeche! Peeche matlab PEECHE!', '3, 2, 1... arre, cover hatana bhool gaya.', 'Perfect! Bas teen logon ki aankhen band hain.'];
let order = 0, file, turn = 0, posing;
shutter.onclick = () => {
  play('pop');
  say(shutter, ORDERS[order++ % ORDERS.length], 2600);
  flash(place);
  clearTimeout(posing);
  posing = setTimeout(() => { if (!place.hidden && !document.querySelector('dialog[open]')) shoot(); }, 1500);
};
$('photo-again').onclick = () => { play('pop'); flash($('photo-box')); shoot(); };
$('photo-share').onclick = () => navigator.share({ files: [file] }).catch(() => {});
function flash(where) {
  if (calm) return;
  const light = h('i', { className: 'flash' });
  where.append(light);
  light.animate([{ opacity: 0.9 }, { opacity: 0 }], 500).finished.then(() => light.remove());
}
async function shoot() {
  const drawing = groupPhoto(who());
  $('photo-print').innerHTML = drawing;
  $('photo-save').hidden = $('photo-share').hidden = true;
  if (!$('photo-box').open) $('photo-box').showModal();
  const mine = ++turn;
  const blob = await print(drawing);
  if (mine !== turn) return; // already taken again
  URL.revokeObjectURL($('photo-save').href);
  $('photo-save').href = URL.createObjectURL(blob);
  file = new File([blob], 'bakaitpur-group.png', { type: 'image/png' });
  $('photo-save').hidden = false;
  $('photo-share').hidden = !navigator.canShare?.({ files: [file] });
}
// The photo with its white edge, as a picture to keep. Bakri has bitten a corner:
// the same bites, from the right and bottom edges, are in train.css.
const BITES = [[0.02, 0.15, 0.055], [0.06, 0.07, 0.07], [0.15, 0.02, 0.055], [0.05, 0, 0.07]];
async function print(drawing) {
  const W = 1200, edge = 40, across = W - edge * 2, down = Math.round((across * 440) / 640);
  const image = await picture(drawn(drawing), across, down, '');
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = down + edge * 2;
  const c = canvas.getContext('2d');
  c.fillStyle = '#fffaf0';
  c.fillRect(0, 0, W, canvas.height);
  c.drawImage(image, edge, edge);
  c.strokeStyle = INK;
  c.lineWidth = 7;
  c.strokeRect(edge, edge, across, down);
  c.fillStyle = '#fff'; // a see-through bite turns black in some chat apps
  for (const [x, y, r] of BITES) { c.beginPath(); c.arc(W * (1 - x), canvas.height - W * y, W * r, 0, 7); c.fill(); }
  return new Promise((done) => canvas.toBlob(done, 'image/png'));
}
