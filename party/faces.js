// Characters people can play as. The drawings are in public/js/characters.js.
// The free ones are enough for a full party. The others are won on a device, so
// the server can't check them: it only makes sure nobody shares a character.
const FREE = ['bakri', 'chowkidar', 'ringmaster', 'mithu', 'nana', 'dadi', 'haathi', 'bandar', 'joker', 'samosa', 'auto', 'bhoot'];
const WON = ['mor', 'sher', 'jaadugar', 'superdadi', 'naag', 'robot'];
module.exports = { FREE, ALL: [...FREE, ...WON] };
