import express from 'express';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import * as memory from '../memory/index.js';
import { QUESTIONS, TAGS, TOPICS, TOPIC_NAMES } from './questions.js';
import { getProgress, saveProgress, clearProgress, applyAnswer } from './progress.js';

const app = express();
app.use(express.json({ limit: '10kb' }));
app.use(express.static(fileURLToPath(new URL('../app/', import.meta.url))));

// Tiny sign-in: the server decides the user id; the browser only holds an opaque session cookie.
const sessions = new Map();
const getSid = (req) => /(?:^|; )sid=([a-f0-9]+)/.exec(req.headers.cookie || '')?.[1];
const auth = (req, res, next) => {
  const s = sessions.get(getSid(req));
  if (!s) return res.status(401).json({ error: 'Please sign in first.' });
  req.userId = s.userId; req.name = s.name; next();
};
const wrap = (fn) => (req, res) => fn(req, res).catch((e) => { console.error(e); res.status(500).json({ error: 'Something went wrong. Check the server log.' }); });

app.post('/api/login', (req, res) => {
  const name = String(req.body?.name || '').trim().slice(0, 40);
  const userId = name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 32);
  if (!userId) return res.status(400).json({ error: 'Enter a name (use a test name, not real data).' });
  const sid = crypto.randomBytes(24).toString('hex');
  sessions.set(sid, { userId, name });
  res.setHeader('Set-Cookie', `sid=${sid}; HttpOnly; SameSite=Lax; Path=/`);
  res.json({ name, mode: memory.mode, topics: TOPIC_NAMES });
});

app.post('/api/logout', (req, res) => { sessions.delete(getSid(req)); res.setHeader('Set-Cookie', 'sid=; Max-Age=0; Path=/'); res.json({ ok: true }); });

const tagView = (p) => Object.entries(TAGS).map(([tag, label]) => ({ tag, label, ...(p.tags[tag] || { status: 'new', streak: 0, wrong: 0 }) }));

app.get('/api/progress', auth, wrap(async (req, res) => {
  const raw = await memory.history(req.userId);
  res.json({ mode: memory.mode, tags: tagView(getProgress(req.userId)), raw: raw || 'Nothing is known about this user yet.' });
}));

app.get('/api/question', auth, wrap(async (req, res) => {
  const topic = TOPICS[req.query.topic] ? req.query.topic : 'arrays';
  const p = getProgress(req.userId);
  const briefing = await memory.recall(req.userId, `${TOPIC_NAMES[topic]} DSA practice, past mistakes`);

  const qs = QUESTIONS.filter((q) => q.topic === topic);
  const q = qs.find((x) => !p.seen.includes(x.id)) || qs.find((x) => x.id !== p.lastQ) || qs[0];

  const mine = p.tags[TOPICS[topic]];
  const otherOpen = Object.entries(p.tags).filter(([t, v]) => v.status === 'open' && t !== TOPICS[topic]).map(([t]) => TAGS[t]);
  let coach = 'Fresh start on this topic. Answer, and tell me why. I will remember the reasoning, not just the score.';
  if (mine?.status === 'open') coach = `Last time you slipped here: "${TAGS[q.tag]}". This question is aimed at that mistake (${mine.streak}/2 correct so far).${mine.lastReasoning ? ` You said: ${mine.lastReasoning}` : ''}`;
  else if (mine?.status === 'mastered') coach = `You mastered "${TAGS[q.tag]}" earlier, so I will not drill it. Here is a mixed check.`;
  else if (otherOpen.length) coach = `New topic for me. Still open elsewhere: ${otherOpen.join('; ')}.`;

  const { answer, explain, ...safe } = q;
  res.json({ question: safe, coach, briefing });
}));

app.post('/api/answer', auth, wrap(async (req, res) => {
  const q = QUESTIONS.find((x) => x.id === req.body?.qid);
  const choice = Number(req.body?.choice);
  if (!q || !Number.isInteger(choice) || choice < 0 || choice >= q.options.length) return res.status(400).json({ error: 'Bad answer.' });
  const reasoning = String(req.body?.reasoning || '').slice(0, 200);
  const correct = choice === q.answer; // graded by the answer key, never by a model guess

  const p = getProgress(req.userId);
  const wasOpen = p.tags[q.tag]?.status === 'open';
  const { t, mastered } = applyAnswer(p, q, correct, reasoning);

  // Plain sentences: Geniffy rewrites notes in its own words, so we save readable facts, not codes.
  if (!correct) await memory.remember(req.userId, `The student got a DSA question wrong (${TOPIC_NAMES[q.topic]}, question ${q.id}). Misconception: ${TAGS[q.tag]}. They chose "${q.options[choice]}". Their reasoning: ${reasoning || 'not given'}.`);
  else if (wasOpen) await memory.remember(req.userId, `The student answered question ${q.id} correctly on a known weak spot (${TAGS[q.tag]}). That is ${mastered ? 2 : t.streak} correct in a row.`);
  if (mastered) await memory.remember(req.userId, `The student has now MASTERED this misconception: ${TAGS[q.tag]}. They answered two questions in a row correctly, so it is no longer a weak spot and should not be drilled again.`);

  saveProgress(req.userId, p);
  res.json({ correct, explain: q.explain, mastered, tag: TAGS[q.tag], streak: correct && wasOpen ? (mastered ? 2 : t.streak) : 0 });
}));

app.post('/api/forget', auth, wrap(async (req, res) => { await memory.forget(req.userId); clearProgress(req.userId); res.json({ ok: true }); }));

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`DSA Coach on http://localhost:${port}  (memory: ${memory.mode})`));