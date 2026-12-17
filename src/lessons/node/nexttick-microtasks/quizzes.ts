/** Quiz code and answers: language-neutral, each run with Node 26.15 (12+ runs, same output every time). */
export const quizzes = [
  {
    code: `let n = 0;
function spin() {
  n++;
  if (n < 100000) process.nextTick(spin);
}

setTimeout(() => console.log('timer, n =', n), 0);
spin();`,
    answer: 'timer, n = 100000',
  },
  {
    code: `process.nextTick(() => {
  console.log('A');
  Promise.resolve().then(() => console.log('B'));
  process.nextTick(() => console.log('C'));
});
Promise.resolve().then(() => {
  console.log('D');
  process.nextTick(() => console.log('E'));
});
console.log('F');`,
    answer: 'F · A · C · D · B · E',
  },
  {
    // Saved and run as order.mjs (an ES module) on Node 26. Without the await it prints sync · tick · then, as CommonJS does.
    filename: 'order.mjs',
    code: `await null;
process.nextTick(() => console.log('tick'));
Promise.resolve().then(() => console.log('then'));
console.log('sync');`,
    answer: 'sync · then · tick',
  },
]
