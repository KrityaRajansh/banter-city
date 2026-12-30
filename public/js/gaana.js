// KISKA GAANA? The screens for each step of the song game.
import * as art from './art.js';
import { h } from './store.js';
import { face } from './characters.js';
import { play } from './sound.js';
import { podium, winLine } from './win.js';
import { counter, isHost, names, nextButton, progress } from './pieces.js';

/* ---------- One player for the whole page ---------- */
const audio = new Audio();
audio.preload = 'auto';
let playing = '';
const listeners = new Set();
for (const type of ['play', 'pause', 'ended', 'error']) audio.addEventListener(type, () => listeners.forEach((fn) => fn()));

// Phones only allow music after a tap, so the first tap anywhere unlocks the player.
const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
addEventListener('pointerup', () => {
  if (audio.src) return;
  audio.src = SILENCE;
  audio.play().catch(() => {});
}, { once: true });

function begin(track) {
  if (playing !== track.preview) { playing = track.preview; audio.src = track.preview; }
  return audio.play().catch(() => {}); // if blocked, the button stays on "Bajao"
}
function stop() { audio.pause(); playing = ''; }

/* ---------- Pieces ---------- */
const cover = (track) => h('img', { src: track.art, alt: '', width: 72, height: 72 });
const label = (track) => h('span', { className: 'track' }, h('b', {}, track.title), h('small', {}, track.artist));

function record(track, dj) {
  const disc = h('div', { className: 'disc', innerHTML: art.record() });
  const button = h('button', { className: 'btn', type: 'button' });
  const sync = () => {
    const on = !audio.paused && playing === track.preview;
    disc.classList.toggle('on', on);
    button.textContent = on ? 'Roko' : dj ? 'Bajao' : 'Mere phone par bajao';
    button.classList.toggle('quiet', !dj);
  };
  button.onclick = () => { if (!audio.paused && playing === track.preview) audio.pause(); else begin(track); };
  listeners.clear();
  listeners.add(sync);
  if (dj) begin(track); else stop();
  sync();
  return h('div', { className: 'player' }, disc, label(track), button,
    h('small', { className: 'credit' }, h('a', { href: track.link, target: '_blank', rel: 'noopener' }, 'Preview: Apple Music')));
}

// Your own pick stays covered, so people beside you see the same screen as everyone's.
function hiddenSong(track) {
  const text = h('strong', {}, 'Gaana chun liya!');
  const song = h('span', { className: 'peeked', hidden: true }, cover(track), label(track));
  const button = h('button', { className: 'btn quiet', type: 'button' });
  let timer;
  const show = (open) => {
    clearTimeout(timer);
    song.hidden = !open;
    text.hidden = open;
    button.textContent = open ? 'Chhupao' : 'Dekho';
    if (open) timer = setTimeout(() => show(false), 4000);
  };
  button.onclick = () => show(song.hidden);
  show(false);
  return [text, song, button];
}

/* ---------- 1. Everyone picks a song ---------- */
// Results come by themselves, shortly after the typing stops.
// Each browser asks Apple directly, because Apple's limit counts per connection.
// If that fails, our server tries.
async function findSongs(term, signal) {
  try {
    const res = await fetch('https://itunes.apple.com/search?' + new URLSearchParams({ term: term.toLowerCase(), country: 'IN', media: 'music', entity: 'song', limit: '12' }), { signal });
    if (!res.ok) throw new Error(res.status);
    return (await res.json()).results.filter((r) => r.previewUrl && r.trackId).slice(0, 8)
      .map((r) => ({ id: String(r.trackId), title: r.trackName, artist: r.artistName, art: r.artworkUrl100 }));
  } catch (err) {
    if (signal.aborted) throw err;
    const res = await fetch('/api/songs?q=' + encodeURIComponent(term), { signal });
    const found = await res.json();
    if (!res.ok) throw new Error(found.error);
    return found;
  }
}

