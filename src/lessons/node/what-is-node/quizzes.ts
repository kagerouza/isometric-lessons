/** Quiz code and answers: language-neutral, each run with Node 26.15 (the first one twenty times, same order every run). */
export const quizzes = [
  {
    code: `const fs = require('node:fs');

fs.readFile(__filename, () => console.log('read'));
setImmediate(() => console.log('immediate'));
process.nextTick(() => console.log('tick'));
console.log('sync');`,
    answer: 'sync · tick · read · immediate',
  },
  {
    code: `const fs = require('node:fs');
const t0 = Date.now();

fs.readFile(__filename, () => {
  const waited = Date.now() - t0;
  console.log('read, waited 200ms:', waited >= 200);
});

while (Date.now() - t0 < 200) {}
console.log('loop free');`,
    answer: 'loop free · read, waited 200ms: true',
  },
  {
    code: `const { threadId } = require('node:worker_threads');
const fs = require('node:fs');

fs.readFile(__filename, () => {
  console.log('callback on thread', threadId);
});
console.log('main is thread', threadId);`,
    answer: 'main is thread 0 · callback on thread 0',
  },
]
