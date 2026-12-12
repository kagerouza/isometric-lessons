import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node scripts/check-dsa-lesson.mjs src/lessons/dsa/heaps`). Output copied verbatim.
 * Values are unique, so each value is its own block id in both views (tree and array).
 */
export const code = `const heap = []
let swaps = 0
const swap = (a, b) => {
  [heap[a], heap[b]] = [heap[b], heap[a]]
  swaps++
}
function push(v) {
  heap.push(v)
  let i = heap.length - 1
  while (i > 0) {
    const p = (i - 1) >> 1
    if (heap[p] <= heap[i]) break
    swap(p, i)
    i = p
  }
}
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
    swap(i, m)
    i = m
  }
}

for (const v of [5, 8, 3, 9, 1]) push(v)
console.log(heap.join(' '), '· swaps:', swaps)
console.log('pop', pop(), '→', heap.join(' '))
console.log('pop', pop(), '→', heap.join(' '))`

export interface Step extends BaseStep {
  /** The heap array, index 0 first. The tree view is the same array: i's children are 2i + 1 and 2i + 2. */
  heap: number[]
  /** The value being pushed or sifted this step. */
  focus?: number
  /** The value it is compared with (its parent, or the smaller child). */
  against?: number
  /** The two values that just swapped places. */
  swapped?: [number, number]
  /** Values pop() has returned, in order. */
  popped: number[]
  swaps: number
}

const L = ['1 3 5 9 8 · swaps: 3', 'pop 1 → 3 8 5 9', 'pop 3 → 5 8 9']

export const steps: Step[] = [
  {
    title: 'An array that is also a tree',
    caption:
      'push(5) appends to the array. Read the array as a tree: index 0 is the root, and the children of index i live at 2i + 1 and 2i + 2. No pointers needed.',
    line: 8,
    heap: [5],
    focus: 5,
    popped: [],
    swaps: 0,
    out: [],
  },
  {
    title: 'The heap rule: parent ≤ child',
    caption:
      'push(8) lands at index 1, under 5. The only rule in a min-heap is that every parent is ≤ its children. 5 ≤ 8, so the loop breaks at once.',
    line: 12,
    heap: [5, 8],
    focus: 8,
    against: 5,
    popped: [],
    swaps: 0,
    out: [],
  },
  {
    title: '3 lands under 5',
    caption: 'push(3) appends at index 2. Its parent is index (2 − 1) >> 1 = 0, which holds 5. Now 5 > 3: the rule is broken.',
    line: 11,
    heap: [5, 8, 3],
    focus: 3,
    against: 5,
    popped: [],
    swaps: 0,
    out: [],
  },
  {
    title: 'Sift up: swap with the parent',
    caption: 'swap(0, 2) trades 3 and 5. 3 is now the root, and there is no parent left to check. That climb is called sift up.',
    line: 13,
    heap: [3, 8, 5],
    focus: 3,
    swapped: [3, 5],
    popped: [],
    swaps: 1,
    out: [],
  },
  {
    title: '9 stays where it lands',
    caption: 'push(9) goes to index 3, whose parent is index 1: 8. 8 ≤ 9, so nothing moves. Most pushes stop early like this.',
    line: 12,
    heap: [3, 8, 5, 9],
    focus: 9,
    against: 8,
    popped: [],
    swaps: 1,
    out: [],
  },
  {
    title: '1 lands under 8',
    caption: 'push(1) goes to index 4. Its parent is index (4 − 1) >> 1 = 1, holding 8. 8 > 1, so 1 has to climb.',
    line: 11,
    heap: [3, 8, 5, 9, 1],
    focus: 1,
    against: 8,
    popped: [],
    swaps: 1,
    out: [],
  },
  {
    title: 'Up one level',
    caption: 'swap(1, 4): 1 moves to index 1 and 8 drops to index 4. Now 1’s parent is the root, 3, and 3 > 1.',
    line: 13,
    heap: [3, 1, 5, 9, 8],
    focus: 1,
    against: 3,
    swapped: [1, 8],
    popped: [],
    swaps: 2,
    out: [],
  },
  {
    title: 'Up to the root',
    caption: 'swap(0, 1): 1 reaches the root. It climbed two levels, one swap each. The tree is about log₂ n levels tall, so push is O(log n).',
    line: 13,
    heap: [1, 3, 5, 9, 8],
    focus: 1,
    swapped: [1, 3],
    popped: [],
    swaps: 3,
    out: [],
  },
  {
    title: 'Smallest first, not sorted',
    caption:
      'The array prints 1 3 5 9 8. 9 comes before 8, so it is not sorted, and it does not need to be. The heap only promises that index 0 is the minimum.',
    line: 34,
    heap: [1, 3, 5, 9, 8],
    popped: [],
    swaps: 3,
    out: L.slice(0, 1),
  },
  {
    title: 'pop takes the root',
    caption:
      'pop() returns heap[0]. To fill the hole cheaply it moves the last element, 8, into the root and shortens the array by one. Now 8 sits above 3 and 5.',
    line: 19,
    heap: [8, 3, 5, 9],
    focus: 8,
    popped: [1],
    swaps: 3,
    out: L.slice(0, 1),
  },
  {
    title: 'Sift down: swap with the smaller child',
    caption:
      'The children of index 0 are 3 and 5. The smaller one, 3, must become the parent, or the rule breaks on the other side. swap(0, 1).',
    line: 28,
    heap: [3, 8, 5, 9],
    focus: 8,
    swapped: [3, 8],
    popped: [1],
    swaps: 4,
    out: L.slice(0, 1),
  },
  {
    title: '8 settles above 9',
    caption: '8’s only child is now 9. 8 < 9, so m stays i and pop returns 1. The new minimum, 3, is already at the root.',
    line: 27,
    heap: [3, 8, 5, 9],
    focus: 8,
    against: 9,
    popped: [1],
    swaps: 4,
    out: L.slice(0, 2),
  },
  {
    title: 'pop again',
    caption: 'pop() returns 3. The last element, 9, moves to the root, and its children are 8 and 5.',
    line: 19,
    heap: [9, 8, 5],
    focus: 9,
    popped: [1, 3],
    swaps: 4,
    out: L.slice(0, 2),
  },
  {
    title: 'One swap down',
    caption: 'The smaller child is 5, so 9 swaps with it and becomes a leaf. Each pop also walks at most one path from root to leaf: O(log n).',
    line: 28,
    heap: [5, 8, 9],
    focus: 9,
    swapped: [5, 9],
    popped: [1, 3],
    swaps: 5,
    out: L,
  },
  {
    title: 'A priority queue',
    caption:
      'O(1) to peek at the minimum, O(log n) to push or pop. That is what Dijkstra, schedulers and top-k need. JavaScript has no built-in heap, so this array trick is what you write.',
    heap: [5, 8, 9],
    popped: [1, 3],
    swaps: 5,
    out: L,
  },
]
