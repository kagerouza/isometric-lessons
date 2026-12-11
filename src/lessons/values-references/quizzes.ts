/** Quiz code and answers: language-neutral, shared by the en and az articles. */
export const quizzes = [
  {
    code: `const list = [1, 2];
list.push(3);
try { list = [9]; } catch (e) { console.log(e.name); }
console.log(list);`,
    answer: 'TypeError · [ 1, 2, 3 ]',
  },
  {
    code: `const x = { n: 1 };
const y = x;
const z = { n: 1 };
console.log(x === y, x === z, 'ab' === 'a' + 'b');`,
    answer: 'true false true',
  },
  {
    code: `function reset(arr) { arr = []; }
function clear(arr) { arr.length = 0; }
const a = [1, 2];
const b = [1, 2];
reset(a);
clear(b);
console.log(a, b);`,
    answer: '[ 1, 2 ] []',
  },
]
