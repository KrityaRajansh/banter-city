// The morning after, once every ticket is found. Nothing is hidden here: the
// circus is packing up, and its photos hang on a rope to look at and share.
import { art, parrot } from './art.js';
import { h, load } from './store.js';
import { $, calm, pick, say } from './ui.js';
import { play } from './sound.js';
import { CHARACTERS, face } from './characters.js';
import { known } from './family.js';
import { drawn, picture } from './certificate.js';
import { PHOTOS, groupPhoto } from './photos.js';

const { p, oval, svg, range, flower, RED, HALDI, PAPER, MOR, DEEP, INK } = art;

/* ---------- The empty ground ---------- */
const morning = () => svg('0 0 1400 260', p(oval(1010, 190, 84), HALDI), range(9, (i) => { const a = Math.PI + (i * Math.PI) / 8; return p(`M${1010 + Math.cos(a) * 104},${190 + Math.sin(a) * 104} L${1010 + Math.cos(a) * 138},${190 + Math.sin(a) * 138}`, 'none', 5); }),
  p('M-900,190 Q-300,110 200,180 Q520,100 860,178 Q1160,110 1500,180 Q1900,110 2300,190 L2300,280 L-900,280Z', '#5d9b3c', 5));
const packed = () => svg('0 0 420 200', p('M70,150 L104,14', 'none', 7), p('M104,16 L146,28 L100,44Z', HALDI, 4),
  p('M10,184 Q24,120 92,96 Q136,60 190,104 Q246,96 268,184Z', PAPER), p('M44,184 Q52,130 98,98 L126,84 Q104,130 106,184Z M160,184 Q150,120 164,86 Q196,100 214,184Z', RED, 4), p('M10,184 Q24,170 40,184 Q56,170 72,184', 'none', 4),
  p('M288,112 L396,112 L396,184 L288,184Z', '#c98d4f'), p('M288,136 L396,136 M288,160 L396,160', 'none', 3.5), p('M306,66 L380,66 L380,112 L306,112Z', '#a8431d'), flower(343, 89, 9), `<text x="342" y="154" font-family="Yatra One" font-size="21" fill="${INK}" text-anchor="middle">HO GAYA</text>`);
const camera = () => svg('0 0 190 200', p('M94,96 L48,194 M94,96 L96,194 M94,96 L142,194', 'none', 8), p('M46,36 L126,36 L126,100 L46,100Z', '#8a5228'), p('M126,48 L146,44 L146,92 L126,88Z', INK, 4), p('M146,42 L166,36 L166,100 L146,94Z', HALDI), p(oval(168, 68, 7, 26), DEEP, 4), p('M48,30 Q8,34 4,122 Q20,134 38,120 Q46,82 62,34Z', INK, 4), p('M96,36 L96,14 L128,14 L128,28 L96,28', MOR, 4));

/* ---------- Names ---------- */
let people = {}; // avatar: name
const nameOf = (id) => people[id] ?? CHARACTERS.find((c) => c.id === id).name;
let family = '', asked = 0;
function onlyMe() {
  family = '';
  const name = load('player', '');
  people = name ? { [load('face', 'bakri')]: name } : {};
}
// Whoever has played with the family you used last on this device
async function meetFamily() {
  const list = known(), last = load('family', '');
  const { code } = list.find((f) => f.code === last) ?? {};
  if (!code || Date.now() - asked < 30000) return;
  asked = Date.now();
  try {
    const found = await ask('family', { code });
    if ($('album').hidden) return;
    const wearing = {};
    for (const { name, face: id } of found.people) (wearing[id] ??= []).push(name);
    family = found.name;
    people = Object.fromEntries(Object.entries(wearing).map(([id, names]) => [id, names.slice(0, 2).join(' aur ')]));
    hang();
  } catch { /* the avatars' own names are fine too */ }
}

/* ---------- The rope ---------- */
let ask;
const place = $('album');
const wall = h('div', { className: 'wall' });
const GROUP = { id: 'group', caption: () => (family ? `${family} ki asli photo. Sab hil gaye!` : 'Bakaitpur ki asli photo. Sab hil gaye!') };
const ALL = [GROUP, ...PHOTOS];
const drawings = new Map();
const snaps = new Map(ALL.map((photo) => {
  const words = h('span', { className: 'quip' }), print = h('span', { className: 'print' });
  const el = h('button', { type: 'button', className: `plain snap snap-${photo.id}`, onclick: () => { play('tap'); open(photo); } }, h('span', { className: 'paper' }, print, words));
  wall.append(el);
  return [photo.id, { el, words, print }];
}));
function group() {
  drawings.set('group', groupPhoto({ me: load('face', 'bakri'), crown: Number(load('crown', 0)), names: people }));
  snaps.get('group').print.innerHTML = drawings.get('group');
}
function hang() {
  for (const photo of PHOTOS) if (!drawings.has(photo.id)) {
    drawings.set(photo.id, photo.draw());
    snaps.get(photo.id).print.innerHTML = drawings.get(photo.id);
  }
  group();
  for (const photo of ALL) snaps.get(photo.id).words.textContent = photo.caption(nameOf);
}

