/**
 * Quiz code and answers: language-neutral. Each was run with real Node (scripts/check-dsa-lesson.mjs), three times with
 * identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// What the model returned for three tickets,
// and the label each one should have.
const results = [
  ['billing', 'billing'],
  ['Billing.', 'billing'],
  ['refund', 'billing'],
]
const exact = (got, want) => got === want
const norm = (s) =>
  s.toLowerCase().replace(/[^a-z]/g, '')
const loose = (got, want) => norm(got) === want
for (const [got, want] of results)
  console.log(got, exact(got, want),
    loose(got, want))`,
    answer: "billing true true · Billing. false true · refund false false",
  },
  {
    code: `// PR: "Free-text replies are graded by an LLM
// judge now. It passes the good ones. Ship it."
// fake model (judge): passes replies that sound
// polite and sure of themselves.
const judge = (reply) =>
  /sure|happy to help/i.test(reply)
    ? 'PASS' : 'FAIL'
// Policy: refunds within 30 days of delivery.
const replies = [
  'Sure! You have 30 days from delivery.',
  'Happy to help: you have 365 days.',
  'Within 30 days of delivery.',
]
for (const reply of replies)
  console.log(judge(reply), reply)`,
    answer: "PASS Sure! You have 30 days from delivery. · PASS Happy to help: you have 365 days. · FAIL Within 30 days of delivery.",
  },
  {
    code: `function mulberry32(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rand = mulberry32(10)
// fake model: sampled, so it gets this tricky
// ticket right about 60% of the time.
const model = () =>
  rand() < 0.6 ? 'refund' : 'other'
const pass = () => model() === 'refund'

console.log('one run:', pass() ? 'pass' : 'fail')
let n = 0
for (let i = 0; i < 20; i++) if (pass()) n++
console.log('20 runs:', n + '/20 pass')`,
    answer: "one run: pass · 20 runs: 12/20 pass",
  },
]