function searchBox(item) {
  const box = h('input', { id: 'song', type: 'search', maxLength: 80, autocomplete: 'off', enterKeyHint: 'search', placeholder: 'Gaana ya singer likho' });
  const results = h('ul', { className: 'songs', ariaLive: 'polite' });
  const hint = (text) => results.replaceChildren(h('li', { className: 'hint' }, text));
  let timer, asked = '', line;
  const clear = () => { clearTimeout(timer); line?.abort(); asked = ''; results.classList.remove('stale'); results.replaceChildren(); };
  async function look(tries = 0) {
    clearTimeout(timer);
    const text = box.value.trim();
    if (text.length < 3) return clear();
    if (text === asked && !tries) return;
    asked = text;
    line?.abort(); // only the latest search matters
    const mine = line = new AbortController();
    if (results.querySelector('img')) results.classList.add('stale'); else hint('Dhoondh rahe hain...');
    try {
      const found = await findSongs(text, mine.signal);
      if (mine.signal.aborted) return;
      results.classList.remove('stale');
      if (found.length) results.replaceChildren(...found.map(item)); else hint('Kuch nahi mila. Spelling badal kar dekho.');
    } catch (err) {
      if (mine.signal.aborted) return;
      results.classList.remove('stale');
      if (tries < 4) { hint('Thoda rush hai, dhoondh rahe hain...'); timer = setTimeout(() => look(tries + 1), 2500); return; }
      asked = '';
      hint(err instanceof TypeError ? 'Internet ne dhokha diya. Phir se likho.' : err.message);
    }
  }
  box.oninput = () => { clearTimeout(timer); timer = setTimeout(look, 300); };
  const form = h('form', { className: 'search', onsubmit: (e) => { e.preventDefault(); box.blur(); look(); } }, h('label', { htmlFor: 'song' }, 'Apna gaana dhoondho'), box);
  return { form, results, clear: () => { clear(); box.value = ''; } };
}

function pick({ act, state }) {
  const mine = h('div', { className: 'mine', hidden: true });
  let picked, now;
  const count = counter('gaane');
  const need = h('p', { className: 'hint' });
  const next = nextButton('Gaane bajao', act, state.game.step, () => {
    const { late } = now;
    return late.length && { title: 'Sabke gaane nahi aaye!', text: `${names(late)} ne abhi gaana nahi chuna. Unke bina shuru karein?`, no: 'Ruko, aane do', yes: 'Haan, shuru karo' };
  });
  // No sound here on purpose: one wrong tap would tell the whole room your song.
  const search = searchBox((track) => h('li', {}, cover(track), label(track), h('button', {
    className: 'btn', type: 'button', ariaLabel: `${track.title} chuno`,
    onclick: async () => { if (await act('pick', { song: track.id })) { play('ticket'); search.clear(); } },
  }, 'Chuno')));
  stop();
  listeners.clear();

  return {
    el: h('section', { className: 'card' }, count.el, h('h2', {}, 'Apna gaana chuno'),
      h('p', {}, 'Shhh! Kisi ko batana mat, screen bhi chhupa ke rakho.'), mine, search.form, search.results, need, next),
    update(s) {
      const { mine: track, done, min } = s.game;
      if (track?.id !== picked) { picked = track?.id; mine.replaceChildren(...(track ? hiddenSong(track) : [])); mine.hidden = !track; }
      now = progress(s, done);
      count.show(now);
      next.hidden = !isHost(s);
      next.disabled = done.length < min;
      need.textContent = next.hidden || !next.disabled ? '' : `Kam se kam ${min} gaane chahiye.`;
      next.classList.toggle('quiet', now.late.length > 0);
    },
  };
}

/* ---------- 2. Hear it, and guess ---------- */
function guess({ act, state }) {
  const { song: track, options, at, count: songs } = state.game;
  const last = at === songs - 1;
  const buttons = options.map((o) => h('button', { className: 'choice', type: 'button', onclick: () => { play('tap'); act('vote', { for: o.id, round: at }); } }, face(o.face), h('b', {}, o.name)));
  const count = counter('vote');
  let now;
  const next = nextButton(last ? 'Ab pol kholo' : 'Agla gaana', act, state.game.step, () => now.late.length && {
    title: 'Sabne vote nahi kiya!', text: `${names(now.late)} ka vote baaki hai. Aage badhe toh ye vote gaya.`, no: 'Ruko, vote aane do', yes: 'Haan, aage badho',
  });
  return {
    el: h('section', { className: 'card' }, count.el, h('p', { className: 'step' }, `Gaana ${at + 1} / ${songs}`), h('h2', {}, 'Kiska gaana?'),
      record(track, isHost(state)),
      // Nothing here says whose song it is, not even to the owner: others may be looking.
      h('div', { className: 'choices', role: 'group', ariaLabel: 'Kisne chuna?' }, ...buttons), next),
    update(s) {
      buttons.forEach((b, i) => { b.ariaPressed = String(options[i].id === s.game.vote); });
      now = progress(s, s.game.voted);
      count.show(now);
      next.hidden = !isHost(s);
      next.classList.toggle('quiet', now.late.length > 0);
    },
  };
}

