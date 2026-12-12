import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node merge-sort.js`, or `node scripts/check-dsa-lesson.mjs src/lessons/dsa/merge-sort`).
 * Output copied verbatim. Comparisons per merge: 1, 1, 3, 1, 1, 3, 7 (total 17).
 * The code slices new arrays; the scene writes each merged run back where its items came from, so the whole
 * array stays in one row. The two 2s are labelled 2a (index 1) and 2b (index 6) in the scene only.
 */
export const code = `let comparisons = 0

function merge(left, right) {
  const out = []
  let i = 0
  let j = 0
  while (i < left.length && j < right.length) {
    comparisons++
    if (left[i] <= right[j]) out.push(left[i++])
    else out.push(right[j++])
  }
  out.push(...left.slice(i), ...right.slice(j))
  console.log(\`\${left} + \${right} → \${out}\`)
  return out
}

function mergeSort(a) {
  if (a.length <= 1) return a
  const mid = a.length >> 1
  const left = mergeSort(a.slice(0, mid))
  const right = mergeSort(a.slice(mid))
  return merge(left, right)
}

const sorted = mergeSort([5, 2, 4, 7, 1, 3, 2, 6])
console.log(\`sorted: \${sorted}\`)
console.log(\`comparisons: \${comparisons}\`)`

/** One value in the array. `id` is its original index, so a block keeps its identity as it moves. */
export interface Item {
  id: string
  v: number
  label: string
}

export interface Step extends BaseStep {
  /** The array as the scene shows it: slot i holds order[i]. */
  order: string[]
  /** The sorted runs, as [start, end) slot ranges that together cover 0..8. */
  runs: [number, number][]
  /** The run merge() just produced. */
  merged?: [number, number]
  /** Items this step is about (the tie). */
  focus?: string[]
  /** Everything is in its final place. */
  done?: boolean
  comparisons: number
}

export const items: Record<string, Item> = {
  a0: { id: 'a0', v: 5, label: '5' },
  a1: { id: 'a1', v: 2, label: '2a' },
  a2: { id: 'a2', v: 4, label: '4' },
  a3: { id: 'a3', v: 7, label: '7' },
  a4: { id: 'a4', v: 1, label: '1' },
  a5: { id: 'a5', v: 3, label: '3' },
  a6: { id: 'a6', v: 2, label: '2b' },
  a7: { id: 'a7', v: 6, label: '6' },
}

const L = [
  '5 + 2 → 2,5',
  '4 + 7 → 4,7',
  '2,5 + 4,7 → 2,4,5,7',
  '1 + 3 → 1,3',
  '2 + 6 → 2,6',
  '1,3 + 2,6 → 1,2,3,6',
  '2,4,5,7 + 1,2,3,6 → 1,2,2,3,4,5,6,7',
  'sorted: 1,2,2,3,4,5,6,7',
  'comparisons: 17',
]
const upto = (n: number) => L.slice(0, n)

const START = ['a0', 'a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7']
const S1 = ['a1', 'a0', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7']
const S3 = ['a1', 'a2', 'a0', 'a3', 'a4', 'a5', 'a6', 'a7']
const S6 = ['a1', 'a2', 'a0', 'a3', 'a4', 'a6', 'a5', 'a7']
const FINAL = ['a4', 'a1', 'a6', 'a5', 'a2', 'a0', 'a7', 'a3']
const ONES: [number, number][] = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i, i + 1])

export const steps: Step[] = [
  {
    title: 'Eight values, one array',
    caption:
      'mergeSort gets an unsorted array of eight numbers. Each block’s height is its value. The two 2s are labelled 2a and 2b so you can follow which is which.',
    line: 25,
    order: START,
    runs: [[0, 8]],
    comparisons: 0,
    out: [],
  },
  {
    title: 'Split until runs of one',
    caption:
      'mergeSort halves the array, then halves each half, until every piece has one item. A single item is already sorted, so the base case returns it unchanged. No comparison yet.',
    line: 18,
    order: START,
    runs: ONES,
    comparisons: 0,
    out: [],
  },
  {
    title: 'Merge 5 and 2',
    caption: 'merge() compares the heads of two sorted runs and takes the smaller. One comparison: 2 comes first, then 5.',
    line: 13,
    order: S1,
    runs: [[0, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8]],
    merged: [0, 2],
    comparisons: 1,
    out: upto(1),
  },
  {
    title: 'Merge 4 and 7',
    caption: 'Already in order. merge() still makes one comparison to know that.',
    line: 13,
    order: S1,
    runs: [[0, 2], [2, 4], [4, 5], [5, 6], [6, 7], [7, 8]],
    merged: [2, 4],
    comparisons: 2,
    out: upto(2),
  },
  {
    title: 'Merge two runs of two',
    caption:
      '2 vs 4, then 5 vs 4, then 5 vs 7: three comparisons. When one run is used up, the rest of the other is copied over without comparing.',
    line: 13,
    order: S3,
    runs: [[0, 4], [4, 5], [5, 6], [6, 7], [7, 8]],
    merged: [0, 4],
    comparisons: 5,
    out: upto(3),
  },
  {
    title: 'Right half: 1 and 3',
    caption: 'Recursion finishes the whole left half before it starts the right. Now 1 and 3 merge, with one comparison.',
    line: 13,
    order: S3,
    runs: [[0, 4], [4, 6], [6, 7], [7, 8]],
    merged: [4, 6],
    comparisons: 6,
    out: upto(4),
  },
  {
    title: 'Then 2 and 6',
    caption: 'Another pair already in order, another single comparison.',
    line: 13,
    order: S3,
    runs: [[0, 4], [4, 6], [6, 8]],
    merged: [6, 8],
    comparisons: 7,
    out: upto(5),
  },
  {
    title: 'The right half is sorted',
    caption: '1,3 and 2,6 merge into 1,2,3,6 with three comparisons. Two sorted runs of four are left.',
    line: 13,
    order: S6,
    runs: [[0, 4], [4, 8]],
    merged: [4, 8],
    comparisons: 10,
    out: upto(6),
  },
  {
    title: 'A tie: the left one goes first',
    caption:
      'In the last merge, 2a meets 2b. left[i] <= right[j] is true for equal values, so 2a, from the left run, is taken first. That one <= is what makes merge sort stable.',
    line: 9,
    order: S6,
    runs: [[0, 4], [4, 8]],
    focus: ['a1', 'a6'],
    comparisons: 10,
    out: upto(6),
  },
  {
    title: 'The last merge',
    caption:
      'Seven comparisons this time: the runs interleave, so almost every item needs one. 7 is copied over at the end. 2a still comes before 2b, as in the input.',
    line: 13,
    order: FINAL,
    runs: [[0, 8]],
    merged: [0, 8],
    comparisons: 17,
    out: upto(7),
  },
  {
    title: 'Sorted, with 17 comparisons',
    caption: 'mergeSort returns a new sorted array; the input was never changed. The counter says 17.',
    line: 27,
    order: FINAL,
    runs: [[0, 8]],
    done: true,
    comparisons: 17,
    out: upto(9),
  },
  {
    title: 'Why n log n',
    caption:
      'Halving 8 takes log₂ 8 = 3 levels of merging, and each level compares fewer than n = 8 items: at most 3 × 8 = 24. That bound holds for any input, sorted or not.',
    order: FINAL,
    runs: [[0, 8]],
    done: true,
    comparisons: 17,
    out: upto(9),
  },
]
