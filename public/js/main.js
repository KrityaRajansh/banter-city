import * as art from './art.js';
import { birds } from './birds.js';
import { play, note, soundOn, toggleSound } from './sound.js';
import { load, save } from './store.js';
import { COUSINS, TITLES } from './cousins.js';
import { $, wait, pick, calm, busy, notice, say } from './ui.js';
import { askWho, call, inParty, changeFace, takenFaces, wearCrown } from './party.js';
import { CHARACTERS, face, unlock } from './characters.js';
import { showCertificate } from './certificate.js';
import { shower } from './win.js';
import { raiseShow, dropShow } from './bigtop.js';
import { GATE_CLUES, raiseGate, dropGate } from './gate.js';
import { raiseAlbum, dropAlbum } from './album.js';
import { heard } from './gate/basket.js';

/* ---------- Put the drawings on the page ---------- */
for (const el of document.querySelectorAll('[data-art]')) {
  const draw = el.dataset.art.split('.').reduce((from, key) => from[key], art);
  el.innerHTML = draw();
}
document.querySelector('.cta-art').innerHTML = art.ticketShape(art.TICKET_YELLOW);

/* ---------- The ringmaster ---------- */
let masterTimer;
function master(text, ms = 5000) {
  $('master-line').textContent = text;
  $('master').classList.add('up');
  clearTimeout(masterTimer);
  masterTimer = setTimeout(() => $('master').classList.remove('up'), ms);
}

/* ---------- Hidden tickets ---------- */
const CLUES = {
  tent: ['Jo mana kiya jaaye, wahi karo.', 'Tent giraya'],
  guard: ['Kisi ki neend kharab karo. Baar baar.', 'Chowkidar ko jagaya'],
  goat: ['Jo button khaye, usse button nikalwao.', 'Bakri se button nikalwaya'],
  sun: ['Garmi bahut hai. Upar wale ko teen baar chhedo.', 'Suraj ko chashma pehnaya'],
  music: ['Naam sirf padhne ke liye nahi hota. B se R tak bajao.', 'Naam bajaya'],
  nana: ['Board padho. Koi ghaas mein so raha hai.', 'Nana ji ko dhoondha'],
  wheel: ['Jhoola bahut dheere ghoomta hai, na?', 'Jhoole ko bhagaya'],
};
// The second set, for the circus scene that takes the mela's place
const SHOW_CLUES = {
  cannon: ['Pehli baar mein kaun udta hai? Top phir se chalao.', 'Joker ko udaya'],
  hat: ['Topi mein jo hai, use kheenchte raho.', 'Topi se bakri nikali'],
  ghost: ['Kuch log sirf andhere mein dikhte hain.', 'Bhoot ko pakda'],
  crowd: ['Public bore ho rahi hai. Ek side se doosri side, sabko uthao.', 'Public se wave karwayi'],
  tester: ['Taakat nahi, timing chahiye. Dabaye rakho, sahi time par haath hatao.', 'Ghanti bajayi'],
  lifter: ['1000 kilo? Sach mein? Ungli karke dekho.', 'Pehelwan ki pol kholi'],
  monkey: ['Jab do jhoole paas aayein, tab bandar ko bolo.', 'Bandar ko jump karwaya'],
};
const makeSet = (store, clues) => {
  const keys = Object.keys(clues);
  return { store, clues, keys, found: load(store, []).filter((key) => keys.includes(key)) };
};
const FAIR = makeSet('tickets', CLUES), SHOW = makeSet('golden', SHOW_CLUES), GATE = makeSet('exit', GATE_CLUES);
const SETS = [FAIR, SHOW, GATE]; // one for each scene, except the last
let scene = 0;
const complete = (set) => set.found.length === set.keys.length;
const here = () => SETS[Math.min(scene, SETS.length - 1)];
// How many sets are finished, one after the other
const level = () => { const open = SETS.findIndex((set) => !complete(set)); return open < 0 ? SETS.length : open; };
const upTo = (last, list) => SETS.slice(0, last + 1).reduce((sum, set) => sum + set[list].length, 0);

