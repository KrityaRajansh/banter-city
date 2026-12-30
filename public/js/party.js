// The party happens in the fairground itself:
//   no party   make one, or type a code to join (top left)
//   lobby      everyone stands on the grass, and the host taps a tent
//   playing    everyone is inside that tent
import * as art from './art.js';
import { $, calm, say, notice } from './ui.js';
import { h, load, save, drop } from './store.js';
import { play } from './sound.js';
import { GAMES } from './games.js';
import { CHARACTERS, face, isLocked } from './characters.js';
import { song } from './gaana.js';
import { jhootha } from './jhootha.js';
import { chor } from './chorsketch.js';
import { counter, hostButton, names, progress, recheck, sure } from './pieces.js';
import { drawFamilies, drawPeople, familyChoice, pretty, remember } from './family.js';
import { openScores } from './scoreboard.js';
import { drawDummies, isDummy } from './dummies.js';
import qrcode from './qrcode.mjs';

const SCREENS = { gaana: song, jhootha, chor }; // one entry per finished game
const gameById = (id) => GAMES.find((g) => g.id === id);

let seat = null;   // { code, id, token }: this device's place in a party
let live = null;   // the open line to the server
let state = null;  // what the server last told us

/* ---------- Talking to the server ---------- */
export async function call(path, data) {
  let res;
  try {
    res = await fetch('/api/' + path, data && { method: 'POST', body: JSON.stringify(data) });
  } catch {
    throw new Error('Internet ne dhokha diya. Phir se try karo.');
  }
  const answer = await res.json();
  if (!res.ok) throw Object.assign(new Error(answer.error), { status: res.status });
  return answer;
}
const send = (type, more) => call('act', { code: seat.code, token: seat.token, type, ...more });
async function act(type, more) {
  try {
    await send(type, more);
    return true;
  } catch (err) {
    notice(err.message);
    return false;
  }
}

function takeSeat(newSeat) {
  seat = newSeat;
  save('seat.' + seat.code, seat);
  save('party', seat.code);
  history.replaceState(null, '', '/j/' + seat.code);
  listen();
}
function listen() {
  live = new EventSource(`/api/live?code=${seat.code}&token=${seat.token}`);
  live.onmessage = (e) => { document.body.classList.remove('lost'); state = JSON.parse(e.data); draw(); };
  live.addEventListener('bye', () => leaveSeat('Aap party se bahar aa gaye.'));
  live.onerror = () => {
    document.body.classList.add('lost');
    if (live.readyState === EventSource.CLOSED) checkSeat();
  };
}
// A closed line can also mean a refresh or a bad network, so only the server
// can say that the seat is really gone.
async function checkSeat() {
  const { code, token } = seat;
  try {
    await call(`seat?code=${code}&token=${token}`);
  } catch (err) {
    if (err.status === 403 || err.status === 404) return leaveSeat('Pichhli party khatam ho chuki hai.');
  }
  setTimeout(() => { if (seat && live.readyState === EventSource.CLOSED) listen(); }, 2000);
}
function leaveSeat(why) {
  live.close();
  drop('seat.' + seat.code);
  drop('party');
  seat = state = null;
  document.body.classList.remove('lost');
  for (const id of ['mate-box', 'invite-box', 'code-box', 'scores-box', 'who-box', 'rules-box', 'sure-box']) $(id).close();
  history.replaceState(null, '', '/');
  draw();
  notice(why);
}

