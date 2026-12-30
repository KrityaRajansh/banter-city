// Families. The host picks one while making a party, and only the host's device
// remembers its code. Everyone else just taps their name.
import { $ } from './ui.js';
import { h, load, save } from './store.js';

export const known = () => load('families', []); // [{ name, code }]
export function remember(family) {
  save('families', [family, ...known().filter((f) => f.code !== family.code)]);
  save('family', family.code);
}
export function forget(code) {
  save('families', known().filter((f) => f.code !== code));
}
export const pretty = (code) => `${code.slice(0, 4)}-${code.slice(4)}`;
export const clean = (text) => text.toUpperCase().replace(/[^A-Z0-9]/g, '');

/* ---------- Kiski party? ---------- */
const NEW = 'new', CODE = 'code', NONE = 'none';
let ask;       // asks the server about a family code
let asked = ''; // the code whose names are on the screen, or on their way

const chosen = () => document.querySelector('#families input:checked')?.value;

// Shown only while making a party
export function drawFamilies(call) {
  ask = call;
  asked = '';
  drawPeople([]);
  $('family-part').hidden = !call;
  if (!call) return;
  const list = known();
  const last = load('family', NONE);
  const mine = list.some((f) => f.code === last) ? last : NONE;
  const option = (value, text) => h('label', { className: 'chip' }, h('input', { type: 'radio', name: 'family', value, checked: value === mine, onchange: change }), h('span', {}, text));
  $('families').replaceChildren(...list.map((f) => option(f.code, f.name)), option(NONE, 'Bas aise hi'), option(NEW, 'Nayi family banao'), option(CODE, 'Family code daalo'));
  $('family-text').value = '';
  change();
}
const HINTS = {
  [NONE]: 'Sirf masti. Score save nahi hoga.',
  [NEW]: 'Iske score hamesha save rahenge. Agli screen par family code milega.',
  [CODE]: 'Wahi code jo family banate waqt mila tha.',
};
function change() {
  const now = chosen();
  const typing = now === NEW || now === CODE;
  $('family-text').hidden = !typing;
  $('family-text').required = typing;
  $('family-text').maxLength = now === NEW ? 18 : 12;
  $('family-text').placeholder = now === NEW ? 'Jaise: Sharma Family' : 'Jaise: KXQM-7R2P';
  $('family-text').setAttribute('aria-label', now === NEW ? 'Family ka naam' : 'Family code');
  $('family-hint').textContent = HINTS[now] ?? 'Score is family mein save honge.';
  if (typing) $('family-text').value = '';
  fetchPeople();
}
// The names appear as soon as the code is complete
async function fetchPeople() {
  const now = chosen();
  const code = now === CODE ? clean($('family-text').value) : now;
  asked = code;
  drawPeople([]);
  if (code.length !== 8) return;
  try {
    const family = await ask(code);
    if (asked !== code) return; // changed their mind meanwhile
    if (now === CODE) $('family-hint').textContent = `${family.name} mil gayi!`;
    drawPeople(family.people);
  } catch (err) {
    if (asked !== code) return;
    $('family-hint').textContent = err.message;
    if (err.status === 404 && now !== CODE) forget(code); // the family has been deleted
  }
}
$('family-text').oninput = () => { if (chosen() === CODE) fetchPeople(); };

// What to send along with "new"
export function familyChoice() {
  if ($('family-part').hidden) return {};
  const now = chosen();
  if (now === NONE) { save('family', NONE); return {}; }
  if (now === NEW) return { familyName: $('family-text').value };
  return { familyCode: now === CODE ? clean($('family-text').value) || '-' : now };
}

/* ---------- Tap your name ---------- */
// here: the names that are already in the party
export function drawPeople(people, here = []) {
  const inside = here.map((name) => name.toLowerCase());
  $('people-part').hidden = !people.length;
  $('people').replaceChildren(...people.map((p) => h('button', {
    type: 'button', className: 'chip', disabled: inside.includes(p.name.toLowerCase()),
    onclick: () => {
      $('who-name').value = p.name;
      const face = document.querySelector(`#faces input[value="${p.face}"]`);
      if (face && !face.disabled) face.checked = true;
      markPerson();
    },
  }, h('span', {}, p.name))));
  markPerson();
}
function markPerson() {
  const name = $('who-name').value.trim().toLowerCase();
  for (const chip of $('people').children) chip.setAttribute('aria-pressed', chip.textContent.toLowerCase() === name);
}
$('who-name').addEventListener('input', markPerson);
