/**
 * Quiz code and answers: language-neutral. Each was run with real Node (scripts/check-dsa-lesson.mjs), three times with
 * identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `function chunk(text, size, overlap) {
  const w = text.split(' ')
  const out = []
  for (let i = 0; ; i += size - overlap) {
    out.push(w.slice(i, i + size).join(' '))
    if (i + size >= w.length) return out
  }
}
const rule =
  'Laptops can be returned within 14 days, sealed.'
console.log(chunk(rule, 5, 0).join(' | '))
console.log(chunk(rule, 5, 2).join(' | '))`,
    answer: "Laptops can be returned within | 14 days, sealed. · Laptops can be returned within | returned within 14 days, sealed.",
  },
  {
    code: `const doc = \`# Phones
Returns: within 30 days.
# Laptops
Returns: within 14 days, if sealed.\`
// PR: "Drop heading lines from chunks. They're
// short, add nothing and cost tokens."
const chunks = doc.split(/\\n(?=# )/).map((c) => c
  .split('\\n').filter((l) => !l.startsWith('#'))
  .join('\\n'))
const words = (t) => t.toLowerCase()
  .match(/[a-z]+/g).map((w) => w.replace(/s$/, ''))
const score = (q, t) => words(q)
  .filter((w) => words(t).includes(w)).length
const q = 'Laptop returns: how many days?'
const [best] = [...chunks]
  .sort((a, b) => score(q, b) - score(q, a))
console.log(...chunks.map((c) => score(q, c)))
// fake model: answers with the first "N days"
console.log('answer:', best.match(/\\d+ days/)[0])`,
    answer: "2 2 · answer: 30 days",
  },
  {
    code: `// Retrieval eval: per test question, the chunk that
// holds the answer and the ids retrieval returned,
// best first. No model call needed.
const tests = [
  { q: 'laptop return', want: 2, got: [0, 2, 1] },
  { q: 'refund to card', want: 3, got: [3, 1, 0] },
  { q: 'phone return', want: 4, got: [0, 1, 2] },
]
for (const k of [1, 2, 3]) {
  const found = tests.filter((t) =>
    t.got.slice(0, k).includes(t.want)).length
  console.log(\`recall@\${k}:\`, found, 'of 3')
}`,
    answer: "recall@1: 1 of 3 · recall@2: 2 of 3 · recall@3: 2 of 3",
  },
]
