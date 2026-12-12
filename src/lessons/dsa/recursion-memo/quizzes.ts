/**
 * Quiz code and answers: language-neutral. Each was run in real Node (scripts/check-dsa-lesson.mjs);
 * answers are the printed output, verbatim (printed lines joined with " · ").
 */
export const quizzes = [
  {
    code: `let calls = 0
const fib = (n) => (calls++, n < 2 ? n : fib(n - 1) + fib(n - 2))
console.log(fib(6), calls)`,
    answer: '8 25',
  },
  {
    code: `let calls = 0
function fib(n, memo = new Map()) {
  calls++
  if (n < 2) return n
  if (memo.has(n)) return memo.get(n)
  const v = fib(n - 1) + fib(n - 2)
  memo.set(n, v)
  return v
}
fib(10)
console.log(calls)`,
    answer: '177',
  },
  {
    code: `const sum = (n) => (n === 0 ? 0 : n + sum(n - 1))
console.log(sum(1000))
try {
  sum(1e6)
} catch (e) {
  console.log(e.constructor.name)
}`,
    answer: '500500 · RangeError',
  },
]
