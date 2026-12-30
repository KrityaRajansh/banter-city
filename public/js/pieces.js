// Pieces that every game uses.
import { h } from './store.js';
import { $ } from './ui.js';

export const isHost = (state) => state.me === state.host;
export const names = (people) => {
  const list = people.map((p) => p.name);
  return list.length > 1 ? `${list.slice(0, -1).join(', ')} aur ${list.at(-1)}` : list[0] ?? '';
};

// Who is done, out of everyone who counts. People who are offline and haven't
// finished don't count, so they can't hold the others up.
export function progress(state, ids, among) {
  const all = state.players.filter((p) => (p.online || ids.includes(p.id)) && (!among || among.some((o) => o.id === p.id)));
  return { done: all.filter((p) => ids.includes(p.id)).length, total: all.length, late: all.filter((p) => !ids.includes(p.id)) };
}

// The little "2/3" ticket at the top right of a card
export function counter(word) {
  const number = h('b', {});
  const el = h('p', { className: 'counter', role: 'status' }, number, h('small', {}, word));
  return {
    el,
    show({ done, total }) {
      const text = `${done}/${total}`;
      if (number.textContent === text) return;
      const first = !number.textContent;
      number.textContent = text;
      el.classList.toggle('full', done === total);
      if (!first) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
    },
  };
}

// "Are you sure?" The safe answer comes first, so Enter can't do harm.
let doubt = null; // why we are asking, if the answer can change while the box is open
export function sure({ title, text, no, yes }, go, check = null) {
  doubt = check;
  $('sure-title').textContent = title;
  $('sure-text').textContent = text;
  $('sure-no').textContent = no;
  $('sure-yes').textContent = yes;
  $('sure-yes').onclick = () => { $('sure-box').close(); go(); };
  $('sure-box').showModal();
}

// Called on every update: if everyone has finished meanwhile, or the game has
// moved on, there is nothing left to ask.
export function recheck(moved) {
  if (!doubt) return;
  const question = !moved && doubt();
  if (question) $('sure-text').textContent = question.text;
  else { doubt = null; $('sure-box').close(); }
}

// The host's button to move on. check() can return a question to ask first.
export const hostButton = (label, go, check) => h('button', {
  className: 'btn big', type: 'button',
  onclick: (e) => {
    e.currentTarget.blur();
    const question = check?.();
    if (question) sure(question, go, check); else go();
  },
}, label);
export const nextButton = (label, act, step, check) => hostButton(label, () => act('next', { from: step }), check);
