// CHOR KA SKETCH. The screens for each step.
import * as art from './art.js';
import { h } from './store.js';
import { face } from './characters.js';
import { play } from './sound.js';
import { shower } from './win.js';
import { paintChor } from './chor.js';
import { counter, isHost, names, nextButton, progress } from './pieces.js';

const chorPicture = (chor, className = 'chor') => h('div', { className, innerHTML: paintChor(chor) });
const caseNumber = (game) => h('p', { className: 'step' }, `Case ${game.round}`);
const big = (id) => Object.assign(face(id), { className: 'face owner' });

// A strip that runs out. It stops by itself when the screen changes.
function clock(ms, whole, atEnd) {
  const number = h('b', {});
  const strip = h('i', {});
  const el = h('div', { className: 'clock', role: 'timer' }, h('span', {}, strip), number);
  const end = performance.now() + ms;
  let last;
  const tick = () => {
    const left = Math.max(0, end - performance.now());
    const seconds = Math.ceil(left / 1000);
    strip.style.transform = `scaleX(${left / whole})`;
    if (seconds !== last) {
      if (last && seconds <= 5) play('tap');
      last = seconds;
      number.textContent = seconds;
      el.classList.toggle('hurry-up', seconds <= 5 && whole > 10000);
    }
    if (left) return;
    clearInterval(timer);
    atEnd?.();
  };
  const timer = setInterval(() => { if (el.isConnected || performance.now() < end - ms + 500) tick(); else clearInterval(timer); }, 100);
  tick();
  return el;
}

/* ---------- 1. Who is the gawah? ---------- */
function ready({ act, state }) {
  const { game } = state;
  const me = game.gawah.id === state.me;
  const swap = h('button', { type: 'button', className: 'btn quiet big', onclick: () => act('swap', { from: game.step, gawah: game.gawah.id }) }, 'Gawah badlo');
  if (me) play('ticket');
  return {
    el: h('section', { className: 'card' }, caseNumber(game), big(game.gawah.face),
      h('h2', { className: 'unmask' }, me ? 'Aap gawah hain!' : `${game.gawah.name} gawah hain!`),
      h('p', { className: 'verdict' }, me ? `Chor sirf 10 second dikhega. ${game.details} details hain, jitna ho sake yaad rakho!`
        : game.plays ? 'Sirf inhone chor ko dekha hai. Kaan khol ke suno!' : 'Ye case chal raha hai. Aap agle case se khelenge!'),
      me && h('p', { className: 'secret-note' }, 'Phone chhupa ke dekho. Koi aur chor ko na dekhe!'),
      me && h('button', { type: 'button', className: 'btn big', onclick: () => act('look') }, 'Chor dikhao'), swap),
    update(s) { swap.hidden = !isHost(s) || me; },
  };
}

/* ---------- 2. Ten seconds ---------- */
function look({ state }) {
  const { game } = state;
  if (!game.chor) {
    return { el: h('section', { className: 'card' }, caseNumber(game), Object.assign(face(game.gawah.face), { className: 'face owner spying' }),
      h('h2', {}, 'Shhh!'), h('p', { className: 'verdict' }, `${game.gawah.name} chor ko dekh rahe hain. Kaan ready rakho!`), clock(game.ms, 10000)) };
  }
  const picture = chorPicture(game.chor, 'chor large');
  play('whistle');
  return { el: h('section', { className: 'card' }, clock(game.ms, 10000, () => picture.replaceChildren(h('p', { className: 'drum' }, 'Chor bhaag gaya!'))), picture) };
}

/* ---------- 3. The gawah talks, the others listen ---------- */
const DETAILS = ['Chehra', 'Baal ya topi', 'Eyebrows', 'Aankhein', 'Chashma', 'Naak', 'Mooch', 'Munh', 'Kaan', 'Gaal', 'Gala', 'Kapde', 'Haath', 'Kandha'];
const written = (text) => h('p', { className: 'secret-note' }, text); // dummies only
function tell({ act, state }) {
  const { game } = state;
  const me = game.gawah.id === state.me;
  const note = h('div', {});
  return {
    el: h('section', { className: 'card' }, h('h2', {}, me ? 'Ab bolo, bolo, bolo!' : `${game.gawah.name} ko suno!`), clock(game.ms, 30000),
      h('p', {}, me ? 'Zor se batao, chor kaisa tha. Kuch bhi miss mat karna!' : !game.plays ? 'Aap agle case se khelenge!' : 'Sab yaad rakho, sawaal bhi poochho. Iske baad police chhe sketch dikhayegi!'),
      !me && Object.assign(face(game.gawah.face), { className: 'face owner talking' }), note,
      h('ul', { className: 'details' }, ...DETAILS.map((d) => h('li', {}, d))),
      me && h('button', { type: 'button', className: 'btn big', onclick: () => act('told', { round: game.round }) }, 'Bas, itna hi yaad hai')),
    update(s) { if (s.game.say && !note.firstChild) note.append(written(s.game.say)); },
  };
}

