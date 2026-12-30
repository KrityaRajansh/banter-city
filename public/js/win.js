// The winner's moment: a drum roll, a falling crown and a shower of paper and marigolds.
import * as art from './art.js';
import { h } from './store.js';
import { $, calm } from './ui.js';
import { face } from './characters.js';
import { play } from './sound.js';

const LINES = [
  'ne party loot li!', 'ka dimaag hai ya Google?', 'ko trophy do, warna rona shuru!', 'ke aage sab pheeke!',
  'full OP nikle!', 'ne sabko dho daala!', 'ka level hi alag hai!', 'ke fans line mein lag jao!',
];
const TIES = ['ne milkar party loot li!', 'mein ab arm-wrestling hogi!', 'ki jodi superhit!', 'dono OP nikle!'];
// luck comes from the server, so everyone reads the same line
export const winLine = (count, luck) => { const list = count > 1 ? TIES : LINES; return count > 2 ? TIES[luck % 3] : list[luck % list.length]; };

export function shower(pieces = 46, box = $('inside')) {
  if (calm) return;
  const rain = h('div', { className: 'shower', ariaHidden: 'true' });
  const colours = ['#d63a26', '#f0aa1f', '#fdf0d3', '#ee94a1', '#14716f'];
  for (let i = 0; i < pieces; i++) {
    const flower = i % 4 === 0;
    const bit = h('i', { className: flower ? 'marigold' : '' });
    if (flower) bit.innerHTML = art.flowerArt(); else bit.style.background = colours[i % 5];
    bit.style.left = `${Math.random() * 100}%`;
    const drift = Math.random() * 160 - 80;
    bit.animate([
      { transform: 'translateY(-60px) rotate(0)' },
      { transform: `translate(${drift}px, ${innerHeight + 60}px) rotate(${Math.random() * 1400 - 700}deg)` },
    ], { duration: 2400 + Math.random() * 2400, delay: Math.random() * 900, easing: 'cubic-bezier(.3, .2, .7, 1)', fill: 'both' });
    rain.append(bit);
  }
  box.append(rain);
  setTimeout(() => rain.remove(), 6000);
}

// people: [{ face }]. Calls after() when the winner is shown.
export function podium(people, title, after) {
  const stage = h('div', { className: 'podium' }, h('div', { className: 'rays' }),
    ...people.map((p) => h('span', { className: 'champ' }, h('span', { className: 'crown', innerHTML: art.crown() }), face(p.face))));
  const line = h('h2', { className: 'unmask' }, title);
  const drum = h('p', { className: 'drum' }, 'Aur winner hai...');
  const show = () => { drum.remove(); stage.hidden = line.hidden = false; play('fanfare'); shower(); after(); };
  if (calm) { drum.hidden = true; setTimeout(show); return [stage, line]; }
  stage.hidden = line.hidden = true;
  play('drum');
  setTimeout(() => { if (drum.isConnected) show(); }, 1900);
  return [drum, stage, line];
}
