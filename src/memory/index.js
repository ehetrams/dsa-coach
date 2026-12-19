// The ONLY file that talks to Geniffy (server side). Key comes from GENIFFY_API_KEY.
// No key => "local" mode (JSON file) so you can try the app offline. The demo must run in "geniffy" mode.
import 'dotenv/config';
import fs from 'node:fs';

const KEY = process.env.GENIFFY_API_KEY;
export const mode = KEY ? 'geniffy' : 'local';
let client = null;
if (KEY) {
  const { Geniffy } = await import('geniffy');
  client = new Geniffy(); // one client per process
}

const spaceName = (userId) => `user_${userId}`; // userId comes from our own sign-in, never from the request body
const space = (userId) => client.space(spaceName(userId));

// ---- local fallback ----
const FILE = new URL('../../data/local-memory.json', import.meta.url);
const readLocal = () => { try { return JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { return {}; } };
const writeLocal = (db) => { fs.mkdirSync(new URL('../../data/', import.meta.url), { recursive: true }); fs.writeFileSync(FILE, JSON.stringify(db, null, 2)); };
const localLines = (userId) => (readLocal()[userId] || []).map((n) => `- ${n.text}  [note, ${n.at.slice(0, 10)}]`).join('\n');

const logErr = (where, err) => console.error(`[memory:${where}]`, err?.message || err, 'request-id:', err?.requestId ?? err?.headers?.['x-request-id'] ?? 'n/a');

/** Briefing before the coach speaks (fast, no model call). */
export async function recall(userId, cue) {
  try {
    if (mode === 'local') return localLines(userId) || 'Nothing is known about this user yet.';
    return (await space(userId).briefing({ cue })) || 'Nothing is known about this user yet.';
  } catch (e) { logErr('recall', e); return 'Nothing is known about this user yet.'; }
}

/** Full coaching log (used to decide the next question and to show "What do you remember?"). */
export async function history(userId) {
  try {
    if (mode === 'local') return localLines(userId);
        return await space(userId).context("students mistakes, misconceptions and mastered topics");
  } catch (e) { logErr('history', e); return ''; }
}

/** Save one fact the STUDENT produced (their answer / the graded outcome). Never save model guesses. */
export async function remember(userId, text) {
  if (mode === 'local') {
    const db = readLocal(); (db[userId] ||= []).push({ text, at: new Date().toISOString() }); writeLocal(db); return;
  }
  const mem = space(userId);
  const source = await mem.memories.add(text);
  await Promise.race([mem.sources.wait(source.id), new Promise((r) => setTimeout(r, 8000))]); // learning can take a few seconds
}

/** "Forget me": erase the student's whole space. */
export async function forget(userId) {
  if (mode === 'local') { const db = readLocal(); delete db[userId]; writeLocal(db); return; }
  await client.forgetSpace(spaceName(userId));
}
