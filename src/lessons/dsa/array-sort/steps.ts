import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node 26.15 (V8 14.6): `node array-sort.js`, or `node scripts/check-dsa-lesson.mjs src/lessons/dsa/array-sort`.
 * Output copied verbatim. Comparator call counts are V8's (TimSort since V8 7.0) and can differ in other engines
 * and versions (Node 20 / V8 11.3 made 5 people calls, not 4).
 * The people comparator was traced: (Bob, Ann) -5, (Cy, Ann) 0, (Di, Ann) -5, (Di, Bob) 0. With fewer than 8 items
 * V8 14 skips the run search and does binary insertion from the start: Bob into [Ann]; Cy into [Bob, Ann] (middle
 * Ann ties, so after); Di into [Bob, Ann, Cy] (Ann -5, go left; Bob ties, so after Bob). Traced: arrays of 4-7
 * items never make a run-finding call ([1..7] costs 10 calls); from 8 items on runs are found first, and sorted
 * input of 8, 9, 16, 33, 64 items costs n - 1 calls. Sorted input of 8 items: 7 calls, all spent finding one run.
 */
export const code = `const nums = [10, 9, 1, 100, 25]
console.log(nums.sort().join(' '))
console.log(nums.sort((a, b) => a - b).join(' '))

const people = [
  { name: 'Ann', age: 30 },
  { name: 'Bob', age: 25 },
  { name: 'Cy', age: 30 },
  { name: 'Di', age: 25 },
]
let calls = 0
people.sort((a, b) => {
  calls++
  return a.age - b.age
})
console.log(people.map((p) => p.name).join(' '))
console.log(\`comparator calls: \${calls}\`)

const runs = [1, 2, 3, 4, 5, 6, 7, 8]
calls = 0
runs.sort((a, b) => (calls++, a - b))
console.log(\`sorted input, calls: \${calls}\`)`

export type SetId = 'nums' | 'people' | 'runs'

export interface Step extends BaseStep {
  /** Which array is on the floor. */
  set: SetId
  /** Item ids in slot order. */
  order: string[]
  /** Show numbers as the strings the default sort compares. */
  asStrings?: boolean
  /** Slots 0..sorted-1 are already sorted (the insertion sort's prefix, or the run TimSort found). */
  sorted?: number
  /** Label of the sorted pad. */
  sortedLabel?: string
  /** The item being inserted. */
  focus?: string
  /** Everything is in its final order. */
  done?: boolean
  /** Text of the plate on the front row. */
  plate: string
}

/** Display text of each item. */
export const labels: Record<string, string> = {
  n10: '10',
  n9: '9',
  n1: '1',
  n100: '100',
  n25: '25',
  Ann: 'Ann 30',
  Bob: 'Bob 25',
  Cy: 'Cy 30',
  Di: 'Di 25',
  r1: '1',
  r2: '2',
  r3: '3',
  r4: '4',
  r5: '5',
  r6: '6',
  r7: '7',
  r8: '8',
}

const L = [
  '1 10 100 25 9',
  '1 9 10 25 100',
  'Bob Di Ann Cy',
  'comparator calls: 4',
  'sorted input, calls: 7',
]
const upto = (n: number) => L.slice(0, n)

const NUMS = ['n10', 'n9', 'n1', 'n100', 'n25']
const AS_TEXT = ['n1', 'n10', 'n100', 'n25', 'n9']
const AS_NUM = ['n1', 'n9', 'n10', 'n25', 'n100']
const RUNS = ['r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7', 'r8']

