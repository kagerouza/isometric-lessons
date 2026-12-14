/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs, three times with identical output;
 * answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Page the on-call when /health fails."
// A deploy lost the Visa key from the config.
const config = { visaKey: undefined }
const db = { up: true }

const health = () => (db.up ? 200 : 500)
const checkout = (card) =>
  card[0] === '4' && !config.visaKey ? 500 : 200

const cards = ['4111', '5500', '4012', '3714',
  '5105']
const failed =
  cards.filter((c) => checkout(c) === 500)
const pct = (100 * failed.length) / cards.length

console.log('health', health())
console.log('checkout errors', pct + '%')
console.log('page:', health() !== 200)`,
    answer: 'health 200 · checkout errors 40% · page: false',
  },
  {
    code: `// Error rate per minute. The fault comes and goes.
const rates = [0.2, 0.3, 0.01, 0.25, 0.3, 0.02,
  0.2, 0.4, 0.01]

// The rule: rate > 5% for 3 minutes in a row.
let run = 0
let pages = 0
for (const r of rates) {
  run = r > 0.05 ? run + 1 : 0
  if (run === 3) pages++
}
const bad = rates.filter((r) => r > 0.05).length
console.log('bad minutes', bad, 'of', rates.length)
console.log('pages:', pages)`,
    answer: 'bad minutes 6 of 9 · pages: 0',
  },
  {
    code: `// The rule: page when the error rate is over 5%.
const page = (m) => m.errors / m.requests > 0.05

// At 03:00 a bad DNS change sends every user
// somewhere else. This service sees nothing.
const minute = { requests: 0, errors: 0 }
console.log('rate', minute.errors / minute.requests)
console.log('page:', page(minute))`,
    answer: 'rate NaN · page: false',
  },
]
