// Stocare simplă pe fișier JSON (users, orders, messages, reservations, applications).
// Pentru producție se poate înlocui cu PostgreSQL / MongoDB păstrând aceeași interfață.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', 'storage', 'db.json');

const EMPTY = { users: [], orders: [], messages: [], reservations: [], applications: [] };
let db;

function load() {
  try {
    db = { ...structuredClone(EMPTY), ...JSON.parse(fs.readFileSync(DB_PATH, 'utf8')) };
  } catch {
    db = structuredClone(EMPTY);
  }
}

function persist() {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const tmp = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_PATH);
}

load();

export const store = {
  all: (col) => db[col],
  find: (col, pred) => db[col].find(pred),
  filter: (col, pred) => db[col].filter(pred),
  insert(col, doc) {
    db[col].push(doc);
    persist();
    return doc;
  },
  update(col, id, patch) {
    const doc = db[col].find((d) => d.id === id);
    if (!doc) return null;
    Object.assign(doc, patch);
    persist();
    return doc;
  },
};