const shutter = h('button', { type: 'button', className: 'plain shutter', ariaLabel: 'Bandar photographer: nayi group photo lo' }, face('bandar'), h('span', { innerHTML: camera() }), h('span', { className: 'hoarding' }, h('b', {}, 'Ek photo aur!')));
const ORDERS = ['Smile! ...Phir se koi hil gaya.', 'Sab camera mein dekho. Meri taraf nahi!', 'Lambe log peeche! Peeche matlab PEECHE!', '3, 2, 1... arre, cover hatana bhool gaya.', 'Perfect! Bas teen logon ki aankhen band hain.'];
let order = 0;
shutter.onclick = () => {
  play('pop');
  group();
  say(shutter, ORDERS[order++ % ORDERS.length], 2600);
  if (!calm) {
    const flash = h('i', { className: 'flash' });
    place.append(flash);
    flash.animate([{ opacity: 0.9 }, { opacity: 0 }], 500).finished.then(() => flash.remove());
  }
  snaps.get('group').el.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
};
const mithu = h('button', { type: 'button', className: 'plain mithu', ariaLabel: 'Mithu Maharaj: future aur certificate' }, h('span', { innerHTML: parrot() }), h('span', { className: 'hoarding' }, h('b', {}, 'Mithu Maharaj'), h('small', {}, 'Certificate yahan')));
place.append(h('div', { className: 'morning', ariaHidden: 'true', innerHTML: morning() }), wall,
  h('div', { className: 'packing' }, h('div', { className: 'heap', ariaHidden: 'true', innerHTML: packed() }), shutter, mithu));

export function raiseAlbum(call, meetMithu) {
  ask = call;
  mithu.onclick = meetMithu;
  place.hidden = false;
  onlyMe();
  hang();
}
export function dropAlbum() { place.hidden = true; }
// Names are looked up when someone comes to see the photos, so a new cousin is
// there after their first game.
new IntersectionObserver((news) => {
  if (!news.at(-1).isIntersecting) return;
  if (!family) { onlyMe(); hang(); }
  meetFamily();
}).observe(place);

/* ---------- One photo, big ---------- */
let showing, file, turn = 0;
async function open(photo) {
  showing = photo;
  const words = photo.caption(nameOf);
  $('photo-title').textContent = words;
  $('photo-print').innerHTML = drawings.get(photo.id);
  $('photo-save').hidden = $('photo-share').hidden = true;
  if (!$('photo-box').open) $('photo-box').showModal();
  $('photo-box').scrollTop = 0;
  const mine = ++turn;
  const blob = await print(photo, words);
  if (mine !== turn) return; // already looking at another one
  URL.revokeObjectURL($('photo-save').href);
  $('photo-save').href = URL.createObjectURL(blob);
  $('photo-save').download = `bakaitpur-${photo.id}.png`;
  file = new File([blob], `bakaitpur-${photo.id}.png`, { type: 'image/png' });
  $('photo-save').hidden = false;
  $('photo-share').hidden = !navigator.canShare?.({ files: [file] });
}
$('photo-next').onclick = () => { play('tap'); open(ALL[(ALL.indexOf(showing) + 1) % ALL.length]); };
$('photo-share').onclick = () => navigator.share({ files: [file] }).catch(() => {});

// A drawing turned into a picture can't see the page's fonts, so it carries one along
let letters;
const lettering = () => (letters ??= fetch('/fonts/yatra-one-latin.woff2').then((res) => res.blob()).then((blob) => new Promise((done) => {
  const reader = new FileReader();
  reader.onload = () => done(`@font-face{font-family:"Yatra One";src:url(${reader.result})}`);
  reader.readAsDataURL(blob);
})).catch(() => { letters = undefined; return ''; }));

// The photo with its white edge and caption, as a picture to keep
async function print(photo, words) {
  const W = 1080, edge = 44, wide = W - edge * 2, high = Math.round(photo === GROUP ? (wide * 440) / 640 : (wide * 300) / 400);
  await document.fonts.load('400 60px "Yatra One"');
  const image = await picture(drawn(drawings.get(photo.id)), wide, high, await lettering());
  const canvas = document.createElement('canvas');
  const c = canvas.getContext('2d');
  const font = '400 56px "Yatra One"';
  c.font = font;
  const lines = [''];
  for (const word of words.split(' ')) {
    const longer = `${lines.at(-1)} ${word}`.trim();
    if (c.measureText(longer).width > wide - 30) lines.push(word); else lines[lines.length - 1] = longer;
  }
  canvas.width = W;
  canvas.height = edge + high + 40 + lines.length * 68 + 88;
  c.fillStyle = '#fffaf0';
  c.fillRect(0, 0, W, canvas.height);
  c.drawImage(image, edge, edge);
  c.strokeStyle = INK;
  c.lineWidth = 7;
  c.strokeRect(edge, edge, wide, high);
  c.textAlign = 'center';
  c.fillStyle = INK;
  c.font = font;
  lines.forEach((line, i) => c.fillText(line, W / 2, edge + high + 86 + i * 68, wide));
  c.fillStyle = '#b32a19';
  c.font = '400 34px "Yatra One"';
  c.fillText('Bakaitpur', W / 2, canvas.height - 34);
  return new Promise((done) => canvas.toBlob(done, 'image/png'));
}
