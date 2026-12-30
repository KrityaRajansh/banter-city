# Bakaitpur

A hand-painted circus where cousins play party games together. One person starts a party, everyone else joins from their phone with a QR code or a four-letter code.

**Games so far**

- **Kiska Gaana?** Everyone secretly picks a song. It plays, and you guess who chose it.
- **Kaun Hai Jhootha?** Everyone gets the same secret word, except one person who has to bluff.
- **Chor Ka Sketch.** One witness sees a thief for ten seconds and describes the face out loud. The others get one chance to find the thief among six lookalike sketches.

A party can belong to a family. Then every finished game counts towards the family scoreboard, which is there again on the next game night. A family is opened with its code, and can be deleted with everything in it.

There are also hidden tickets. Find all seven in the fair and the scenery changes into a circus, with seven more. After that comes the exit gate at night: six hard puzzles, each of which unlocks a special avatar. At the very end the circus packs up and leaves its photos on a rope, with your own family's names in the jokes.

## Run it

Needs Node 22.13 or newer. There is nothing to install.

```
npm start
```

Open http://localhost:3000. Phones on the same Wi-Fi can join by scanning the QR code.

## How it is made

- `server.js` and `party/` hold the parties, rules and scores, in memory. Secrets never leave the server early.
- `party/database.js` keeps a family's names and results in one SQLite file, `data/bakaitpur.db`. SQLite comes with Node. That file is never uploaded here.
- `public/` is plain HTML, CSS and JavaScript, with no framework and no build step.
- Every drawing is SVG made in code (`public/js/art.js`), and every sound effect is made in the browser.
- Song previews come from Apple's iTunes Search API.
