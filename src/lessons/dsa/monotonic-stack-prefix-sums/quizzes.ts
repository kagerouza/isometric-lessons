/**
 * Quiz code and answers: language-neutral. Each was run in real Node (scripts/check-dsa-lesson.mjs);
 * answers are the printed output, verbatim (printed lines joined with " · ").
 */
export const quizzes = [
  {
    code: `const a = [2, 7, 3, 5, 4, 6, 1]
const res = a.map(() => -1)
const stack = []
let ops = 0
for (let i = 0; i < a.length; i++) {
  while (stack.length && a[stack.at(-1)] < a[i]) {
    res[stack.pop()] = a[i]
    ops++
  }
  stack.push(i)
  ops++
}
console.log(res.join(' '), '| ops:', ops)`,
    answer: '7 -1 5 6 6 -1 -1 | ops: 11',
  },
  {
    code: `let slow = 0, fast = 0
const rising = [1, 2, 3, 4, 5]
for (let i = 0; i < rising.length; i++)
  for (let j = i + 1; j < rising.length; j++) {
    slow++
    if (rising[j] > rising[i]) break
  }
const stack = []
for (let i = 0; i < rising.length; i++) {
  while (stack.length &&
    rising[stack.at(-1)] < rising[i]) {
    stack.pop()
    fast++
  }
  stack.push(i)
  fast++
}
console.log('slow:', slow, 'stack:', fast)`,
    answer: 'slow: 4 stack: 9',
  },
  {
    code: `const a = [5, 2, 8, 1, 4]
const sums = [0]
for (const x of a) sums.push(sums.at(-1) + x)
const right = (i, j) => sums[j + 1] - sums[i]
const wrong = (i, j) => sums[j] - sums[i]
console.log(sums.join(' '))
console.log(right(1, 3), wrong(1, 3))`,
    answer: '0 5 7 15 16 20 · 11 10',
  },
]
