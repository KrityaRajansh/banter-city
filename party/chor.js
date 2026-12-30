// Makes the thieves. A chor has 14 details, and each detail comes in a few kinds.
// public/js/chor.js knows how to paint every one of them.
const crypto = require('crypto');

const PARTS = {
  face: { gol: 'gol chehra', lamba: 'lamba chehra', chaukor: 'chaukor chehra', mota: 'neeche se mota chehra' },
  top: { ganja: 'ganja sar, bas teen baal', phugga: 'phugge jaise gol baal', pagdi: 'laal pagdi', kadhai: 'sar par kadhai', juda: 'sar par juda', matka: 'sar par matka', topi: 'birthday wali topi', khade: 'current lage khade baal' },
  brows: { judi: 'judi hui eyebrows', gussa: 'gusse wali eyebrows', ek: 'ek eyebrow upar', moti: 'bahut moti eyebrows' },
  eyes: { badi: 'badi gol aankhein', neend: 'neend wali aankhein', ghoom: 'ghoomti hui aankhein', patti: 'ek aankh par patti', chhoti: 'chhoti si aankhein', palkein: 'lambi palkein' },
  glasses: { nahi: 'chashma nahi', gol: 'gol chashma', chaukor: 'chaukor chashma', toota: 'toota hua chashma', dil: 'dil wala chashma' },
  nose: { samosa: 'samosa jaisi naak', aloo: 'aloo jaisi naak', tota: 'tote jaisi naak', nath: 'naak mein nath', lambi: 'lambi naak' },
  tache: { nahi: 'mooch nahi', jalebi: 'jalebi jaisi mooch', patli: 'patli lambi mooch', jhaadu: 'jhaadu jaisi mooch', taav: 'taav wali mooch' },
  mouth: { sona: 'sone ka daant', gayab: 'ek daant gayab', jeebh: 'jeebh bahar', paan: 'paan se laal hont', seeti: 'seeti bajata munh', battisi: 'poori battisi bahar' },
  ears: { chhote: 'chhote kaan', bade: 'bahut bade kaan', ek: 'ek kaan bada, ek chhota', baali: 'kaan mein baali' },
  mark: { til: 'gaal par bada til', nishan: 'gaal par kata nishan', bandage: 'gaal par bandage', kiss: 'gaal par kiss ka nishan', laal: 'laal laal gaal', aansu: 'ek aansu' },
  neck: { gamchha: 'gale mein gamchha', mala: 'phoolon ki mala', bow: 'bow tie', tie: 'lambi tie', chain: 'moti sone ki chain' },
  shirt: { dhari: 'dhari wali shirt', dots: 'dots wali shirt', check: 'check wali shirt', banyan: 'safed banyan' },
  loot: { kela: 'haath mein kela', cooker: 'haath mein cooker', ghadi: 'haath mein ghadi', joota: 'haath mein joota', cup: 'haath mein cup' },
  friend: { nahi: 'kandhe par koi nahi', tota: 'kandhe par tota', chuha: 'kandhe par chuha', murgi: 'kandhe par murgi', kauwa: 'kandhe par kauwa' },
};
const KEYS = Object.keys(PARTS);

const pick = (list) => list[crypto.randomInt(list.length)];
const shuffle = (list) => {
  for (let i = list.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
};

const makeChor = () => Object.fromEntries(KEYS.map((key) => [key, pick(Object.keys(PARTS[key]))]));

const SUSPECTS = 6;
const TRICKY = 5; // how many details differ in the line-up

// Six chors who share nine details. Each of the other five comes in two kinds,
// and exactly three chors have each kind. So the line-up itself gives nothing
// away: only someone who heard the gawah can tell who it was.
function lineUp(chor) {
  const keys = shuffle([...KEYS]).slice(0, TRICKY);
  const other = Object.fromEntries(keys.map((key) => [key, pick(Object.keys(PARTS[key]).filter((kind) => kind !== chor[key]))]));
  const far = (a, b) => a.filter((bit, i) => bit !== b[i]).length >= 2; // any two differ in at least two details
  let rows;
  do {
    const columns = keys.map(() => shuffle([0, 0, 0, 1, 1, 1]));
    rows = Array.from({ length: SUSPECTS }, (_, n) => columns.map((column) => column[n]));
  } while (!rows.every((a, i) => rows.slice(i + 1).every((b) => far(a, b))));
  const real = crypto.randomInt(SUSPECTS);
  const suspects = rows.map((row) => {
    const suspect = { ...chor };
    keys.forEach((key, i) => { if (row[i] !== rows[real][i]) suspect[key] = other[key]; });
    return suspect;
  });
  return { suspects, real, keys };
}

const describe = (chor, keys) => keys.map((key) => PARTS[key][chor[key]]);

module.exports = { PARTS, KEYS, makeChor, lineUp, describe, shuffle, pick };
