// Serves the site and runs the parties. No dependencies.
//   GET  /j/CODE             the fairground, with that party in it
//   GET  /api/look           which characters are taken
//   POST /api/new, /api/join get a seat in a party
//   POST /api/family         the names in a family, for whoever has its code
//   POST /api/scoreboard     everything a family has won so far
//   POST /api/delete-family  forget a family, for whoever has its code
//   GET  /api/live           live updates for one player
//   GET  /api/seat           is this player still in the party?
//   POST /api/act            something a player did
//   GET  /api/songs?q=       song search
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const rooms = require('./party/rooms.js');
const songs = require('./party/songs.js');
const dummies = require('./party/dummies.js');

const ROOT = path.join(__dirname, 'public');
const PORT = process.env.PORT || 3000;
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};

// Addresses that phones on the same Wi-Fi can use, most likely one first
function wifiAddresses() {
  const rank = (ip) => (ip.startsWith('192.168.') ? 0 : ip.startsWith('10.') ? 1 : 2);
  return Object.entries(os.networkInterfaces())
    .filter(([name]) => !/vethernet|virtual|vmware|docker|wsl/i.test(name))
    .flatMap(([, list]) => list)
    .filter((net) => net.family === 'IPv4' && !net.internal && !net.address.startsWith('169.254.'))
    .map((net) => net.address)
    .sort((a, b) => rank(a) - rank(b));
}

const ownComputer = (req) => /^(::1|127\.|::ffff:127\.)/.test(req.socket.remoteAddress);

// Simple limits per visitor, reset every minute
const LIMITS = { new: 20, family: 30, scoreboard: 30, 'delete-family': 10, join: 60, look: 60, act: 900, songs: 300, live: 120 };
let used = new Map();
setInterval(() => { used = new Map(); }, 60_000).unref();
function limit(req, what) {
  const key = what + req.socket.remoteAddress;
  const n = (used.get(key) ?? 0) + 1;
  used.set(key, n);
  if (n > LIMITS[what]) throw new rooms.Oops('Thoda dheere! Ek minute ruko.', 429);
}

function json(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
}

async function body(req, most = 4096) {
  let text = '';
  for await (const chunk of req) {
    text += chunk;
    if (text.length > most) throw new rooms.Oops('Bahut lamba ho gaya.', 413);
  }
  let data;
  try { data = JSON.parse(text); } catch { /* handled below */ }
  if (!data || typeof data !== 'object') throw new rooms.Oops('Ye samajh nahi aaya.');
  return data;
}

function live(req, res, query) {
  rooms.member(query.get('code'), query.get('token')); // throws before the stream opens
  res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' });
  res.write('retry: 1500\n\n');
  const leave = rooms.connect(query.get('code'), query.get('token'), res);
  const beat = setInterval(() => res.write(': still here\n\n'), 15_000);
  res.on('close', () => { clearInterval(beat); leave(); });
}

async function api(req, res, url) {
  const what = url.pathname.slice(5);
  const route = `${req.method} ${what}`;
  if (Object.hasOwn(LIMITS, what)) limit(req, what);
  switch (route) {
    case 'POST new': { const b = await body(req); return json(res, 200, rooms.create(b)); }
    case 'POST join': { const b = await body(req); return json(res, 200, rooms.join(b.code, b.name, b.face)); }
    case 'POST family': { const b = await body(req); return json(res, 200, rooms.family(b.code)); }
    case 'POST scoreboard': return json(res, 200, rooms.scoreboard(await body(req)));
    case 'POST delete-family': { const b = await body(req); rooms.removeFamily(b.familyCode); return json(res, 200, {}); }
    case 'POST act': { const b = await body(req, 30_000); if (b.type === 'pick') await learnSong(b); rooms.act(b.code, b.token, b); return json(res, 200, {}); }
    case 'GET look': return json(res, 200, rooms.look(url.searchParams.get('code')));
    case 'GET seat': rooms.member(url.searchParams.get('code'), url.searchParams.get('token')); return json(res, 200, {});
    case 'GET live': return live(req, res, url.searchParams);
    case 'GET songs':
      try {
        return json(res, 200, await songs.search(url.searchParams.get('q')));
      } catch (err) {
        console.error('Song search:', err.message);
        throw new rooms.Oops('Gaane wali dukaan band hai. Ek minute baad try karo.', 502);
      }
    // The QR code can't say "localhost", so your own computer may ask for its Wi-Fi address
    case 'GET wifi': {
      const ip = ownComputer(req) && wifiAddresses()[0];
      return json(res, 200, { url: ip ? `http://${ip}:${PORT}` : null });
    }
    case 'POST dummies': {
      if (!ownComputer(req) || !/^(localhost|127\.0\.0\.1)(:|$)/.test(req.headers.host)) throw new rooms.Oops('Yahan kuch nahi hai.', 404);
      const b = await body(req);
      dummies.toggle(b.code, b.token);
      return json(res, 200, {});
    }
    default: throw new rooms.Oops('Yahan kuch nahi hai.', 404);
  }
}

async function learnSong({ code, token, song }) {
  rooms.member(code, token); // only for people in a party
  try {
    await songs.learn(song);
  } catch (err) {
    console.error('Song lookup:', err.message);
    throw new rooms.Oops('Gaane wali dukaan mein rush hai. Phir se dabao.', 502);
  }
}

function file(res, name) {
  const full = path.join(ROOT, name);
  if (!full.startsWith(ROOT + path.sep)) {
    res.writeHead(403).end('Forbidden');
    return;
  }
  fs.readFile(full, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Yahan koi tent nahi hai.');
      return;
    }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(full)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  let url, name;
  try {
    url = new URL(req.url, 'http://x');
    name = decodeURIComponent(url.pathname);
  } catch {
    res.writeHead(400).end('Bad request');
    return;
  }
  if (name.startsWith('/api/')) {
    try {
      await api(req, res, url);
    } catch (err) {
      if (!err.status) console.error(err);
      if (!res.headersSent) json(res, err.status || 500, { error: err.status ? err.message : 'Kuch gadbad ho gayi.' });
      else res.end();
    }
    return;
  }
  if (/^\/j\/[a-z]{4}$/i.test(name)) name = '/index.html';
  if (name.endsWith('/')) name += 'index.html';
  file(res, name);
});

server.on('error', (err) => {
  if (err.code !== 'EADDRINUSE') throw err;
  console.error(`\nBakaitpur is already running at http://localhost:${PORT} (or something else is using port ${PORT}).`);
  process.exit(1);
});
server.listen(PORT, () => {
  console.log(`\nBakaitpur is open:  http://localhost:${PORT}`);
  for (const ip of wifiAddresses()) console.log(`Phones on the same Wi-Fi:  http://${ip}:${PORT}`);
});