// Each scene carries on counting from the one before: 7/14, 8/14...
function showTickets() {
  const got = upTo(scene, 'found'), all = upTo(scene, 'keys');
  $('count').textContent = `Ticket ${got}/${all}`;
  $('count').setAttribute('aria-label', `Chhupe ticket: ${got} mile, kul ${all}. Hints dekho.`);
  $('secret-note').textContent = `${FAIR.keys.length - FAIR.found.length} ticket aur lao`;
  // A crown, once earned, is never taken back.
  save('crown', Math.max(Number(load('crown', 0)), level()));
  wearCrown();
}

async function award(key, from) {
  const set = SETS.find((s) => s.keys.includes(key));
  const { found, keys } = set;
  if (found.includes(key)) return;
  found.push(key);
  save(set.store, found);
  const fresh = set === GATE && unlock(key);
  const start = from.getBoundingClientRect();
  const end = $('count').getBoundingClientRect();
  if (!calm) {
    const ticket = document.createElement('div');
    ticket.className = 'flying';
    ticket.innerHTML = art.ticketShape(set === FAIR ? art.TICKET_RED : art.TICKET_YELLOW);
    document.body.append(ticket);
    const x = start.left + start.width / 2 - 65, y = start.top + start.height / 2 - 20;
    await ticket.animate([
      { transform: `translate(${x}px, ${y}px) scale(.2)` },
      { transform: `translate(${x}px, ${y - 90}px) scale(1.4) rotate(-8deg)`, offset: 0.35 },
      { transform: `translate(${x}px, ${y - 90}px) scale(1.4) rotate(6deg)`, offset: 0.6 },
      { transform: `translate(${end.left - 20}px, ${end.top}px) scale(.4) rotate(360deg)` },
    ], { duration: 1500, easing: 'ease-in-out' }).finished;
    ticket.remove();
  }
  play('ticket');
  showTickets();
  $('count').classList.remove('bump');
  void $('count').offsetWidth;
  $('count').classList.add('bump');
  if (fresh) setTimeout(() => showPrize(key), calm ? 0 : 1200); // before the finale, if both are due
  if (!complete(set)) master(`Chhupa ticket mil gaya! Ab ${keys.length - found.length} aur.`, scene ? 2200 : 5000);
  else setTimeout(() => finale(set), calm ? 0 : 1400);

}

// A freed avatar can be worn straight away.
function showPrize(id) {
  if (busy()) { setTimeout(() => showPrize(id), 1500); return; }
  $('prize-title').textContent = CHARACTERS.find((c) => c.id === id).name;
  $('prize-face').replaceChildren(face(id));
  $('prize-wear').onclick = async () => {
    $('prize-box').close();
    try {
      await changeFace(id, load('player', ''));
      save('face', id);
      master('Wah! Ekdum jam raha hai.', 3000);
    } catch (err) { notice(err.message); }
  };
  $('prize-box').showModal();
  play('fanfare');
  shower(40, $('prize-box'));
}

const CLUE_TEXT = [
  'Neeche mele mein chhupe hain. Saare dhoondho, phir dekho kya hota hai.',
  'Circus mein 7 naye ticket chhupe hain. Sab dhoondho, crown mein heere lagenge.',
  'Sabse mushkil 6 ticket. Har ek se ek taale wala avatar khulta hai.',
  'Saare mil gaye! Kisi aur ko khelna ho, toh phir se chhupa do. Avatar aur crown aapke hi rahenge.',
];
$('count').onclick = () => {
  const { found, keys, clues } = here();
  $('clue-text').textContent = CLUE_TEXT[scene];
  $('clues').replaceChildren(...keys.map((key) => {
    const li = document.createElement('li');
    const got = found.includes(key);
    li.className = got ? 'found' : '';
    li.textContent = got ? `Mil gaya: ${clues[key][1]}` : clues[key][0];
    return li;
  }));
  $('again').hidden = !upTo(scene, 'found');
  $('clue-box').showModal();
};

// Every gag can be repeated, but each one pays out only one ticket.
// Hiding them again lets the next cousin have a turn on the same device.
// It brings the mela back, but never takes a crown or an avatar away.
$('again').onclick = () => {
  for (const set of SETS) { set.found.length = 0; save(set.store, []); }
  $('clue-box').close();
  if (scene) changeScene(0);
  else { showTickets(); $('mela').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); }
  master('Ticket phir se chhup gaye! Next player kaun?');
};

