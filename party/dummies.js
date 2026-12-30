// DUMMY PLAYERS, for testing alone. Temporary!
// They sit in a party like real players, see only what a real player would see,
// and take their turns by themselves.
// To remove them: delete this file and public/js/dummies.js, then every line
// that mentions "dummies" or "dummy" (search the project for "dumm").
const rooms = require('./rooms.js');
const songs = require('./songs.js');
const FACES = require('./faces.js');
const WORDS = require('./words.js');
const { KEYS, describe, shuffle } = require('./chor.js');

const HOW_MANY = 2;
const LONELY = 15_000; // they leave when no real player has been around this long
const SEARCHES = ['kishore kumar', 'arijit singh', 'daler mehndi', 'kumar sanu', 'honey singh', 'lata mangeshkar', 'pawan singh', 'alka yagnik'];
const any = (list) => list[Math.floor(Math.random() * list.length)];
const parties = new Map(); // party code -> its dummies

// A hint about how the word is written, since a dummy can't think of a real one.
function hint(word) {
  const letters = word.replace(/[^a-z0-9]/gi, '');
  const parts = word.split(/\s+/).length;
  return any([
    parts === 1 ? 'Ek hi word ka hai.' : `${parts} words ka hai.`,
    `Last letter ${letters.at(-1).toUpperCase()} hai.`,
    `${letters.length} letters hain.`,
    `Isme ${(letters.match(/a/gi) ?? []).length} baar A aata hai.`,
  ]);
}

// A face, more or less
function scribble() {
  const n = (from, to) => Math.round(from + Math.random() * (to - from));
  const ring = (x, y, rx, ry, c, s) => [c, s, ...Array.from({ length: 13 }, (_, i) => [Math.round(x + Math.cos(i * Math.PI / 6) * rx + n(-4, 4)), Math.round(y + Math.sin(i * Math.PI / 6) * ry + n(-4, 4))]).flat()];
  return [ring(150, 170, n(55, 95), n(60, 100), 0, 1), ring(n(105, 130), 150, n(8, 20), n(8, 20), n(0, 6), 0), ring(n(170, 195), 150, n(8, 20), n(8, 20), n(0, 6), 0),
    [n(1, 6), 1, 150, 165, n(135, 170), n(185, 200), 150, 200], [3, n(0, 2), 110, n(205, 225), 150, n(205, 245), 190, n(205, 225)],
    ...Array.from({ length: n(3, 9) }, (_, i) => [n(0, 6), 1, 100 + i * 12, 85, 95 + i * 13, n(20, 60)])];
}

// What to do now, and the message to send. Returns nothing if there is nothing to do.
async function move({ me, playing, game }) {
  if (game.phase === 'rules') return game.done.includes(me) ? null : { type: 'ready' };
  if (playing === 'gaana') {
    if (game.phase === 'pick' && !game.mine) {
      const found = await songs.search(any(SEARCHES));
      return found.length && { type: 'pick', song: any(found).id };
    }
    if (game.phase === 'guess' && !game.vote) return { type: 'vote', for: any(game.options).id, round: game.at };
  }
  if (playing === 'chor' && game.plays) {
    const gawah = game.gawah.id === me;
    if (game.phase === 'ready' && gawah) return { type: 'look' };
    if (game.phase === 'look' && gawah) return { type: 'say', text: `${describe(game.chor, shuffle([...KEYS]).slice(0, 7)).join(', ')}. Baaki yaad nahi!` };
    if (game.phase === 'draw' && !gawah) return { type: 'sketch', round: game.round, lines: scribble(), done: true };
    if (game.phase === 'lineup' && !gawah) return { type: 'accuse', round: game.round, n: Math.floor(Math.random() * 6) };
    if (game.phase === 'wall' && game.voters.includes(me)) return { type: 'laugh', round: game.round, n: any(game.wall.flatMap((s, n) => (s.mine ? [] : [n]))) };
  }
  if (playing === 'jhootha' && game.plays) {
    if (game.phase === 'peek' && !game.done.includes(me)) return { type: 'seen' };
    if (game.phase === 'clue' && game.order[game.at]?.id === me) {
      // The jhootha bluffs with a hint about some other word from the topic
      return { type: 'next', from: game.step, say: hint(game.word ?? any(WORDS[game.topic])) };
    }
    if (game.phase === 'vote' && !game.vote) return { type: 'vote', for: any(game.order.filter((o) => o.id !== me)).id, round: game.round };
    if (game.phase === 'steal' && game.options) return { type: 'steal', word: any(game.options), round: game.round };
  }
}

function sitDown(code, name, face) {
  const { id, token } = rooms.join(code, name, face);
  const dummy = { id, gone: false };
  let state, thinking, alone;
  let handled = ''; // the step this dummy is already dealing with

  dummy.leave = () => { if (!dummy.gone) try { rooms.act(code, token, { type: 'leave' }); } catch { /* the party is over */ } };

  function think() {
    if (!state.game) { clearTimeout(thinking); handled = ''; return; }
    const step = `${state.playing}.${state.game.step}`;
    if (handled === step) return;
    handled = step;
    clearTimeout(thinking);
    thinking = setTimeout(async () => {
      try {
        const msg = await move(state);
        if (msg && !dummy.gone) rooms.act(code, token, msg);
      } catch {
        if (dummy.gone) return;
        handled = ''; // the search failed, or the song was taken: try again
        thinking = setTimeout(think, 3000);
      }
    }, 1500 + Math.random() * 2500);
  }

  rooms.connect(code, token, {
    write(text) {
      const data = /^data: (.*)\n\n$/.exec(text);
      if (!data) return;
      state = JSON.parse(data[1]);
      const dummies = parties.get(code)?.map((d) => d.id) ?? [];
      const company = state.players.some((p) => p.online && p.id !== id && !dummies.includes(p.id));
      if (company) { clearTimeout(alone); alone = null; }
      else alone ??= setTimeout(dummy.leave, LONELY);
      if (state.host === id) return void setTimeout(dummy.leave); // a dummy must never run the party
      think();
    },
    end() {
      dummy.gone = true;
      clearTimeout(thinking);
      clearTimeout(alone);
      const left = (parties.get(code) ?? []).filter((d) => d !== dummy);
      if (left.length) parties.set(code, left); else parties.delete(code);
    },
  });
  return dummy;
}

// Brings two dummies in, or sends them away if they are already here.
function toggle(code, token) {
  const { room, player } = rooms.member(code, token);
  if (player.id !== room.host) throw new rooms.Oops('Ye sirf host kar sakte hain.', 403);
  const here = parties.get(room.code);
  if (here) { for (const dummy of [...here]) dummy.leave(); return; }

  const list = [];
  parties.set(room.code, list);
  for (let n = 1; list.length < HOW_MANY && n < 20; n++) {
    const name = `Dummy ${n}`;
    if (room.players.some((p) => p.name === name)) continue;
    const free = FACES.filter((f) => !room.players.some((p) => p.face === f));
    try {
      list.push(sitDown(room.code, name, any(free)));
    } catch (err) {
      if (!list.length) parties.delete(room.code);
      throw err;
    }
  }
}

module.exports = { toggle };
