// The photos on the last scene. No captions: each one has to be funny on its
// own. Look twice, though. Bakri is eating something in most of them.
import { art } from './art.js';
import { CHARACTERS, face } from './characters.js';

const { p, oval, svg, range, flower, RED, HALDI, PAPER, MOR, DEEP, INK, PINK, SKIN, GREEN } = art;
const SKY = '#8fc4c0', WOOD = '#8a5228', SAND = '#dba463', GREY = '#8fa9b4', NIGHT = '#2b2f55', WATER = '#9fd3e6';

// Stands a character on a spot: x is their middle, y is the floor.
// over: more drawing in the character's own coordinates, so it moves with them
function put(id, x, y, height, { flip = false, lean = 0, hide = '', crown = 0, opacity = 1, squash = 1, part, over = '', shadow = false } = {}) {
  const drawing = face(id, crown).firstElementChild;
  if (id === 'chowkidar') hide ||= 'eyes-shut';
  if (hide) drawing.querySelector(`.${hide}`).remove();
  let [left, top, wide, high] = drawing.getAttribute('viewBox').split(' ').map(Number);
  const scale = height / high;
  if (part) { top += high * part[0]; high *= part[1] - part[0]; } // only a slice of them
  let inside = drawing.innerHTML + over;
  if (shadow) inside = inside.replace(/(fill|stroke)="(?!none|url)[^"]*"/g, `$1="${INK}"`);
  return `<g transform="translate(${x} ${y}) rotate(${lean}) scale(${flip ? -1 : 1} ${squash})" opacity="${opacity}"><svg x="${(-wide * scale) / 2}" y="${-high * scale}" width="${wide * scale}" height="${high * scale}" viewBox="${left} ${top} ${wide} ${high}" style="overflow:${part ? 'hidden' : 'visible'}">${inside}</svg></g>`;
}
const room = (wall, floor, y = 236) => `<rect width="640" height="440" fill="${wall}"/>` + p(`M-10,${y} Q200,${y - 10} 650,${y} L650,450 L-10,450Z`, floor, 4);
const small = (...parts) => svg('0 0 400 300', ...parts);
const drop = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${p('M0,-10 Q10,4 0,9 Q-10,4 0,-10Z', WATER, 3)}</g>`;
const heart = (x, y, s = 1, tilt = 0) => `<g transform="translate(${x} ${y}) rotate(${tilt}) scale(${s})">${p('M0,14 Q-24,-4 -12,-14 Q-3,-18 0,-7 Q3,-18 12,-14 Q24,-4 0,14Z', RED, 4)}</g>`;

/* ---------- Everyone is very happy that Samosa could come for dinner ---------- */
const plate = (x, y, wide) => p(oval(x, y, wide, wide * 0.24), '#fff', 4) + p(oval(x, y - 1, wide * 0.66, wide * 0.13), 'none', 2.5);
const fork = (x, y, tilt) => `<g transform="translate(${x} ${y}) rotate(${tilt})">${p('M0,30 L0,-6 M-7,-26 L-7,-12 Q0,-2 7,-12 L7,-26 M0,-26 L0,-8', 'none', 3.5)}</g>`;
const knife = (x, y, tilt) => `<g transform="translate(${x} ${y}) rotate(${tilt})">${p('M-3,30 L-3,4 L-5,-26 Q8,-18 5,4 L4,30Z', PAPER, 3)}</g>`;
const bib = (x, y) => p(`M${x - 20},${y - 14} Q${x},${y - 6} ${x + 20},${y - 14} L${x + 16},${y + 22} L${x},${y + 32} L${x - 16},${y + 22}Z`, '#fff', 3.5);
const afraid = p('M58,98 L104,98 L104,120 L58,120Z', '#dd9136', 0) + p('M64,112 Q70,102 76,110 Q82,118 88,108 Q93,103 97,111', 'none', 4.5) + p('M50,66 L62,60 M110,66 L98,60', 'none', 4.5) + drop(38, 64) + drop(126, 72) + drop(28, 88, 0.8) + drop(138, 98, 0.8);
const dinner = () => small(room('#c65a4a', WOOD, 250), range(7, (i) => flower(24 + i * 59, 34 + (i % 2) * 7, 7, i % 2 ? PAPER : HALDI, RED)),
  put('sher', 56, 262, 194, { lean: 5, over: bib(80, 122) }), put('nana', 132, 258, 186, { lean: 5, over: bib(0, 78) }),
  put('haathi', 344, 264, 200, { lean: -5, over: bib(80, 158) }), put('superdadi', 268, 256, 176, { lean: -5, over: bib(80, 118) }),
  p('M-10,206 L410,206 L410,226 L-10,226Z', PAPER, 4), p('M0,224 L400,224 L400,274 Q384,286 368,274 Q352,286 336,276 Q330,262 318,268 Q314,254 300,262 Q292,276 280,274 Q264,286 248,274 Q232,286 216,274 Q200,286 184,274 Q168,286 152,274 Q136,286 120,274 Q104,286 88,274 Q72,286 56,274 Q40,286 24,274 Q12,284 0,274Z', PAPER, 4),
  plate(200, 214, 50), put('samosa', 200, 217, 112, { over: afraid }), plate(56, 215, 24), plate(344, 215, 24),
  p('M112,200 L144,200 Q142,220 128,220 Q114,220 112,200Z', MOR, 3.5), p(oval(128, 200, 16, 5), GREEN, 3), p('M256,200 L288,200 Q286,220 272,220 Q258,220 256,200Z', MOR, 3.5), p(oval(272, 200, 16, 5), RED, 3),
  fork(20, 178, -10), knife(94, 184, 14), knife(306, 186, -12), fork(382, 180, 10), put('bakri', 340, 304, 82, { flip: true }));

/* ---------- The night shift ---------- */
const turban = `<g transform="translate(0 -22) scale(.8)">${p('M100,22 L78,-10 Q100,-26 124,-10Z', HALDI, 4)}${p('M52,72 Q44,24 100,16 Q156,24 148,72 Q100,48 52,72Z', RED)}${p('M58,48 Q96,24 138,32 M54,62 Q100,34 146,52', 'none', 3.5)}</g>`;
const onDuty = turban + p('M22,62 L30,62 L34,170 L26,170Z', WOOD, 4) + p('M50,130 Q34,122 30,116', 'none', 9);
const nightShift = () => small(room(NIGHT, DEEP, 246), p('M336,16 Q304,24 306,52 Q312,78 342,78 Q322,64 324,46 Q326,28 336,16Z', PAPER, 4), range(9, (i) => `<circle cx="${244 + ((i * 47) % 150)}" cy="${14 + ((i * 31) % 90)}" r="2" fill="${PAPER}"/>`),
  p('M18,82 L228,82 L228,262 L18,262Z', '#5d3350'), put('chowkidar', 122, 262, 176, { lean: -11, hide: 'eyes-open' }),
  range(6, (i) => p(`M${32 + i * 37},84 L${32 + i * 37},258`, 'none', 7)), p('M6,84 Q122,8 240,84Z', RED), p('M54,64 Q122,30 192,64', 'none', 4), p('M8,258 L238,258 L238,276 L8,276Z', MOR), p(oval(52, 280, 15), HALDI), p(oval(196, 280, 15), HALDI),
  p('M206,150 L240,150 L240,180 L206,180Z', HALDI, 4), p('M212,150 L212,140 Q212,130 223,130 Q234,130 234,140 L234,150', 'none', 5), p(oval(223, 164, 4), INK, 2), put('sher', 322, 290, 204, { over: onDuty }));

/* ---------- Dadi was home all evening ---------- */
const cup = p('M96,124 L122,124 L118,146 L100,146Z', '#c4693a', 4) + p('M104,116 Q100,110 105,104 M113,116 Q109,110 114,104', 'none', 3) + p(oval(94, 138, 8), SKIN, 4);
const homeAllEvening = () => small(room(HALDI, WOOD, 252), `<path d="M44,226 L420,-60 L420,300Z" fill="#f9cf6d"/>`, p('M-10,252 Q200,242 410,252 L410,310 L-10,310Z', WOOD, 4), put('superdadi', 286, 252, 236, { shadow: true, opacity: 0.55 }),
  p('M18,262 L74,262 Q70,284 46,284 Q22,284 18,262Z', RED, 4), p('M46,258 Q26,238 46,206 Q66,238 46,258Z', PAPER, 4), p('M46,256 Q38,244 46,230 Q54,244 46,256Z', RED, 0),
  put('dadi', 156, 288, 168, { over: cup }));

/* ---------- Washing day ---------- */
const peg = (x, y) => p(`M${x - 4},${y - 9} L${x + 4},${y - 9} L${x + 4},${y + 11} L${x - 4},${y + 11}Z`, HALDI, 3);
const sheet = (x, w, h, fill = '#fff', bite = false) => p(bite ? `M${x},66 L${x + w},66 L${x + w},${66 + h} L${x + w * 0.62},${62 + h} Q${x + w * 0.6},${44 + h} ${x + w * 0.42},${48 + h} Q${x + w * 0.4},${26 + h} ${x + w * 0.2},${34 + h} Q${x + w * 0.16},${18 + h} ${x},${20 + h}Z` : `M${x},66 L${x + w},66 L${x + w},${66 + h} L${x + w * 0.75},${58 + h} L${x + w * 0.5},${68 + h} L${x + w * 0.25},${58 + h} L${x},${66 + h}Z`, fill, 4) + peg(x + 8, 66) + peg(x + w - 8, 66);
const washingDay = () => small(room(SKY, GREEN, 232), p(oval(352, 34, 22), HALDI, 4), p('M12,40 L12,270 M388,40 L388,250', 'none', 8), p('M12,62 Q200,72 388,62', 'none', 4),
  sheet(36, 72, 118, '#fff', true), sheet(238, 56, 104), sheet(304, 40, 70, PINK),
  put('bhoot', 172, 228, 176, { lean: 3, over: p('M48,48 L62,40 M100,40 L114,48', 'none', 4.5) }), peg(148, 68), peg(198, 70), drop(142, 236), drop(170, 250), drop(200, 240), drop(262, 196, 0.8), p('M130,276 Q170,266 214,276 Q170,290 130,276Z', WATER, 3),
  put('dadi', 312, 292, 150), p('M236,252 L286,252 L280,290 L242,290Z', RED, 4), p('M238,252 Q246,232 262,246 Q274,232 284,252Z', '#fff', 4), put('bakri', 60, 292, 104));

/* ---------- Love is blind, and wears dark glasses ---------- */
const rose = p('M118,120 L132,96', 'none', 4) + p(oval(135, 88, 11), RED, 4) + p('M129,88 Q135,80 141,88 Q136,95 131,90', 'none', 3) + p('M124,110 Q136,112 138,104 Q128,102 124,110Z', GREEN, 3) + p('M96,124 Q112,132 120,118', 'none', 9);
const bananas = p('M352,36 Q368,60 348,76 M352,36 Q388,52 372,82 M352,36 Q344,60 326,64', 'none', 13) + p('M352,36 Q368,60 348,76 M352,36 Q388,52 372,82 M352,36 Q344,60 326,64', 'none', 0) + `<path d="M352,38 Q366,60 348,74 M354,38 Q384,54 372,79 M350,38 Q343,58 328,62" fill="none" stroke="${HALDI}" stroke-width="7" stroke-linecap="round"/>`;
const brick = (x, y) => p(`M${x},${y} L${x + 24},${y} L${x + 24},${y + 14} L${x},${y + 14}Z`, 'none', 2.5);
const TRUNK = 'M302,176 Q284,80 226,62 Q172,50 160,92 Q156,112 166,120';
const love = () => small(room(PINK, MOR, 250), put('haathi', 306, 292, 208, { hide: 'trunk' }), p('M206,104 L250,104 L250,284 L206,284Z', SAND), range(10, (i) => brick(i % 2 ? 222 : 210, 116 + i * 16)), p('M200,96 L256,96 L256,110 L200,110Z', WOOD, 4),
  `<path d="${TRUNK}" fill="none" stroke="${INK}" stroke-width="35" stroke-linecap="round"/><path d="${TRUNK}" fill="none" stroke="${GREY}" stroke-width="26" stroke-linecap="round"/>`, p('M270,92 L254,110 M242,58 L236,82 M210,46 L210,72 M180,54 L188,76 M150,82 L172,86', 'none', 3.5), p(oval(163, 121, 3.5), INK, 0), p(oval(173, 118, 3.5), INK, 0),
  put('naag', 80, 288, 196, { lean: 5, over: rose + p(oval(56, 62, 7, 5), PINK, 0) + p(oval(104, 62, 7, 5), PINK, 0) }), heart(46, 64, 1.1, -12), heart(92, 40, 0.8, 10), heart(128, 60, 0.55, 18));

/* ---------- Room for one more ---------- */
const lift = () => small(room(SAND, '#a7a29a', 246), p('M-10,246 Q70,170 150,246 M240,246 Q330,160 410,246', '#c98d4f', 4),
  put('nana', 70, 200, 94, { lean: -12 }), put('robot', 336, 200, 92, { lean: 12 }), put('joker', 122, 190, 106, { lean: -5 }), put('mor', 284, 190, 104, { lean: 5 }),
  put('haathi', 202, 190, 126), put('ringmaster', 202, 80, 72), put('auto', 202, 290, 118, { squash: 0.88, over: p('M48,52 L72,44 M112,52 L88,44', 'none', 5) + drop(18, 34, 1.2) + drop(142, 30, 1.2) + drop(8, 60) + drop(152, 58) }),
  p('M44,204 Q202,172 362,204 L360,216 Q202,184 46,216Z', WOOD, 4), p('M104,284 L92,290 M100,268 L84,268 M300,284 L312,290 M304,268 L320,268', 'none', 4), put('samosa', 364, 296, 78, { over: p('M130,96 Q146,82 140,60', 'none', 7) }));

/* ---------- One plug in the whole house ---------- */
const socket = p('M322,92 L374,92 L374,142 L322,142Z', '#fff', 4) + p(oval(338, 112, 3), INK, 1) + p(oval(358, 112, 3), INK, 1) + p('M334,104 L362,104 L360,130 L336,130Z', INK, 3);
const phone = p('M48,40 L70,36 L76,76 L54,80Z', INK, 3) + p('M53,45 L67,42 L71,70 L58,73Z', '#8cc152', 2) + p(oval(54, 74, 8), SKIN, 4) + p('M30,98 Q46,96 54,80', 'none', 7);
const dead = p(oval(62, 48, 15), '#d9d2c3', 4) + p(oval(98, 48, 15), '#d9d2c3', 4) + p('M55,41 L69,55 M69,41 L55,55 M91,41 L105,55 M105,41 L91,55', 'none', 4.5) + p('M53,66 L107,66 L107,84 L53,84Z', '#a9bcc2', 0) + p('M62,80 Q80,68 98,80', 'none', 4.5);
const onePlug = () => small(room(SKY, WOOD, 246), p('M36,28 L120,28 L120,96 L36,96Z', PAPER, 4), p('M36,96 L64,60 L80,78 L98,52 L120,84 L120,96Z', GREEN, 3), p(oval(100, 44, 7), HALDI, 3), socket,
  p('M348,130 Q352,232 316,220 Q276,206 292,166', 'none', 4), put('nana', 250, 290, 216, { over: phone }), put('robot', 104, 292, 176, { lean: -13, over: dead }),
  p('M146,260 Q186,300 216,272 Q240,250 280,276 Q304,286 322,250', 'none', 4.5), put('bakri', 360, 296, 88, { flip: true }), p('M312,236 L328,236 L328,252 L312,252Z M312,240 L304,240 M312,248 L304,248', INK, 3.5));

export const PHOTOS = [
  { id: 'washing', about: 'Dadi ne chaadar ke saath Bhoot ko bhi dhokar sukha diya', draw: washingDay },
  { id: 'night', about: 'Chowkidar pinjre mein so rahe hain, aur Sher pagdi pehen kar pehra de rahe hain', draw: nightShift },
  { id: 'evening', about: 'Dadi chai pee rahi hain. Deewar par unki parchhai Super Dadi ki hai', draw: homeAllEvening },
  { id: 'dinner', about: 'Dinner par sab bhookhe hain, aur Samosa plate mein baithe ghabra rahe hain', draw: dinner },
  { id: 'love', about: 'Naagraj deewar ke paar se aayi Haathi ki soond ko gulaab de rahe hain', draw: love },
  { id: 'plug', about: 'Nana ji ne phone charge karne ke liye Robot ka plug nikaal diya', draw: onePlug },
  { id: 'lift', about: 'Chhote se Auto par Haathi aur aadha circus baitha hai, aur Samosa bhi lift maang rahe hain', draw: lift },
];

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
      return put(id, (r === 2 ? 270 : 320) + (i - (count - 1) / 2) * gap, y, middle ? height * 1.16 : height, { crown: middle ? crown : 0, lean: middle ? 0 : Math.random() * 16 - 8, flip: !middle && Math.random() < 0.3, hide: id === 'chowkidar' && !middle ? 'eyes-open' : '', opacity: id === 'bhoot' && !middle ? 0.22 : 1 });
    })).join(''),
    p('M-20,-20 L112,-20 Q150,10 126,44 Q96,74 52,58 Q10,44 -20,60Z', WOOD, 5), p('M84,-20 Q128,-8 118,24 Q104,40 84,30', '#e9bd8c', 4));
}
