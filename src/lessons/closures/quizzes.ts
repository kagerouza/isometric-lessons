/** Quiz code and answers: language-neutral (verified in Node), shared by the en and az articles. */
export const quizzes = [
  {
    code: `var fns = [];
for (var i = 0; i < 3; i++) fns.push(() => i);

let gns = [];
for (let j = 0; j < 3; j++) gns.push(() => j);

console.log(fns.map(f => f()), gns.map(g => g()));`,
    answer: '[ 3, 3, 3 ] [ 0, 1, 2 ]',
  },
  {
    code: `let x = 'global';
function show() { return x; }
function run() {
  let x = 'local';
  return show();
}
console.log(run());`,
    answer: 'global',
  },
  {
    code: `function once(fn) {
  let done = false, result;
  return (...args) => done ? result : (done = true, result = fn(...args));
}
const init = once(() => { console.log('init'); return 42; });
console.log(init(), init());`,
    answer: 'init · 42 42',
  },
]
