// KAUN HAI JHOOTHA? The screens for each step of the word game.
import * as art from './art.js';
import { h } from './store.js';
import { face } from './characters.js';
import { play } from './sound.js';
import { shower } from './win.js';
import { counter, isHost, names, nextButton, progress } from './pieces.js';

const same = (list, id) => list.find((o) => o.id === id);

/* ---------- The secret card ---------- */
// Looks the same for everyone, so a glance from across the room gives nothing away.
function secretCard({ word, liar, plays, topic }, onSeen) {
  if (!plays) return h('p', { className: 'secret-note' }, 'Ye round chal raha hai. Aap agle word se khelenge!');
  const small = h('small', {});
  const big = h('b', {});
  const card = h('button', { type: 'button', className: 'chit' }, small, big);
  let timer;
  const show = (open) => {
    clearTimeout(timer);
    card.classList.toggle('open', open);
    small.textContent = open ? (liar ? 'Aapko word nahi mila' : 'Secret word') : 'Koi dekh toh nahi raha?';
    big.textContent = open ? (liar ? 'Aap jhoothe hain!' : word) : 'Dabao aur dekho';
    if (open) timer = setTimeout(() => show(false), 6000); // for phones left on the table
  };
  card.onclick = () => {
    const open = !card.classList.contains('open');
    show(open);
    play('tap');
    if (open) onSeen?.();
  };
  show(false);
  return h('div', {}, h('p', { className: 'topic' }, 'Topic: ', h('b', {}, topic)), card);
}

// What the dummies wrote, because they can't say it out loud
const dummyClues = (order) => order.filter((o) => o.said).map((o) => h('li', {}, face(o.face), h('span', {}, h('b', {}, o.name), o.said)));

/* ---------- 1. Look at your card ---------- */
function peek({ act, state }) {
  let told = false;
  const count = counter('ne dekha');
  let now;
  const next = nextButton('Hints shuru karo', act, state.game.step, () => now.late.length && {
    title: 'Sabne card nahi dekha!', text: `${names(now.late)} ne abhi apna card nahi dekha. Phir bhi shuru karein?`, no: 'Ruko, dekhne do', yes: 'Haan, shuru karo',
  });
  return {
    el: h('section', { className: 'card' }, count.el, h('p', { className: 'step' }, `Word ${state.game.round}`), h('h2', {}, 'Apna secret card dekho'),
      h('p', {}, 'Sabke paas same word hai. Bas ek ke paas nahi.'),
      secretCard(state.game, () => { if (!told) { told = true; act('seen'); } }), next),
    update(s) {
      now = progress(s, s.game.done, s.game.order);
      count.show(now);
      next.hidden = !isHost(s);
      next.classList.toggle('quiet', now.late.length > 0);
    },
  };
}

/* ---------- 2. One clue each, out loud ---------- */
function clue({ act, state }) {
  const title = h('h2', { role: 'status' });
  const line = h('p', {});
  const star = h('div', { className: 'speaker' });
  const queue = h('ol', { className: 'queue' });
  const written = h('ul', { className: 'guesses' }); // dummies only
  const next = nextButton('', act, state.game.step);
  const again = h('button', { className: 'btn quiet big', type: 'button', onclick: () => act('lap', { from: state.game.step }) }, 'Ek round aur');
  let shown;
  return {
    el: h('section', { className: 'card' }, h('p', { className: 'step' }, `Hints, round ${state.game.lap}`), star, title, line, queue, written, next, again, secretCard(state.game)),
    update(s) {
      const { order, at } = s.game;
      const now = order[at];
      const mine = now?.id === s.me;
      if (shown !== now?.id) {
        shown = now?.id;
        star.replaceChildren(...(now ? [face(now.face)] : []));
        if (mine) play('ticket');
      }
      star.hidden = !now;
      title.textContent = !now ? 'Ab ladai shuru!' : mine ? 'Aapka turn!' : `${now.name} ka turn`;
      line.textContent = !now ? 'Kiska hint fishy tha? Host vote shuru karenge.'
        : mine ? 'Zor se ek chhota hint do. Itna easy nahi ki jhootha word samajh jaaye.' : 'Kaan khol ke suno. Hint fishy toh nahi?';
      queue.replaceChildren(...order.map((o, i) => h('li', { className: i < at ? 'done' : i === at ? 'now' : '' }, face(o.face), h('span', {}, o.name))));
      written.replaceChildren(...dummyClues(order));
      next.textContent = !now ? 'Vote karo' : mine ? 'Bol diya' : 'Aage badho';
      next.classList.toggle('quiet', !!now && !mine);
      next.hidden = !mine && !isHost(s);
      again.hidden = !!now || !isHost(s);
    },
  };
}

