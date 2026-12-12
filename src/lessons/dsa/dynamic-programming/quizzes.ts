/**
 * Quiz code and answers: language-neutral. Each was run in real Node (scripts/check-dsa-lesson.mjs);
 * answers are the printed output, verbatim (printed lines joined with " · ").
 */
export const quizzes = [
  {
    code: `const coins = [1, 5, 6, 9]
const best = [0]
for (let a = 1; a <= 11; a++) {
  best[a] = Infinity
  for (const c of coins) {
    if (c > a) continue
    best[a] = Math.min(best[a], best[a - c] + 1)
  }
}
let left = 11
let greedy = 0
for (const c of [9, 6, 5, 1]) {
  while (left >= c) { left -= c; greedy++ }
}
console.log(greedy, best[11])`,
    answer: '3 2',
  },
  {
    code: `const coins = [1, 2]
const n = 4

const combos = [1, 0, 0, 0, 0]
for (const c of coins)
  for (let a = c; a <= n; a++)
    combos[a] += combos[a - c]

const orders = [1, 0, 0, 0, 0]
for (let a = 1; a <= n; a++)
  for (const c of coins)
    if (c <= a) orders[a] += orders[a - c]

console.log(combos[n], orders[n])`,
    answer: '3 5',
  },
  {
    code: `const coins = [2, 5]
const best = [0]
for (let a = 1; a <= 4; a++) {
  best[a] = Infinity
  for (const c of coins) {
    if (c > a) continue
    best[a] = Math.min(best[a], best[a - c] + 1)
  }
}
console.log(best.join(' '))
console.log(best[3] + 1 < best[3])`,
    answer: '0 Infinity 1 Infinity 2 · false',
  },
]
