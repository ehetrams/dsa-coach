import * as memory from '../src/memory/index.js';
const user = process.argv[2];
console.log('--- history ---');
console.log(await memory.history(user));
console.log('--- recall ---');
console.log(await memory.recall(user, 'DSA practice mistakes'));