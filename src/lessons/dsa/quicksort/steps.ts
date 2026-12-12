import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node quicksort.js`, or `node scripts/check-dsa-lesson.mjs src/lessons/dsa/quicksort`).
 * Output copied verbatim. Lomuto partition, last element as pivot.
 * First partition of [3,7,1,6,2,5,4], pivot 4: j=0 swaps 3 with itself (i→1), j=2 swaps 1 into slot 1 (i→2),
 * j=4 swaps 2 into slot 2 (i→3), then the pivot swaps into slot 3. 6 + 2 + 2 = 10 comparisons.
 * Sorted input: 6 + 5 + 4 + 3 + 2 + 1 = 21.
 */
export const code = `let comparisons = 0

function swap(a, i, j) {
  [a[i], a[j]] = [a[j], a[i]]
}

function partition(a, lo, hi) {
  const pivot = a[hi]
  let i = lo
  for (let j = lo; j < hi; j++) {
    comparisons++
    if (a[j] < pivot) swap(a, i++, j)
  }
  swap(a, i, hi)
  const part = a.slice(lo, hi + 1)
  console.log(\`pivot \${pivot}: \${part}\`)
  return i
}

function quicksort(a, lo = 0, hi = a.length - 1) {
  if (lo >= hi) return a
  const p = partition(a, lo, hi)
  quicksort(a, lo, p - 1)
  quicksort(a, p + 1, hi)
  return a
}

const a = [3, 7, 1, 6, 2, 5, 4]
console.log(\`sorted: \${quicksort(a)}\`)
console.log(\`comparisons: \${comparisons}\`)

comparisons = 0
quicksort([1, 2, 3, 4, 5, 6, 7])
console.log(\`sorted input: \${comparisons}\`)`

export interface Step extends BaseStep {
  /** Which array is on the floor: the shuffled one, or the sorted input of the second run. */
  set: 'a' | 'b'
  /** Values in slot order. */
  order: number[]
  /** The slots partition() is working on, inclusive. */
  range?: [number, number]
  pivot?: number
  /** Values that just swapped. */
  swapped?: number[]
  /** Values already in their final slot. */
  final: number[]
  /** Slot indexes of the two pointers. */
  i?: number
  j?: number
  comparisons: number
}

const L = [
  'pivot 4: 3,1,2,4,7,5,6',
  'pivot 2: 1,2,3',
  'pivot 6: 5,6,7',
  'sorted: 1,2,3,4,5,6,7',
  'comparisons: 10',
  'pivot 7: 1,2,3,4,5,6,7',
  'pivot 6: 1,2,3,4,5,6',
  'pivot 5: 1,2,3,4,5',
  'pivot 4: 1,2,3,4',
  'pivot 3: 1,2,3',
  'pivot 2: 1,2',
  'sorted input: 21',
]
const upto = (n: number) => L.slice(0, n)
const SORTED = [1, 2, 3, 4, 5, 6, 7]

export const steps: Step[] = [
  {
    title: 'Seven values, sorted in place',
    caption:
      'quicksort rearranges the array it is given; it never builds a new one. Each block’s height is its value.',
    line: 28,
    set: 'a',
    order: [3, 7, 1, 6, 2, 5, 4],
    final: [],
    comparisons: 0,
    out: [],
  },
  {
    title: 'The last item is the pivot',
    caption:
      'partition() takes a[hi], 4, as the pivot. Its job: put everything smaller than 4 to its left, everything else to its right. i marks where the next small item goes.',
    line: 9,
    set: 'a',
    order: [3, 7, 1, 6, 2, 5, 4],
    range: [0, 6],
    pivot: 4,
    final: [],
    i: 0,
    j: 0,
    comparisons: 0,
    out: [],
  },
  {
    title: '3 < 4: the small side grows',
    caption:
      'j scans every item before the pivot. 3 is smaller, so it swaps into slot i (itself, here) and i moves right. Slots before i now hold only items smaller than 4.',
    line: 12,
    set: 'a',
    order: [3, 7, 1, 6, 2, 5, 4],
    range: [0, 6],
    pivot: 4,
    final: [],
    i: 1,
    j: 0,
    comparisons: 1,
    out: [],
  },
  {
    title: '7 stays, 1 swaps in',
    caption: '7 is not smaller, so j moves on and i stays. Then 1 is smaller: it swaps with 7, which ends up further right.',
    line: 12,
    set: 'a',
    order: [3, 1, 7, 6, 2, 5, 4],
    range: [0, 6],
    pivot: 4,
    swapped: [1, 7],
    final: [],
    i: 2,
    j: 2,
    comparisons: 3,
    out: [],
  },
  {
    title: '6 stays, 2 swaps in',
    caption: 'Same again: 6 is skipped, 2 swaps with 7. Three items smaller than 4 now sit in slots 0 to 2.',
    line: 12,
    set: 'a',
    order: [3, 1, 2, 6, 7, 5, 4],
    range: [0, 6],
    pivot: 4,
    swapped: [2, 7],
    final: [],
    i: 3,
    j: 4,
    comparisons: 5,
    out: [],
  },
  {
    title: 'The pivot drops into place',
    caption:
      '5 is skipped. The loop ends, and the pivot swaps into slot i. 4 is now exactly where it belongs in the sorted array and will never move again. Six comparisons.',
    line: 16,
    set: 'a',
    order: [3, 1, 2, 4, 7, 5, 6],
    range: [0, 6],
    pivot: 4,
    swapped: [4, 6],
    final: [4],
    i: 3,
    comparisons: 6,
    out: upto(1),
  },
  {
    title: 'Left part: pivot 2',
    caption:
      'quicksort recurses on slots 0 to 2. Pivot 2: 3 is skipped, 1 swaps forward, 2 drops into slot 1. The pieces left over have one item each, so they are already in place.',
    line: 23,
    set: 'a',
    order: [1, 2, 3, 4, 7, 5, 6],
    range: [0, 2],
    pivot: 2,
    final: [1, 2, 3, 4],
    comparisons: 8,
    out: upto(2),
  },
  {
    title: 'Right part: pivot 6',
    caption: 'Slots 4 to 6 with pivot 6: 7 is skipped, 5 swaps forward, 6 drops into the middle. Two comparisons.',
    line: 24,
    set: 'a',
    order: [1, 2, 3, 4, 5, 6, 7],
    range: [4, 6],
    pivot: 6,
    final: SORTED,
    comparisons: 10,
    out: upto(3),
  },
  {
    title: 'Sorted, with 10 comparisons',
    caption:
      'Each partition split its range roughly in half: 7 items, then 3 and 3. That halving is what makes quicksort n log n on average.',
    line: 30,
    set: 'a',
    order: SORTED,
    final: SORTED,
    comparisons: 10,
    out: upto(5),
  },
  {
    title: 'Now give it sorted input',
    caption: 'Same function, same seven values, but already in order. The pivot is still the last item.',
    line: 33,
    set: 'b',
    order: SORTED,
    final: [],
    comparisons: 0,
    out: upto(5),
  },
  {
    title: 'Pivot 7 splits off nothing',
    caption:
      'Every item is smaller than 7, so every item swaps with itself, and 7 stays at the end. Six comparisons to place one item, and the left part is six items long.',
    line: 16,
    set: 'b',
    order: SORTED,
    range: [0, 6],
    pivot: 7,
    final: [7],
    i: 6,
    comparisons: 6,
    out: upto(6),
  },
  {
    title: 'One item per partition',
    caption:
      'Pivot 6 places only 6, pivot 5 only 5, and so on. Instead of halving, each call peels one item off the end: 6 + 5 + 4 + 3 + 2 + 1 comparisons.',
    line: 23,
    set: 'b',
    order: SORTED,
    range: [0, 1],
    pivot: 2,
    final: SORTED,
    comparisons: 21,
    out: upto(11),
  },
  {
    title: '21 comparisons: the n² case',
    caption:
      'n(n − 1) / 2 = 21 for 7 items; for 10 000 items it is about 50 million. Picking a random pivot, or the middle one, makes this case vanishingly unlikely.',
    line: 34,
    set: 'b',
    order: SORTED,
    final: SORTED,
    comparisons: 21,
    out: upto(12),
  },
]
