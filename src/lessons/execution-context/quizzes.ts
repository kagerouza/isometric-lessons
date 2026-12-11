/** Quiz code and answers: language-neutral, shared by the en and az articles. */
export const quizzes = [
  {
    code: `var x = 'outer';
function show() {
  console.log(x);
  var x = 'inner';
}
show();`,
    answer: 'undefined',
  },
  {
    code: `console.log(typeof hoisted, typeof notYet);
function hoisted() {}
var notYet = function () {};`,
    answer: 'function undefined',
  },
  {
    code: `let n = 1;
{
  try { console.log(typeof n); } catch (e) { console.log(e.name); }
  let n = 2;
}`,
    answer: 'ReferenceError',
  },
]
