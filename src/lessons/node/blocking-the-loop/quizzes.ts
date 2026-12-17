/** Quiz code and answers: language-neutral, each run with Node 26.15 (12 runs, same output every time). */
export const quizzes = [
  {
    code: `let ticks = 0;
const id = setInterval(() => ticks++, 10);

const end = Date.now() + 300;
while (Date.now() < end) {} // 300 ms of CPU

setImmediate(() => {
  clearInterval(id);
  console.log('ticks:', ticks);
});`,
    answer: 'ticks: 1',
  },
  {
    code: `const t0 = Date.now();
setTimeout(() => {
  console.log('timer late?', Date.now() - t0 >= 250);
}, 0);

function slice(n) {
  const end = Date.now() + 50;
  while (Date.now() < end) {}
  console.log('slice', n);
  if (n < 5) process.nextTick(() => slice(n + 1));
}
slice(1);`,
    answer: 'slice 1 · slice 2 · slice 3 · slice 4 · slice 5 · timer late? true',
  },
  {
    code: `async function heavy() {
  const end = Date.now() + 200;
  while (Date.now() < end) {}
  return 'heavy done';
}

setTimeout(() => console.log('timer'), 0);
heavy().then((msg) => console.log(msg));
console.log('after call');`,
    answer: 'after call · heavy done · timer',
  },
]
