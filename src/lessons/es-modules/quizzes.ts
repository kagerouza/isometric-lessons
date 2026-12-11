/** Quiz code and answers: language-neutral, shared by the en and az articles. */
export const quizzes = [
  {
    code: `// a.mjs
import { b } from './b.mjs';
export function hi() { return 'hi from a'; }
export const a = 'A';
console.log('a sees', b);

// b.mjs
import { hi, a } from './a.mjs';
export const b = 'B';
console.log(hi());
console.log(a);`,
    answer: "hi from a, then ReferenceError: Cannot access 'a' before initialization",
  },
  {
    code: `// main.mjs
import './slow.mjs';
import './fast.mjs';
console.log('main');

// slow.mjs
console.log('slow start');
await new Promise((r) => setTimeout(r, 100));
console.log('slow end');

// fast.mjs
console.log('fast');`,
    answer: 'slow start · fast · slow end · main',
  },
  {
    code: `// counter.mjs
export let count = 0;
export default count;
export function inc() { count++; }

// main.mjs
import c, { count, inc } from './counter.mjs';
inc();
console.log(count, c);`,
    answer: '1 0',
  },
]
