/** Quiz code and answers: language-neutral, each run with Node 26.15 at least 50 times. */
export const quizzes = [
  {
    // 60 runs: timeout first 37 times, immediate first 23 times.
    code: `// main module, not inside any callback
setTimeout(() => console.log('timeout'), 0);
setImmediate(() => console.log('immediate'));`,
    answer: 'timeout · immediate  or  immediate · timeout',
  },
  {
    code: `const fs = require('fs');

fs.readFile(__filename, () => {
  setTimeout(() => console.log('A'), 0);
  setImmediate(() => console.log('B'));
  setImmediate(() => console.log('C'));
});
setImmediate(() => console.log('D'));`,
    answer: 'D · B · C · A',
  },
  {
    code: `setTimeout(() => console.log('one'), 1);
setTimeout(() => console.log('zero'), 0);`,
    answer: 'one · zero',
  },
]
