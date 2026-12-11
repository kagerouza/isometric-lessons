/** Quiz code and answers: language-neutral, shared by the en and az articles. */
export const quizzes = [
  {
    code: `const wait = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));

(async () => {
  for await (const v of [wait(30, 'slow'), wait(10, 'fast'), 'plain']) {
    console.log(v);
  }
})();`,
    answer: 'slow · fast · plain',
  },
  {
    code: `async function* g() { yield 1; }

const it = g();
const p = it.next();
console.log(p instanceof Promise);
p.then(console.log);
it.next().then(console.log);`,
    answer: 'true · { value: 1, done: false } · { value: undefined, done: true }',
  },
  {
    code: `const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function* source() {
  for (let i = 1; i <= 3; i++) {
    console.log('make', i);
    yield i;
  }
}

(async () => {
  for await (const v of source()) {
    console.log('use', v);
    await sleep(10);
  }
})();`,
    answer: 'make 1 · use 1 · make 2 · use 2 · make 3 · use 3',
  },
]
