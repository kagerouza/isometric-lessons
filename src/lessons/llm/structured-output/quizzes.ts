/**
 * Quiz code and answers: language-neutral. Each was run with real Node (scripts/check-dsa-lesson.mjs), three times with
 * identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// Parsed model replies: same field, four shapes.
const replies = [
  '{"qty":2}', '{"qty":"2"}', '{"qty":null}', '{}',
]
for (const r of replies) {
  const { qty } = JSON.parse(r)
  console.log(qty * 3, qty + 1)
}`,
    answer: '6 3 · 6 21 · 0 1 · NaN NaN',
  },
  {
    code: `// PR: "Structured outputs is on, so every reply
// matches the schema. Removing our own checks."
const schemaOk = (o) => typeof o.total === 'number'
  && Array.isArray(o.items)

// fake model: parsed replies, all schema-valid.
const replies = [
  { total: 30, items: [{ sku: 'A1', price: 30 }] },
  { total: 50, items: [{ sku: 'A1', price: 30 },
    { sku: 'B2', price: 10 }] },
  { total: 12, items: [{ sku: 'Z9', price: 12 }] },
]
const catalog = { A1: 30, B2: 10 }
for (const o of replies) {
  const { total, items } = o
  const sum = items.reduce((s, i) => s + i.price, 0)
  const known = items.every((i) => i.sku in catalog)
  console.log(schemaOk(o), sum === total, known)
}`,
    answer: 'true true true · true false true · true true false',
  },
  {
    code: `// Repair: keep from the first { to the last }.
const extract = (t) => /\\{.*\\}/s.exec(t)?.[0]
const texts = [
  'Here you go: {"total":10}',
  '{"total":10}, or {"total":12} with tax',
  'No order found in this email.',
]
for (const t of texts) {
  try { console.log(JSON.parse(extract(t)).total) }
  catch (e) { console.log(e.name) }
}`,
    answer: '10 · SyntaxError · SyntaxError',
  },
]
