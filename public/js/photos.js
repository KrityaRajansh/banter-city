// The photos on the last scene. Every caption uses the name of whoever plays as
// that avatar, so the same joke lands on a different cousin in every family.
import { art } from './art.js';
import { CHARACTERS, face } from './characters.js';

const { p, oval, g, svg, range, flower, RED, HALDI, PAPER, MOR, DEEP, INK, PINK, GREEN } = art;
const BLUE = '#8fc4c0', WOOD = '#8a5228', SAND = '#dba463';
const escape = (text) => text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const write = (x, y, size, text, fill = INK) => `<text x="${x}" y="${y}" font-family="Yatra One" font-size="${size}" fill="${fill}" text-anchor="middle">${text}</text>`;

// Stands a character on a spot: x is their middle, y is the floor
function put(id, x, y, height, { flip = false, lean = 0, hide = '', crown = 0, opacity = 1, part } = {}) {
  const drawing = face(id, crown).firstElementChild;
  let [left, top, wide, high] = drawing.getAttribute('viewBox').split(' ').map(Number);
  const scale = height / high;
  if (part) { top += high * part[0]; high *= part[1] - part[0]; } // only a slice of them
  if (hide) drawing.querySelector(`.${hide}`).remove();
  return `<g transform="translate(${x} ${y}) rotate(${lean}) scale(${flip ? -1 : 1} 1)" opacity="${opacity}"><svg x="${(-wide * scale) / 2}" y="${-high * scale}" width="${wide * scale}" height="${high * scale}" viewBox="${left} ${top} ${wide} ${high}" style="overflow:${part ? 'hidden' : 'visible'}">${drawing.innerHTML}</svg></g>`;
}
const room = (sky, floor, y = 236) => `<rect width="640" height="440" fill="${sky}"/>` + p(`M-10,${y} Q200,${y - 12} 650,${y} L650,450 L-10,450Z`, floor, 4);
const small = (...parts) => svg('0 0 400 300', ...parts);

const eatenHat = () => `<g transform="translate(200 190) rotate(-24)">${p('M-28,0 L-34,-46 Q0,-58 34,-46 L30,-24 Q20,-30 18,-18 Q8,-22 8,-8 L4,2Z', DEEP, 4)}${p('M-28,-2 L-30,-14 Q-10,-20 8,-18 L4,2Z', HALDI, 3)}${p('M-46,2 Q0,18 26,4 Q18,-8 4,-2 Q-20,4 -44,-6Z', DEEP, 4)}</g>`;
const chair = () => p('M150,250 L146,286 M250,250 L254,286 M160,190 L156,96 M240,190 L244,96', 'none', 8) + p('M150,90 L250,90 L246,130 L154,130Z', RED) + p('M142,190 L258,190 L264,218 L136,218Z', WOOD) + p('M146,218 L144,280 M254,218 L256,280', 'none', 8);
const magicBox = (x) => p(`M${x - 52},206 L${x + 52},206 L${x + 46},288 L${x - 46},288Z`, MOR) + flower(x, 248, 13);

