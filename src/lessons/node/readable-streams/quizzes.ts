/** Quiz code and answers: language-neutral, shared by the en and az articles. Each run with Node 26.15. */
export const quizzes = [
  {
    code: `const { Readable } = require('node:stream');

let calls = 0;
const r = new Readable({
  objectMode: true,
  highWaterMark: 3,
  read() {
    calls++;
    this.push('chunk' + calls);
  },
});
r.on('readable', () => {});

setTimeout(() => {
  console.log(calls, r.readableLength);
}, 50);`,
    answer: '3 3',
  },
  {
    code: `const { Readable } = require('node:stream');

const r = new Readable({
  objectMode: true,
  highWaterMark: 1,
  read() {},
});

console.log(r.push('a'), r.push('b'), r.push('c'));
console.log(r.readableLength);`,
    answer: 'false false false · 3',
  },
  {
    code: `const { Readable } = require('node:stream');

const r = Readable.from(['a', 'b']);
r.on('readable', () => console.log('readable'));
r.on('data', (c) => console.log('data', c));

setTimeout(() => {
  console.log('flowing:', r.readableFlowing);
}, 20);`,
    answer: 'readable · flowing: false',
  },
]
