// Inside the last tent: a circus ring with seven more hidden tickets.
import { art, awning, exitSign, goat, parrot } from './art.js';
import { h } from './store.js';
import { $, calm, pick, say, wait } from './ui.js';
import { play } from './sound.js';
import { face } from './characters.js';
import { shower } from './win.js';

const { p, oval, g, svg, range, flower, RED, HALDI, PAPER, MOR, DEEP, INK, PINK, SKIN } = art;

/* ---------- Drawings ---------- */
const write = (x, y, size, text, fill = INK) => `<text x="${x}" y="${y}" font-family="Yatra One" font-size="${size}" fill="${fill}" text-anchor="middle">${text}</text>`;
const cannon = () => svg('0 0 240 180',
  g('barrel', p('M62,84 L178,14 Q192,8 204,26 Q216,46 204,56 L92,134 Q58,150 46,122 Q40,98 62,84Z', MOR), p('M172,12 Q186,2 208,24 Q224,50 208,62 L194,60 Q202,48 192,30 Q184,16 172,22Z', HALDI, 4), p('M98,66 L128,112 M118,54 L148,100', 'none', 4), p('M50,98 Q26,92 26,70', 'none', 4), p(oval(26, 66, 6), RED, 3)),
  p('M20,166 L64,120 L128,120 L150,166Z', RED), p(oval(92, 134, 38), HALDI), p(oval(92, 134, 27), PAPER, 4), flower(92, 134, 12));
const magicHat = () => svg('0 0 180 190',
  p('M40,30 L52,104 Q90,116 128,104 L140,30Z', DEEP), p('M49,84 L52,104 Q90,116 128,104 L131,84 Q90,96 49,84Z', HALDI, 4), p('M18,30 Q90,56 162,30 Q158,14 132,18 Q90,28 48,18 Q22,14 18,30Z', DEEP),
  p('M34,116 L146,116 L158,184 L22,184Z', RED), p('M34,116 Q90,132 146,116 Q90,104 34,116Z', PAPER, 4), flower(90, 156, 13, PAPER));
const CLOTHS = [RED, HALDI, PINK, MOR, PAPER];
const cloths = () => svg('0 0 80 200', range(5, (i) => { const y = 170 - i * 36, s = i % 2 ? 1 : -1; return g(`cloth c${i}`, p(`M${40 - s * 12},${y + 30} Q${40 + s * 34},${y + 24} ${40 + s * 20},${y - 4} L${40 + s * 2},${y - 10} Q${40 + s * 4},${y + 8} ${40 - s * 22},${y + 12}Z`, CLOTHS[i], 4)); }));
const tester = () => svg('0 -12 130 422',
  p('M38,40 L92,40 L98,346 L32,346Z', PAPER), p('M38,40 L92,40 L93,100 L37,100Z', PINK, 4), p('M36,160 L94,160 M34,222 L96,222 M33,284 L97,284', 'none', 3),
  write(65, 77, 18, 'HERO'), write(65, 138, 20, 'OP'), write(65, 198, 17, 'Theek'), write(65, 259, 17, 'Weak'), write(65, 315, 16, 'Khaali'),
  g('bell', p(oval(65, 18, 26, 22), HALDI), p(oval(65, 18, 5), RED, 3)),
  g('puck', p('M44,326 L86,326 L86,342 L44,342Z', RED, 4)),
  p('M20,346 L110,346 L124,404 L6,404Z', MOR), p(oval(65, 362, 34, 11), RED, 4));
const barbell = () => svg('0 -6 160 186', p('M34,98 Q8,60 26,-2 M126,98 Q152,60 134,-2', 'none', 7), p('M-46,-6 L206,-6', 'none', 9),
  g('weight', p(oval(-42, -6, 34), INK), write(-42, 2, 23, '1000', PAPER)), g('weight', p(oval(202, -6, 34), INK), write(202, 2, 23, 'KG', PAPER)));
