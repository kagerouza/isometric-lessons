/**
 * Quiz code and answers: language-neutral. Each was run in real Node (scripts/check-dsa-lesson.mjs);
 * answers are the printed output, verbatim (printed lines joined with " · ").
 */
export const quizzes = [
  {
    code: `const a = [1, 2, 3]
a[5] = 6
console.log(a.length)
console.log(a)
console.log(a.indexOf(undefined))
console.log(a.includes(undefined))`,
    answer: '6 · [ 1, 2, 3, <2 empty items>, 6 ] · -1 · true',
  },
  {
    code: `const mem = []
let moves = 0
function insertFront(v) {
  for (let k = mem.length; k > 0; k--) {
    mem[k] = mem[k - 1]
    moves++
  }
  mem[0] = v
}
for (let v = 1; v <= 5; v++) insertFront(v)
console.log(mem.join(','), moves)`,
    answer: '5,4,3,2,1 10',
  },
  {
    code: `const a = ['x', 'y', 'z', 'w']
a.length = 2
a.push('v')
console.log(a, a[3])`,
    answer: "[ 'x', 'y', 'v' ] undefined",
  },
]
