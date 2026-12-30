// THE GAMES
// Each entry becomes a tent at the top of the page, in this order.
// When they no longer fit on one screen, the row becomes a carousel by itself.
//
//   id:    the game's name on the server (party/rooms.js)
//   art:   which tent to draw (see stall in art.js)

export const GAMES = [
  {
    id: 'gaana',
    art: 'gaana',
    title: 'Kiska Gaana?',
    note: 'Tent khula hai!',
    about: 'Gaana bajega. Batao, ye kisne chuna hoga?',
    steps: ['Sab chupke se ek gaana chunte hain.', 'Gaana bajta hai. Guess karo, kiska hai.', 'Apna gaana baje toh chup raho, aur kisi aur ko vote do.', 'Score secret rehta hai. Sabki pol end mein khulti hai.'],
    status: '3 se 12 log. Sahi pakda toh 100, kisi ko ullu banaya toh 50.',
  },
  {
    id: 'jhootha',
    art: 'jhootha',
    title: 'Kaun Hai Jhootha?',
    note: 'Kauwa sab jaanta hai',
    about: 'Sabko same secret word milta hai. Bas ek ko nahi.',
    steps: ['Sab apne phone par secret word dekhte hain. Jhoothe ko sirf topic pata hota hai.', 'Turn by turn sab bol kar ek hint dete hain.', 'Phir vote: jhootha kaun hai?'],
    status: '3 se 12 log. Jhootha pakda toh 100. Jhootha bach gaya toh use 200.',
  },
  {
    id: 'chor',
    art: 'chor',
    title: 'Chor Ka Sketch',
    note: 'Naya game!',
    about: 'Mele mein chori ho gayi! Chor ko sirf ek gawah ne dekha hai.',
    steps: ['Gawah chor ko sirf 10 second dekhte hain, phir zor se batate hain ki chor kaisa tha.', 'Baaki sab 60 second mein chor ka sketch banate hain.', 'Chhe hamshakal saamne aate hain. Asli chor pehchano!', 'End mein sabse funny sketch ko vote do. Agle case mein gawah badal jayenge.'],
    status: '3 se 12 log. Chor pakda toh 100, akele pakda toh 200. Gawah ko har sahi jawab par 50, sabse funny sketch ko 50.',
  },
];
