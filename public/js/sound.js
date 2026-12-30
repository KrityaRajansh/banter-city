// Every sound is made in the browser, so there are no audio files.
import { load, save } from './store.js';

let ctx;
let on = load('sound', true);
export const soundOn = () => on;
export const toggleSound = () => { on = !on; save('sound', on); return on; };

function tone(from, to, at, length, type = 'triangle', volume = 0.16) {
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + length);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + length + 0.02);
}

const SOUNDS = {
  tap: () => tone(300, 180, 0, 0.09),
  thud: () => { tone(150, 38, 0, 0.45, 'sine', 0.4); tone(90, 34, 0.12, 0.4, 'square', 0.06); },
  boing: () => { tone(130, 520, 0, 0.16); tone(520, 210, 0.16, 0.22); },
  crunch: () => { for (let i = 0; i < 4; i++) tone(210 - i * 20, 70, i * 0.13, 0.07, 'sawtooth', 0.1); },
  pop: () => tone(900, 90, 0, 0.08, 'square', 0.12),
  burp: () => { tone(120, 62, 0, 0.5, 'sawtooth', 0.14); },
  whistle: () => { tone(1900, 2150, 0, 0.16, 'sine', 0.1); tone(2100, 1850, 0.2, 0.4, 'sine', 0.1); },
  toot: () => { for (const [at, length] of [[0, 0.22], [0.3, 0.75]]) for (const f of [466, 587, 698]) tone(f, f * 0.97, at, length, 'square', 0.05); },
  ticket: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, i * 0.09, 0.2)),
  drum: () => { for (let i = 0; i < 26; i++) tone(170, 70, i * 0.07, 0.06, 'triangle', 0.08 + i * 0.006); },
  fanfare: () => [392, 392, 523, 659, 523, 784].forEach((f, i) => tone(f, f, i * 0.13, i === 5 ? 0.6 : 0.16, 'square', 0.06)),
};

function ready() {
  if (!on) return false;
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return false;
  // Browsers stay silent until the visitor has touched the page.
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return false;
  ctx ||= new Audio();
  if (ctx.state === 'suspended') ctx.resume();
  return true;
}

export const play = (name) => { if (ready()) SOUNDS[name](); };

const SARGAM = [262, 294, 330, 349, 392, 440, 494, 523, 587];
export const note = (i) => {
  if (!ready()) return;
  tone(SARGAM[i], SARGAM[i], 0, 0.5, 'sawtooth', 0.07);
  tone(SARGAM[i] * 2, SARGAM[i] * 2, 0, 0.45, 'triangle', 0.05);
};
