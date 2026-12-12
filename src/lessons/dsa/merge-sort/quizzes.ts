/**
 * Quiz code and answers: language-neutral. Each was run in real Node (scripts/check-dsa-lesson.mjs);
 * answers are the printed output, verbatim (printed lines joined with " · ").
 */
export const quizzes = [
  {
    code: `function mergeSort(a) {
  if (a.length <= 1) return a
  const mid = a.length >> 1
  const l = mergeSort(a.slice(0, mid))
  const r = mergeSort(a.slice(mid))
  const out = []
  while (l.length && r.length) {
    const from = l[0].age < r[0].age ? l : r
    out.push(from.shift())
  }
  return [...out, ...l, ...r]
}
const people = [
  { name: 'Ann', age: 30 }, { name: 'Bob', age: 25 },
  { name: 'Cy', age: 30 }, { name: 'Di', age: 25 },
]
const names = mergeSort(people).map((p) => p.name)
console.log(names.join(' '))`,
    answer: 'Di Bob Cy Ann',
  },
  {
    code: `let count = 0
function mergeSort(a) {
  if (a.length <= 1) return a
  const mid = a.length >> 1
  const l = mergeSort(a.slice(0, mid))
  const r = mergeSort(a.slice(mid))
  const out = []
  let i = 0
  let j = 0
  while (i < l.length && j < r.length) {
    count++
    out.push(l[i] <= r[j] ? l[i++] : r[j++])
  }
  return [...out, ...l.slice(i), ...r.slice(j)]
}
mergeSort([1, 2, 3, 4, 5, 6, 7, 8])
console.log('sorted input:', count)
count = 0
mergeSort([8, 7, 6, 5, 4, 3, 2, 1])
console.log('reversed input:', count)`,
    answer: 'sorted input: 12 · reversed input: 12',
  },
  {
    code: `function merge(l, r) {
  const out = []
  let i = 0
  let j = 0
  while (i < l.length && j < r.length)
    out.push(l[i] <= r[j] ? l[i++] : r[j++])
  const rest = [...l.slice(i), ...r.slice(j)]
  console.log(\`taken \${out}, rest \${rest}\`)
  return [...out, ...rest]
}
console.log(merge([2, 9], [3, 4, 5]).join(' '))`,
    answer: 'taken 2,3,4,5, rest 9 · 2 3 4 5 9',
  },
]
