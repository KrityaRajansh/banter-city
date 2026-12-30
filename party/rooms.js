// The party. People join once, then play any number of games together.
// A party lives in memory: when it ends, it is gone. Only a family's results are
// kept, in the database.
const crypto = require('crypto');
const database = require('./database.js');
const FACES = require('./faces.js');

// Each game exports: min, start(room), act(game, player, msg, isHost, room), view(game, player, room),
// and left(game, player, room) for when someone leaves in the middle.
// act returns a problem to show, or false if nobody else needs to hear about it.
// A game that moves on by itself calls room.push().
// When a game ends it calls room.finish(rows), which counts the points and saves them.
const GAMES = { gaana: require('./games/gaana.js'), jhootha: require('./games/jhootha.js'), chor: require('./games/chor.js') };

const MAX_PLAYERS = FACES.length;
const MAX_ROOMS = 500;
const HOST_GRACE = 20_000;        // how long a host can be offline before someone takes over
const EMPTY_LIFE = 30 * 60_000;   // how long an empty party is kept
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const rooms = new Map();

class Oops extends Error {
  constructor(message, status = 400) { super(message); this.status = status; }
}

const cleanName = (name) =>
  String(name ?? '').replace(/[\p{Cc}\p{Cf}]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 18);

function newCode() {
  for (;;) {
    let code = '';
    for (let i = 0; i < 4; i++) code += LETTERS[crypto.randomInt(LETTERS.length)];
    if (!rooms.has(code)) return code;
  }
}

const taken = (room) => room.players.map((p) => p.face);
function checkFace(room, face, player) {
  if (!FACES.includes(face)) throw new Oops('Pehle apna avatar chuno.');
  if (room.players.some((p) => p !== player && p.face === face)) throw new Oops('Ye avatar kisi ne le liya. Doosra chuno.', 409);
}
function checkName(room, name, player) {
  if (!name) throw new Oops('Naam toh likho.');
  if (room.players.some((p) => p !== player && p.name.toLowerCase() === name.toLowerCase())) {
    throw new Oops('Is naam ka koi pehle se andar hai. Thoda badlo.');
  }
}

function addPlayer(room, rawName, face) {
  const name = cleanName(rawName);
  if (room.players.length >= MAX_PLAYERS) throw new Oops(`Party houseful hai (${MAX_PLAYERS} log).`);
  checkName(room, name);
  checkFace(room, face);
  const player = { id: crypto.randomBytes(4).toString('hex'), token: crypto.randomBytes(16).toString('hex'), name, face, total: 0, streams: new Set() };
  room.players.push(player);
  room.host ??= player.id;
  return player;
}

// The one place where results are counted and saved, for every game.
// rows: [{ id, name, face, points, won, facts }]
function finish(room, rows) {
  for (const player of room.players) player.total += rows.find((r) => r.id === player.id)?.points ?? 0;
  if (!room.family) return;
  try {
    database.saveGame(room.family.id, room.playing, rows.filter((r) => !/^Dummy \d+$/.test(r.name)));
  } catch (err) {
    console.error('Could not save the game:', err); // the party goes on
  }
}

function findFamily(code) {
  const family = database.findFamily(code);
  if (!family) throw new Oops('Is code ki koi family nahi mili.', 404);
  return family;
}
// A party can belong to a family: an old one, by its code, or a new one, by its name.
function familyFor({ familyCode, familyName }) {
  if (familyCode) return findFamily(familyCode);
  if (familyName === undefined) return null;
  const name = cleanName(familyName);
  if (!name) throw new Oops('Family ka naam toh likho.');
  return { name };
}

// Everyone in a family's party can see its scoreboard. On any other day it takes the family code.
function scoreboard({ code, token, familyCode }) {
  const family = familyCode ? findFamily(familyCode) : member(code, token).room.family;
  if (!family) throw new Oops('Ye party kisi family ki nahi hai.');
  return { name: family.name, ...database.scoreboard(family.id) };
}

// Deletes the family, its people and all its results. A party that is going on
// right now carries on, but saves nothing more.
function removeFamily(code) {
  const { id } = findFamily(code);
  database.removeFamily(id);
  for (const room of rooms.values()) if (room.family?.id === id) { room.family = null; push(room); }
}

function create({ name, face, game, ...rest }) {
  if (rooms.size >= MAX_ROOMS) throw new Oops('Abhi bahut bheed hai. Thodi der mein aana.', 503);
  const room = { code: newCode(), players: [], host: null, choice: Object.hasOwn(GAMES, game) ? game : 'gaana', playing: null, game: null, reading: null, timers: {} };
  room.finish = (rows) => finish(room, rows);
  room.push = () => push(room);
  const family = familyFor(rest);
  const player = addPlayer(room, name, face);
  room.family = family && !family.id ? database.addFamily(family.name) : family; // only once nothing else can go wrong
  rooms.set(room.code, room);
  expireIfEmpty(room);
  return { code: room.code, id: player.id, token: player.token, family: room.family && { name: room.family.name, code: room.family.code } };
}

function find(code) {
  const room = rooms.get(String(code ?? '').toUpperCase());
  if (!room) throw new Oops('Is code ki koi party nahi mili.', 404);
  return room;
}

function look(code) {
  const room = find(code);
  return { taken: taken(room), here: room.players.map((p) => p.name), family: room.family?.name ?? null, people: room.family ? database.people(room.family.id) : [] };
}
// For someone who has the family code
function family(code) {
  const { id, name, code: clean } = findFamily(code);
  return { name, code: clean, people: database.people(id) };
}