/* ---------- 4. The line-up: one chance each ---------- */
function lineup({ act, state }) {
  const { game } = state;
  const count = counter('ne chuna');
  const line = h('p', { role: 'status' });
  const buttons = (game.suspects ?? []).map((chor, n) => h('button', {
    type: 'button', className: 'choice suspect', ariaLabel: `Chor number ${n + 1}`,
    onclick: () => { play('thud'); act('accuse', { n, round: game.round }); },
  }, chorPicture(chor)));
  play('whistle');
  return {
    el: h('section', { className: 'card lineup' }, count.el, h('h2', {}, game.suspects ? 'Pakdo!' : 'Ab chup!'), clock(game.ms, 25000), line,
      h('div', { className: 'suspects', role: 'group', ariaLabel: 'Kaun hai chor?' }, ...buttons), game.suspects && game.say && written(game.say)),
    update(s) {
      const { pick } = s.game;
      buttons.forEach((b, n) => { b.ariaPressed = String(pick === n); b.disabled = !game.plays || pick !== null; });
      line.textContent = !game.suspects ? 'Baaki log chor dhoondh rahe hain. Bolna mana hai, ishaara bhi!'
        : !game.plays ? 'Aap agle case se khelenge!' : pick === null ? 'Sirf ek chance hai. Jaldi!' : 'Hathkadi lag gayi!';
      count.show(progress(s, s.game.voted, s.game.catchers));
    },
  };
}

/* ---------- 5. The real thief, and the points ---------- */
function result({ act, state }) {
  const { game } = state;
  const { right, gains, fastest, chose, gawah, order, round, pick } = game;
  const broken = game.end === 'broken';
  const caught = right.includes(state.me);
  const next = nextButton('Agla case', act, game.step);
  const back = h('button', { className: 'btn quiet big', type: 'button', onclick: () => act('lobby') }, 'Bahar chalo');
  const wait = h('p', { className: 'hint' }, 'Host agla case denge.');
  play(broken ? 'pop' : right.length ? 'fanfare' : 'boing');
  if (gains[state.me]) shower(gains[state.me] >= 200 ? 60 : 30);
  const nameOf = (id) => order.find((o) => o.id === id)?.name ?? '';
  const [title, line] = broken ? ['Ye case band ho gaya', 'Koi beech mein chala gaya. Kisi ko point nahi mile.']
    : !right.length ? [['Chor bhaag gaya!', 'Chor mithai bhi le gaya!', 'Police dekhti reh gayi!'][(round - 1) % 3], `Kisi ne nahi pakda. ${gawah.name}, kya dekha tha aapne?`]
      : right.length === 1 && chose.length > 1 ? [`${nameOf(right[0])} ne akele pakda!`, 'Double point! Seedha CID mein bharti.']
        : right.length === game.catchers.length ? ['Sabne chor pakad liya!', `${gawah.name} ki yaad-daasht ko salaam!`]
          : ['Chor pakda gaya!', `${names(right.map((id) => ({ name: nameOf(id) })))} ne pehchan liya.`];
  const why = (id) => [id === gawah.id ? 'Gawah' : right.includes(id) ? 'Chor pakda' : chose.includes(id) ? 'Masoom ko pakad liya' : order.some((o) => o.id === id) && !broken && 'Time nikal gaya',
    id === fastest && 'Sabse tez', gains[id] && `+${gains[id]}`].filter(Boolean).join(', ');
  const board = [...state.players].sort((a, b) => b.total - a.total);
  return {
    el: h('section', { className: 'card' }, caseNumber(game), h('h2', { className: 'unmask' }, title), h('p', { className: 'verdict' }, line),
      !broken && h('div', { className: 'mugshot' },
        h('figure', {}, chorPicture(game.chor, `chor ${right.length ? 'busted' : 'dancing'}`), h('figcaption', {}, 'Asli chor')),
        pick && !caught && h('figure', { className: 'innocent' }, chorPicture(pick), h('figcaption', {}, 'Aapne inhe pakda')),
        h('div', {}, h('p', {}, 'Asli pehchan:'), h('ul', {}, ...game.clues.map((c) => h('li', {}, c))))),
      h('ol', { className: 'scores' }, ...board.map((p) => h('li', { className: p.id === state.me ? 'me' : '' }, face(p.face),
        h('span', {}, h('b', {}, p.name), h('small', {}, why(p.id))), h('span', { className: 'points' }, `${p.total}`)))),
      wait, next, back),
    update(s) { next.hidden = back.hidden = !isHost(s); wait.hidden = isHost(s); next.disabled = s.players.length < s.min; },
  };
}

// The wall where suspects stand to be measured, under one bare lamp
function decorate(box, { game }) {
  if (!box.firstChild) box.append(h('div', { className: 'lamp', innerHTML: art.lamp() }));
  box.dataset.mood = game.phase;
}

export const chor = { decorate, screens: { ready, look, tell, lineup, result } };