const bulb = () => svg('0 0 90 230', p('M45,-900 L45,96', 'none', 5), p('M30,96 L60,96 L64,118 L26,118Z', RED, 4), g('glass', p('M28,118 Q8,140 20,162 Q45,186 70,162 Q82,140 62,118Z', HALDI)), p('M62,108 L76,108 L76,196', 'none', 3), p(oval(76, 202, 8), RED, 4));
const swing = () => svg('0 0 120 300', p('M14,-300 L14,280 M106,-300 L106,280', 'none', 4), p('M4,282 L116,282', HALDI, 10));
const net = () => svg('0 0 400 60', p('M8,0 L16,58 M392,0 L384,58', 'none', 7), p('M8,8 Q200,58 392,8 M10,22 Q200,72 390,22', 'none', 4), range(11, (i) => p(`M${40 + i * 32},${16 + 14 * Math.sin((i + 1) / 3.8)} l14,16`, 'none', 2.5)));
const HAIR = [INK, '#fff', RED, INK, '#8a5228', INK];
const SHIRT = [HALDI, PINK, RED, PAPER, MOR, '#8fa9b4'];
const person = (i) => svg('0 0 80 96', p(`M6,96 Q8,62 40,60 Q72,62 74,96Z`, SHIRT[(i * 5 + 1) % 6]), p(oval(40, 38, 22, 24), i % 3 ? SKIN : '#e0a878'),
  i % 4 === 1 ? p('M16,40 Q12,6 40,8 Q68,6 64,40 Q58,22 40,22 Q22,22 16,40Z', HAIR[i % 6]) + p(oval(40, 6, 9), HAIR[i % 6]) : i % 4 === 2 ? p('M16,24 Q14,2 40,4 Q66,2 64,24 Q40,14 16,24Z', [HALDI, RED, MOR][i % 3]) : p('M17,34 Q16,10 40,11 Q64,10 63,34 Q52,20 40,22 Q28,20 17,34Z', HAIR[i % 6]),
  `<circle cx="32" cy="38" r="3.2" fill="${INK}"/><circle cx="48" cy="38" r="3.2" fill="${INK}"/>`, p('M32,48 Q40,55 48,48', 'none', 3));

/* ---------- The ring ---------- */
const show = $('show');
const act = (id, label, ...inner) => h('button', { type: 'button', id: `s-${id}`, className: `plain act ${id}`, ariaLabel: label }, ...inner.map((x) => (typeof x === 'string' ? h('span', { innerHTML: x }) : x)));
const PEOPLE = 11;
const crowd = act('crowd', 'Public');
crowd.append(...Array.from({ length: PEOPLE }, (_, i) => h('span', { className: 'fan', innerHTML: person(i) })));
const bulbRope = act('bulb', 'Light ki rassi', bulb());
const monkey = act('monkey', 'Jhoolta hua bandar', face('bandar'));
const [left, right] = ['one', 'two'].map((n) => h('div', { className: `swing ${n}`, innerHTML: swing() }));
left.append(monkey);
const gun = act('cannon', 'Top', cannon());
const cap = act('hat', 'Jaadu ki topi', h('span', { className: 'rabbit', innerHTML: goat() }), h('span', { className: 'cloths', innerHTML: cloths() }), h('span', { className: 'cap', innerHTML: magicHat() }));
const lifter = act('lifter', 'Samosa pehelwan, 1000 kilo ke saath', face('samosa'), h('span', { className: 'barbell', innerHTML: barbell() }));
const hammer = act('tester', 'Taakat ka meter. Dabaye rakho, phir chhodo.', tester());
const mithu = act('mithu', 'Mithu Maharaj: future aur certificate', h('span', { innerHTML: parrot() }), h('span', { className: 'hoarding' }, h('b', {}, 'Mithu Maharaj'), h('small', {}, 'Future dekho')));
const ghost = act('ghost', 'Bhoot', face('bhoot'));
ghost.hidden = true;
const exit = h('button', { type: 'button', className: 'exit plain', ariaLabel: 'Circus se bahar jao', innerHTML: exitSign() });
show.append(
  h('div', { className: 'show-roof', ariaHidden: 'true', innerHTML: awning() }),
  crowd, h('div', { className: 'ring', ariaHidden: 'true' }), h('div', { className: 'net', ariaHidden: 'true', innerHTML: net() }),
  left, right, bulbRope, gun, lifter, hammer, cap, mithu, h('div', { className: 'darkness', ariaHidden: 'true' }), ghost, exit);

