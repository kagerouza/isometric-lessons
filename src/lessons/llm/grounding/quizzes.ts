/**
 * Quiz code and answers: language-neutral. Each was run with real Node (scripts/check-dsa-lesson.mjs), three times with
 * identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// Grounding check: numbers must be in the source.
function ungrounded(answer, source) {
  const known = source.match(/\\d+/g) || []
  return (answer.match(/\\d+/g) || [])
    .filter((n) => !known.includes(n))
}
const source = 'Pro costs $20 a month for 3 seats.'
const answers = [
  'Pro is $20 a month, with 3 seats.',
  'Pro is $25 a month.',
  'Pro has 3 seats and a 30-day trial.',
  'Pro includes free phone support.',
]
for (const a of answers)
  console.log(ungrounded(a, source).join() || 'ok')`,
    answer: "ok · 25 · 30 · ok",
  },
  {
    code: `// PR: "Answer support questions from our docs.
// If the model is unsure, hand off to a person."
const DOCS = {
  reset: 'Reset: Settings > Security > Reset.',
}
// fake model: quotes the doc when it has one,
// otherwise answers in the same confident tone.
const model = (prompt) => prompt.includes('Reset:')
  ? 'Go to Settings > Security > Reset.'
  : 'Sure! Refunds arrive within 5 days.'

function reply(question) {
  const key = Object.keys(DOCS)
    .find((k) => question.includes(k))
  const doc = DOCS[key] || ''
  const answer = model(
    \`<doc>\${doc}</doc>\\nQ: \${question}\`)
  const unsure = /not sure|unsure/i.test(answer)
  return unsure ? 'handed to a person' : answer
}
console.log(reply('How do I reset my password?'))
console.log(reply('Can I get a refund?'))`,
    answer: "Go to Settings > Security > Reset. · Sure! Refunds arrive within 5 days.",
  },
  {
    code: `// The prompt said: answer exactly "I don't know".
const IDK = "I don't know"
const tidy = (s) => s.replace(/’/g, "'")
  .replace(/\\.$/, '').trim()
const answers = [
  "I don't know",
  "I don't know.",
  'I don’t know',
  'I do not know the shipping policy.',
]
for (const a of answers)
  console.log(a === IDK, tidy(a) === IDK)`,
    answer: "true true · false true · false true · false false",
  },
]
