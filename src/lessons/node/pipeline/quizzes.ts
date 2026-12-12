/** Quiz code and answers: language-neutral, each run with Node 20.11 and the output copied verbatim. */
export const quizzes = [
  {
    code: `const { Readable, Transform, Writable } =
  require('node:stream');

const boom = new Transform({
  transform(chunk, enc, done) {
    done(new Error('boom'));
  },
});
const sink = new Writable({
  write: (chunk, enc, done) => done(),
});

Readable.from(['a']).pipe(boom).pipe(sink);
console.log('wired');`,
    answer: "wired · then the process crashes: Unhandled 'error' event (Error: boom), exit code 1",
  },
  {
    code: `const { Readable, Writable } = require('node:stream');
const { pipeline } = require('node:stream/promises');

async function main() {
  try {
    await pipeline(
      Readable.from([1, 2, 3]),
      async function* (source) {
        for await (const n of source) {
          if (n === 2) throw new Error('no twos');
          yield String(n * 10);
        }
      },
      new Writable({
        write(chunk, enc, done) {
          console.log('got', String(chunk));
          done();
        },
      }),
    );
    console.log('finished');
  } catch (err) {
    console.log('caught', err.message);
  }
}
main();`,
    answer: 'got 10 · caught no twos',
  },
  {
    code: `const { Readable, Writable } = require('node:stream');

const src = new Readable({ read() {} });
const dest = new Writable({
  write: (chunk, enc, done) => done(),
});
src.pipe(dest);
src.on('error', (e) => console.log(e.message));
src.destroy(new Error('disk gone'));

setTimeout(() => {
  console.log('dest ended?', dest.writableEnded);
  console.log('dest destroyed?', dest.destroyed);
}, 10);`,
    answer: 'disk gone · dest ended? false · dest destroyed? false',
  },
]