let win = () => {}; // gives a ticket
let open = false;
export const inShow = () => open;
export function openShow(give, meetMithu, onLeave) {
  win = give;
  mithu.onclick = meetMithu;
  exit.onclick = onLeave;
  open = true;
  show.hidden = false;
  document.body.classList.add('touring');
  document.querySelectorAll('main, footer').forEach((el) => { el.inert = true; });
  exit.focus({ preventScroll: true });
  play('fanfare');
  if (!calm) {
    show.animate([{ clipPath: 'circle(0 at 50% 60%)' }, { clipPath: 'circle(120% at 50% 60%)' }], { duration: 800, easing: 'ease-in' });
    requestAnimationFrame(fly);
  }
}
export function closeShow() {
  open = false;
  lights(true);
  show.hidden = true;
  document.body.classList.remove('touring');
  document.querySelectorAll('main, footer').forEach((el) => { el.inert = false; });
}

const again = (el, name) => { el.classList.remove(name); void el.offsetWidth; el.classList.add(name); };
const middle = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; };

/* 1. Cannon: a dud, then flowers, then the joker */
let shots = 0, firing = false;
gun.onclick = async () => {
  if (firing) return;
  firing = true;
  const shot = shots++ % 3;
  play(shot ? 'thud' : 'burp');
  again(gun, 'fire');
  if (shot === 0) say(gun, 'Phusss... Baarood geela hai.');
  if (shot === 1) { say(gun, 'Arre, isme toh phool the!'); shower(26, show); }
  if (shot === 2) {
    say(gun, 'Joker andar kya kar rahe the?!');
    await flyJoker();
    win('cannon', hammer);
  }
  await wait(calm ? 0 : 500);
  firing = false;
};
async function flyJoker() {
  if (calm) return;
  const from = middle(gun);
  const joker = face('joker');
  joker.classList.add('flyer');
  show.append(joker);
  const x = from.x + from.w * 0.3, y = from.y - from.h * 0.4;
  const at = (dx, dy, turn, size) => ({ transform: `translate(${x + dx}px, ${y + dy}px) translate(-50%, -50%) rotate(${turn}deg) scale(${size})` });
  const wide = innerWidth - x;
  await joker.animate([at(0, 0, 40, 0.3), { ...at(wide * 0.45, -y * 0.75, 400, 1), offset: 0.5 }, at(wide + 120, from.h * 0.2, 900, 1.1)], { duration: 1700, easing: 'cubic-bezier(.2, .6, .7, 1)' }).finished;
  joker.remove();
}

/* 2. Hat: keep pulling and the cloth never ends, until it does */
let pulls = 0;
cap.onclick = () => {
  if (pulls === 6) { pulls = 0; cap.dataset.pulls = 0; play('pop'); return; }
  pulls++;
  cap.dataset.pulls = pulls;
  play(pulls === 6 ? 'boing' : 'tap');
  if (pulls === 1) say(cap, 'Kuch nikal raha hai. Kheencho!');
  if (pulls === 4) say(cap, 'Ye khatam kyun nahi hota?');
  if (pulls === 6) { setTimeout(() => say(cap.querySelector('.rabbit'), 'Khargosh chhutti par hai. Aaj bakri hai.', 2600), calm ? 0 : 500); win('hat', cap); }
};