export const steps: Step[] = [
  {
    title: 'Five numbers',
    caption: 'An array of numbers, about to be sorted with no arguments. Most people expect 1 9 10 25 100.',
    line: 1,
    set: 'nums',
    order: NUMS,
    plate: 'no comparator',
    out: [],
  },
  {
    title: 'No comparator: compare as strings',
    caption:
      'Without a comparator, sort() converts every item to a string and compares the strings one UTF-16 code unit at a time, like words in a dictionary. "100" comes before "25" because "1" comes before "2".',
    line: 2,
    set: 'nums',
    order: NUMS,
    asStrings: true,
    plate: 'compares String(a), String(b)',
    out: [],
  },
  {
    title: 'Sorted as text',
    caption:
      '1, 10, 100, 25, 9: correct dictionary order, wrong number order. sort() also sorted nums itself; it returns the same array, not a copy.',
    line: 2,
    set: 'nums',
    order: AS_TEXT,
    asStrings: true,
    plate: 'compares String(a), String(b)',
    out: upto(1),
  },
  {
    title: 'A comparator compares numbers',
    caption:
      'With (a, b) => a - b, sort asks your function. A negative result puts a first, positive puts b first, 0 means equal. Now 9 comes before 10.',
    line: 3,
    set: 'nums',
    order: AS_NUM,
    done: true,
    plate: 'a - b',
    out: upto(2),
  },
  {
    title: 'Four people, two ages',
    caption:
      'Now sort objects by age. Two pairs tie: Ann and Cy are both 30, Bob and Di both 25. Watch what happens to their input order.',
    line: 5,
    set: 'people',
    order: ['Ann', 'Bob', 'Cy', 'Di'],
    plate: 'comparator calls: 0',
    out: upto(2),
  },
  {
    title: 'Bob goes before Ann',
    caption:
      'An array this short skips the search for runs: V8 goes straight to binary insertion, placing each item into the sorted part before it. Bob vs Ann is -5, so Bob goes in front. One call.',
    line: 13,
    set: 'people',
    order: ['Bob', 'Ann', 'Cy', 'Di'],
    sorted: 2,
    sortedLabel: 'sorted',
    focus: 'Bob',
    plate: 'comparator calls: 1',
    out: upto(2),
  },
  {
    title: 'Cy ties with Ann and goes after',
    caption:
      'The binary search for Cy in Bob, Ann starts in the middle, at Ann. Cy vs Ann is 0. On a tie the new item goes after the one already placed, so Cy lands behind Ann. Two calls so far.',
    line: 14,
    set: 'people',
    order: ['Bob', 'Ann', 'Cy', 'Di'],
    sorted: 3,
    sortedLabel: 'sorted',
    focus: 'Cy',
    plate: 'comparator calls: 2',
    out: upto(2),
  },
  {
    title: 'Di slots in after Bob',
    caption:
      'The search halves Bob, Ann, Cy: Di vs Ann is -5, so look left; Di vs Bob is 0, a tie, so go after Bob. Four calls for four items.',
    line: 16,
    set: 'people',
    order: ['Bob', 'Di', 'Ann', 'Cy'],
    sorted: 4,
    sortedLabel: 'sorted',
    focus: 'Di',
    plate: 'comparator calls: 4',
    out: upto(4),
  },
  {
    title: 'Stable: ties keep their order',
    caption:
      'Bob still precedes Di, and Ann still precedes Cy, exactly as in the input. Since ES2019 the spec requires sort to be stable, so you can sort by one key and then by another.',
    line: 17,
    set: 'people',
    order: ['Bob', 'Di', 'Ann', 'Cy'],
    done: true,
    plate: 'comparator calls: 4',
    out: upto(4),
  },
  {
    title: 'Already sorted: one run',
    caption:
      'From 8 items on, TimSort first looks for runs, stretches that are already in order. A sorted array is one run: 7 comparisons for 8 items, nothing moves, and the sort is done.',
    line: 22,
    set: 'runs',
    order: RUNS,
    sorted: 8,
    sortedLabel: 'one run',
    done: true,
    plate: 'comparator calls: 7',
    out: upto(5),
  },
  {
    title: 'What sort really is',
    caption:
      'In V8: TimSort, a merge sort that finds runs and uses binary insertion for short pieces (and whole arrays under 8 items). O(n log n) worst case, O(n) on long sorted input, stable, and it rearranges your array rather than a copy.',
    set: 'runs',
    order: RUNS,
    sorted: 8,
    sortedLabel: 'one run',
    done: true,
    plate: 'comparator calls: 7',
    out: upto(5),
  },
]
