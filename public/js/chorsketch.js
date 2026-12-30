// CHOR KA SKETCH. The screens for each step.
import * as art from './art.js';
import { h } from './store.js';
import { face } from './characters.js';
import { play } from './sound.js';
import { shower } from './win.js';
import { paintChor } from './chor.js';
import { pad, sketch } from './pad.js';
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
      el.classList.toggle('hurry-up', seconds <= 10 && whole > 20000);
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
        : game.plays ? 'Unhone chor ko dekha hai. Woh bolenge, aap draw karoge.' : 'Ye case chal raha hai. Aap agle case se khelenge!'),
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
      h('h2', {}, 'Shhh!'), h('p', { className: 'verdict' }, `${game.gawah.name} chor ko dekh rahe hain. Pencil ready rakho!`), clock(game.ms, 10000)) };
  }
  const picture = chorPicture(game.chor, 'chor large');
  play('whistle');
  return { el: h('section', { className: 'card' }, clock(game.ms, 10000, () => picture.replaceChildren(h('p', { className: 'drum' }, 'Chor bhaag gaya!'))), picture) };
}

/* ---------- 3. One talks, the others draw ---------- */
const DETAILS = ['Chehra', 'Baal ya topi', 'Eyebrows', 'Aankhein', 'Chashma', 'Naak', 'Mooch', 'Munh', 'Kaan', 'Gaal', 'Gala', 'Kapde', 'Haath', 'Kandha'];
const written = (text) => (text ? h('p', { className: 'secret-note' }, text) : null); // dummies only
function draw({ act, notice, state }) {
  const { game } = state;
  const count = counter('sketch');
  const show = (s) => count.show(progress(s, s.game.done, s.game.artists));
  if (!game.plays || game.gawah.id === state.me) {
    const me = game.plays;
    return {
      el: h('section', { className: 'card' }, count.el, h('h2', {}, me ? 'Ab bolo, bolo, bolo!' : 'Sketch ban rahe hain'), clock(game.ms, 60000),
        h('p', {}, me ? 'Zor se batao, chor kaisa tha. Kuch bhi miss mat karna!' : 'Aap agle case se khelenge!'),
        me && h('ul', { className: 'details' }, ...DETAILS.map((d) => h('li', {}, d)))),
      update: show,
    };
  }
  let timer;
  let sent = false;
  const give = (done) => { clearTimeout(timer); if (!sent) act('sketch', { lines: page.lines(), round: game.round, done }); if (done) sent = true; };
  const page = pad(game.mine, () => { clearTimeout(timer); timer = setTimeout(give, 700, false); }, () => notice('Sketch full ho gaya! Thoda undo karo.'));
  const finish = () => {
    if (sent) return;
    page.lock();
    give(true);
    button.disabled = true;
    button.textContent = 'Police ko de diya';
  };
  const button = h('button', { type: 'button', className: 'btn big', onclick: () => { play('tap'); finish(); } }, 'Ho gaya');
  if (game.done.includes(state.me)) { page.lock(); sent = true; button.disabled = true; button.textContent = 'Police ko de diya'; }
  const note = h('div', {});
  return {
    el: h('section', { className: 'card drawing' }, count.el, h('h2', {}, 'Suno aur banao!'), clock(game.ms, 60000, finish), note, page.el, button),
    update(s) { show(s); if (s.game.say && !note.firstChild) note.append(written(s.game.say)); },
  };
}

/* ---------- 4. The line-up ---------- */
function lineup({ act, state }) {
  const { game } = state;
  const count = counter('vote');
  let now;
  const next = nextButton('Asli chor dikhao', act, game.step, () => now.late.length && {
    title: 'Sabne chor nahi chuna!', text: `${names(now.late)} ka vote baaki hai. Aage badhe toh ye vote gaya.`, no: 'Ruko, chunne do', yes: 'Haan, dikhao',
  });
  const buttons = (game.suspects ?? []).map((chor, n) => h('button', {
    type: 'button', className: 'choice suspect', disabled: !game.plays, ariaLabel: `Chor number ${n + 1}`,
    onclick: () => { play('tap'); act('accuse', { n, round: game.round }); },
  }, chorPicture(chor), h('b', {}, String(n + 1))));
  return {
    el: h('section', { className: 'card' }, count.el, caseNumber(game), h('h2', {}, game.suspects ? 'Kaun hai chor?' : 'Ab chup!'),
      h('p', {}, !game.suspects ? 'Baaki log chor dhoondh rahe hain. Bolna mana hai, ishaara bhi!'
        : game.plays ? 'Chhe hamshakal hain. Dhyan se dekho, farak chhote hain!' : 'Aap agle case se khelenge!'),
      game.suspects && game.mine.length > 0 && h('div', { className: 'my-sketch' }, sketch(game.mine), h('span', {}, 'Aapka sketch')),
      game.suspects && written(game.say),
      h('div', { className: 'suspects', role: 'group', ariaLabel: 'Kaun hai chor?' }, ...buttons), next),
    update(s) {
      buttons.forEach((b, n) => { b.ariaPressed = String(s.game.pick === n); });
      now = progress(s, s.game.voted, s.game.artists);
      count.show(now);
      next.hidden = !isHost(s);
      next.disabled = !s.game.voted.length;
      next.classList.toggle('quiet', now.late.length > 0);
    },
  };
}

