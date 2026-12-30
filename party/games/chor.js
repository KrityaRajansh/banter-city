// CHOR KA SKETCH
// One person, the gawah, sees a thief for a few seconds and describes the face
// out loud. The others draw it, then find the thief among lookalikes. Afterwards
// everyone picks the funniest sketch, and somebody else becomes the gawah.
const { makeChor, lineUp, describe, shuffle, KEYS } = require('../chor.js');

const MIN = 3;
const LOOK = 10_000;    // how long the gawah sees the thief
const DRAW = 60_000;    // how long the others can draw
const LATE = 1200;      // the last lines need a moment to arrive
const CAUGHT = 100;     // for finding the thief
const ALONE = 200;      // instead, if nobody else found them
const HELPED = 50;      // to the gawah, for each person who found the thief
const FUNNY = 50;       // for the funniest sketch

const COLOURS = 8, SIZES = 3, WIDTH = 300, HEIGHT = 330, MOST_LINES = 250, MOST_NUMBERS = 6000;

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
    until: 0, sketches: new Map(), done: new Set(), picks: new Map(), laughs: new Map(),
    wall: [], gains: {}, funniest: [], end: null, say: '',
  };
}
const start = (room) => deal(room, 1);
const step = (game) => `${game.phase}${game.round}`;
const artists = (game) => game.order.filter((o) => o.id !== game.gawah.id);

// Moves on by itself after a while, unless the game has already moved on.
function timed(game, room, phase, ms, late, next) {
  game.phase = phase;
  game.until = Date.now() + ms;
  const { round } = game;
  clearTimeout(game.timer);
  game.timer = setTimeout(() => {
    if (room.game !== game || game.phase !== phase || game.round !== round) return;
    next();
    room.push();
  }, ms + late);
  game.timer.unref();
}
const look = (game, room) => timed(game, room, 'look', LOOK, 0, () => draw(game, room));
const draw = (game, room) => timed(game, room, 'draw', DRAW, LATE, () => { game.phase = 'lineup'; });

// Nobody has to wait for the clock when every artist has finished.
function maybeDone(game, room) {
  const drawing = artists(game).filter((o) => !game.done.has(o.id) && room.players.some((p) => p.id === o.id && p.streams.size));
  if (game.phase === 'draw' && !drawing.length) game.phase = 'lineup';
}

const found = (game) => artists(game).filter((o) => game.picks.get(o.id) === game.real).map((o) => o.id);
// Who has a sketch to vote for, other than their own
const voters = (game) => game.order.filter((o) => game.wall.some((s) => s.id !== o.id)).map((o) => o.id);

function hang(game, room) {
  game.wall = shuffle(artists(game).filter((o) => game.sketches.get(o.id)?.length).map((o) => ({ id: o.id, lines: game.sketches.get(o.id) })));
  game.phase = 'wall';
  if (!voters(game).length) finish(game, room);
}

function finish(game, room, end = 'done') {
  game.end = end;
  game.phase = 'result';
  clearTimeout(game.timer);
  if (end === 'broken') return;
  const right = found(game);
  const votes = game.wall.map((_, n) => [...game.laughs.values()].filter((v) => v === n).length);
  const most = Math.max(0, ...votes);
  const funniest = most ? game.wall.filter((_, n) => votes[n] === most).map((s) => s.id) : [];
  const give = (id, points) => { if (points) game.gains[id] = (game.gains[id] ?? 0) + points; };
  for (const id of right) give(id, right.length === 1 && game.picks.size > 1 ? ALONE : CAUGHT);
  give(game.gawah.id, right.length * HELPED);
  for (const id of funniest) give(id, FUNNY);
  game.funniest = funniest;
  room.finish(game.order.map((o) => {
    const gawah = o.id === game.gawah.id;
    const caught = right.includes(o.id);
    const facts = { funny: funniest.includes(o.id) ? 1 : 0, ...(gawah ? { helped: right.length } : { caught: caught ? 1 : 0, alone: caught && right.length === 1 ? 1 : 0 }) };
    return { ...o, points: game.gains[o.id] ?? 0, won: caught || (gawah && right.length > 0), facts };
  }));
}

// A sketch is a list of lines: [colour, size, x, y, x, y, ...]
function checkLines(lines) {
  if (!Array.isArray(lines) || lines.length > MOST_LINES) return false;
  let numbers = 0;
  return lines.every((line) => Array.isArray(line) && line.length >= 4 && line.length % 2 === 0 && (numbers += line.length) <= MOST_NUMBERS
    && line.every((n, i) => Number.isInteger(n) && n >= 0 && n <= (i === 0 ? COLOURS - 1 : i === 1 ? SIZES - 1 : i % 2 ? HEIGHT : WIDTH)));
}

