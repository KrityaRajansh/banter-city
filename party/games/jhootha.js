// KAUN HAI JHOOTHA?
// Everyone gets the same secret word, except one. Each person says a clue out
// loud, then everyone votes. If caught, the jhootha can still guess the word.
const crypto = require('crypto');
const WORDS = require('../words.js');

const MIN = 3;
const RIGHT = 100;    // for pointing at the jhootha
const ESCAPED = 200;  // to the jhootha, if not caught
const STOLEN = 100;   // to a caught jhootha who guesses the word
const OPTIONS = 6;    // words to guess from

const ALL = Object.entries(WORDS).flatMap(([topic, words]) => words.map((word) => ({ topic, word })));

const shuffle = (list) => {
  for (let i = list.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
};

function deal(room, round) {
  // No word comes twice in a party until all have been used.
  room.usedWords ??= new Set();
  if (room.usedWords.size >= ALL.length) room.usedWords.clear();
  // Pick the topic first, so that topics vary even though some have more words.
  const free = ALL.filter((w) => !room.usedWords.has(w.word));
  const topics = [...new Set(free.map((w) => w.topic))];
  const topic = topics[crypto.randomInt(topics.length)];
  const words = free.filter((w) => w.topic === topic);
  const { word } = words[crypto.randomInt(words.length)];
  room.usedWords.add(word);

  const order = shuffle(room.players.map(({ id, name, face }) => ({ id, name, face })));
  return {
    phase: 'peek', round, topic, word, order, at: 0, lap: 1,
    liar: order[crypto.randomInt(order.length)],
    options: shuffle([word, ...shuffle(WORDS[topic].filter((w) => w !== word)).slice(0, OPTIONS - 1)]),
    seen: new Set(), votes: new Map(), said: null, end: null, gains: {},
  };
}
const start = (room) => deal(room, 1);

const step = (game) => `${game.phase}${game.round}.${game.lap}.${game.at}`;

function count(game, room) {
  const tally = new Map();
  for (const id of game.votes.values()) tally.set(id, (tally.get(id) ?? 0) + 1);
  const against = tally.get(game.liar.id) ?? 0;
  // A tie saves the jhootha.
  const caught = against > 0 && [...tally].every(([id, n]) => id === game.liar.id || n < against);
  if (caught) game.phase = 'steal';
  else finish(game, room, 'escaped');
}

// end: escaped, stolen, caught, or broken (someone left and the round can't go on)
function finish(game, room, end) {
  game.end = end;
  game.phase = 'result';
  if (end === 'broken') return;
  for (const [id, vote] of game.votes) if (id !== game.liar.id && vote === game.liar.id) game.gains[id] = RIGHT;
  if (end === 'escaped') game.gains[game.liar.id] = ESCAPED;
  if (end === 'stolen') game.gains[game.liar.id] = STOLEN;
  room.finish(game.order.map((o) => {
    const points = game.gains[o.id] ?? 0;
    const facts = o.id !== game.liar.id ? { spotted: points ? 1 : 0 } : { liar: 1, escaped: end === 'escaped' ? 1 : 0 };
    return { ...o, points, won: points > 0, facts };
  }));
}

function act(game, player, msg, isHost, room) {
  const plays = game.order.some((o) => o.id === player.id);
  switch (msg.type) {
    case 'seen':
      if (game.phase === 'peek' && plays) game.seen.add(player.id);
      return;
    case 'vote':
      if (game.phase !== 'vote') return 'Abhi vote nahi ho raha.';
      if (msg.round !== game.round) return; // a late tap from the previous word
      if (!plays) return 'Aap agle word se khelenge.';
      if (msg.for === player.id || !game.order.some((o) => o.id === msg.for)) return 'Ye naam nahi chun sakte.';
      game.votes.set(player.id, msg.for);
      return;
    case 'steal':
      if (game.phase !== 'steal' || msg.round !== game.round) return;
      if (player.id !== game.liar.id) return 'Ye chance sirf jhoothe ka hai.';
      if (!game.options.includes(msg.word)) return 'Ye word list mein nahi hai.';
      game.said = msg.word;
      finish(game, room, msg.word === game.word ? 'stolen' : 'caught');
      return;
    case 'lap':
      if (!isHost) return 'Ye sirf host kar sakte hain.';
      if (msg.from !== step(game) || game.phase !== 'clue' || game.at < game.order.length) return;
      game.at = 0;
      game.lap++;
      return;
    case 'next': {
      const speaking = game.phase === 'clue' && game.order[game.at]?.id === player.id;
      if (!isHost && !speaking) return 'Ye sirf host kar sakte hain.';
      if (msg.from !== step(game)) return; // a double or late tap
      if (speaking && msg.say) game.order[game.at].said = String(msg.say).slice(0, 80); // dummies can't talk, so they write
      if (game.phase === 'peek') game.phase = 'clue';
      else if (game.phase === 'clue') { if (game.at < game.order.length) game.at++; else game.phase = 'vote'; }
      else if (game.phase === 'vote') {
        if (!game.votes.size) return 'Pehle koi vote toh do.';
        count(game, room);
      } else if (game.phase === 'steal') finish(game, room, 'caught'); // the jhootha has gone quiet
      else {
        if (room.players.length < MIN) return `Kam se kam ${MIN} log chahiye.`;
        Object.assign(game, deal(room, game.round + 1));
      }
      return;
    }
    default:
      return 'Ye samajh nahi aaya.';
  }
}

function view(game, player) {
  const liar = player.id === game.liar.id;
  const plays = game.order.some((o) => o.id === player.id);
  const base = { phase: game.phase, step: step(game), round: game.round, topic: game.topic, order: game.order, plays };
  // Only the jhootha is told who they are, and never the word.
  const secret = { liar, word: plays && !liar ? game.word : null };
  switch (game.phase) {
    case 'peek': return { ...base, ...secret, done: [...game.seen] };
    case 'clue': return { ...base, ...secret, at: game.at, lap: game.lap };
    case 'vote': return { ...base, ...secret, vote: game.votes.get(player.id) ?? null, voted: [...game.votes.keys()] };
    case 'steal': return { ...base, ...secret, who: game.liar, options: liar ? game.options : null };
    default: return {
      ...base, word: game.word, who: game.liar, end: game.end, said: game.said, gains: game.gains,
      votes: [...game.votes].map(([id, vote]) => ({ id, for: vote })),
    };
  }
}

function left(game, player, room) {
  if (game.phase === 'result') return;
  const i = game.order.findIndex((o) => o.id === player.id);
  if (i < 0) return;
  // In the result the leaver may still need a name, so finish before removing them.
  if (player.id === game.liar.id && game.phase === 'steal') return finish(game, room, 'caught');
  if (player.id === game.liar.id || (game.order.length <= MIN && game.phase !== 'steal')) return finish(game, room, 'broken');
  if (game.phase === 'steal') return;
  game.order.splice(i, 1);
  if (i < game.at) game.at--;
  game.seen.delete(player.id);
  game.votes.delete(player.id);
  for (const [id, vote] of game.votes) if (vote === player.id) game.votes.delete(id);
}

module.exports = { min: MIN, start, act, view, left };
