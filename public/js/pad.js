// A drawing pad for fingers and mice. A sketch is a list of lines, and a line is
// [colour, size, x, y, x, y, ...] in whole numbers, so it is small to send.
import { h } from './store.js';
import { play } from './sound.js';

const WIDTH = 300, HEIGHT = 330;
const COLOURS = ['#2a1713', '#8a5228', '#e3a870', '#d63a26', '#f0aa1f', '#5d9b3c', '#4a76a8', '#fffaf0'];
const NAMES = ['kaala', 'brown', 'skin', 'laal', 'peela', 'hara', 'neela', 'rubber'];
const SIZES = [4, 10, 26];
const SIZE_NAMES = ['patli', 'medium', 'moti'];
const MOST_LINES = 250, MOST_NUMBERS = 6000; // the same as in party/games/chor.js

const NS = 'http://www.w3.org/2000/svg';
function path([colour, size, ...xy]) {
  const el = document.createElementNS(NS, 'path');
  let d = '';
  for (let i = 0; i < xy.length; i += 2) d += `${i ? 'L' : 'M'}${xy[i]},${xy[i + 1]}`;
  el.setAttribute('d', d);
  el.setAttribute('stroke', COLOURS[colour]);
  el.setAttribute('stroke-width', SIZES[size]);
  return el;
}
const paper = () => {
  const el = document.createElementNS(NS, 'svg');
  el.setAttribute('viewBox', `0 0 ${WIDTH} ${HEIGHT}`);
  el.setAttribute('class', 'sketch');
  return el;
};
export function sketch(lines) {
  const el = paper();
  el.setAttribute('aria-hidden', 'true');
  el.append(...lines.map(path));
  return el;
}

// Leaves out the points that a straight line would pass through anyway.
function simplify(points) {
  if (points.length < 3) return points;
  const [a, b] = [points[0], points.at(-1)];
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  let far = 0, at = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const off = length ? Math.abs((b[0] - a[0]) * (a[1] - y) - (a[0] - x) * (b[1] - a[1])) / length : Math.hypot(x - a[0], y - a[1]);
    if (off > far) { far = off; at = i; }
  }
  if (far < 1.3) return [a, b];
  return [...simplify(points.slice(0, at + 1)).slice(0, -1), ...simplify(points.slice(at))];
}

export function pad(start, onChange, onFull) {
  let lines = [...start];
  let before = []; // earlier versions, for undo
  let colour = 0, size = 1;
  let locked = false;
  let drawing = null; // { id, points, el }

  const page = paper();
  page.setAttribute('role', 'img');
  page.setAttribute('aria-label', 'Yahan ungli se draw karo');
  page.append(...lines.map(path));

  const spot = (e) => {
    const box = page.getBoundingClientRect();
    const fit = (n, most) => Math.max(0, Math.min(most, Math.round(n)));
    return [fit((e.clientX - box.left) / box.width * WIDTH, WIDTH), fit((e.clientY - box.top) / box.height * HEIGHT, HEIGHT)];
  };
  const change = (next) => {
    before.push(lines);
    lines = next;
    undo.disabled = false;
    onChange(lines);
  };
  page.onpointerdown = (e) => {
    if (locked || drawing || e.button > 0) return;
    e.preventDefault();
    page.setPointerCapture(e.pointerId);
    const at = spot(e);
    drawing = { id: e.pointerId, points: [at], el: path([colour, size, ...at, ...at]) }; // a tap makes a dot
    page.append(drawing.el);
  };
  page.onpointermove = (e) => {
    if (drawing?.id !== e.pointerId) return;
    for (const one of e.getCoalescedEvents?.() ?? [e]) {
      const at = spot(one);
      const last = drawing.points.at(-1);
      if (Math.hypot(at[0] - last[0], at[1] - last[1]) < 2) continue;
      drawing.points.push(at);
      drawing.el.setAttribute('d', `${drawing.el.getAttribute('d')}L${at[0]},${at[1]}`);
    }
  };
  function lift() {
    if (!drawing) return;
    const { points, el } = drawing;
    drawing = null;
    const xy = simplify(points).flat();
    const line = [colour, size, ...(xy.length < 4 ? [...xy, ...xy] : xy)];
    el.remove();
    if (lines.length >= MOST_LINES || lines.reduce((n, l) => n + l.length, line.length) > MOST_NUMBERS) return onFull();
    page.append(path(line));
    change([...lines, line]);
  }
  page.onpointerup = page.onpointercancel = (e) => { if (drawing?.id === e.pointerId) lift(); };

  const undo = h('button', { type: 'button', className: 'pad-tool', disabled: true, onclick: () => {
    lines = before.pop();
    undo.disabled = !before.length;
    page.replaceChildren(...lines.map(path));
    onChange(lines);
  } }, 'Undo');
  const clear = h('button', { type: 'button', className: 'pad-tool', onclick: () => {
    if (!lines.length) return;
    page.replaceChildren();
    change([]);
  } }, 'Saaf karo');
  const chooser = (list, now, make, choose) => {
    const buttons = list.map((_, i) => make(i));
    const mark = (n) => buttons.forEach((b, i) => { b.ariaPressed = String(i === n); });
    buttons.forEach((b, i) => { b.onclick = () => { play('tap'); choose(i); mark(i); }; });
    mark(now);
    return buttons;
  };
  const inks = chooser(COLOURS, colour, (i) => {
    const b = h('button', { type: 'button', className: 'ink', ariaLabel: NAMES[i], title: NAMES[i] }, i === COLOURS.length - 1 ? 'Rubber' : null);
    b.style.setProperty('--ink-colour', COLOURS[i]);
    return b;
  }, (i) => { colour = i; });
  const nibs = chooser(SIZES, size, (i) => {
    const b = h('button', { type: 'button', className: 'nib', ariaLabel: `${SIZE_NAMES[i]} pencil` }, h('i', {}));
    b.style.setProperty('--nib', `${6 + i * 7}px`);
    return b;
  }, (i) => { size = i; });
  const tools = h('div', { className: 'pad-tools' }, h('div', { className: 'inks' }, ...inks), h('div', { className: 'nibs' }, ...nibs, undo, clear));

  return {
    el: h('div', { className: 'pad' }, page, tools),
    lines: () => lines,
    lock() { lift(); locked = true; tools.inert = true; tools.classList.add('stale'); page.classList.add('locked'); },
  };
}