// caption(n): n('bakri') is that avatar's player, or just "Bakri"
export const PHOTOS = [
  { id: 'hat', faces: ['bakri', 'ringmaster'], caption: (n) => `${n('bakri')} ne ${n('ringmaster')} ki hat kha li!`,
    draw: () => small(room(BLUE, GREEN), put('ringmaster', 98, 292, 246, { hide: 'tophat' }), put('bakri', 290, 290, 176, { flip: true }), eatenHat(), write(48, 50, 44, '?')) },
  { id: 'dadi', faces: ['dadi', 'superdadi'], caption: (n) => `${n('dadi')} aur ${n('superdadi')} ek saath! Toh dono alag hain?`,
    draw: () => small(room(PINK, WOOD), put('bandar', 200, 214, 120), write(150, 96, 38, '?'), write(254, 84, 50, '?'), put('dadi', 98, 288, 204), put('superdadi', 298, 288, 214)) },
  { id: 'nap', faces: ['sher', 'chowkidar'], caption: (n) => `${n('sher')}: "Hilna mat. ${n('chowkidar')} so rahe hain."`,
    draw: () => small(room(DEEP, MOR), put('sher', 268, 290, 226), put('chowkidar', 142, 292, 218, { lean: 13, hide: 'eyes-open' }), write(120, 62, 34, 'Zzz', PAPER), write(78, 38, 22, 'zz', PAPER)) },
  { id: 'chutney', faces: ['nana', 'samosa', 'haathi'], caption: (n) => `${n('nana')} chutney le aaye. ${n('samosa')} ${n('haathi')} ke peeche!`,
    draw: () => small(room(HALDI, RED), put('samosa', 312, 262, 156, { lean: 12 }), put('haathi', 222, 290, 236), put('nana', 74, 292, 206), p('M92,206 L144,206 Q142,238 118,238 Q94,238 92,206Z', PAPER, 4), p(oval(118, 206, 26, 7), GREEN, 4)) },
  { id: 'ghost', faces: ['bhoot'], caption: (n) => `${n('bhoot')}: "Main beech mein hoon. Dikh raha hai na?"`,
    draw: () => small(room(SAND, MOR), chair(), put('bhoot', 200, 236, 196, { opacity: 0.13 }), p('M182,68 L200,24 L220,66Z', RED, 4), p(oval(200, 22, 6), HALDI, 3)) },
  { id: 'side', faces: ['mor', 'mithu'], caption: (n) => `${n('mor')} aur ${n('mithu')}, dono: "Side ho jao, photo meri hai!"`,
    draw: () => small(room(PAPER, HALDI), put('mor', 136, 288, 224, { lean: 6 }), put('mithu', 292, 286, 200, { flip: true, lean: -8 }), p('M206,40 L212,70 M232,32 L230,64 M256,42 L246,68', 'none', 5)) },
  { id: 'magic', faces: ['jaadugar', 'joker'], caption: (n) => `${n('jaadugar')} ka magic aadha hi chala. ${n('joker')} ka baaki hissa udhar!`,
    draw: () => small(room('#6a4390', HALDI), put('jaadugar', 92, 290, 224), magicBox(222), magicBox(338), put('joker', 222, 212, 190, { part: [0, 0.6], lean: -5 }), put('joker', 338, 146, 190, { part: [0.64, 1], lean: 180 }), p('M280,60 L280,84 M268,72 L292,72 M364,30 L364,46 M356,38 L372,38', 'none', 4)) },
  { id: 'auto', faces: ['auto', 'naag', 'robot', 'bandar'], caption: (n) => `${n('auto')}: "Bas 5 minute mein aaye!" (Do ghante pehle)`,
    draw: () => small(room(BLUE, '#a7a29a'), put('naag', 142, 152, 124, { lean: -8 }), put('bandar', 264, 156, 124, { lean: 10 }), put('robot', 202, 124, 112), put('auto', 202, 288, 206), p('M30,180 L86,180 M14,214 L78,214 M36,248 L88,248', 'none', 5)) },
];

// Everyone together. You stand in the middle, the others change places.
export function groupPhoto({ me, crown, names }) {
  const others = CHARACTERS.filter((c) => c.id !== me).map((c) => c.id).sort(() => Math.random() - 0.5);
  const rows = [[6, 104, 206, 112], [7, 90, 312, 116], [5, 122, 418, 118]]; // how many, how far apart, floor, height
  let tags = '';
  const people = rows.map(([count, gap, y, height], r) => range(count, (i) => {
    const middle = r === 1 && i === 3;
    const id = middle ? me : others.pop();
    const x = 320 + (i - (count - 1) / 2) * gap;
    const name = names[id];
    if (name) {
      name.split(' aur ').forEach((one, line) => {
        const size = Math.max(11, Math.min(17, (gap * 1.75) / one.length));
        tags += `<text x="${x}" y="${y + 10 + line * 14}" font-family="Yatra One" font-size="${size}" text-anchor="middle" fill="${INK}" stroke="${PAPER}" stroke-width="5" stroke-linejoin="round" paint-order="stroke">${escape(one)}</text>`;
      });
    }
    return put(id, x, y, middle ? height * 1.14 : height, { crown: middle ? crown : 0, lean: middle ? 0 : Math.random() * 14 - 7, hide: id === 'chowkidar' ? 'eyes-open' : '' });
  })).join('');
  return svg('0 0 640 440', room('#f7d27c', GREEN, 170), p('M-10,22 Q160,64 320,24 Q480,64 650,22', 'none', 4),
    range(13, (i) => { const x = 14 + i * 51, y = 24 + 20 * Math.sin((((x % 320) / 320) * Math.PI)); return p(`M${x - 13},${y} L${x + 13},${y} L${x},${y + 26}Z`, [RED, MOR, PAPER, PINK][i % 4], 3); }), people, tags);
}
