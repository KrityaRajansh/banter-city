// CHOR KA SKETCH.
// One person, the gawah, sees a thief for a few seconds and describes the face
// out loud. Then the others must find the thief among six lookalikes, with one
// chance each. The clock moves everything along, so a case takes about a minute.
const { makeChor, lineUp, describe, shuffle, KEYS } = require('../chor.js');

const MIN = 3;
const LOOK = 10_000;    // how long the gawah sees the thief
const TELL = 30_000;    // how long the gawah can talk
const CATCH = 25_000;   // how long the others have to choose
const LATE = 800;       // the last taps need a moment to arrive
const CAUGHT = 100;     // for finding the thief
const ALONE = 200;      // instead, if nobody else found them
const FASTEST = 50;     // extra, for the first of several who found them
const HELPED = 50;      // to the gawah, for each person who found the thief

function deal(room, round) {
  // Whoever has been the gawah least often goes next.
  const turns = room.gawahTurns ??= new Map();
  const online = room.players.filter((p) => p.streams.size);
  const here = online.length ? online : room.players;
  const least = Math.min(...here.map((p) => turns.get(p.id) ?? 0));
  const gawah = shuffle(here.filter((p) => (turns.get(p.id) ?? 0) === least))[0];
  turns.set(gawah.id, least + 1);

  const chor = makeChor();
  const order = room.players.map(({ id, name, face }) => ({ id, name, face }));
  return {
    phase: 'ready', round, chor, ...lineUp(chor), order, gawah: order.find((o) => o.id === gawah.id),
    until: 0, picks: new Map(), gains: {}, fastest: null, end: null, say: '', // picks are kept in the order they came
  };
}
const start = (room) => deal(room, 1);
const step = (game) => `${game.phase}${game.round}`;
const catchers = (game) => game.order.filter((o) => o.id !== game.gawah.id);

// Moves on by itself after a while, unless the game has already moved on.
function timed(game, room, phase, ms, next) {
  game.phase = phase;
  game.until = Date.now() + ms;
  const { round } = game;
  clearTimeout(game.timer);
  game.timer = setTimeout(() => {
    if (room.game !== game || game.phase !== phase || game.round !== round) return;
    next(game, room);
    room.push();
  }, ms + (phase === 'lineup' ? LATE : 0));
  game.timer.unref();
}
const look = (game, room) => timed(game, room, 'look', LOOK, tell);
const tell = (game, room) => timed(game, room, 'tell', TELL, lineup);
const lineup = (game, room) => timed(game, room, 'lineup', CATCH, finish);

// Nobody has to wait for the clock when everyone has chosen.
function maybeDone(game, room) {
  const thinking = catchers(game).some((o) => !game.picks.has(o.id) && room.players.some((p) => p.id === o.id && p.streams.size));
  if (game.phase === 'lineup' && !thinking) finish(game, room);
}

const found = (game) => [...game.picks].filter(([, n]) => n === game.real).map(([id]) => id);

function finish(game, room, end = 'done') {
  game.end = end;
  game.phase = 'result';
  clearTimeout(game.timer);
  if (end === 'broken') return;
  const right = found(game);
  const alone = right.length === 1 && game.picks.size > 1;
  for (const id of right) game.gains[id] = alone ? ALONE : CAUGHT;
  if (right.length > 1) {
    game.fastest = right[0];
    game.gains[right[0]] += FASTEST;
  }
  if (right.length) game.gains[game.gawah.id] = right.length * HELPED;
  room.finish(game.order.map((o) => {
    const caught = right.includes(o.id);
    const facts = o.id === game.gawah.id ? { helped: right.length } : { caught: caught ? 1 : 0, alone: caught && alone ? 1 : 0, fastest: o.id === game.fastest ? 1 : 0 };
    return { ...o, points: game.gains[o.id] ?? 0, won: !!game.gains[o.id], facts };
  }));
}

function act(game, player, msg, isHost, room) {
  const gawah = player.id === game.gawah.id;
  switch (msg.type) {
    case 'look':
      if (game.phase !== 'ready') return; // a double tap
      if (!gawah) return 'Chor ko sirf gawah dekh sakte hain.';
      look(game, room);
      return;
    case 'told': // the gawah has nothing more to say
      if (gawah && game.phase === 'tell' && msg.round === game.round) lineup(game, room);
      return;
    case 'say': // dummies can't talk, so they write
      if (gawah) game.say = String(msg.text).slice(0, 200);
      return;
    case 'accuse':
      if (game.phase !== 'lineup' || msg.round !== game.round) return;
      if (gawah) return 'Gawah vote nahi karte. Aap toh jaante hain!';
      if (!game.order.some((o) => o.id === player.id)) return 'Aap agle case se khelenge.';
      if (!game.suspects[msg.n]) return 'Ye chor list mein nahi hai.';
      if (game.picks.has(player.id)) return; // one chance each
      game.picks.set(player.id, msg.n);
      maybeDone(game, room);
      return;
    case 'swap': // the gawah has put their phone away
      if (!isHost) return 'Ye sirf host kar sakte hain.';
      if (game.phase === 'ready' && msg.from === step(game) && msg.gawah === game.gawah.id) Object.assign(game, deal(room, game.round));
      return;
    case 'next':
      if (!isHost) return 'Ye sirf host kar sakte hain.';
      if (msg.from !== step(game) || game.phase !== 'result') return; // a double or late tap
      if (room.players.length < MIN) return `Kam se kam ${MIN} log chahiye.`;
      Object.assign(game, deal(room, game.round + 1));
      return;
    default:
      return 'Ye samajh nahi aaya.';
  }
}

function view(game, player) {
  const gawah = player.id === game.gawah.id;
  const base = { phase: game.phase, step: step(game), round: game.round, gawah: game.gawah, order: game.order, catchers: catchers(game), plays: game.order.some((o) => o.id === player.id) };
  const ms = Math.max(0, game.until - Date.now());
  switch (game.phase) {
    case 'ready': return { ...base, details: KEYS.length };
    case 'look': return { ...base, ms, chor: gawah ? game.chor : null };
    case 'tell': return { ...base, ms, say: game.say };
    // Which one is real is told to nobody, and the gawah doesn't get to see the
    // line-up, so no face can give it away.
    case 'lineup': return { ...base, ms, say: game.say, suspects: gawah ? null : game.suspects, pick: game.picks.get(player.id) ?? null, voted: [...game.picks.keys()] };
    default: return {
      ...base, end: game.end, chor: game.chor, clues: describe(game.chor, game.keys), right: found(game), fastest: game.fastest, gains: game.gains,
      chose: [...game.picks.keys()],
      pick: game.picks.has(player.id) ? game.suspects[game.picks.get(player.id)] : null,
    };
  }
}

function left(game, player, room) {
  if (game.phase === 'result' || !game.order.some((o) => o.id === player.id)) return;
  const early = game.phase !== 'lineup';
  if (player.id === game.gawah.id) { if (early) finish(game, room, 'broken'); return; }
  if (early) {
    game.order = game.order.filter((o) => o.id !== player.id);
    if (catchers(game).length < MIN - 1) finish(game, room, 'broken');
  } else maybeDone(game, room);
}

module.exports = { min: MIN, start, act, view, left };
