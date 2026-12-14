/**
 * Quiz code and answers: language-neutral. Each was run with real Node (scripts/check-dsa-lesson.mjs), three times with
 * identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `function sample(p, r) {
  for (const [w, q] of p) {
    r -= q
    if (r < 0) return w
  }
  return p.at(-1)[0]
}
const p = [['yes', 0.5], ['no', 0.3], ['maybe', 0.2]]
// Four random numbers the sampler might get:
for (const r of [0.1, 0.5, 0.79, 0.95])
  console.log(r, sample(p, r))`,
    answer: "0.1 yes · 0.5 no · 0.79 no · 0.95 maybe",
  },
  {
    code: `// PR: "Add a test for the shipping answer."
// mulberry32: a seeded random number generator.
function mulberry32(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
// fake model: samples one of three phrasings.
const rand = mulberry32(6)
const model = () => rand() < 0.6
  ? 'Order 42 ships today.'
  : rand() < 0.5 ? 'It ships today.'
  : 'Order 42 will ship today.'

// The test, as CI runs it on four commits:
for (let run = 1; run <= 4; run++) {
  const answer = model('When does 42 ship?')
  const ok = answer === 'Order 42 ships today.'
  console.log(run, ok ? 'pass' : 'FAIL')
}`,
    answer: "1 pass · 2 pass · 3 FAIL · 4 pass",
  },
  {
    code: `// Two options with scores 1 and 0.
function pTop(temp) {
  const a = Math.exp(1 / temp)
  const b = Math.exp(0 / temp)
  return a / (a + b)
}
for (const temp of [1, 0.5, 0.1]) {
  const p = pTop(temp)
  console.log(temp, p.toFixed(2), p === 1)
}`,
    answer: "1 0.73 false · 0.5 0.88 false · 0.1 1.00 false",
  },
]
