// Two birds on a branch, for the footer. Inspired by a hand-painted canvas.
// It paints itself once when it comes into view, then stays quietly alive.
const DEEP = '#2c49a3', BLUE = '#5577c6', SOFT = '#9db2df', LIGHT = '#e9e5df';
const GOLD = '#d9ab55';

// The same "random" numbers every time, so the painting never changes
const chance = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

// Tall brush strokes: light in the middle, blue closing in from the corners
function strokes() {
  const COLUMNS = 36;
  let out = '';
  for (let i = 0; i < COLUMNS; i++) {
    const t = i / (COLUMNS - 1);
    const x = 26 + t * 468;
    const edge = Math.abs(t - 0.5) * 2;
    const top = 22 + edge ** 3 * 46 + chance(i) * 26;
    const bottom = 384 - edge ** 3 * 52 - chance(i + 50) * 30;
    const upper = top + 26 + (1 - t) * 58 + Math.sin(t * 11) * 20 + chance(i + 90) * 34;
    const lower = bottom - 24 - t * 70 - Math.sin(t * 9 + 1) * 18 - chance(i + 130) * 34;
    const bands = [
      [top + 20, bottom - 20, LIGHT, 0.94], [top + 6, upper + 26, SOFT, 0.85], [lower - 26, bottom - 6, SOFT, 0.85],
      [top, upper, BLUE, 0.9], [lower, bottom, BLUE, 0.9],
      [top + 2, top + (upper - top) * (0.75 - t * 0.6), DEEP, 0.92], [bottom - (bottom - lower) * (0.15 + t * 0.65), bottom - 2, DEEP, 0.92],
    ];
    bands.forEach(([from, to, colour, opacity], layer) => {
      if (to - from < 8) return;
      const lean = (chance(i * 7 + layer) - 0.5) * 7;
      out += `<path class="stroke" pathLength="1" style="--d:${(t * 0.9 + layer * 0.13).toFixed(2)}s" d="M${x.toFixed(1)},${from.toFixed(1)} L${(x + lean).toFixed(1)},${to.toFixed(1)}" stroke="${colour}" stroke-width="${(21 + chance(i + layer * 31) * 9).toFixed(1)}" opacity="${opacity}"/>`;
    });
  }
  return out;
}

const TWIGS = [ // path, thickness, when it grows
  ['M18,250 Q120,238 296,242', 9, 0], ['M290,242 Q344,226 370,202 Q392,168 398,124', 6, 0.7], ['M384,174 Q416,150 458,128', 4, 1.1],
  ['M368,204 Q412,196 440,208 Q462,214 482,210', 4, 1], ['M290,242 Q348,246 392,264 Q442,276 484,268', 6, 0.7], ['M392,264 Q424,292 446,322', 4, 1.1],
  ['M296,243 Q318,276 326,322', 5, 0.8], ['M312,268 Q340,282 364,308', 3.5, 1.1],
];
const LEAVES = [[398, 124, -78, 0], [458, 128, -24, 1], [482, 210, 4, 2], [484, 268, 12, 3], [446, 322, 52, 4], [326, 322, 84, 5], [420, 149, -62, 6], [424, 293, 6, 7]];

// Drawn facing right, standing on 0,0
const bird = (name, x, flip, size) => `<g transform="translate(${x} 243) scale(${flip * size} ${size})"><g class="bird ${name}"><g class="lean">
  <path class="tail" d="M-13,-4 L9,0 C6,24 2,42 -3,58 L-11,53 L-38,72 C-27,46 -16,26 -13,-4Z"/>
  <path d="M-15,8 C-32,-14 -40,-42 -33,-68 C-29,-86 -19,-92 -16,-104 L15,-104 C18,-90 31,-78 32,-53 C33,-26 15,-6 8,14Z"/>
  <path class="head" d="M-18,-92 C-25,-116 -11,-133 5,-132 C18,-131 25,-123 27,-114 L37,-106 C33,-103 29,-103 25,-103 C22,-95 18,-92 17,-84 L-17,-82Z"/></g></g></g>`;

export const birds = () => `<svg viewBox="0 0 520 404" role="img" aria-label="Two birds sitting close together on a branch">
  <filter id="bristle" x="-4%" y="-4%" width="108%" height="108%">
    <feTurbulence type="fractalNoise" baseFrequency=".11 .007" numOctaves="3" seed="4" result="hair"/>
    <feDisplacementMap in="SourceGraphic" in2="hair" scale="34" xChannelSelector="R" yChannelSelector="G" result="paint"/>
    <feColorMatrix in="hair" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 -4 0 3.35" result="gaps"/>
    <feComposite in="paint" in2="gaps" operator="in"/>
  </filter>
  <g filter="url(#bristle)" fill="none" stroke-linecap="butt">${strokes()}</g>
  <g class="bough"><g fill="none" stroke="currentColor" stroke-linecap="round">${TWIGS.map(([d, w, at]) => `<path class="twig" pathLength="1" style="--d:${at}s" stroke-width="${w}" d="${d}"/>`).join('')}</g>
  ${LEAVES.map(([x, y, turn, i]) => `<g transform="translate(${x} ${y}) rotate(${turn})"><path class="leaf" style="--i:${i}" fill="${i % 3 ? 'currentColor' : GOLD}" d="M-2,0 Q8,-10 23,0 Q8,9 -2,0Z"/></g>`).join('')}
  <g fill="currentColor">${bird('first', 142, 1, 1)}${bird('second', 231, -1, 0.97)}</g></g></svg>`;
