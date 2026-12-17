/** Quiz code and answers: language-neutral, each run with Node 26.15 and the output copied verbatim. */
export const quizzes = [
  {
    code: `const { Writable } = require('node:stream');

const w = new Writable({
  highWaterMark: 5,
  write: (chunk, enc, done) => setTimeout(done, 10),
});

console.log(w.write('ab'), w.writableLength);
console.log(w.write('cd'), w.writableLength);
console.log(w.write('ef'), w.writableLength);`,
    answer: 'true 2 · true 4 · false 6',
  },
  {
    code: `const { Writable } = require('node:stream');

const w = new Writable({
  highWaterMark: 10,
  write: (chunk, enc, done) => setTimeout(done, 5),
});
w.on('drain', () => console.log('drain'));

console.log(w.write('abc'));
console.log(w.write('def'));
w.end(() => console.log('finish'));`,
    answer: 'true · true · finish (no drain)',
  },
  {
    code: `const { Writable } = require('node:stream');
const { once } = require('node:events');

const w = new Writable({
  highWaterMark: 4,
  write: (chunk, enc, done) => setTimeout(done, 5),
});

async function main() {
  for (let i = 1; i <= 4; i++) {
    if (!w.write('xx')) {
      console.log('wait at', i, w.writableLength);
      await once(w, 'drain');
    }
  }
  console.log('done', w.writableLength);
}
main();`,
    answer: 'wait at 2 4 · wait at 4 4 · done 0',
  },
]
