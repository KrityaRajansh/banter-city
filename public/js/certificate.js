// The prize for finding every ticket: a certificate you can save as a picture.
import * as art from './art.js';
import { $ } from './ui.js';
import { load } from './store.js';
import { face } from './characters.js';

const W = 1080, H = 1350;
const { RED, HALDI, PAPER, MOR, INK } = art.art;
const RED_DEEP = '#b32a19', PALE = '#f7d27c';

// A drawing from the page, as a picture that a canvas can use
export function picture(svg, width, height, css = '') {
  const copy = svg.cloneNode(true);
  copy.setAttribute('width', width);
  copy.setAttribute('height', height);
  const style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  style.textContent = css || '.eyes-shut{display:none}'; // the guard is awake for the certificate
  copy.prepend(document.getElementById('rough').cloneNode(true), style);
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)], { type: 'image/svg+xml' }));
  const img = new Image();
  return new Promise((done, fail) => {
    img.onload = () => { URL.revokeObjectURL(url); done(img); };
    img.onerror = fail;
    img.src = url;
  });
}
export const drawn = (markup) => { const box = document.createElement('div'); box.innerHTML = markup; return box.firstElementChild; };

async function paint(name, who, level) {
  const tickets = [7, 14, 20][level - 1];
  await Promise.all(['400 90px "Yatra One"', '600 40px "Baloo 2"'].map((font) => document.fonts.load(font)));
  const hero = face(who, level).firstElementChild;
  // Room above the head for the crown
  const [x, y, w, h] = hero.getAttribute('viewBox').split(' ').map(Number);
  const extra = h * (level > 2 ? 0.32 : 0.2);
  hero.setAttribute('viewBox', `${x} ${y - extra} ${w} ${h + extra}`);
  const [avatar, parrot] = await Promise.all([picture(hero, 480, 480), picture(drawn(art.parrot()), 190, 200)]);
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext('2d');
  c.textAlign = 'center';
  // Writes a line, shrinking it until it fits
  const write = (text, y, size, colour, font = '"Yatra One"', weight = 400, x = W / 2, room = 860) => {
    do c.font = `${weight} ${size}px ${font}`; while (c.measureText(text).width > room && (size -= 2) > 20);
    c.fillStyle = colour;
    c.fillText(text, x, y);
  };

  c.fillStyle = PAPER;
  c.fillRect(0, 0, W, H);
  c.fillStyle = PALE;
  for (let i = 0; i < 18; i++) {
    const a = (i * Math.PI) / 9;
    c.beginPath();
    c.moveTo(W / 2, 600);
    c.arc(W / 2, 600, 1200, a, a + Math.PI / 18);
    c.fill();
  }
  // Frame, with the same red dots as the boxes on the page
  c.lineWidth = 64; c.strokeStyle = PAPER; c.strokeRect(32, 32, W - 64, H - 64);
  c.lineWidth = 12; c.strokeStyle = INK; c.strokeRect(6, 6, W - 12, H - 12);
  c.lineWidth = 7; c.strokeRect(66, 66, W - 132, H - 132);
  c.fillStyle = RED;
  const dot = (x, y) => { c.beginPath(); c.arc(x, y, 10, 0, 7); c.fill(); };
  for (let i = 0; i <= 24; i++) { const x = 39 + (i * (W - 78)) / 24; dot(x, 39); dot(x, H - 39); }
  for (let i = 1; i < 30; i++) { const y = 39 + (i * (H - 78)) / 30; dot(39, y); dot(W - 39, y); }

  // Sign board
  c.fillStyle = MOR; c.strokeStyle = INK; c.lineWidth = 9;
  c.beginPath(); c.roundRect(190, 110, 700, 150, 34); c.fill(); c.stroke();
  write('BAKAITPUR', 222, 112, INK, undefined, 400, W / 2 + 5);
  write('BAKAITPUR', 217, 112, HALDI);
  write(['Asli Bakait', 'Maha Bakait', 'Bakait Samrat'][level - 1] + ' Certificate', 350, 74, RED_DEEP);

  c.drawImage(avatar, W / 2 - 240, 368, 480, 480);

  write(name, 936, 116, INK);
  write(`ne saare ${tickets} chhupe ticket dhoondh nikale.`, 1000, 42, INK, '"Baloo 2"', 700);
  write(['Inse kuch bhi chhupana bekaar hai!', 'Circus wale bhi inse darte hain!', 'Ab hamare paas chhupane ko kuch nahi bacha!'][level - 1], 1052, 42, INK, '"Baloo 2"', 700);

  c.drawImage(parrot, 110, 1082, 171, 180);
  write('Mithu Maharaj', 1200, 44, RED_DEEP, undefined, 400, 440, 300);
  write(new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }), 1244, 32, INK, '"Baloo 2"', 600, 440, 300);

  // Rubber stamp
  c.save();
  c.translate(858, 1176);
  c.rotate(-0.22);
  c.strokeStyle = RED_DEEP;
  c.lineWidth = 9; c.beginPath(); c.arc(0, 0, 92, 0, 7); c.stroke();
  c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 77, 0, 7); c.stroke();
  write(`${tickets}/${tickets}`, 12, level > 1 ? 58 : 74, RED_DEEP, undefined, 400, 0, 140);
  write('PAKKA', 48, 32, RED_DEEP, undefined, 400, 0, 120);
  c.restore();
  return canvas;
}

let file, turn = 0;
async function refresh() {
  const mine = ++turn;
  const name = $('cert-name').value.trim() || 'Bina Naam ka Hero';
  const canvas = await paint(name, load('face', 'bakri'), Math.max(1, load('crown', 1)));
  const blob = await new Promise((done) => canvas.toBlob(done, 'image/png'));
  if (mine !== turn) return; // the name has changed since
  URL.revokeObjectURL($('cert-image').src);
  $('cert-image').src = $('cert-save').href = URL.createObjectURL(blob);
  $('cert-image').alt = `${name} ka Bakait Certificate.`;
  file = new File([blob], 'bakaitpur-certificate.png', { type: 'image/png' });
  $('cert-share').hidden = !navigator.canShare?.({ files: [file] });
}

export function showCertificate() {
  $('cert-name').value = load('player', '');
  refresh();
  $('cert-box').showModal();
}
let typing;
$('cert-name').oninput = () => { clearTimeout(typing); typing = setTimeout(refresh, 250); };
$('cert-share').onclick = () => navigator.share({ files: [file], text: 'Maine Bakaitpur ke saare chhupe ticket dhoondh liye. Tum dhoondh ke dikhao!' }).catch(() => {});