/* ---------- Scenes ---------- */
// The games stay on top. Below them is the mela, then the circus, the exit gate
// and the photos, each once the tickets before it are all found. The curtains hide the swap.
const meetMithu = () => { play('tap'); $('parrot-box').showModal(); };
function setScene(next) {
  scene = next;
  document.body.dataset.scene = ['mela', 'circus', 'gate', 'album'][scene];
  dropShow();
  dropGate();
  dropAlbum();
  if (scene === 1) raiseShow(award, meetMithu);
  if (scene === 2) raiseGate(award, meetMithu, GATE.found);
  if (scene === 3) raiseAlbum(call, meetMithu);
  showTickets();
}
async function changeScene(next) {
  const place = $(['mela', 'show', 'gate', 'album'][next]);
  const quiet = calm || document.body.classList.contains('playing'); // a game has started meanwhile
  const cloths = [...$('curtains').children];
  const pull = (from, to) => Promise.all(cloths.map((cloth, i) => cloth.animate(
    [{ transform: `translateX(${i ? from : -from}%)` }, { transform: `translateX(${i ? to : -to}%)` }],
    { duration: 700, easing: 'ease-in-out', fill: 'both' }).finished));
  if (!quiet) { $('curtains').hidden = false; await pull(102, 0); }
  setScene(next);
  if (!document.body.classList.contains('playing')) place.scrollIntoView({ behavior: 'instant' });
  if (quiet) return;
  await wait(250);
  play('fanfare');
  await pull(0, 102);
  $('curtains').hidden = true;
}

/* ---------- Title is a harmonium ---------- */
const NAME = [...'BAKAITPUR'];
let nextLetter = 0;
NAME.forEach((char, i) => {
  const key = document.createElement('button');
  key.type = 'button';
  key.className = 'letter plain';
  key.textContent = char;
  key.setAttribute('aria-label', `${char}, sur ${i + 1}`);
  key.onclick = () => {
    note(i);
    heard(char);
    key.classList.remove('hit');
    void key.offsetWidth;
    key.classList.add('hit');
    nextLetter = i === nextLetter ? nextLetter + 1 : i === 0 ? 1 : 0;
    if (nextLetter === NAME.length) { nextLetter = 0; award('music', $('title')); }
  };
  key.onanimationend = () => key.classList.remove('hit');
  $('title').append(key);
});

/* ---------- Sun ---------- */
let sunTaps = 0;
$('sun').onclick = () => {
  sunTaps++;
  play('boing');
  if (sunTaps % 3) {
    $('sun').classList.remove('cool');
    say($('sun'), sunTaps % 3 === 1 ? 'Arre, garam hoon main!' : 'Ek baar aur chhua na...');
  } else {
    $('sun').classList.add('cool');
    say($('sun'), 'Ab theek hai. Style mein.');
    award('sun', $('sun'));
  }
};

/* ---------- The rope nobody should pull ---------- */
async function collapse() {
  const tent = $('bigtop');
  if (tent.classList.contains('down')) return;
  tent.classList.add('down');
  await wait(calm ? 0 : 480);
  play('thud');
  if (!calm) {
    document.querySelector('main').animate(
      [{ transform: 'translateY(0)' }, { transform: 'translateY(9px)' }, { transform: 'translateY(-5px)' }, { transform: 'translateY(0)' }],
      { duration: 320 });
  }
  setTimeout(() => {
    tent.classList.remove('down');
    play('boing');
  }, 5200);
}
const SCOLDINGS = [
  'Likha tha na, MAT KHEENCHNA! Ruko, phir se khada karte hain.',
  'Phir se? Padhna nahi aata ya sunna nahi aata?',
  'Ab tent lagane ke paise aapse lenge.',
  'Theek hai, kheencho. Hum bhi kahan rukne wale hain.',
];
let pulls = 0;
$('rope').onclick = async () => {
  await collapse();
  master(SCOLDINGS[pulls++ % SCOLDINGS.length]);
  await wait(900);
  award('tent', $('bigtop'));
};