/* ---------- Who are you? Name and character ---------- */
let whoGo;
export function askWho({ title, button, taken = [], family = null, people = [], here = [], go }) {
  whoGo = go;
  $('who-title').textContent = title;
  $('who-go').textContent = button;
  $('who-error').textContent = '';
  $('who-name').value = load('player', '');
  drawFaces(taken);
  drawFamilies(family);
  if (!family) drawPeople(people, here);
  $('who-box').showModal();
  $('who-box').scrollTop = 0;
}
// The special ones are always on show, so everyone knows what there is to win.
const LOCK_HINT = 'Taale wale avatar jeetne padte hain. Neeche scenery mein saare chhupe ticket dhoondho.';
function drawFaces(taken) {
  const free = CHARACTERS.filter((c) => !taken.includes(c.id) && !isLocked(c.id));
  const chosen = document.querySelector('#faces input:checked')?.value;
  const mine = [chosen, load('face', '')].find((id) => free.some((c) => c.id === id)) ?? free[Math.floor(Math.random() * free.length)]?.id;
  $('faces-hint').textContent = CHARACTERS.some((c) => isLocked(c.id)) ? LOCK_HINT : '';
  $('faces').replaceChildren(...CHARACTERS.map((c) => {
    const locked = isLocked(c.id);
    const box = h('input', { type: 'radio', name: 'face', value: c.id, required: true, disabled: locked || taken.includes(c.id), checked: c.id === mine });
    const label = h('label', { className: `pick-face${locked ? ' locked' : ''}` }, box, face(c.id), locked && h('span', { className: 'lock', innerHTML: art.padlock() }), h('span', {}, c.name, locked && h('span', { className: 'unseen' }, ' (taala laga hai)')));
    if (locked) label.onclick = () => {
      play('tap');
      label.classList.remove('rattle');
      void label.offsetWidth;
      label.classList.add('rattle');
      $('faces-hint').textContent = `${c.name} ka taala abhi band hai. Chaabi neeche exit gate par chhupi hai.`;
    };
    return label;
  }));
}
$('who-form').onsubmit = async (e) => {
  e.preventDefault();
  const name = $('who-name').value.trim();
  if (!name) { $('who-name').value = ''; $('who-name').reportValidity(); return; }
  const who = new FormData($('who-form')).get('face');
  $('who-go').disabled = true;
  $('who-error').textContent = '';
  try {
    await whoGo(name, who);
    save('player', name);
    save('face', who);
    $('who-box').close();
  } catch (err) {
    $('who-error').textContent = err.message;
    // Someone may have just taken this character
    if (!seat && joining) call('look?code=' + joining).then((d) => drawFaces(d.taken), () => {});
  }
  $('who-go').disabled = false;
};

$('make-party').onclick = () => {
  play('tap');
  joining = '';
  askWho({
    title: 'Kaun ho tum?', button: 'Party banao',
    family: (code) => call('family', { code }),
    go: async (name, who) => {
      const choice = familyChoice();
      const { family, ...place } = await call('new', { name, face: who, ...choice });
      if (family) remember(family);
      takeSeat({ ...place, familyCode: family?.code }); // so the host can see the code during the party too
      play('fanfare');
      if (choice.familyName) {
        $('code-title').textContent = `${family.name} ban gayi!`;
        $('family-code').textContent = pretty(family.code);
        $('code-box').showModal();
      }
    },
  });
};
let joining = '';
async function joinParty(code) {
  joining = code;
  try {
    const { taken, family, people, here } = await call('look?code=' + code);
    askWho({
      title: family ? `${family}: kaun aa raha hai?` : `${code} mein kaun aa raha hai?`, button: 'Andar aao', taken, people, here,
      go: async (name, who) => { takeSeat(await call('join', { code, name, face: who })); play('fanfare'); },
    });
  } catch (err) {
    history.replaceState(null, '', '/');
    notice(err.message);
  }
}
$('join').onsubmit = (e) => { e.preventDefault(); joinParty($('join-code').value.toUpperCase()); };
$('who-box').addEventListener('close', () => { if (!seat) history.replaceState(null, '', '/'); });

// Whoever has found every ticket wears a crown that the whole party can see.
let told;
export function wearCrown() {
  if (!state) { told = undefined; return; }
  const level = Number(load('crown', 0));
  if (told === level || state.players.find((p) => p.id === state.me).crown === level) return;
  told = level;
  send('crown', { level }).catch(() => { told = undefined; });
}

// Used by the ticket at the big tent too
export const inParty = () => !!state;
export const changeFace = async (who, name) => { if (seat && !state?.game) await send('face', { face: who, name }); };
export const takenFaces = () => (state ? state.players.filter((p) => p.id !== state.me).map((p) => p.face) : []);