/* 3. Lights off: someone else is here too */
let caught = 0;
function lights(on) {
  show.classList.toggle('dark', !on);
  ghost.hidden = on;
  caught = 0;
}
const SPOTS = [[18, 40], [70, 34], [44, 24], [78, 60], [12, 62], [52, 52]];
let spot = SPOTS[0];
function haunt() {
  spot = pick(SPOTS.filter((s) => s !== spot));
  ghost.style.left = `${spot[0]}%`;
  ghost.style.top = `${spot[1]}%`;
}
bulbRope.onclick = () => {
  const dark = !show.classList.contains('dark');
  play('tap');
  again(bulbRope, 'pulled');
  lights(!dark);
  if (dark) { haunt(); say(bulbRope, 'Light kisne band ki? ...Peeche koi hai kya?', 2600); }
};
ghost.onclick = () => {
  play('whistle');
  if (++caught < 3) { say(ghost, pick(['Hehe, idhar nahi!', 'Boo! Pakdo toh jaane.', 'Bahut slow ho!'])); haunt(); return; }
  say(ghost, 'Theek hai, pakda gaya. Light on kar do, mujhe darr lagta hai.', 3000);
  win('ghost', ghost);
  setTimeout(() => lights(true), 2600);
};
show.addEventListener('pointermove', (e) => { show.style.setProperty('--x', `${e.clientX}px`); show.style.setProperty('--y', `${e.clientY}px`); });
show.addEventListener('pointerdown', (e) => { show.style.setProperty('--x', `${e.clientX}px`); show.style.setProperty('--y', `${e.clientY}px`); });

/* 4. Crowd: sweep across everyone to start a wave */
const fans = [...crowd.children];
let risen = new Map();
let waving = false;
const HECKLES = ['Samosa kitne ka hai?', 'Aage wale, baith jao!', 'Bandar mera cousin hai.', 'Interval kab hoga?', 'Humne ticket ke paise diye hain!', 'Ek ke uthne se kya hoga? Sabko uthao!'];
function rise(fan) {
  if (waving) return;
  const now = performance.now();
  if (now - (risen.get(fan) ?? 0) > 400) again(fan, 'up');
  risen.set(fan, now);
  if ([...risen.values()].filter((t) => now - t < 6000).length === fans.length) wave();
}
async function wave() {
  waving = true;
  risen = new Map();
  play('fanfare');
  for (const round of [0, 1]) for (const fan of round ? [...fans].reverse() : fans) { again(fan, 'up'); await wait(calm ? 0 : 70); }
  say(crowd, 'Oyeee! Kya wave thi!');
  win('crowd', crowd);
  await wait(600);
  waving = false;
}
let last = null;
crowd.addEventListener('pointermove', (e) => {
  // Browsers report only a few points of a quick swipe, so everyone between
  // this point and the one before it stands up too.
  const x = e.clientX;
  const from = last !== null ? last : x;
  last = x;
  for (const fan of fans) {
    const start = fan.offsetLeft, end = start + fan.offsetWidth;
    if (end >= Math.min(from, x) && start <= Math.max(from, x)) rise(fan);
  }
});
for (const type of ['pointerdown', 'pointerleave']) crowd.addEventListener(type, () => { last = null; });
crowd.onclick = (e) => {
  if (!e.detail) { if (!waving) wave(); return; } // keyboard
  if (!waving) { play('tap'); say(document.elementFromPoint(e.clientX, e.clientY)?.closest('.fan') ?? crowd, pick(HECKLES)); }
};

/* 5. Strength meter: hold, and let go at the right moment */
const puck = hammer.querySelector('.puck');
let since = 0;
const force = () => { const t = ((performance.now() - since) % 2200) / 1100; return t < 1 ? t : 2 - t; };
function charge() {
  if (!since) return;
  hammer.style.setProperty('--force', force());
  requestAnimationFrame(charge);
}
const hold = () => { if (since) return; since = performance.now(); hammer.classList.add('held'); charge(); };
const letGo = async () => {
  if (!since) return;
  const power = force();
  since = 0;
  hammer.classList.remove('held');
  play('thud');
  const hit = power > 0.86;
  const up = `translateY(${-(hit ? 296 : power * 270)}px)`;
  if (!calm) await puck.animate([{ transform: 'none' }, { transform: up }], { duration: 420, easing: 'cubic-bezier(.1, .8, .3, 1)' }).finished;
  if (hit) { play('ticket'); again(hammer, 'ding'); say(hammer, 'TANNN! Dum hai bhai, dum hai!'); win('tester', hammer); }
  else say(hammer, power < 0.3 ? 'Subah nashta nahi kiya kya?' : power < 0.65 ? 'Itna toh Nana ji bhi kar lete hain.' : 'Arre bas thoda sa aur!');
  if (!calm) puck.animate([{ transform: up }, { transform: 'none' }], { duration: 500, easing: 'ease-in' });
};
hammer.addEventListener('pointerdown', (e) => { hammer.setPointerCapture(e.pointerId); hold(); });
hammer.addEventListener('pointerup', letGo);
hammer.addEventListener('pointercancel', () => { since = 0; hammer.classList.remove('held'); });
hammer.addEventListener('contextmenu', (e) => e.preventDefault()); // long press on phones
hammer.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); hold(); } });
hammer.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') letGo(); });
hammer.addEventListener('blur', () => { since = 0; hammer.classList.remove('held'); });

