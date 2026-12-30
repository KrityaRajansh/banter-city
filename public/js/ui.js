// Small helpers shared by the fairground and the party.
export const $ = (id) => document.getElementById(id);
export const wait = (ms) => new Promise((done) => setTimeout(done, ms));
export const pick = (list) => list[Math.floor(Math.random() * list.length)];
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// True while a box is open or a game is being played, so jokes don't interrupt.
export const busy = () => !!document.querySelector('dialog[open]') || document.body.matches('.playing, .touring');

let popTimer;
export function say(el, text, ms = 2200) {
  const pop = $('pop');
  pop.textContent = text;
  pop.hidden = false;
  const at = el.getBoundingClientRect();
  const x = at.left + at.width / 2 - pop.offsetWidth / 2;
  const y = at.top - pop.offsetHeight - 10;
  pop.style.left = Math.max(8, Math.min(x, innerWidth - pop.offsetWidth - 8)) + 'px';
  pop.style.top = Math.max(8, Math.min(y, innerHeight - pop.offsetHeight - 8)) + 'px';
  clearTimeout(popTimer);
  popTimer = setTimeout(() => { pop.hidden = true; }, ms);
}

let noticeTimer;
export function notice(text) {
  $('notice').textContent = text;
  $('notice').hidden = false;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { $('notice').hidden = true; }, 4000);
}