function act(game, player, msg, isHost, room) {
  const plays = game.order.some((o) => o.id === player.id);
  const gawah = player.id === game.gawah.id;
  switch (msg.type) {
    case 'look':
      if (game.phase !== 'ready') return; // a double tap
      if (!gawah) return 'Chor ko sirf gawah dekh sakte hain.';
      look(game, room);
      return;
    case 'say': // dummies can't talk, so they write
      if (gawah) game.say = String(msg.text).slice(0, 200);
      return;
    case 'sketch': {
      if (game.phase !== 'draw' || msg.round !== game.round) return false; // too late
      if (!plays || gawah) return 'Is case mein aap draw nahi kar rahe.';
      if (!checkLines(msg.lines)) return 'Ye sketch bahut bada ho gaya. Thoda mitao.';
      game.sketches.set(player.id, msg.lines);
      if (!msg.done) return false; // nothing that others need to know
      game.done.add(player.id);
      maybeDone(game, room);
      return;
    }
    case 'accuse':
      if (game.phase !== 'lineup' || msg.round !== game.round) return;
      if (!plays) return 'Aap agle case se khelenge.';
      if (gawah) return 'Gawah vote nahi karte. Aap toh jaante hain!';
      if (!game.suspects[msg.n]) return 'Ye chor list mein nahi hai.';
      game.picks.set(player.id, msg.n);
      return;
    case 'laugh':
      if (game.phase !== 'wall' || msg.round !== game.round) return;
      if (!plays) return 'Aap agle case se khelenge.';
      if (!game.wall[msg.n] || game.wall[msg.n].id === player.id) return 'Apne sketch ko vote nahi de sakte.';
      game.laughs.set(player.id, msg.n);
      return;
    case 'swap': // the gawah has put their phone away
      if (!isHost) return 'Ye sirf host kar sakte hain.';
      if (game.phase === 'ready' && msg.from === step(game) && msg.gawah === game.gawah.id) Object.assign(game, deal(room, game.round));
      return;
    case 'next':
      if (!isHost) return 'Ye sirf host kar sakte hain.';
      if (msg.from !== step(game)) return; // a double or late tap
      if (game.phase === 'lineup') {
        if (!game.picks.size) return 'Pehle koi chor toh pakdo.';
        hang(game, room);
      } else if (game.phase === 'wall') finish(game, room);
      else if (game.phase === 'result') {
        if (room.players.length < MIN) return `Kam se kam ${MIN} log chahiye.`;
        Object.assign(game, deal(room, game.round + 1));
      }
      return;
    default:
      return 'Ye samajh nahi aaya.';
  }
}

function view(game, player) {
  const plays = game.order.some((o) => o.id === player.id);
  const gawah = player.id === game.gawah.id;
  const base = { phase: game.phase, step: step(game), round: game.round, gawah: game.gawah, order: game.order, artists: artists(game), plays };
  const ms = Math.max(0, game.until - Date.now());
  const mine = game.sketches.get(player.id) ?? [];
  switch (game.phase) {
    case 'ready': return { ...base, details: KEYS.length };
    case 'look': return { ...base, ms, chor: gawah ? game.chor : null };
    case 'draw': return { ...base, ms, mine, say: game.say, done: [...game.done] };
    // Which one is real is told to nobody, and the gawah doesn't get to see the
    // line-up, so no face can give it away.
    case 'lineup': return { ...base, mine, say: game.say, suspects: gawah ? null : game.suspects, pick: game.picks.get(player.id) ?? null, voted: [...game.picks.keys()] };
    case 'wall': return {
      ...base, chor: game.chor, clues: describe(game.chor, game.keys), right: found(game),
      wall: game.wall.map((s) => ({ lines: s.lines, mine: s.id === player.id })),
      laugh: game.laughs.get(player.id) ?? null, voters: voters(game), voted: [...game.laughs.keys()],
    };
    default: return {
      ...base, end: game.end, chor: game.chor, right: found(game), gains: game.gains, funniest: game.funniest,
      sketches: game.wall.map((s, n) => ({ ...s, laughs: [...game.laughs.values()].filter((v) => v === n).length })),
    };
  }
}

function left(game, player, room) {
  if (game.phase === 'result' || !game.order.some((o) => o.id === player.id)) return;
  const early = ['ready', 'look', 'draw'].includes(game.phase);
  if (player.id === game.gawah.id) { if (early) finish(game, room, 'broken'); return; }
  if (!early) return; // what they drew and chose still counts
  game.order = game.order.filter((o) => o.id !== player.id);
  if (artists(game).length < MIN - 1) return finish(game, room, 'broken');
  maybeDone(game, room);
}

module.exports = { min: MIN, start, act, view, left };
