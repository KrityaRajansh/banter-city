// THE GAMES
// Each entry becomes a tent at the top of the page, in this order.
// When they no longer fit on one screen, the row becomes a carousel by itself.
//
//   id:    the game's name on the server (party/rooms.js)
//   ready: true once people can really play it. Until then, closed is what the tent says
//   art:   which tent to draw (see stall in art.js)

export const GAMES = [
  {
    id: 'gaana',
    ready: true,
    art: 'gaana',
    title: 'Kiska Gaana?',
    note: 'Tent khula hai!',
    about: 'Gaana bajega. Batao, ye kisne chuna hoga?',
    steps: ['Sab chupke se ek gaana chunte hain.', 'Gaana bajta hai. Guess karo, kiska hai.', 'Apna gaana baje toh chup raho, aur kisi aur ko vote do.', 'Score secret rehta hai. Sabki pol end mein khulti hai.'],
    status: '3 se 12 log. Sahi pakda toh 100, kisi ko ullu banaya toh 50.',
  },
  {
    id: 'jhootha',
    ready: true,
    art: 'jhootha',
    title: 'Kaun Hai Jhootha?',
    note: 'Naya game!',
    about: 'Sabko same secret word milta hai. Bas ek ko nahi.',
    steps: ['Sab apne phone par secret word dekhte hain. Jhoothe ko sirf topic pata hota hai.', 'Turn by turn sab bol kar ek hint dete hain.', 'Phir vote: jhootha kaun hai?'],
    status: '3 se 12 log. Jhootha pakda toh 100. Jhootha bach gaya toh use 200.',
  },
  {
    id: 'zyada',
    art: 'zyada',
    title: 'Sabse Zyada Kaun?',
    note: 'Abhi band hai',
    closed: 'Abhi band hai. Chowkidar so raha hai.',
    about: 'Apni hi shaadi mein kaun kho jaayega?',
    steps: ['Ek question aata hai.', 'Sab chupke se kisi cousin ko vote dete hain.', 'Naam khulta hai, jhagda shuru.'],
    status: '3 se 12 log.',
  },
  {
    id: 'jhooth',
    art: 'jhooth',
    title: 'Jhooth Pakdo',
    note: 'Abhi band hai',
    closed: 'Abhi band hai. Tab tak jhooth ki practice karo.',
    about: 'Ajeeb question, aur sabke apne banaye fake answer.',
    steps: ['Ek asli lagne wala jhooth likho.', 'Sab mein se sach dhoondho.', 'Jitne log ullu bane, utne tumhare point.'],
    status: '3 se 12 log.',
  },
];
