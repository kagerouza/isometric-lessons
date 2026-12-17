/**
 * Quiz code and answers: language-neutral. Each was run in real Node 26.15 / V8 14.6 (scripts/check-dsa-lesson.mjs);
 * answers are the printed output, verbatim (printed lines joined with " · "). Call counts are V8's.
 */
export const quizzes = [
  {
    code: `const a = [3, undefined, 1, , 2]
let calls = 0
a.sort((x, y) => {
  calls++
  return x - y
})
console.log(a)
console.log(a.length, calls)`,
    answer: '[ 1, 2, 3, undefined, <1 empty item> ] · 5 3',
  },
  {
    code: `const a = [5, 1, 4, 2, 3]
a.sort((x, y) => x > y) // returns true or false
console.log(a.join(' '))
a.sort((x, y) => x - y)
console.log(a.join(' '))`,
    answer: '5 1 4 2 3 · 1 2 3 4 5',
  },
  {
    code: `const a = [3, 1, 2]
const b = a.sort()
const c = a.toSorted((x, y) => y - x)
console.log(a === b, a.join(''), c.join(''))`,
    answer: 'true 123 321',
  },
]
