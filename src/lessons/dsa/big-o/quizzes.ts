/**
 * Quiz code and answers: language-neutral. Each was run in real Node (scripts/check-dsa-lesson.mjs);
 * answers are the printed output, verbatim (printed lines joined with " · ").
 */
export const quizzes = [
  {
    code: `function halvings(n) {
  let steps = 0
  for (let i = 1; i < n; i *= 2) steps++
  return steps
}
console.log(halvings(1024), halvings(2048))
console.log(halvings(1_000_000))`,
    answer: '10 11 · 20',
  },
  {
    code: `const n = 100
let a = 0
for (let i = 0; i < n; i++) a++
for (let j = 0; j < n; j++) a++
let b = 0
for (let i = 0; i < n; i++)
  for (let j = 0; j < n; j++) b++
console.log(a, b)`,
    answer: '200 10000',
  },
  {
    code: `let checks = 0
const ids = Array.from({ length: 1000 }, (_, i) => i)
const seen = []
for (const id of ids) {
  const found = seen.some((s) => {
    checks++
    return s === id
  })
  if (!found) seen.push(id)
}
console.log(seen.length, checks)`,
    answer: '1000 499500',
  },
]