/* ---------- Tents ---------- */
const row = $('stalls');
const tents = new Map();
for (const game of GAMES) {
  const stall = h('button', { type: 'button', className: 'stall plain' },
    h('span', { innerHTML: art.stall[game.art]() }),
    h('span', { className: 'hoarding' }, h('b', {}, game.title), h('small', {}, game.note)));
  const enter = h('button', { type: 'button', className: 'btn enter', hidden: true, onclick: () => act('start') }, 'Andar chalo');
  const tent = h('div', { className: 'tent' }, stall, enter);
  stall.onclick = () => {
    play('tap');
    stall.classList.add('poked'); // the nose grows, the radio sings
    setTimeout(() => stall.classList.remove('poked'), 1400);
    if (!state) {
      say(stall, 'Pehle party banao, ya code daalo!');
      $('doors').classList.remove('bump');
      void $('doors').offsetWidth;
      $('doors').classList.add('bump');
      return;
    }
    if (state.me !== state.host) return say(stall, `${hostName()} tent chunenge.`);
    const short = state.min - state.players.length;
    if (short > 0) say(stall, `${short} log aur chahiye, tab tent khulega!`);
    if (state.choice !== game.id) act('choose', { game: game.id });
  };
  tents.set(game.id, { tent, stall, enter });
  row.append(tent);
}
// The monkeys are always building the next one, at the far right.
const EXCUSES = [
  'Naya game ban raha hai. Banana break ke baad.', 'Bas do din aur! Pichhle saal bhi yahi bola tha.', 'Andar kya hai? Secret hai. Humein bhi nahi pata.',
  'Hammer mera hai, ungli bhi meri thi. Aah!', 'Engineer sahab chai pe hain.', 'Plan ulta pakda tha. Phir se shuru.',
];
let excuse = 0;
const works = h('button', { type: 'button', className: 'stall works plain' },
  h('span', { innerHTML: art.site() }),
  h('span', { className: 'hoarding' }, h('b', {}, 'Naye games'), h('small', {}, 'Bandar kaam par lage hain')));
works.onclick = () => {
  play('thud');
  say(works, EXCUSES[excuse++ % EXCUSES.length], 2800);
  works.classList.remove('hurry');
  void works.offsetWidth;
  works.classList.add('hurry');
};
// On a wide screen they work in the distance, so the games keep the stage. When
// that doesn't fit, on phones or with more than three games, they end the row.
const plot = h('div', { className: 'tent plot' }, works);
const distant = matchMedia('(min-width: 1200px)');
function settle() {
  const far = distant.matches && GAMES.length <= 3;
  plot.classList.toggle('far', far);
  if (far) row.after(plot); else row.append(plot);
}
distant.addEventListener('change', settle);
settle();
const hostName = () => state.players.find((p) => p.id === state.host).name;

// Arrows appear only when there are more tents than fit.
function showArrows() {
  const extra = row.scrollWidth - row.clientWidth;
  $('prev').hidden = $('next').hidden = extra < 4;
  $('prev').disabled = row.scrollLeft < 4;
  $('next').disabled = row.scrollLeft > extra - 4;
  gather();
}
const slide = (way) => row.scrollBy({ left: way * (row.children[1].offsetLeft - row.children[0].offsetLeft), behavior: calm ? 'auto' : 'smooth' });
$('prev').onclick = () => slide(-1);
$('next').onclick = () => slide(1);
row.addEventListener('scroll', showArrows, { passive: true });

/* ---------- The lobby: everyone on the grass ---------- */
const mates = new Map(); // player id -> element
let lastChoice = '';