/* ---------- Guard ---------- */
const guard = $('guard');
const GRUMBLES = ['Hmm... paanch minute aur...', 'Mummy, aaj school nahi jaana...', 'Kaun hai? Kal aana!', 'Aakhri baar bol raha hoon...'];
let pokes = 0;
let chasing = false;
const pointer = { x: innerWidth / 2, y: innerHeight / 2 };
for (const type of ['pointermove', 'pointerdown']) {
  addEventListener(type, (e) => { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });
}

guard.onclick = () => {
  if (chasing) return;
  guard.classList.remove('poked');
  void guard.offsetWidth;
  guard.classList.add('poked');
  if (pokes < GRUMBLES.length) {
    play('tap');
    say(guard, GRUMBLES[pokes++]);
    return;
  }
  pokes = 0;
  chase();
};

async function chase() {
  chasing = true;
  const home = guard.getBoundingClientRect();
  guard.classList.replace('asleep', 'awake');
  guard.classList.remove('poked');
  play('whistle');
  say(guard, 'RUK! Abhi batata hoon!', 1000);
  await wait(900);
  let caught = calm;
  if (!calm) {
    guard.style.width = home.width + 'px';
    guard.classList.add('chasing');
    caught = await run(home);
  }
  say(guard, caught ? 'Pakda gaya! Ye lo, ticket lo aur sone do.' : 'Haanf... haanf... le jao ticket. Sone do.', 2600);
  award('guard', guard);
  await wait(2600);
  guard.classList.remove('chasing');
  guard.classList.replace('awake', 'asleep');
  guard.style.width = guard.style.transform = '';
  chasing = false;
}

