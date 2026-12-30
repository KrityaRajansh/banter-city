// KISKA GAANA?
// Everyone secretly picks a song. Each one plays, and people guess who chose it.
// Nobody learns who was right, or any score, until every song has played.
const crypto = require('crypto');
const songs = require('../songs.js');

const MIN = 3;
const RIGHT = 100;  // for guessing correctly
const FOOLED = 50;  // to the song's owner, for each person who guessed wrong

const shuffle = (list) => {
  for (let i = list.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
};

const start = () => ({ phase: 'pick', picks: new Map(), rounds: [], owners: [], at: 0, board: null });

function finish(game, room) {
  const points = new Map(game.owners.map((o) => [o.id, { ...o, points: 0, right: 0, fooled: 0 }]));
  const row = (id, { name, face }) => points.get(id) ?? points.set(id, { id, name, face, points: 0, right: 0, fooled: 0 }).get(id);
  for (const { owner, votes } of game.rounds) {
    for (const [id, vote] of votes) {
      if (id === owner.id) continue; // the owner votes too, so nobody can spot them
      if (vote.for === owner.id) {
        const guesser = row(id, vote);
        guesser.points += RIGHT;
        guesser.right++;
      } else {
        const sly = row(owner.id, owner);
        sly.points += FOOLED;
        sly.fooled++;
      }
    }
  }
  game.board = [...points.values()].sort((a, b) => b.points - a.points);
  const best = game.board[0]?.points;
  room.finish(game.board.map((r) => ({ ...r, won: best > 0 && r.points === best, facts: { right: r.right, fooled: r.fooled } })));
  game.luck = crypto.randomInt(1000); // picks the winner's line
  game.phase = 'final';
}

function act(game, player, msg, isHost, room) {
  switch (msg.type) {
    case 'pick': {
      if (game.phase !== 'pick') return 'Gaane chunne ka time khatam.';
      const song = songs.get(msg.song);
      if (!song) return 'Ye gaana nahi mila. Phir se dhoondho.';
      for (const [id, other] of game.picks) {
        if (id !== player.id && other.id === song.id) return 'Ye gaana kisi aur ne chun liya. Doosra dhoondho.';
      }
      game.picks.set(player.id, song);
      return;
    }
    case 'vote': {
      if (game.phase !== 'guess') return 'Abhi vote nahi ho raha.';
      if (msg.round !== game.at) return; // a late tap for the previous song
      if (msg.for === player.id || !game.owners.some((o) => o.id === msg.for)) return 'Ye naam nahi chun sakte.';
      game.rounds[game.at].votes.set(player.id, { name: player.name, face: player.face, for: msg.for });
      return;
    }
    case 'next': {
      if (!isHost) return 'Ye sirf host kar sakte hain.';
      // A double tap, or a tap that arrives late, must not skip a song.
      if (msg.from !== `${game.phase}${game.at}`) return;
      if (game.phase === 'pick') {
        if (game.picks.size < MIN) return `Kam se kam ${MIN} gaane chahiye.`;
        game.owners = room.players.filter((p) => game.picks.has(p.id)).map(({ id, name, face }) => ({ id, name, face }));
        game.rounds = shuffle(game.owners.map((owner) => ({ owner, song: game.picks.get(owner.id), votes: new Map() })));
        game.phase = 'guess';
      } else if (game.phase === 'guess' || game.phase === 'reveal') {
        if (game.at < game.rounds.length - 1) game.at++;
        else if (game.phase === 'guess') { game.phase = 'reveal'; game.at = 0; }
        else finish(game, room);
      }
      return;
    }
    default:
      return 'Ye samajh nahi aaya.';
  }
}

function view(game, player, room) {
  const base = { phase: game.phase, at: game.at, step: `${game.phase}${game.at}`, count: game.rounds.length };
  const round = game.rounds[game.at];
  if (game.phase === 'pick') {
    return { ...base, min: MIN, mine: game.picks.get(player.id) ?? null, done: [...game.picks.keys()] };
  }
  if (game.phase === 'guess') {
    return {
      ...base,
      song: round.song,
      options: game.owners.filter((o) => o.id !== player.id),
      vote: round.votes.get(player.id)?.for ?? null,
      voted: room.players.filter((p) => round.votes.has(p.id)).map((p) => p.id),
    };
  }
  if (game.phase === 'reveal') {
    const nameOf = (id) => game.owners.find((o) => o.id === id).name;
    return {
      ...base,
      song: round.song,
      owner: round.owner,
      guesses: [...round.votes].filter(([id]) => id !== round.owner.id)
        .map(([id, vote]) => ({ id, name: vote.name, face: vote.face, said: nameOf(vote.for), right: vote.for === round.owner.id })),
    };
  }
  return { ...base, board: game.board, luck: game.luck };
}

// Songs that are already in the running order stay, even if their owner leaves.
const left = (game, player) => { if (game.phase === 'pick') game.picks.delete(player.id); };

module.exports = { min: MIN, start, act, view, left };
