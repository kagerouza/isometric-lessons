/**
 * Quiz code and answers: language-neutral. Each was run in real Node (scripts/check-dsa-lesson.mjs);
 * answers are the printed output, verbatim (printed lines joined with " · ").
 */
export const quizzes = [
  {
    code: `const heap = [2, 4, 3, 9, 7, 8, 5]
const kids = (i) => [heap[2 * i + 1], heap[2 * i + 2]]
const parent = (i) => heap[(i - 1) >> 1]
console.log(kids(1), parent(5))`,
    answer: '[ 9, 7 ] 3',
  },
  {
    code: `const isHeap = (a) =>
  a.every((v, i) => i === 0 || a[(i - 1) >> 1] <= v)
console.log(isHeap([1, 5, 2, 6, 7, 3]))
console.log(isHeap([6, 5, 4, 3, 2, 1]))
console.log(isHeap([1, 3, 2, 4, 1]))`,
    answer: 'true · false · false',
  },
  {
    code: `const heap = [4]
function pop() {
  const top = heap[0]
  heap[0] = heap.at(-1)
  heap.pop()
  let i = 0
  while (true) {
    const l = 2 * i + 1
    let m = i
    if (heap[l] < heap[m]) m = l
    if (heap[l + 1] < heap[m]) m = l + 1
    if (m === i) return top
    ;[heap[i], heap[m]] = [heap[m], heap[i]]
    i = m
  }
}
console.log(pop(), pop(), heap.length)`,
    answer: '4 undefined 0',
  },
]