/* ---------- 5. The real thief, and the funniest sketch ---------- */
function wall({ act, state }) {
  const { game } = state;
  const drew = game.plays && game.gawah.id !== state.me;
  const caught = game.right.includes(state.me);
  play(drew && caught ? 'fanfare' : 'thud');
  const count = counter('vote');
  let now;
  const next = nextButton('Points dikhao', act, game.step, () => now.late.length && {
    title: 'Sabne vote nahi kiya!', text: `${names(now.late)} ka vote baaki hai. Aage badhe toh ye vote gaya.`, no: 'Ruko, vote aane do', yes: 'Haan, aage badho',
  });
  const buttons = game.wall.map((s, n) => h('button', {
    type: 'button', className: 'choice', disabled: s.mine || !game.plays, ariaLabel: s.mine ? 'Aapka sketch' : `Sketch ${n + 1}`,
    onclick: () => { play('tap'); act('laugh', { n, round: game.round }); },
  }, sketch(s.lines), s.mine && h('small', {}, 'Aapka')));
  return {
    el: h('section', { className: 'card' }, count.el, caseNumber(game), h('h2', { className: 'unmask' }, 'Ye raha asli chor!'),
      h('div', { className: 'mugshot' }, chorPicture(game.chor), h('div', {}, drew && h('p', { className: 'verdict' }, caught ? 'Aapne pakad liya!' : 'Aapse bach gaya!'),
        h('p', {}, 'Asli pehchan:'), h('ul', {}, ...game.clues.map((c) => h('li', {}, c))))),
      h('h3', {}, 'Sabse funny sketch kaunsa?'),
      h('div', { className: 'gallery', role: 'group', ariaLabel: 'Sabse funny sketch' }, ...buttons), next),
    update(s) {
      buttons.forEach((b, n) => { b.ariaPressed = String(s.game.laugh === n); });
      now = progress(s, s.game.voted, s.game.voters.map((id) => ({ id })));
      count.show(now);
      next.hidden = !isHost(s);
      next.classList.toggle('quiet', now.late.length > 0);
    },
  };
}

/* ---------- 6. Points ---------- */
function result({ act, state }) {
  const { game } = state;
  const { right, gains, funniest, sketches, gawah, order, round } = game;
  const broken = game.end === 'broken';
  const next = nextButton('Agla case', act, game.step);
  const back = h('button', { className: 'btn quiet big', type: 'button', onclick: () => act('lobby') }, 'Bahar chalo');
  const wait = h('p', { className: 'hint' }, 'Host agla case denge.');
  play(broken ? 'pop' : right.length ? 'fanfare' : 'whistle');
  if (gains[state.me]) shower(gains[state.me] >= 200 ? 60 : 30);
  const nameOf = (id) => order.find((o) => o.id === id)?.name ?? '';
  const [title, line] = broken ? ['Ye case band ho gaya', 'Koi beech mein chala gaya. Kisi ko point nahi mile.']
    : !right.length ? [['Chor bhaag gaya!', 'Chor mithai bhi le gaya!', 'Police dekhti reh gayi!'][(round - 1) % 3], `Kisi ne nahi pakda. ${gawah.name}, kya dekha tha aapne?`]
      : right.length === 1 ? [`${nameOf(right[0])} ne akele pakda!`, 'Double point! Seedha CID mein bharti.']
        : right.length === game.artists.length ? ['Sabne chor pakad liya!', `${gawah.name} ki yaad-daasht ko salaam!`]
          : ['Chor pakda gaya!', `${names(right.map((id) => ({ name: nameOf(id) })))} ne pehchan liya.`];
  const why = (id) => [id === gawah.id && 'Gawah', right.includes(id) && 'Chor pakda', funniest.includes(id) && 'Sabse funny sketch', gains[id] && `+${gains[id]}`].filter(Boolean).join(', ');
  const board = [...state.players].sort((a, b) => b.total - a.total);
  return {
    el: h('section', { className: 'card' }, caseNumber(game), !broken && chorPicture(game.chor, `chor middle ${right.length ? 'busted' : 'dancing'}`),
      h('h2', { className: 'unmask' }, title), h('p', { className: 'verdict' }, line),
      h('div', { className: 'gallery' }, ...sketches.map((s) => h('figure', { className: funniest.includes(s.id) ? 'best' : '' }, sketch(s.lines),
        h('figcaption', {}, h('b', {}, nameOf(s.id)), s.laughs > 0 && ` ${s.laughs} vote`)))),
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

export const chor = { decorate, screens: { ready, look, draw, lineup, wall, result } };
