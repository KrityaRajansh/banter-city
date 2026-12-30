// The morning after, once every ticket is found. Nothing is hidden here: the
// circus is packing up, and its photos hang on a rope to look at and share.
import { art, goat, parrot } from './art.js';
import { h, load } from './store.js';
import { $, calm, say } from './ui.js';
import { play } from './sound.js';
import { face } from './characters.js';
import { drawn, picture } from './certificate.js';
import { PHOTOS, groupPhoto } from './photos.js';

const { p, oval, svg, range, flower, RED, HALDI, PAPER, MOR, DEEP, INK } = art;

/* ---------- The empty ground ---------- */
const morning = () => svg('0 0 1400 260', p(oval(1010, 190, 84), HALDI), range(9, (i) => { const a = Math.PI + (i * Math.PI) / 8; return p(`M${1010 + Math.cos(a) * 104},${190 + Math.sin(a) * 104} L${1010 + Math.cos(a) * 138},${190 + Math.sin(a) * 138}`, 'none', 5); }),
  p('M-900,190 Q-300,110 200,180 Q520,100 860,178 Q1160,110 1500,180 Q1900,110 2300,190 L2300,280 L-900,280Z', '#5d9b3c', 5));
const packed = () => svg('0 0 420 200', p('M70,150 L104,14', 'none', 7), p('M104,16 L146,28 L100,44Z', HALDI, 4),
  p('M10,184 Q24,120 92,96 Q136,60 190,104 Q246,96 268,184Z', PAPER), p('M44,184 Q52,130 98,98 L126,84 Q104,130 106,184Z M160,184 Q150,120 164,86 Q196,100 214,184Z', RED, 4), p('M10,184 Q24,170 40,184 Q56,170 72,184', 'none', 4),
  p('M288,112 L396,112 L396,184 L288,184Z', '#c98d4f'), p('M288,136 L396,136 M288,160 L396,160', 'none', 3.5), p('M306,66 L380,66 L380,112 L306,112Z', '#a8431d'), flower(343, 89, 9));
const scrap = () => svg('0 0 60 50', p('M4,10 L50,4 L56,40 L30,46 L8,38Z', '#fffaf0', 4), p('M14,16 L44,12 L47,32 L18,34Z', HALDI, 3));
const camera = () => svg('0 0 190 200', p('M94,96 L48,194 M94,96 L96,194 M94,96 L142,194', 'none', 8), p('M46,36 L126,36 L126,100 L46,100Z', '#8a5228'), p('M126,48 L146,44 L146,92 L126,88Z', INK, 4), p('M146,42 L166,36 L166,100 L146,94Z', HALDI), p(oval(168, 68, 7, 26), DEEP, 4), p('M48,30 Q8,34 4,122 Q20,134 38,120 Q46,82 62,34Z', INK, 4), p('M96,36 L96,14 L128,14 L128,28 L96,28', MOR, 4));

/* ---------- The rope ---------- */
const place = $('album');
const wall = h('div', { className: 'wall' });
const GROUP = { id: 'group', about: 'Sabki group photo. Ek kona kisi ne kha liya hai', draw: () => groupPhoto({ me: load('face', 'bakri'), crown: Number(load('crown', 0)) }) };
const ALL = [...PHOTOS.slice(0, 3), GROUP, ...PHOTOS.slice(3)];
const drawings = new Map();
const snaps = new Map(ALL.map((photo) => {
  const print = h('span', { className: 'print' });
  const el = h('button', { type: 'button', className: `plain snap snap-${photo.id}`, ariaLabel: photo.about, onclick: () => { play('tap'); open(photo); } }, h('span', { className: 'paper' }, print));
  wall.append(el);
  return [photo.id, { el, print }];
}));
function develop(photo) {
  drawings.set(photo.id, photo.draw());
  snaps.get(photo.id).print.innerHTML = drawings.get(photo.id);
}

