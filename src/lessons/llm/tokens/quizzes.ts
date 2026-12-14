/**
 * Quiz code and answers: language-neutral. Each was run with real Node (scripts/check-dsa-lesson.mjs), three times with
 * identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const merge = (w, [a, b]) => {
  const out = []
  for (let i = 0; i < w.length; i++) {
    if (w[i] === a && w[i + 1] === b) {
      out.push(a + b)
      i++
    } else out.push(w[i])
  }
  return out
}
// The merge rules a tokenizer learned, in order.
const rules = [
  ['o', 'r'], ['d', 'e'], ['or', 'de'], ['orde', 'r'],
]
const encode = (word) => rules.reduce(merge, [...word])

for (const w of ['order', 'orders', 'ordr'])
  console.log(w, '→', encode(w).join('|'))`,
    answer: "order → order · orders → order|s · ordr → or|d|r",
  },
  {
    code: `// PR: "Check the budget before calling the model.
// A token is about 4 characters."
const LIMIT = 8 // tokens this route may send
const estimate = (text) => Math.ceil(text.length / 4)
const fits = (text) => estimate(text) <= LIMIT

// What the real tokenizer returns for each text
// (from the token counting endpoint):
const real = {
  'where is my order?': 5,
  'sifarişim haradadır?': 12,
}
for (const [text, tokens] of Object.entries(real))
  console.log(fits(text), estimate(text), tokens)`,
    answer: "true 5 5 · true 5 12",
  },
  {
    code: `// Tokenizers work on UTF-8 bytes, not letters.
for (const s of ['order', 'sifariş', 'şəkər', '👍'])
  console.log(s, s.length, Buffer.byteLength(s))`,
    answer: "order 5 5 · sifariş 7 8 · şəkər 5 8 · 👍 2 4",
  },
]