/* ---------- 3. Point at someone ---------- */
function vote({ act, state }) {
  const { round, order, plays } = state.game;
  const options = order.filter((o) => o.id !== state.me);
  const buttons = options.map((o) => h('button', { className: 'choice', type: 'button', disabled: !plays, onclick: () => { play('tap'); act('vote', { for: o.id, round }); } }, face(o.face), h('b', {}, o.name)));
  const count = counter('vote');
  let now;
  const next = nextButton('Pol kholo', act, state.game.step, () => now.late.length && {
    title: 'Sabne vote nahi kiya!', text: `${names(now.late)} ka vote baaki hai. Pol kholi toh ye vote gaya.`, no: 'Ruko, vote aane do', yes: 'Haan, pol kholo',
  });
  return {
    el: h('section', { className: 'card' }, count.el, h('p', { className: 'step' }, `Word ${round}`), h('h2', {}, 'Kaun hai jhootha?'),
      h('p', {}, plays ? 'Jis par doubt hai, us par tap karo.' : 'Vote chal raha hai. Aap agle word se khelenge!'),
      h('div', { className: 'choices', role: 'group', ariaLabel: 'Kis par doubt hai?' }, ...buttons), h('ul', { className: 'guesses' }, ...dummyClues(order)), next),
    update(s) {
      buttons.forEach((b, i) => {
        b.ariaPressed = String(options[i].id === s.game.vote);
        b.hidden = !same(s.game.order, options[i].id); // they left
      });
      now = progress(s, s.game.voted, s.game.order);
      count.show(now);
      next.hidden = !isHost(s);
      next.disabled = !s.game.voted.length;
      next.classList.toggle('quiet', now.late.length > 0);
    },
  };
}

/* ---------- 4. Caught! One last chance ---------- */
function steal({ act, state }) {
  const { who, liar, options, word, round } = state.game;
  const next = nextButton('Answer nahi aa raha', act, state.game.step);
  next.classList.add('quiet');
  play('thud');
  const body = liar
    ? [h('h2', { className: 'unmask' }, 'Pakde gaye!'), h('p', { className: 'verdict' }, 'Last chance: word pehchan liya toh 100 point.'),
      h('div', { className: 'choices words' }, ...options.map((o) => h('button', { className: 'choice', type: 'button', onclick: () => act('steal', { word: o, round }) }, h('b', {}, o))))]
    : [h('h2', { className: 'unmask' }, `${who.name} pakde gaye!`), h('p', { className: 'verdict' }, 'Par ek last chance hai. Kya word samajh aa gaya tha?'),
      word ? h('p', { className: 'secret-note' }, `Chup raho! Word hai: ${word}`) : null];
  return {
    el: h('section', { className: 'card' }, Object.assign(face(who.face), { className: 'face owner' }), ...body, next),
    update(s) { next.hidden = !isHost(s) || liar; },
  };
}

/* ---------- 5. The truth, and the points ---------- */
function result({ act, state }) {
  const { who, word, end, said, votes, gains, order, round } = state.game;
  const next = nextButton('Agla word', act, state.game.step);
  const back = h('button', { className: 'btn quiet big', type: 'button', onclick: () => act('lobby') }, 'Bahar chalo');
  const wait = h('p', { className: 'hint' }, 'Host agla word denge.');
  play({ escaped: 'whistle', stolen: 'boing', caught: 'fanfare', broken: 'pop' }[end]);
  if (gains[state.me]) shower(end === 'escaped' && who.id === state.me ? 60 : 30); // only for those who scored
  const line1 = (list) => list[(round - 1) % list.length];
  const [title, line] = {
    escaped: [`${who.name} ${line1(['bach nikle!', 'ko Oscar do!', 'ne sabko ullu banaya!', 'full chhupe rustam nikle!'])}`, 'Jhootha saamne tha, aur pakda nahi gaya.'],
    stolen: [`${who.name} ne word chura liya!`, 'Pakde gaye, phir bhi word pehchan liya.'],
    caught: [`${who.name} ${line1(['hi jhoothe the!', 'ki pol khul gayi!', 'ka game over!', 'ki acting flop!'])}`, said ? `Guess bhi galat: ${said}` : 'Aur word bhi nahi bata paye.'],
    broken: ['Ye round cancel ho gaya', 'Koi beech mein chala gaya. Kisi ko point nahi mile.'],
  }[end];
  const pointed = (id) => {
    const to = votes.find((v) => v.id === id)?.for;
    return id === who.id ? 'Jhootha' : to ? `${same(order, to)?.name ?? 'Kisi aur'} par doubt kiya` : '';
  };
  const board = [...state.players].sort((a, b) => b.total - a.total);
  return {
    el: h('section', { className: 'card' }, h('p', { className: 'step' }, `Word ${round}`), end !== 'broken' && Object.assign(face(who.face), { className: `face owner ${end === 'caught' ? 'busted' : 'dancing'}` }),
      h('h2', { className: 'unmask' }, title), h('p', { className: 'verdict' }, line),
      h('p', { className: 'answer' }, h('small', {}, 'Word tha'), h('b', {}, word)),
      h('ol', { className: 'scores' }, ...board.map((p) => h('li', { className: p.id === state.me ? 'me' : '' }, face(p.face),
        h('span', {}, h('b', {}, p.name), h('small', {}, [pointed(p.id), gains[p.id] && `+${gains[p.id]}`].filter(Boolean).join(', '))), h('span', { className: 'points' }, `${p.total}`)))),
      wait, next, back),
    update(s) { next.hidden = back.hidden = !isHost(s); wait.hidden = isHost(s); next.disabled = s.players.length < s.min; },
  };
}

// A lamp hangs from the tent roof, and swings when things get tense
function decorate(box, { game }) {
  if (!box.firstChild) box.append(h('div', { className: 'canopy', innerHTML: art.awning() }), h('div', { className: 'lamp', innerHTML: art.lamp() }));
  box.dataset.mood = game.phase;
}

export const jhootha = { decorate, screens: { peek, clue, vote, steal, result } };