// The camera takes the group photo again, and nobody stands where they were
const shutter = h('button', { type: 'button', className: 'plain shutter', ariaLabel: 'Bandar photographer: nayi group photo lo' }, face('bandar'), h('span', { innerHTML: camera() }), h('span', { className: 'hoarding' }, h('b', {}, 'Ek photo aur!')));
const ORDERS = ['Smile! ...Phir se koi hil gaya.', 'Sab camera mein dekho. Meri taraf nahi!', 'Lambe log peeche! Peeche matlab PEECHE!', '3, 2, 1... arre, cover hatana bhool gaya.', 'Perfect! Bas teen logon ki aankhen band hain.'];
let order = 0;
shutter.onclick = () => {
  play('pop');
  develop(GROUP);
  say(shutter, ORDERS[order++ % ORDERS.length], 2600);
  if (calm) return;
  const flash = h('i', { className: 'flash' });
  place.append(flash);
  flash.animate([{ opacity: 0.9 }, { opacity: 0 }], 500).finished.then(() => flash.remove());
};
const eater = h('button', { type: 'button', className: 'plain eater', ariaLabel: 'Bakri, muh mein photo ka kona', onclick: () => play('burp') }, h('span', { innerHTML: goat() }), h('span', { className: 'scrap', innerHTML: scrap() }));
const mithu = h('button', { type: 'button', className: 'plain mithu', ariaLabel: 'Mithu Maharaj: future aur certificate' }, h('span', { innerHTML: parrot() }), h('span', { className: 'hoarding' }, h('b', {}, 'Certificate')));
place.append(h('div', { className: 'morning', ariaHidden: 'true', innerHTML: morning() }), wall,
  h('div', { className: 'packing' }, h('div', { className: 'heap', ariaHidden: 'true', innerHTML: packed() }), shutter, eater, mithu));

export function raiseAlbum(meetMithu) {
  mithu.onclick = meetMithu;
  place.hidden = false;
  for (const photo of PHOTOS) if (!drawings.has(photo.id)) develop(photo);
  develop(GROUP);
}
export function dropAlbum() { place.hidden = true; }
// The avatar in the middle may have been changed meanwhile
new IntersectionObserver((news) => { if (news.at(-1).isIntersecting) develop(GROUP); }).observe(place);

/* ---------- One photo, big ---------- */
// Where Bakri bit the group photo, from its right and bottom edges. The same
// bites are in album.css, as parts of the photo's width.
const BITES = [[0.02, 0.15, 0.055], [0.06, 0.07, 0.07], [0.15, 0.02, 0.055], [0.05, 0, 0.07]];
let showing, file, turn = 0;
async function open(photo) {
  showing = photo;
  $('photo-box').setAttribute('aria-label', photo.about);
  $('photo-print').innerHTML = drawings.get(photo.id);
  $('photo-save').hidden = $('photo-share').hidden = true;
  $('photo-print').classList.toggle('nibbled', photo === GROUP);
  if (!$('photo-box').open) $('photo-box').showModal();
  $('photo-box').scrollTop = 0;
  const mine = ++turn;
  const blob = await print(photo);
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

// The photo with its white edge, as a picture to keep
async function print(photo) {
  const W = 1200, edge = 40, wide = W - edge * 2, high = Math.round(photo === GROUP ? (wide * 440) / 640 : (wide * 300) / 400);
  const image = await picture(drawn(drawings.get(photo.id)), wide, high, '');
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = high + edge * 2;
  const c = canvas.getContext('2d');
  c.fillStyle = '#fffaf0';
  c.fillRect(0, 0, W, canvas.height);
  c.drawImage(image, edge, edge);
  c.strokeStyle = INK;
  c.lineWidth = 7;
  c.strokeRect(edge, edge, wide, high);
  if (photo === GROUP) {
    c.fillStyle = '#fff'; // a see-through bite turns black in some chat apps
    for (const [x, y, r] of BITES) { c.beginPath(); c.arc(W * (1 - x), canvas.height - W * y, W * r, 0, 7); c.fill(); }
  }
  return new Promise((done) => canvas.toBlob(done, 'image/png'));
}
