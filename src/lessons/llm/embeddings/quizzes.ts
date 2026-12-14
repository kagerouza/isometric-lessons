/**
 * Quiz code and answers: language-neutral. Each was run with real Node (scripts/check-dsa-lesson.mjs), three times with
 * identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const dot = (a, b) =>
  a.reduce((s, x, i) => s + x * b[i], 0)
const len = (a) => Math.sqrt(dot(a, a))
const cos = (a, b) => dot(a, b) / (len(a) * len(b))

// Axes: [refunds, shipping]
const query = [1, 0] // "how do refunds work?"
const docs = {
  policy: [3, 0], // the short refund policy
  faq: [6, 6], // a long FAQ about everything
}
for (const [id, v] of Object.entries(docs))
  console.log(id, dot(query, v),
    cos(query, v).toFixed(2))`,
    answer: "policy 3 1.00 · faq 6 0.71",
  },
  {
    code: `// fake model: two versions, two numbers each,
// but v2 puts the axes in the other order.
const embed = (text, model) => {
  const v = [/refund|cash/.test(text) ? 1 : 0,
    /parcel|ship/.test(text) ? 1 : 0]
  return model === 'v2' ? [v[1], v[0]] : v
}
const cos = (a, b) => (a[0] * b[0] + a[1] * b[1])
  / Math.hypot(...a) / Math.hypot(...b)

// PR: "Embed new articles and all queries with v2.
// Old articles keep their v1 vectors: re-embedding
// them costs money."
const store = [
  { id: 'refunds', v: embed('refund cash', 'v1') },
  { id: 'shipping', v: embed('ship parcel', 'v2') },
]
for (const text of ['my cash?', 'my parcel?']) {
  const q = embed(text, 'v2')
  console.log(text, store
    .map((d) => d.id + ' ' + cos(q, d.v).toFixed(2))
    .join(', '))
}`,
    answer: "my cash? refunds 0.00, shipping 0.00 · my parcel? refunds 1.00, shipping 1.00",
  },
  {
    code: `const dot = (a, b) =>
  a.reduce((s, x, i) => s + x * b[i], 0)
const cos = (a, b) =>
  dot(a, b) / Math.sqrt(dot(a, a) * dot(b, b))

console.log(cos([1, 2], [2, 4]).toFixed(2))
console.log(cos([1, 0], [0, 1]).toFixed(2))
console.log(cos([1, 0], [-1, 0]).toFixed(2))
// A query with no word the model knows:
console.log(cos([0, 0], [1, 1]))`,
    answer: "1.00 · 0.00 · -1.00 · NaN",
  },
]