function drawLobby() {
  document.body.classList.toggle('in-party', !!state);
  $('doors').hidden = $('grass-note').hidden = !!state;
  drawDummies(state, () => call('dummies', { code: seat.code, token: seat.token }).catch((err) => notice(err.message)));
  const host = !!state && state.me === state.host;
  $('family-scores').hidden = !!state && !state.family;
  $('crew').hidden = $('leave-party').hidden = !state;
  // Only the host invites people. If the host changes, so does who sees this.
  $('invite').hidden = $('inside-code').hidden = !host;
  if (!host) $('invite-box').close();
  const short = state ? state.min - state.players.length : 0;
  for (const [id, { tent, enter }] of tents) {
    const chosen = !!state && state.choice === id;
    tent.classList.toggle('chosen', chosen);
    enter.hidden = !chosen || !host || short > 0;
  }
  if (!state) { mates.clear(); $('crew-row').replaceChildren(); lastChoice = ''; return; }

  const title = gameById(state.choice).title;
  $('crew-note').textContent = short > 0 ? `${short} log aur chahiye, tab tent khulega.`
    : host ? 'Tent badlo, ya andar chalo.' : `${hostName()} ke signal par ${title} mein ghusenge.`;
  drawInvite();

  for (const [id, el] of mates) if (!state.players.some((p) => p.id === id)) { el.remove(); mates.delete(id); }
  for (const p of state.players) {
    let el = mates.get(p.id);
    if (!el) {
      const first = mates.size === 0;
      el = h('button', { type: 'button', className: 'mate plain', onclick: () => openMate(p.id) });
      mates.set(p.id, el);
      $('crew-row').append(el);
      if (!calm) {
        el.animate([{ transform: 'translateX(-60vw)' }, { transform: 'none' }], { duration: 1100, easing: 'cubic-bezier(.2, .8, .4, 1)' });
        el.classList.add('walking');
        setTimeout(() => el.classList.remove('walking'), 1100);
        if (!first) play('tap');
      }
    }
    if (el.dataset.face !== p.face || el.dataset.crown !== String(p.crown)) { el.dataset.face = p.face; el.dataset.crown = p.crown; el.replaceChildren(face(p.face, p.crown), h('b', {}), h('small', {})); }
    el.classList.toggle('away', !p.online);
    el.querySelector('b').textContent = p.name;
    el.querySelector('small').textContent = [p.id === state.host && 'Host', p.total > 0 && p.total].filter(Boolean).join(' · ');
    el.setAttribute('aria-label', [p.name, p.id === state.me && 'aap', p.id === state.host && 'host', `${p.total} point`, p.crown && 'crown wale', !p.online && 'bahar gaye'].filter(Boolean).join(', '));
  }

  if (lastChoice !== state.choice) {
    lastChoice = state.choice;
    const { tent } = tents.get(state.choice);
    row.scrollTo({ left: tent.offsetLeft - (row.clientWidth - tent.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' });
  }
  gather();
}
// Everyone stands in front of the chosen tent, as far as the screen allows.
function gather() {
  if (!state) return;
  const crew = $('crew-row');
  const all = [...mates.values()];
  if (!all.length) return;
  const width = all.at(-1).offsetLeft + all.at(-1).offsetWidth - all[0].offsetLeft;
  const room = (crew.clientWidth - width) / 2 - 16;
  const { tent } = tents.get(state.choice);
  const aim = tent.offsetLeft - row.scrollLeft + tent.offsetWidth / 2 - crew.clientWidth / 2;
  crew.style.setProperty('--shift', room > 0 ? `${Math.max(-room, Math.min(room, aim))}px` : '0px');
}

let mateId;
function openMate(id) {
  mateId = id;
  const p = state.players.find((x) => x.id === id);
  if (!p) return;
  const me = id === state.me;
  $('mate-face').replaceChildren(face(p.face, p.crown));
  $('mate-title').textContent = p.name;
  $('mate-info').textContent = `Aaj ke point: ${p.total}`;
  $('mate-change').hidden = $('mate-leave').hidden = !me;
  $('mate-change').disabled = !!state.game;
  $('mate-remove').hidden = me || state.me !== state.host;
  $('mate-box').showModal();
}
$('mate-change').onclick = () => {
  $('mate-box').close();
  askWho({ title: 'Kaun banna hai?', button: 'Badlo', taken: takenFaces(), go: (name, who) => send('face', { face: who, name }) });
};
// If the host leaves, the server makes the next person who is here the host.
function leaveParty() {
  const others = state.players.filter((p) => p.id !== state.me && !isDummy(p));
  const next = others.find((p) => p.online) ?? others[0];
  sure({
    title: 'Party se bahar jana hai?',
    text: !next ? 'Party mein aur koi nahi hai, toh ye party khatam ho jayegi.'
      : state.me === state.host ? `Aapke baad ${next.name} host ban jayenge. Party chalti rahegi.` : 'Sirf aap bahar jayenge. Party chalti rahegi.',
    no: 'Nahi, rukte hain', yes: 'Haan, bahar jana hai',
  }, () => act('leave'));
}
$('mate-leave').onclick = () => { $('mate-box').close(); leaveParty(); };
$('leave-party').onclick = leaveParty;
$('family-scores').onclick = () => openScores(call, state && (seat.familyCode ? { familyCode: seat.familyCode } : { code: seat.code, token: seat.token }));
$('mate-remove').onclick = () => { $('mate-box').close(); act('remove', { id: mateId }); };

/* ---------- Inviting people ---------- */
let base = location.origin;
const local = ['localhost', '127.0.0.1'].includes(location.hostname);
let drawnFor = '';
const link = () => `${base}/j/${state.code}`;
async function drawInvite() {
  if (drawnFor === state.code) return;
  drawnFor = state.code;
  for (const el of document.querySelectorAll('.the-code')) el.textContent = state.code;
  // A QR code that says "localhost" is useless to a phone
  if (local) await call('wifi').then((d) => { if (d.url) base = d.url; }, () => {});
  if (!state) return;
  const q = qrcode(0, 'M');
  q.addData(link());
  q.make();
  for (const el of document.querySelectorAll('.qr')) el.innerHTML = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true, title: 'Party ka QR code' });
  $('address').textContent = link().replace(/^https?:\/\//, '');
}
const invite = () => { $('share').textContent = 'Link bhejo'; $('invite-box').showModal(); };
$('invite').onclick = $('inside-code').onclick = invite;
$('share').onclick = async () => {
  try {
    if (navigator.share) await navigator.share({ title: 'Bakaitpur', text: 'Party mein aao!', url: link() });
    else { await navigator.clipboard.writeText(link()); $('share').textContent = 'Copy ho gaya!'; }
  } catch (err) {
    if (err.name !== 'AbortError') $('share').textContent = 'Upar wala link likh kar bhejo';
  }
};

/* ---------- Walking in and out of a tent ---------- */
const inside = $('inside');
let screen = {};
let leaving;

const doorway = (id) => {
  const box = tents.get(id).stall.getBoundingClientRect();
  return { x: box.left + box.width / 2, y: box.top + box.height * 0.6 };
};
// While a game is on, taps and the keyboard can't reach what is behind the tent.
const fairground = (off) => { for (const el of document.querySelectorAll('main, footer')) el.inert = off; };
function walkIn(id, animate) {
  clearTimeout(leaving);
  inside.getAnimations().forEach((a) => a.cancel());
  inside.dataset.game = id;
  for (const box of document.querySelectorAll('dialog[open]')) box.close();
  if (animate && !calm) {
    scrollTo({ top: 0, behavior: 'instant' });
    const { x, y } = doorway(id);
    play('boing');
    inside.animate([{ clipPath: `circle(0 at ${x}px ${y}px)` }, { clipPath: `circle(8% at ${x}px ${y}px)`, offset: 0.35 }, { clipPath: `circle(150% at ${x}px ${y}px)` }], { duration: 950, easing: 'ease-in' });
    document.querySelector('.carousel').animate([{ transform: 'none' }, { transform: 'scale(2.2)' }], { duration: 950, easing: 'ease-in' });
  }
  inside.hidden = false;
  document.body.classList.add('playing');
  fairground(true);
}
function walkOut() {
  document.body.classList.remove('playing');
  fairground(false);
  $('rules-box').close();
  $('sure-box').close();
  screen = {};
  song.stop();
  const done = () => { inside.hidden = true; $('stage').replaceChildren(); inside.getAnimations().forEach((a) => a.cancel()); };
  if (calm) return done();
  scrollTo({ top: 0, behavior: 'instant' });
  const { x, y } = doorway(inside.dataset.game);
  inside.animate([{ clipPath: `circle(150% at ${x}px ${y}px)` }, { clipPath: `circle(0 at ${x}px ${y}px)` }], { duration: 550, easing: 'ease-out', fill: 'forwards' });
  leaving = setTimeout(done, 530); // a timer, because animations pause on a locked phone
}

// Every time a party enters a tent, the rules wait until the host starts.
// After that they live behind the Rules button.
const ruleText = (game) => [h('p', {}, game.about), h('ol', {}, ...game.steps.map((s) => h('li', {}, s))), h('p', { className: 'hint' }, game.status)];
function rules() {
  const ready = h('button', { type: 'button', className: 'btn big', onclick: () => { play('tap'); act('ready'); } }, 'Main ready hoon');
  const count = counter('ready');
  let now;
  const begin = hostButton('Game shuru karo', () => act('begin'), () => now.late.length && {
    title: 'Sab ready nahi hain!', text: `${names(now.late)} abhi rules padh rahe hain. Phir bhi shuru karein?`, no: 'Ruko, padhne do', yes: 'Haan, shuru karo',
  });
  const wait = h('p', { className: 'hint' });
  const game = gameById(state.playing);
  return {
    el: h('section', { className: 'card rules' }, count.el, h('h2', {}, game.title), ...ruleText(game), wait, ready, begin),
    update(s) {
      const host = s.me === s.host;
      const done = s.game.done.includes(s.me);
      now = progress(s, [...s.game.done, s.host]);
      count.show(now);
      ready.hidden = host || done;
      begin.hidden = !host;
      begin.classList.toggle('quiet', now.late.length > 0);
      wait.textContent = host ? '' : done ? `${hostName()} game shuru karenge.` : 'Rules padh liye? Toh ready dabao.';
    },
  };
}
// The Bahar sign. The host takes everyone out; anyone else leaves alone.
$('exit').onclick = () => {
  const host = state.me === state.host;
  if (host && ['final', 'result'].includes(state.game.phase)) return act('lobby'); // nothing left to interrupt
  sure({
    title: host ? 'Game rok dein?' : 'Party se bahar jana hai?',
    text: host ? 'Sab log saath mein bahar aa jayenge. Ye game yahin cancel ho jayega.' : 'Sirf aap bahar jayenge. Baaki log khelte rahenge.',
    no: 'Khelte raho', yes: host ? 'Sab bahar chalo' : 'Haan, bahar jana hai',
  }, () => act(host ? 'lobby' : 'leave'));
};
// Shows where the rules went: the card shrinks into the button.
function tuckAway(card) {
  const from = card.getBoundingClientRect();
  const to = $('rules-again').getBoundingClientRect();
  const ghost = h('div', { className: 'card rules ghost', ariaHidden: 'true', inert: true });
  ghost.append(...card.cloneNode(true).childNodes);
  Object.assign(ghost.style, { left: from.left + 'px', top: from.top + 'px', width: from.width + 'px', height: from.height + 'px' });
  inside.append(ghost);
  ghost.animate([{ transform: 'none' }, { transform: `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width}, ${to.height / from.height})`, opacity: 0.3 }], { duration: 600, easing: 'cubic-bezier(.5, 0, .7, 1)', fill: 'forwards' });
  setTimeout(() => ghost.remove(), 600);
}
$('rules-again').onclick = () => {
  const game = gameById(state.playing);
  $('rules-title').textContent = game.title;
  $('rules-text').replaceChildren(...ruleText(game));
  $('rules-box').showModal();
};

function drawInside() {
  const id = state.playing;
  const { game } = state;
  const reading = game.phase === 'rules';
  const key = `${id}.${game.step}`;
  $('rules-again').hidden = reading;
  const moved = screen.key !== key;
  if (moved) {
    if (screen.key === `${id}.rules` && !calm) tuckAway(screen.el);
    screen = { key, ...(reading ? rules() : SCREENS[id].screens[game.phase]({ act, notice, state })) };
    $('stage').replaceChildren(screen.el);
    inside.scrollTo(0, 0);
  }
  screen.update?.(state);
  recheck(moved);

  // Who are we waiting for? Those who are done stand up.
  const done = game.done ?? game.voted;
  $('waiting').hidden = !done;
  if (done) {
    $('waiting').replaceChildren(...state.players.map((p) => h('li', { className: (done.includes(p.id) ? 'done' : '') + (p.online ? '' : ' away') },
      face(p.face, p.crown), h('span', {}, p.name), h('span', { className: 'unseen' }, done.includes(p.id) ? ' ready' : ' soch rahe hain'))));
  }
  if (!reading || !$('decor').firstChild) SCREENS[id].decorate?.($('decor'), state);
}

/* ---------- Draw whatever is happening now ---------- */
let was = null; // the game we were in, or false in the lobby, or null at first
function draw() {
  wearCrown();
  drawLobby();
  const now = state?.game ? state.playing : false;
  if (now && now !== was) { $('decor').replaceChildren(); walkIn(now, was === false); }
  if (now) drawInside();
  if (!now && was) walkOut();
  was = now;
}

/* ---------- Begin ---------- */
// Browsers can keep a page alive after you leave it, so hang up properly,
// and connect again if you come back with the Back button.
addEventListener('pagehide', () => live?.close());
addEventListener('pageshow', (e) => { if (e.persisted && seat) listen(); });
new ResizeObserver(showArrows).observe(row);
{
  const code = (location.pathname.match(/^\/j\/([a-z]{4})$/i)?.[1] ?? load('party', '')).toUpperCase();
  const old = code && load('seat.' + code, null);
  if (old) { seat = old; history.replaceState(null, '', '/j/' + code); listen(); }
  else { was = false; if (code) joinParty(code); }
}
