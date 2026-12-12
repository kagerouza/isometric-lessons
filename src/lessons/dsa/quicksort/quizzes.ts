/**
 * Quiz code and answers: language-neutral. Each was run in real Node (scripts/check-dsa-lesson.mjs);
 * answers are the printed output, verbatim (printed lines joined with " · ").
 */
export const quizzes = [
  {
    code: `let count = 0
function swap(a, i, j) { [a[i], a[j]] = [a[j], a[i]] }
function quicksort(a, lo = 0, hi = a.length - 1) {
  if (lo >= hi) return a
  const pivot = a[hi]
  let i = lo
  for (let j = lo; j < hi; j++) {
    count++
    if (a[j] < pivot) swap(a, i++, j)
  }
  swap(a, i, hi)
  quicksort(a, lo, i - 1)
  quicksort(a, i + 1, hi)
  return a
}
quicksort([7, 6, 5, 4, 3, 2, 1])
console.log('reversed:', count)
count = 0
quicksort([4, 4, 4, 4, 4, 4, 4])
console.log('all equal:', count)`,
    answer: 'reversed: 21 · all equal: 21',
  },
  {
    code: `function swap(a, i, j) { [a[i], a[j]] = [a[j], a[i]] }
function quicksort(a, lo = 0, hi = a.length - 1) {
  if (lo >= hi) return a
  const pivot = a[hi].age
  let i = lo
  for (let j = lo; j < hi; j++)
    if (a[j].age < pivot) swap(a, i++, j)
  swap(a, i, hi)
  quicksort(a, lo, i - 1)
  quicksort(a, i + 1, hi)
  return a
}
const people = [
  { name: 'Ann', age: 30 }, { name: 'Bob', age: 25 },
  { name: 'Cy', age: 30 }, { name: 'Di', age: 25 },
]
const names = quicksort(people).map((p) => p.name)
console.log(names.join(' '))`,
    answer: 'Di Bob Ann Cy',
  },
  {
    code: `let count = 0
function swap(a, i, j) { [a[i], a[j]] = [a[j], a[i]] }
function quicksort(a, lo = 0, hi = a.length - 1) {
  if (lo >= hi) return a
  swap(a, (lo + hi) >> 1, hi) // middle item as pivot
  const pivot = a[hi]
  let i = lo
  for (let j = lo; j < hi; j++) {
    count++
    if (a[j] < pivot) swap(a, i++, j)
  }
  swap(a, i, hi)
  quicksort(a, lo, i - 1)
  quicksort(a, i + 1, hi)
  return a
}
const sorted = quicksort([1, 2, 3, 4, 5, 6, 7])
console.log(sorted.join(' '))
console.log('comparisons:', count)`,
    answer: '1 2 3 4 5 6 7 · comparisons: 10',
  },
]
