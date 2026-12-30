// The family scoreboard: points and titles from every game night so far.
import { $, notice } from './ui.js';
import { h } from './store.js';
import { play } from './sound.js';
import { GAMES } from './games.js';
import { face } from './characters.js';
import { sure } from './pieces.js';
import { clean, forget, known, pretty, remember } from './family.js';

// What each counted fact is called. A new game only has to add its own here.
const TITLES = {
  liar: (n) => `${n} baar jhootha bane`,
  escaped: (n) => `${n} baar jhooth bolkar bach gaye`,
  spotted: (n) => `${n} baar jhootha pakda`,
  right: (n) => `${n} gaane sahi pehchane`,
  caught: (n) => `${n} chor pakde`,
  alone: (n) => `${n} chor akele pakde`,
  helped: (n) => `Gawah bankar ${n} baar chor pakadwaya`,
  fastest: (n) => `${n} baar sabse tez pakda`,
  fooled: (n) => `${n} baar sabko ullu banaya`,
};
const day = (time) => new Date(time).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

let call;
let showing = ''; // the family code on the screen, or empty for a guest in a party

// party: which family to show during its party. The host's device has the code,
// everyone else only has a seat.
export function openScores(ask, party) {
  play('tap');
  call = ask;
  blank('Family scoreboard');
  $('scores-families').replaceChildren();
  $('scores-families').hidden = $('scores-form').hidden = true;
  $('scores-box').showModal();
  if (party) return show(party);
  const list = known();
  if (list.length) return show({ familyCode: list[0].code });
  $('scores-form').hidden = false;
  $('scores-note').textContent = 'Family ki party mein jo bhi khelte hain, uska score yahan jama hota hai.';
}
function blank(title) {
  $('scores-title').textContent = title;
  $('scores-note').textContent = '';
  $('scores-list').replaceChildren();
  $('scores-recent').hidden = $('scores-secret').hidden = $('scores-delete').hidden = true;
}
// Switch between families, or type the code of another one
function drawChoices() {
  const list = known();
  $('scores-families').hidden = !list.length;
  const chip = (text, on, onclick) => {
    const el = h('button', { type: 'button', className: 'chip', onclick }, h('span', {}, text));
    el.setAttribute('aria-pressed', on);
    return el;
  };
  $('scores-families').replaceChildren(
    ...list.map((f) => chip(f.name, f.code === showing, () => { $('scores-form').hidden = true; show({ familyCode: f.code }); })),
    chip('Doosri family', !$('scores-form').hidden, () => { showing = ''; blank('Family scoreboard'); $('scores-form').hidden = false; $('scores-code').value = ''; drawChoices(); $('scores-code').focus(); }),
  );
}
$('scores-form').onsubmit = (e) => { e.preventDefault(); show({ familyCode: clean($('scores-code').value) || '-' }); };

async function show(who) {
  showing = who.familyCode ?? '';
  let board;
  try {
    board = await call('scoreboard', who);
  } catch (err) {
    if (showing !== (who.familyCode ?? '')) return;
    blank('Family scoreboard');
    if (err.status === 404) forget(showing); // deleted, or mistyped
    if (who.familyCode) { $('scores-form').hidden = false; drawChoices(); }
    $('scores-note').textContent = err.message;
    return;
  }
  if (showing !== (who.familyCode ?? '')) return; // another family was tapped meanwhile
  blank(board.name);
  if (showing) {
    if (!known().some((f) => f.code === showing)) remember({ name: board.name, code: showing });
    $('scores-form').hidden = true;
    drawChoices();
    $('scores-secret').hidden = $('scores-delete').hidden = false;
    $('scores-secret').querySelector('b').textContent = pretty(showing);
  }
  $('scores-note').textContent = board.people.length ? `${board.days} din saath khele` : 'Abhi tak koi game poora nahi hua. Pehla game khelo!';
  $('scores-list').replaceChildren(...board.people.map((p) => h('li', {},
    face(p.face),
    h('span', {}, h('b', {}, p.name), h('small', {}, `${p.games} game, ${p.wins} jeet`), ...p.titles.filter((t) => TITLES[t.fact]).map((t) => h('em', {}, TITLES[t.fact](t.n)))),
    h('strong', {}, String(p.points)))));
  $('scores-recent').hidden = !board.recent.length;
  $('scores-recent').querySelector('ul').replaceChildren(...board.recent.map((g) => h('li', {},
    h('b', {}, day(g.played)), ` ${GAMES.find((x) => x.id === g.game)?.title ?? g.game} `, h('span', {}, g.winners.length ? `${g.winners.join(', ')} jeete` : 'koi nahi jeeta'))));
}

$('scores-copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(pretty(showing));
    $('scores-copy').textContent = 'Copy ho gaya!';
  } catch {
    $('scores-copy').textContent = 'Likh lo!'; // phones only allow copying on https
  }
  setTimeout(() => { $('scores-copy').textContent = 'Copy karo'; }, 2000);
};
$('scores-delete').onclick = () => {
  const code = showing;
  const name = $('scores-title').textContent;
  sure({
    title: `${name} delete karein?`,
    text: 'Sabke naam, score aur purane games hamesha ke liye delete ho jayenge. Ye wapas nahi aayenge.',
    no: 'Nahi, rehne do', yes: 'Haan, sab delete karo',
  }, async () => {
    try {
      await call('delete-family', { familyCode: code });
      forget(code);
      $('scores-box').close();
      notice(`${name} ke score delete ho gaye.`);
    } catch (err) {
      notice(err.message);
    }
  });
};