function join(code, name, face) {
  const room = find(code);
  const player = addPlayer(room, name, face);
  push(room);
  return { code: room.code, id: player.id, token: player.token };
}

function member(code, token) {
  const room = find(code);
  const player = room.players.find((p) => p.token === token);
  if (!player) throw new Oops('Aap is party mein nahi hain.', 403);
  return { room, player };
}

const online = (player) => player.streams.size > 0;

// What one player is allowed to see. Secrets are filtered here, on the server.
function view(room, player) {
  return {
    code: room.code,
    me: player.id,
    host: room.host,
    choice: room.choice,
    playing: room.playing,
    family: room.family?.name ?? null, // never the code: only the host's device has it
    min: GAMES[room.choice].min,
    players: room.players.map((p) => ({ id: p.id, name: p.name, face: p.face, crown: p.crown ?? 0, total: p.total, online: online(p) })),
    game: room.reading ? { phase: 'rules', step: 'rules', done: [...room.reading] }
      : room.game && GAMES[room.playing].view(room.game, player, room),
  };
}

function push(room) {
  for (const player of room.players) {
    if (!player.streams.size) continue;
    const data = `data: ${JSON.stringify(view(room, player))}\n\n`;
    for (const stream of player.streams) stream.write(data);
  }
}

function expireIfEmpty(room) {
  clearTimeout(room.timers.empty);
  if (room.players.some(online)) return;
  room.timers.empty = setTimeout(() => rooms.delete(room.code), EMPTY_LIFE);
  room.timers.empty.unref();
}

function handOver(room) {
  const next = room.players.find(online) ?? room.players[0];
  room.host = next ? next.id : null;
}

function connect(code, token, stream) {
  const { room, player } = member(code, token);
  player.streams.add(stream);
  if (player.id === room.host) clearTimeout(room.timers.host);
  expireIfEmpty(room);
  push(room);
  return () => {
    if (!player.streams.delete(stream) || online(player)) return;
    if (player.id === room.host) {
      clearTimeout(room.timers.host);
      room.timers.host = setTimeout(() => {
        if (player.id === room.host && !online(player) && room.players.some(online)) { handOver(room); push(room); }
      }, HOST_GRACE);
      room.timers.host.unref();
    }
    expireIfEmpty(room);
    push(room);
  };
}

function remove(room, player) {
  room.players = room.players.filter((p) => p !== player);
  room.reading?.delete(player.id);
  if (room.game) GAMES[room.playing].left?.(room.game, player, room);
  for (const stream of player.streams) stream.end('event: bye\ndata: {}\n\n');
  player.streams.clear();
  if (!room.players.length) {
    clearTimeout(room.timers.empty);
    rooms.delete(room.code);
    return;
  }
  if (player.id === room.host) handOver(room);
}

function act(code, token, msg) {
  const { room, player } = member(code, token);
  const isHost = player.id === room.host;
  const hostOnly = () => { if (!isHost) throw new Oops('Ye sirf host kar sakte hain.', 403); };

  switch (msg.type) {
    case 'leave':
      remove(room, player);
      break;
    case 'remove': {
      hostOnly();
      const target = room.players.find((p) => p.id === msg.id && p !== player);
      if (target) remove(room, target);
      break;
    }
    case 'crown': // 1 for finding every hidden ticket, 2 for the circus tickets too
      player.crown = [0, 1, 2].includes(msg.level) ? msg.level : 0;
      break;
    case 'face': {
      if (room.playing) throw new Oops('Game ke beech mein avatar nahi badal sakte.');
      const name = msg.name === undefined ? player.name : cleanName(msg.name);
      checkName(room, name, player);
      checkFace(room, msg.face, player);
      Object.assign(player, { name, face: msg.face });
      break;
    }
    case 'choose':
      hostOnly();
      if (room.playing) throw new Oops('Pehle is tent se bahar aao.');
      if (!Object.hasOwn(GAMES, msg.game)) throw new Oops('Ye game abhi ready nahi hai.');
      room.choice = msg.game;
      break;
    case 'start': {
      hostOnly();
      const { min } = GAMES[room.choice];
      if (room.players.length < min) throw new Oops(`Kam se kam ${min} log chahiye.`);
      if (room.reading) break; // a double tap
      // Playing again from inside the tent starts at once. Walking in from outside
      // always begins with the rules, and with everyone saying they are ready.
      if (room.game) room.game = GAMES[room.playing].start(room);
      else { room.playing = room.choice; room.reading = new Set([player.id]); }
      break;
    }
    case 'ready':
      room.reading?.add(player.id);
      break;
    case 'begin': {
      hostOnly();
      if (!room.reading) break; // a double tap
      const { min } = GAMES[room.playing];
      if (room.players.length < min) throw new Oops(`Kam se kam ${min} log chahiye.`);
      room.reading = null;
      room.game = GAMES[room.playing].start(room);
      break;
    }
    case 'lobby':
      hostOnly();
      room.playing = room.game = room.reading = null;
      break;
    default: {
      if (!room.game) throw new Oops('Abhi koi game nahi chal raha.', 409);
      const problem = GAMES[room.playing].act(room.game, player, msg, isHost, room);
      if (problem) throw new Oops(problem);
      if (problem === false) return;
    }
  }
  push(room);
}

module.exports = { create, look, family, scoreboard, removeFamily, join, connect, act, member, Oops };
