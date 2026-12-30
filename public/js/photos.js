// Ways to place a drawing inside another one, and the group photo.
import { art } from './art.js';
import { CHARACTERS, face } from './characters.js';

const { p, oval, svg, range, RED, PAPER, MOR, INK, PINK, GREEN } = art;
const WOOD = '#8a5228';

// Stands a drawing on a spot: x is its middle, y is the floor.
// over: more drawing in its own coordinates, so it moves with it
export function stand(drawing, x, y, height, { flip = false, lean = 0, hide = [], opacity = 1, squash = 1, part, over = '', shadow = false } = {}) {
  if (typeof drawing === 'string') {
    const box = document.createElement('div');
    box.innerHTML = drawing;
    drawing = box.firstElementChild;
  }
  for (const name of [hide].flat()) for (const el of drawing.querySelectorAll(`.${name}`)) el.remove();
  let [left, top, wide, high] = drawing.getAttribute('viewBox').split(' ').map(Number);
  const scale = height / high;
  if (part) { top += high * part[0]; high *= part[1] - part[0]; } // only a slice of it
  let inside = drawing.innerHTML + over;
  if (shadow) inside = inside.replace(/(fill|stroke)="(?!none|url)[^"]*"/g, `$1="${INK}"`);
  return `<g transform="translate(${x} ${y}) rotate(${lean}) scale(${flip ? -1 : 1} ${squash})" opacity="${opacity}"><svg x="${(-wide * scale) / 2}" y="${-high * scale}" width="${wide * scale}" height="${high * scale}" viewBox="${left} ${top} ${wide} ${high}" style="overflow:${part ? 'hidden' : 'visible'}">${inside}</svg></g>`;
}
// A character. The guard sleeps with one pair of eyes and wakes with the other.
export const put = (id, x, y, height, { crown = 0, hide = id === 'chowkidar' ? 'eyes-shut' : [], ...how } = {}) => stand(face(id, crown).firstElementChild, x, y, height, { hide, ...how });

const room = (wall, floor, y = 236) => `<rect width="640" height="440" fill="${wall}"/>` + p(`M-10,${y} Q200,${y - 10} 650,${y} L650,450 L-10,450Z`, floor, 4);

// Everyone together, with you in the middle. Bandar is behind the camera, with a
// finger over it, and Bhoot has never come out well in photos.
export function groupPhoto({ me, crown }) {
  const others = CHARACTERS.map((c) => c.id).filter((id) => id !== me && id !== 'bakri' && id !== 'bandar').sort(() => Math.random() - 0.5);
  const rows = [[6, 104, 208, 124], [7, 90, 318, 128], [others.length - 12, 128, 428, 132]]; // how many, how far apart, floor, height
  return svg('0 0 640 440', room('#f7d27c', GREEN, 170), p('M-10,22 Q160,64 320,24 Q480,64 650,22', 'none', 4),
    range(13, (i) => { const x = 14 + i * 51, y = 24 + 20 * Math.sin(((x % 320) / 320) * Math.PI); return p(`M${x - 13},${y} L${x + 13},${y} L${x},${y + 26}Z`, [RED, MOR, PAPER, PINK][i % 4], 3); }),
    rows.map(([count, gap, y, height], r) => range(count, (i) => {
      const middle = r === 1 && i === 3;
      const id = middle ? me : others.pop();
      return put(id, (r === 2 ? 270 : 320) + (i - (count - 1) / 2) * gap, y, middle ? height * 1.16 : height, { crown: middle ? crown : 0, lean: middle ? 0 : Math.random() * 16 - 8, flip: !middle && Math.random() < 0.3, ...(id === 'chowkidar' && !middle && { hide: 'eyes-open' }), opacity: id === 'bhoot' && !middle ? 0.22 : 1 });
    })).join(''),
    p('M-20,-20 L112,-20 Q150,10 126,44 Q96,74 52,58 Q10,44 -20,60Z', WOOD, 5), p('M84,-20 Q128,-8 118,24 Q104,40 84,30', '#e9bd8c', 4));
}