/* ---------- 3. The secrets come out, one song at a time ---------- */
function reveal({ act, state }) {
  const { song: track, owner, guesses, at, count } = state.game;
  const right = guesses.filter((g) => g.right).length;
  const next = nextButton(at === count - 1 ? 'Kaun jeeta?' : 'Agli pol', act, state.game.step);
  const wait = h('p', { className: 'hint' }, 'Host agli pol kholenge.');
  play('boing');
  return {
    el: h('section', { className: 'card' }, h('p', { className: 'step' }, `Pol khol ${at + 1} / ${count}`), Object.assign(face(owner.face), { className: 'face owner' }),
      h('h2', { className: 'unmask' }, `${owner.name} ka gaana!`), record(track, isHost(state)),
      h('p', { className: 'verdict' }, !guesses.length ? 'Kisi ne vote hi nahi diya.' : right === 0 ? 'Koi nahi pakad paya!' : right === guesses.length ? 'Sabne pakad liya!' : `${right} ne pakda, ${guesses.length - right} ullu ${guesses.length - right === 1 ? 'bana' : 'bane'}.`),
      h('ul', { className: 'guesses' }, ...guesses.map((g) => h('li', { className: g.right ? 'right' : '' }, face(g.face), h('b', {}, g.name), h('span', {}, g.right ? 'Sahi pakda' : `${g.said} samjhe`)))),
      wait, next),
    update(s) { next.hidden = !isHost(s); wait.hidden = isHost(s); },
  };
}

/* ---------- 4. Scores ---------- */
// One badge each. Everybody gets something to brag or cry about.
function badges(board) {
  const most = (key) => Math.max(...board.map((b) => b[key]));
  const right = most('right'), fooled = most('fooled');
  const given = new Map();
  const give = (b, badge) => { if (b) given.set(b.id, badge); };
  give(board.find((b) => fooled && b.fooled === fooled), 'Ullu Factory ke CEO');
  give(board.find((b) => right && b.right === right && !given.has(b.id)), 'CID Officer');
  const spare = ['Aaj sirf warm-up tha', 'Agli baar pakka', 'Bas chill karne aaye the', 'Network slow tha', 'Snacks par focus tha'];
  for (const b of board) if (!given.has(b.id)) give(b, b.points ? spare[given.size % spare.length] : 'Dil jeet liya, points nahi');
  return given;
}
function final({ act, state }) {
  stop();
  const { board, luck } = state.game;
  const top = board[0].points;
  const best = top ? board.filter((b) => b.points === top) : [];
  const badge = badges(board);
  const again = h('button', { className: 'btn big', type: 'button', onclick: () => act('start') }, 'Phir se khelo');
  const back = h('button', { className: 'btn quiet big', type: 'button', onclick: () => act('lobby') }, 'Bahar chalo');
  const wait = h('p', { className: 'hint' }, 'Ab kya khelna hai? Host decide karenge.');
  const rest = h('div', { className: 'rest', hidden: true },
    h('ol', { className: 'scores' }, ...board.map((b) => h('li', { className: b.id === state.me ? 'me' : '' }, face(b.face),
      h('span', {}, h('b', {}, b.name), h('em', {}, badge.get(b.id)), h('small', {}, `${b.right} sahi pakde, ${b.fooled} ko ullu banaya`)), h('span', { className: 'points' }, `${b.points}`)))),
    wait, again, back);
  const show = () => { rest.hidden = false; };
  if (!best.length) { play('boing'); show(); }
  return {
    el: h('section', { className: 'card' }, ...(best.length ? podium(best, `${names(best)} ${winLine(best.length, luck)}`, show)
      : [h('h2', { className: 'unmask' }, 'Sab zero! Aaj toh gaane hi jeet gaye.')]), rest),
    update(s) { again.hidden = back.hidden = !isHost(s); wait.hidden = isHost(s); },
  };
}

// The radio's dial moves along as the songs go by
function decorate(box, { game }) {
  if (!box.firstChild) box.append(h('div', { className: 'dial', innerHTML: art.dial() }));
  const far = { rules: 0, pick: 0, guess: (game.at + 1) / (game.count + 1), reveal: 1 - game.at / (game.count + 1), final: 0 }[game.phase];
  box.querySelector('.needle').style.transform = `translateX(${(far || 0) * 640}px)`;
}

export const song = { stop, decorate, screens: { pick, guess, reveal, final } };