/* 6. Weightlifter: those are not weights */
let pokes = 0;
lifter.onclick = () => {
  if (lifter.classList.contains('busted')) { lifter.classList.remove('busted'); pokes = 0; play('boing'); say(lifter, 'Naya wajan laaye hain. Ye wala asli hai. Pakka.'); return; }
  pokes++;
  if (pokes < 4) {
    play('tap');
    again(lifter, 'wobble');
    say(lifter, ['Uff! 1000 kilo! Haath mat lagana!', 'Kaha na, mat chhuo! World record ban raha hai.', 'Dekho, wajan ko ungli mat karo. Please.'][pokes - 1]);
    return;
  }
  play('pop');
  setTimeout(() => play('pop'), 160);
  lifter.classList.add('busted');
  say(lifter, 'Phatt! ...Haan theek hai, gubbare the.', 2800);
  win('lifter', lifter);
};

/* 7. Trapeze: the monkey jumps when tapped, so wait for the swings to meet */
let clock = 0, before = 0, jumping = false, side = left;
const reach = () => (innerWidth < innerHeight ? 0.6 : 1); // smaller swings on phones
const angles = () => [Math.sin(clock * 1.7) * 24, Math.sin(clock * 1.7 + Math.PI + Math.sin(clock * 0.45) * 1.5) * 24];
function fly(now) {
  if (!open) { before = 0; return; }
  clock += Math.min(0.05, (now - (before || now)) / 1000);
  before = now;
  const [a, b] = angles();
  left.style.rotate = `${-a * reach()}deg`;
  right.style.rotate = `${-b * reach()}deg`;
  requestAnimationFrame(fly);
}
monkey.onclick = async () => {
  if (jumping) return;
  jumping = true;
  const target = side === left ? right : left;
  const [a, b] = angles();
  const made = calm || a - b > 22; // both leaning inwards
  const from = middle(monkey);
  play('whistle');
  if (made) {
    target.append(monkey);
    side = target;
    if (!calm) {
      const to = middle(monkey);
      const dx = from.x - to.x, dy = from.y - to.y;
      await monkey.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: `translate(${dx / 2}px, ${dy / 2 - 50}px) rotate(${dx < 0 ? 200 : -200}deg)` }, { transform: `rotate(${dx < 0 ? 360 : -360}deg)` }], { duration: 650 }).finished;
    }
    play('boing');
    say(monkey, 'Wah! Kya catch hai!');
    win('monkey', monkey);
  } else {
    const mesh = show.querySelector('.net');
    mesh.classList.add('out');
    const floor = middle(mesh).y - from.y - 20;
    say(monkey, pick(['Itni door? Main bandar hoon, plane nahi!', 'Jhoole paas aane do, phir bolo!']));
    const fall = monkey.animate([{ transform: 'none' }, { transform: `translateY(${floor}px) rotate(180deg)`, offset: 0.4, easing: 'ease-out' }, { transform: `translateY(${floor * 0.6}px) rotate(300deg)`, offset: 0.6 }, { transform: `translateY(${floor}px) rotate(360deg)`, offset: 0.75 }, { transform: 'rotate(360deg)' }], { duration: 1900, easing: 'ease-in' });
    setTimeout(() => play('boing'), 760);
    await fall.finished;
    mesh.classList.remove('out');
  }
  jumping = false;
};
