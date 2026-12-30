// Song search, using Apple's free iTunes Search API. It gives 30-second previews.
// Apple allows roughly 20 searches a minute from one internet connection, so each
// browser asks Apple itself (public/js/gaana.js). This is the backup, and it looks
// up the song somebody picked, so that a browser can't make one up.
const cache = new Map(); // search text -> songs
const known = new Map(); // song id -> song
const asking = new Map(); // search text -> the answer on its way
const trim = (map, max) => { while (map.size > max) map.delete(map.keys().next().value); };

async function search(text) {
  const term = String(text ?? '').trim().toLowerCase().slice(0, 80);
  if (term.length < 2) return [];
  if (cache.has(term)) return cache.get(term);
  // Several people typing the same thing share one search.
  if (!asking.has(term)) asking.set(term, ask(term).finally(() => asking.delete(term)));
  return asking.get(term);
}

async function ask(term) {
  const url = 'https://itunes.apple.com/search?' + new URLSearchParams({ term, country: 'IN', media: 'music', entity: 'song', limit: '12' });
  const res = await fetch(url, { signal: AbortSignal.timeout(7000) });
  if (!res.ok) throw new Error(`iTunes said ${res.status}`);
  const songs = remember(await res.json()).slice(0, 8);
  cache.set(term, songs);
  trim(cache, 500);
  return songs;
}

function remember({ results }) {
  const songs = results.filter((r) => r.previewUrl && r.trackId)
    .map((r) => ({ id: String(r.trackId), title: r.trackName, artist: r.artistName, art: r.artworkUrl100, preview: r.previewUrl, link: r.trackViewUrl }));
  for (const song of songs) { known.delete(song.id); known.set(song.id, song); }
  trim(known, 6000);
  return songs;
}

// Makes sure we know the song with this id.
async function learn(id) {
  if (known.has(String(id)) || !/^\d{1,15}$/.test(id)) return;
  for (let tries = 1; ; tries++) {
    const res = await fetch('https://itunes.apple.com/lookup?' + new URLSearchParams({ id, country: 'IN' }), { signal: AbortSignal.timeout(7000) });
    if (res.ok) return void remember(await res.json());
    if (tries === 4) throw new Error(`iTunes said ${res.status}`);
    await new Promise((done) => setTimeout(done, 2500)); // the limit clears by itself
  }
}

module.exports = { search, learn, get: (id) => known.get(String(id)) };
