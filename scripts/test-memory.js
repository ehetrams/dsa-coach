// Writes a note, waits, checks it comes back, then erases the test space.
import * as memory from '../src/memory/index.js';
const user = `test_run_${Date.now()}`;
try {
  await memory.remember(user, 'The student got a DSA question wrong. Misconception: off_by_one loop bound. They chose "6".');
  const text = await memory.history(user);
  const ok = /off.?by.?one/i.test(text);
  console.log(`[${memory.mode}] history found the note:`, ok);
  process.exitCode = ok ? 0 : 1;
} finally { await memory.forget(user); }