function run(home) {
  return new Promise((done) => {
    let x = home.left, y = home.top, last = performance.now();
    const began = last;
    const step = (now) => {
      const dt = Math.min(now - last, 50) / 1000;
      last = now;
      const dx = pointer.x - home.width / 2 - x, dy = pointer.y - home.height / 2 - y;
      const gap = Math.hypot(dx, dy);
      const move = Math.min(gap, 360 * dt);
      if (gap > 1) { x += (dx / gap) * move; y += (dy / gap) * move; }
      guard.style.transform = `translate(${x}px, ${y}px) rotate(${Math.sin(now / 70) * 5}deg)`;
      if (gap < 40 && now - began > 1200) return done(true);
      if (now - began > 8000) return done(false);
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

/* ---------- Goat ---------- */
const goat = $('goat');
const cta = $('cta');
let goatBusy = false;
let hasButton = false;
let goatX = 0;
let boredTimer;

async function walkTo(x, y) {
  const from = goatX;
  goatX = x;
  goat.classList.add('walking');
  await goat.animate(
    [{ transform: `translate(${from}px, ${y}px)` }, { transform: `translate(${x}px, ${y}px)` }],
    { duration: calm ? 1 : (Math.abs(x - from) / 210) * 1000, fill: 'forwards' }).finished;
  goat.classList.remove('walking');
}
const goatY = () => {
  const box = $('bigtop').getBoundingClientRect();
  return box.bottom + scrollY - goat.offsetHeight + 4;
};

async function goatVisit() {
  if (goatBusy || busy() || $('bigtop').classList.contains('down')) return false;
  goatBusy = true;
  goat.hidden = false;
  goatX = -goat.offsetWidth;
  const spot = cta.getBoundingClientRect();
  await walkTo(spot.left - goat.offsetWidth * 0.78, goatY());
  goat.classList.add('eating');
  play('crunch');
  await wait(700);
  hasButton = true;
  cta.classList.add('eaten');
  $('bitten').hidden = false;
  play('crunch');
  await wait(600);
  goat.classList.remove('eating');
  goat.classList.add('full');
  say(goat, 'Mmm... kurkura.');
  await walkTo(Math.min(spot.right + 10, innerWidth - goat.offsetWidth - 8), goatY());
  // Nobody has to play along: she gives it back by herself.
  if (hasButton) boredTimer = setTimeout(() => giveBack(false), 14000);
  return true;
}

async function giveBack(clicked) {
  if (!hasButton) return;
  hasButton = false;
  clearTimeout(boredTimer);
  play('burp');
  goat.classList.remove('full');
  $('bitten').hidden = true;
  cta.classList.remove('eaten');
  cta.classList.add('back');
  setTimeout(() => cta.classList.remove('back'), 700);
  say(goat, clicked ? 'BUUURP!' : 'Taste nahi aaya. Wapas lo.');
  if (clicked) award('goat', goat);
  await wait(900);
  await walkTo(innerWidth, goatY());
  goat.hidden = true;
  goatBusy = false;
}
goat.onclick = () => giveBack(true);

// She turns up uninvited until her ticket is won, then only once per visit.
async function goatLater(ms) {
  await wait(ms);
  const seen = cta.getBoundingClientRect();
  const visible = seen.top > 0 && seen.bottom < innerHeight && !document.hidden;
  const came = visible && await goatVisit();
  if (came && FAIR.found.includes('goat')) return;
  goatLater(came ? 60000 : 4000);
}
goatLater(8000);

/* ---------- Name and entrance ---------- */
let player = load('player', '');
const showPlayer = () => {
  document.querySelector('.cta-text').textContent = player || 'Ticket kato';
  cta.setAttribute('aria-label', player ? `${player}, apna ticket badlo` : 'Ticket kato');
};
cta.onclick = () => {
  play('tap');
  askWho({
    title: 'Apna ticket kato', button: 'Ticket lo', taken: takenFaces(),
    go: async (name, who) => {
      await changeFace(who, name);
      player = name;
      showPlayer();
      setTimeout(entrance, 60); // after the box has closed
    },
  });
};

function flowers() {
  if (calm) return;
  for (let i = 0; i < 34; i++) {
    const el = document.createElement('div');
    el.className = 'confetti';
    el.innerHTML = art.flowerArt();
    el.style.left = Math.random() * 100 + 'vw';
    document.body.append(el);
    el.animate(
      [{ transform: 'none' }, { transform: `translate(${Math.random() * 160 - 80}px, ${innerHeight + 120}px) rotate(${Math.random() * 720}deg)` }],
      { duration: 2400 + Math.random() * 2200, delay: Math.random() * 1200, easing: 'ease-in', fill: 'both' },
    ).finished.then(() => el.remove());
  }
}

function entrance() {
  const key = player.toLowerCase();
  const special = Object.hasOwn(COUSINS, key) ? COUSINS[key] : null;
  play('fanfare');
  if (special) {
    master(`${special.title}! ${special.line}`, 7000);
    if (special.entrance === 'tent') collapse();
    else if (special.entrance === 'bakri') goatVisit();
    else flowers();
  } else {
    master(`Taaliyan! Entry maar rahe hain ${player}, ${pick(TITLES)}!`, 7000);
    flowers();
  }
}

/* ---------- People from below peek up at the games ---------- */
const PEEKERS = [
  ['guard', 'Bas dekh raha tha.'], ['goat', 'Button hai kya?'], ['ringmaster', 'Neeche bhi aao!'],
  ['parrot', 'Mithu sab dekh raha hai.'], ['nana', 'Khana lag gaya?'],
];
let peeker = Math.floor(Math.random() * PEEKERS.length);
const atTop = () => scrollY < 60;
async function peekLater(ms) {
  await wait(ms);
  if (atTop() && !inParty() && !document.hidden && !busy()) {
    const [who, line] = PEEKERS[peeker++ % PEEKERS.length];
    const left = Math.random() < 0.5;
    const face = document.createElement('button');
    face.type = 'button';
    face.className = `peeker plain ${who}`;
    face.tabIndex = -1; // a passing joke, so keyboards and screen readers skip it
    face.innerHTML = art[who]();
    const spot = Math.random() * 12 + 3;
    face.style.left = (left ? spot : 97 - spot) + '%';
    face.style.translate = left ? '0' : '-100%';
    let ducked = false;
    face.onclick = () => {
      if (ducked) return;
      ducked = true;
      play('boing');
      say(face, line, 1500);
      setTimeout(() => document.querySelector('.hero').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }), 700);
    };
    $('peek').replaceChildren(face);
    $('peek').hidden = false;
    await face.animate(
      [{ transform: 'translateY(100%)' }, { transform: 'translateY(38%) rotate(-3deg)', offset: 0.14 }, { transform: 'translateY(42%) rotate(3deg)', offset: 0.5 }, { transform: 'translateY(38%) rotate(-2deg)', offset: 0.86 }, { transform: 'translateY(100%)' }],
      { duration: 2600, easing: 'ease-in-out' }).finished;
    $('peek').hidden = true;
  }
  peekLater(3500 + Math.random() * 4500);
}
if (!calm) peekLater(2500);

/* ---------- Hay cart, wheel, signpost, balloons ---------- */
const NANA = ['Arre! Dopahar ki neend thi.', 'Khana lag gaya kya?', 'Hamare zamane mein bakri button nahi khati thi.', 'Beta, wifi ka password kya hai?'];
let naps = 0;
$('cart').onclick = async () => {
  if ($('cart').classList.contains('up')) return;
  $('cart').classList.add('up');
  play('boing');
  await wait(350);
  say($('cart'), NANA[naps++ % NANA.length]);
  award('nana', $('cart'));
  await wait(2600);
  $('cart').classList.remove('up');
};

let pushes = 0;
let slowing;
const wheelSpeed = (rate) => $('wheel').getAnimations({ subtree: true }).forEach((a) => a.updatePlaybackRate(rate));
$('wheel').onclick = () => {
  pushes = Math.min(pushes + 1, 4);
  play(pushes < 4 ? 'tap' : 'whistle');
  wheelSpeed([1, 6, 16, 32, 70][pushes]);
  say($('wheel'), ['', 'Thoda aur...', 'Aur tez!', 'Aur teeeez!', 'ROKO! ROKO! Samose bahar aa jayenge!'][pushes]);
  if (pushes === 4) award('wheel', $('wheel'));
  clearTimeout(slowing);
  slowing = setTimeout(() => { pushes = 0; wheelSpeed(1); }, 4200);
};

let turns = 0;
$('signpost').onclick = () => {
  turns++;
  play('tap');
  $('signpost').querySelectorAll('.plank').forEach((plank, i) => { plank.style.transform = `rotate(${turns * 360 * (i ? -1 : 1)}deg)`; });
  say($('signpost'), turns % 2 ? 'Rasta badal gaya. Shayad.' : 'Ab pakka yahi rasta hai.');
};

let balloons = 0;
let popped = 0;
async function balloonLater(ms) {
  await wait(ms);
  const sky = document.querySelector('.hero').getBoundingClientRect();
  if (sky.top < innerHeight * 0.4 && sky.bottom > innerHeight * 0.4 && !document.hidden && !busy()) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'balloon plain';
    el.tabIndex = -1;
    el.innerHTML = art.balloon(balloons++);
    el.style.left = 4 + Math.random() * 84 + '%';
    document.querySelector('.hero').append(el);
    const rise = el.animate([{ transform: 'translate(0, 0)' }, { transform: 'translate(24px, -50%)', offset: 0.1 }, { transform: `translate(-20px, -${sky.height * 0.5}px)`, offset: 0.55 }, { transform: `translate(16px, -${sky.height + 170}px)` }], { duration: 11000 });
    rise.finished.then(() => el.remove(), () => {});
    el.onpointerdown = () => {
      popped++;
      play('pop');
      say(el, popped % 5 ? 'Phatt!' : `${popped} gubbare! Gubbare wala ro raha hai.`, 1100);
      rise.cancel();
      el.remove();
    };
  }
  balloonLater(3000 + Math.random() * 4000);
}
if (!calm) balloonLater(1500);

/* ---------- Locked tent, Mithu and the prizes ---------- */
const FORTUNES = [
  'Aaj koi tumse poochhega "kitna khaoge?" Sach mat bolna.',
  'Agle game mein jis par sabse kam doubt hai, wahi jhootha hai.',
  'Ek rishtedaar poochhega ki aajkal kya kar rahe ho. Bhaago.',
  'Tumhara charger koi aur le gaya hai. Woh isi kamre mein hai.',
  'Aakhri samosa tumhari kismat mein hai, agar abhi utho toh.',
  'Aaj antakshari mein tum par "th" aayega.',
  'Jo is waqt sabse zor se hans raha hai, party wahi dega.',
  'Mithu ko mirchi do, phir achha future milega.',
];
let lastFortune;
$('secret').onclick = () => {
  play('tap');
  say($('secret'), `Andar se awaaz: "Pehle ${FAIR.keys.length} ticket!"`);
};

// Everyone comes out to dance for whoever found all the tickets.
function finale(set) {
  if (busy()) { setTimeout(() => finale(set), 2000); return; } // after the game, or once the box is closed
  if (!complete(set)) return; // hidden again meanwhile
  const now = SETS.indexOf(set), all = set === GATE, total = upTo(now, 'keys');
  $('finale-count').textContent = `${total}/${total} ticket!`;
  $('finale-text').textContent = [
    'Crown ab hamesha aapka! Aur parde ke peeche ek naya scene hai...',
    'Aapke crown mein heere lag gaye! Ghar jaane se pehle exit gate dekh lo. Wahan kuch log band hain...',
    'Chhe naye avatar, aur crown par mor pankh! Ghar jaane se pehle... kisi ne raat bhar photo kheenchi hain.',
  ][now];
  const name = load('player', '');
  const did = ['poora Bakaitpur hila diya!', 'poora circus loot liya!', 'exit gate bhi jeet liya!'][now];
  $('finale-title').textContent = name ? `${name} ne ${did}` : did[0].toUpperCase() + did.slice(1);
  const dancing = CHARACTERS.filter((c) => all || !c.locked);
  $('dancers').classList.toggle('many', all);
  $('dancers').replaceChildren(...dancing.map((c, i) => {
    const el = face(c.id, now || Number(c.id === load('face', '')) ? now + 1 : 0);
    el.style.setProperty('--i', i);
    return el;
  }));
  $('finale-box').showModal();
  play('fanfare');
  shower(70, $('finale-box'));
}
$('to-cert').onclick = () => { $('finale-box').close(); showCertificate(); };
$('to-show').onclick = () => $('finale-box').close();
// However the box is closed, the new scene follows.
$('finale-box').addEventListener('close', () => { if (scene < SETS.length && complete(here())) changeScene(scene + 1); });
$('mithu-cert').onclick = () => { $('parrot-box').close(); showCertificate(); };
$('draw').onclick = () => {
  lastFortune = pick(FORTUNES.filter((line) => line !== lastFortune));
  $('fortune').textContent = lastFortune;
  play('boing');
  $('parrot').classList.remove('draw');
  void $('parrot').offsetWidth;
  $('parrot').classList.add('draw');
};

/* ---------- Bored ringmaster ---------- */
const TAUNTS = [
  'So gaye kya? Chowkidar ki job khaali hai.',
  'Itni der mein toh bakri ne do button aur kha liye.',
  'Hum yahan circus chala rahe hain, aur aap deewar dekh rahe hain.',
  'Ticket free hai. Sharm bhi free hai. Dono le lo.',
  'Cousins ko bulao. Akele circus dekhne kaun aata hai?',
];
let taunt = 0;
let idleTimer;
function active() {
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => {
    if (!busy() && !document.hidden && !atTop()) master(TAUNTS[taunt++ % TAUNTS.length], 6000);
    active();
  }, 25000);
}
for (const type of ['pointermove', 'pointerdown', 'keydown', 'scroll']) addEventListener(type, active, { passive: true });

