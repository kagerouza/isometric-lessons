/**
 * Quiz code and answers: language-neutral, verified with Node 20.11 (each run several times).
 * Timings are rounded; the order inside a wave varies between runs.
 */
export const quizzes = [
  {
    code: `// run: UV_THREADPOOL_SIZE=2 node predict.js
const crypto = require('node:crypto');
const start = Date.now();

for (const id of ['a', 'b', 'c', 'd']) {
  crypto.pbkdf2('pw', 'salt', 500000, 64,
    'sha512', () => {
      const ms = Date.now() - start;
      console.log(id, ms);
    });
}`,
    answer: 'a ~360 · b ~360 · c ~690 · d ~690 (two waves; a/b and c/d may swap)',
  },
  {
    code: `const crypto = require('node:crypto');
const fs = require('node:fs');
const start = Date.now();
const t = () => Date.now() - start;

for (let i = 0; i < 4; i++) {
  crypto.pbkdf2('pw', 'salt', 500000, 64,
    'sha512', () => console.log('hash', t()));
}

fs.readFile(__filename, () => {
  console.log('readFile', t());
});`,
    answer: 'readFile ~400, in among the four hash lines (not at ~1 ms)',
  },
  {
    code: `const crypto = require('node:crypto');

setTimeout(() => console.log('timer'), 0);

crypto.pbkdf2('pw', 'salt', 500000, 64,
  'sha512', () => console.log('async hash'));

crypto.pbkdf2Sync('pw', 'salt', 500000, 64,
  'sha512');
console.log('sync hash');`,
    answer: 'sync hash · timer · async hash',
  },
]
