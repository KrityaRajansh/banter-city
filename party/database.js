// What a family wants to remember: who plays, and how every game ended.
// It is one SQLite file on the computer that runs the site. SQLite comes with
// Node, so there is nothing to install. To back everything up, copy the file.
// A party without a family never touches it.
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const FILE = process.env.DATABASE || path.join(__dirname, '..', 'data', 'bakaitpur.db');
fs.mkdirSync(path.dirname(FILE), { recursive: true });
const db = new DatabaseSync(FILE);

// Deleting a family also deletes everything that belongs to it.
db.exec(`
  PRAGMA foreign_keys = ON;
  PRAGMA secure_delete = ON;          -- deleted names are wiped from the file too
  CREATE TABLE IF NOT EXISTS families (
    id    INTEGER PRIMARY KEY,
    name  TEXT NOT NULL,
    code  TEXT NOT NULL UNIQUE,
    made  INTEGER NOT NULL            -- times are in milliseconds
  );
  CREATE TABLE IF NOT EXISTS people (
    id      INTEGER PRIMARY KEY,
    family  INTEGER NOT NULL REFERENCES families ON DELETE CASCADE,
    name    TEXT NOT NULL,
    key     TEXT NOT NULL,            -- the name in small letters, so Bunty and bunty are one person
    face    TEXT NOT NULL,
    UNIQUE (family, key)
  );
  CREATE TABLE IF NOT EXISTS games (
    id      INTEGER PRIMARY KEY,
    family  INTEGER NOT NULL REFERENCES families ON DELETE CASCADE,
    game    TEXT NOT NULL,
    played  INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS games_of_family ON games (family, played);
  CREATE TABLE IF NOT EXISTS results (
    game    INTEGER NOT NULL REFERENCES games ON DELETE CASCADE,
    person  INTEGER NOT NULL REFERENCES people ON DELETE CASCADE,
    points  INTEGER NOT NULL,
    won     INTEGER NOT NULL,         -- 1 or 0
    facts   TEXT NOT NULL,            -- what else happened, counted: {"liar":1,"escaped":1}
    PRIMARY KEY (game, person)
  );
  CREATE INDEX IF NOT EXISTS results_of_person ON results (person);
`);

const sql = {
  addFamily: db.prepare('INSERT INTO families (name, code, made) VALUES (?, ?, ?)'),
  byCode: db.prepare('SELECT id, name, code FROM families WHERE code = ?'),
  byId: db.prepare('SELECT id, name FROM families WHERE id = ?'),
  people: db.prepare('SELECT name, face FROM people WHERE family = ? ORDER BY key'),
  removeFamily: db.prepare('DELETE FROM families WHERE id = ?'),
  // A game night often runs past midnight, so a day starts at 5 in the morning.
  days: db.prepare("SELECT COUNT(DISTINCT date(played / 1000, 'unixepoch', 'localtime', '-5 hours')) AS n FROM games WHERE family = ?"),
  totals: db.prepare(`SELECT p.id, p.name, p.face, SUM(r.points) AS points, SUM(r.won) AS wins, COUNT(*) AS games
    FROM people p JOIN results r ON r.person = p.id WHERE p.family = ? GROUP BY p.id ORDER BY points DESC, wins DESC, p.key`),
  facts: db.prepare(`SELECT p.id, f.key AS fact, SUM(f.value) AS n
    FROM people p JOIN results r ON r.person = p.id, json_each(r.facts) f WHERE p.family = ? GROUP BY p.id, f.key`),
  recent: db.prepare('SELECT id, game, played FROM games WHERE family = ? ORDER BY id DESC LIMIT 5'),
  winners: db.prepare('SELECT p.name FROM results r JOIN people p ON p.id = r.person WHERE r.game = ? AND r.won = 1 ORDER BY r.points DESC, p.key'),
  addPerson: db.prepare(`INSERT INTO people (family, name, key, face) VALUES (?, ?, ?, ?)
    ON CONFLICT (family, key) DO UPDATE SET face = excluded.face RETURNING id`),
  addGame: db.prepare('INSERT INTO games (family, game, played) VALUES (?, ?, ?)'),
  addResult: db.prepare('INSERT OR IGNORE INTO results (game, person, points, won, facts) VALUES (?, ?, ?, ?, ?)'),
};

// The family code is the only key to a family, so it must be impossible to guess:
// 8 characters out of 32 make about a million million codes. No I, O, 0 or 1,
// because people will read it out to each other.
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCode = () => Array.from({ length: 8 }, () => LETTERS[crypto.randomInt(LETTERS.length)]).join('');

function addFamily(name) {
  const code = newCode();
  const { lastInsertRowid } = sql.addFamily.run(name, code, Date.now());
  return { id: Number(lastInsertRowid), name, code };
}
const findFamily = (code) => sql.byCode.get(String(code ?? '').toUpperCase().replace(/[^A-Z0-9]/g, ''));
const removeFamily = (id) => { sql.removeFamily.run(id); };
const people = (family) => sql.people.all(family);

// Every game ends here. rows: [{ name, face, points, won, facts }]
// It is all or nothing, so a power cut can't leave half a game behind.
function saveGame(family, game, rows) {
  if (!rows.length || !sql.byId.get(family)) return; // the family may have been deleted meanwhile
  db.exec('BEGIN');
  try {
    const { lastInsertRowid } = sql.addGame.run(family, game, Date.now());
    for (const { name, face, points, won, facts } of rows) {
      const { id } = sql.addPerson.get(family, name, name.toLowerCase(), face);
      sql.addResult.run(lastInsertRowid, id, points, won ? 1 : 0, JSON.stringify(facts ?? {}));
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

// Everything the scoreboard shows. A title belongs to whoever did something the
// most; if two people are level, nobody has it yet.
function scoreboard(family) {
  const facts = Map.groupBy(sql.facts.all(family), (f) => f.fact);
  const titles = [];
  for (const [fact, list] of facts) {
    const [first, second] = list.sort((a, b) => b.n - a.n);
    if (first.n > (second?.n ?? 0)) titles.push({ person: first.id, fact, n: first.n });
  }
  return {
    days: sql.days.get(family).n,
    people: sql.totals.all(family).map(({ id, ...p }) => ({ ...p, titles: titles.filter((t) => t.person === id).map(({ fact, n }) => ({ fact, n })) })),
    recent: sql.recent.all(family).map(({ id, game, played }) => ({ game, played, winners: sql.winners.all(id).map((w) => w.name) })),
  };
}

module.exports = { addFamily, findFamily, removeFamily, people, saveGame, scoreboard };