/* ---------- Small things ---------- */
const showSound = () => {
  $('sound').textContent = soundOn() ? 'Awaaz: on' : 'Awaaz: off';
  $('sound').setAttribute('aria-pressed', soundOn());
};
$('sound').onclick = () => { toggleSound(); showSound(); play('tap'); };
for (const button of document.querySelectorAll('[data-close]')) button.onclick = () => button.closest('dialog').close();

showSound();
setScene(level());
showPlayer();
active();

// The ringmaster greets people when they reach the big tent, not over the games.
new IntersectionObserver((news, watcher) => {
  if (!news.at(-1).isIntersecting) return;
  watcher.disconnect();
  if (!busy()) master(player ? `Phir aa gaye, ${player}? Circus ka level badh gaya.` : 'Aaiye, aaiye! Rassi ko haath mat lagana.', 4500);
}, { threshold: 1 }).observe(document.querySelector('.entry'));

// The painting in the footer starts when most of it can be seen.
$('birds').innerHTML = birds();
new IntersectionObserver((news, watcher) => {
  if (!news.at(-1).isIntersecting) return; // a quick scroll can bring several reports at once
  watcher.disconnect();
  $('birds').classList.add('painted');
}, { threshold: 0.45 }).observe($('birds'));

$('year').textContent = new Date().getFullYear();
