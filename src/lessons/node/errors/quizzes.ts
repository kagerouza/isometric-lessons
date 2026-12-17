/** Quiz code and answers: language-neutral, each run with Node 26.15 (`node predict.js`). */
export const quizzes = [
  {
    code: `try {
  setTimeout(() => {
    throw new Error('late');
  });
} catch (e) {
  console.log('caught', e.message);
}
console.log('after');`,
    answer: "after · then stderr: Error: late (stack trace) · exit code 1",
  },
  {
    code: `const p = Promise.reject(new Error('no'));

setTimeout(() => {
  p.catch(() => console.log('caught late'));
}, 0);

console.log('start');`,
    answer: "start · then stderr: Error: no (stack trace) · exit code 1. 'caught late' never prints.",
  },
  {
    code: `process.on('uncaughtException', (err) => {
  console.log('handled:', err.message);
});
process.on('exit', (code) => {
  console.log('exit code', code);
});

setTimeout(() => console.log('still alive'), 10);
throw new Error('boom');
console.log('unreachable?');`,
    answer: 'handled: boom · still alive · exit code 0',
  },
]
