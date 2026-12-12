/**
 * Quiz code and answers: language-neutral. Each was run in real Node (scripts/check-dsa-lesson.mjs);
 * answers are the printed output, verbatim (printed lines joined with " · ").
 */
export const quizzes = [
  {
    code: `const root = {}
let nodes = 0
function insert(word) {
  let n = root
  for (const ch of word) {
    if (!n[ch]) {
      n[ch] = {}
      nodes++
    }
    n = n[ch]
  }
}
const words = ['to', 'tea', 'ted', 'ten', 'in', 'inn']
for (const w of words)
  insert(w)
console.log(nodes)`,
    answer: '9',
  },
  {
    code: `const root = { kids: {}, end: false }
function insert(word) {
  let n = root
  for (const ch of word) {
    n.kids[ch] ??= { kids: {}, end: false }
    n = n.kids[ch]
  }
  n.end = true
}
function has(word) {
  let n = root
  for (const ch of word) n = n?.kids[ch]
  return n?.end === true
}
insert('card')
console.log(has('car'), has('card'), has('cards'))
insert('car')
console.log(has('car'))`,
    answer: 'false true false · true',
  },
  {
    code: `const root = { kids: {}, end: false }
function insert(word) {
  let n = root
  for (const ch of word) {
    n.kids[ch] ??= { kids: {}, end: false }
    n = n.kids[ch]
  }
  n.end = true
}
const found = []
const walk = (n, word) => {
  if (n.end) found.push(word)
  for (const c in n.kids) walk(n.kids[c], word + c)
}
insert('ab')
insert('a2')
insert('a1')
walk(root, '')
console.log(found.join(' '))`,
    answer: 'a1 a2 ab',
  },
]
