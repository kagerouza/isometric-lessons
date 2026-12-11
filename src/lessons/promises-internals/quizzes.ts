/** Quiz code and answers: language-neutral, shared by the en and az articles. */
export const quizzes = [
  {
    code: `Promise.resolve()
  .then(() => Promise.resolve('A'))
  .then(console.log);

Promise.resolve()
  .then(() => console.log(1))
  .then(() => console.log(2))
  .then(() => console.log(3))
  .then(() => console.log(4));`,
    answer: '1 · 2 · 3 · A · 4',
  },
  {
    code: `const wait = (ms, v, fail) =>
  new Promise((res, rej) =>
    setTimeout(() => (fail ? rej(new Error(v)) : res(v)), ms));

const make = () => [wait(30, 'slow'), wait(10, 'oops', true)];

Promise.all(make()).then(console.log, (e) => console.log('all:', e.message));
Promise.race(make()).then(console.log, (e) => console.log('race:', e.message));
Promise.allSettled(make())
  .then((r) => console.log('settled:', r.map((x) => x.status)));`,
    answer: "all: oops · race: oops · settled: [ 'fulfilled', 'rejected' ]",
  },
  {
    code: `Promise.resolve(1)
  .then(() => { throw new Error('boom'); }, (e) => console.log('A', e.message))
  .then(() => console.log('B'), (e) => console.log('C', e.message))
  .then((v) => console.log('D', v));`,
    answer: 'C boom · D undefined',
  },
]
