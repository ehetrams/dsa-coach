// Exact counters per student (open / streak / mastered). Geniffy holds the readable memory; this decides the next question.
import fs from 'node:fs';

const DIR = new URL('../../data/', import.meta.url);
const FILE = new URL('../../data/progress.json', import.meta.url);
const read = () => { try { return JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { return {}; } };
const write = (db) => { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(FILE, JSON.stringify(db, null, 2)); };

export const getProgress = (userId) => read()[userId] || { tags: {}, seen: [], lastQ: null };
export const saveProgress = (userId, p) => { const db = read(); db[userId] = p; write(db); };
export const clearProgress = (userId) => { const db = read(); delete db[userId]; write(db); };

export function applyAnswer(p, q, correct, reasoning) {
  const t = (p.tags[q.tag] ||= { status: 'new', streak: 0, wrong: 0, lastReasoning: '' });
  let mastered = false;
  if (!correct) { t.status = 'open'; t.streak = 0; t.wrong++; t.lastReasoning = reasoning; }
  else if (t.status === 'open') { t.streak++; if (t.streak >= 2) { t.status = 'mastered'; mastered = true; } }
  if (!p.seen.includes(q.id)) p.seen.push(q.id);
  p.lastQ = q.id;
  return { t, mastered };
}