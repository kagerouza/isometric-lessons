/**
 * Quiz code and answers: language-neutral. Each was run in real Node (scripts/check-dsa-lesson.mjs);
 * answers are the printed output, verbatim (printed lines joined with " · ").
 */
export const quizzes = [
  {
    code: `const m = new Map()
m.set(NaN, 'a')
m.set({ id: 1 }, 'b')
console.log(m.get(NaN), m.get({ id: 1 }))
const o = {}
o[{ id: 1 }] = 'c'
console.log(o[{ id: 2 }])`,
    answer: 'a undefined · c',
  },
  {
    code: `const buckets = Array.from({ length: 8 }, () => [])
const hash = (key) => key.length // a bad hash
for (const k of ['red', 'tan', 'sky', 'jade', 'mint'])
  buckets[hash(k) % 8].push(k)
const checks = (k) => buckets[hash(k) % 8].indexOf(k) + 1
console.log(checks('sky'), checks('mint'))
console.log(buckets.filter((b) => b.length).length)`,
    answer: '3 2 · 2',
  },
  {
    code: `const m = new Map([['a', 1], ['b', 2], ['c', 3]])
m.delete('a')
m.set('a', 4)
m.set('b', 5)
console.log([...m.keys()].join(' '))`,
    answer: 'b c a',
  },
]
