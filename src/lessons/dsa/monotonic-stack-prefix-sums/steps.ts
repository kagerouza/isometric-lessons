import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node monotonic-stack-prefix-sums.js`, or
 * `node scripts/check-dsa-lesson.mjs src/lessons/dsa/monotonic-stack-prefix-sums`). Output copied verbatim (three
 * runs, identical). ops counts pushes and pops for the stack version and comparisons for slowNext.
 * temps 3 1 4 1 5 2: i0 push, i1 push, i2 pops 1 and 0 then push, i3 push, i4 pops 3 and 2 then push, i5 push: 10.
 * hill = 998 997 … 0, 999: slowNext compares 999 + 998 + … + 1 = 499500; stackNext pushes 1000 and pops 999.
 * sums = 0 3 4 8 9 14 16.
 */
export const code = `let ops = 0
function slowNext(a) { // try every later item
  for (let i = 0; i < a.length; i++)
    for (let j = i + 1; j < a.length; j++) {
      ops++
      if (a[j] > a[i]) break // a[i]'s answer
    }
}
function stackNext(a) {
  const res = a.map(() => -1)
  const stack = [] // indexes still waiting
  for (let i = 0; i < a.length; i++) {
    while (stack.length && a[stack.at(-1)] < a[i]) {
      res[stack.pop()] = a[i] // a[i] answers it
      ops++
    }
    stack.push(i)
    ops++
  }
  return res
}

const temps = [3, 1, 4, 1, 5, 2]
console.log(stackNext(temps).join(' '), 'ops:', ops)
const hill = [...Array(999).keys()].reverse()
hill.push(999) // falls for 999 items, then a peak
for (const f of [slowNext, stackNext]) {
  ops = 0
  f(hill)
  console.log(\`\${f.name}, n=1000: \${ops} ops\`)
}
const sums = [0] // sums[k] = total of the first k
for (const t of temps) sums.push(sums.at(-1) + t)
const sum = (i, j) => sums[j + 1] - sums[i]
console.log('sum(1, 3):', sum(1, 3))
console.log('sum(0, 5):', sum(0, 5))`

export const TEMPS = [3, 1, 4, 1, 5, 2]

export interface Step extends BaseStep {
  /** The index the loop is at. */
  i?: number
  /** The stack of waiting indexes, bottom first. */
  stack: number[]
  /** res per index: undefined = still waiting, -1 = no warmer day. */
  res: (number | undefined)[]
  /** Indexes answered (popped) this step. */
  popped?: number[]
  /** The counter plate. */
  counter: string
  /** The prefix sums row, once built. */
  sums?: number[]
  /** The range of temps a sum covers. */
  range?: [number, number]
  /** The two prefix sums a query subtracts: [right, left]. */
  pick?: [number, number]
}

const L = [
  '4 4 5 5 -1 -1 ops: 10',
  'slowNext, n=1000: 499500 ops',
  'stackNext, n=1000: 1999 ops',
  'sum(1, 3): 6',
  'sum(0, 5): 16',
]
const U = undefined
const RES = [4, 4, 5, 5, -1, -1]
const SUMS = [0, 3, 4, 8, 9, 14, 16]

export const steps: Step[] = [
  {
    title: 'For each day, the next warmer one',
    caption:
      'For every temperature, find the first later one that is higher. The obvious way, slowNext, scans forward from each day: up to n − 1 comparisons each, n² / 2 in total.',
    line: 23,
    stack: [],
    res: [U, U, U, U, U, U],
    counter: 'ops: 0',
    out: [],
  },
  {
    title: 'Push while the temperatures fall',
    caption:
      '3, then 1: nothing so far is warmer, so both indexes wait on the stack. The stack holds indexes, and their temperatures only fall from bottom to top: that is the monotonic part.',
    line: 17,
    i: 1,
    stack: [0, 1],
    res: [U, U, U, U, U, U],
    counter: 'ops: 2',
    out: [],
  },
  {
    title: '4 answers two days at once',
    caption:
      '4 is warmer than the top (1), so pop it: its answer is 4. The new top, 3, is also colder: pop, answer 4. The stack is empty, so push index 2. Each pop settles one day for good.',
    line: 14,
    i: 2,
    stack: [2],
    res: [4, 4, U, U, U, U],
    popped: [1, 0],
    counter: 'ops: 5',
    out: [],
  },
  {
    title: '1 waits, then 5 clears the stack',
    caption:
      '1 is colder than 4, so it is pushed on top. Then 5 pops the 1 and the 4: both get 5. One while loop can pop many, but never more than were pushed.',
    line: 14,
    i: 4,
    stack: [4],
    res: [4, 4, 5, 5, U, U],
    popped: [3, 2],
    counter: 'ops: 9',
    out: [],
  },
  {
    title: 'Whatever is left has no warmer day',
    caption:
      '2 is pushed above 5 and the loop ends. 5 and 2 never got popped, so res keeps -1 for them. 6 pushes and 4 pops: 10 operations, never more than 2n.',
    line: 20,
    i: 5,
    stack: [4, 5],
    res: RES,
    counter: 'ops: 10',
    out: L.slice(0, 1),
  },
  {
    title: 'n = 1000: 499 500 against 1 999',
    caption:
      'hill falls for 999 days, then peaks. slowNext scans to the end from every day: 499 500 comparisons. stackNext pushes all 1000 and the peak pops 999 of them: 1 999. O(n²) against O(n).',
    line: 30,
    stack: [],
    res: RES,
    counter: 'slow 499500 · stack 1999',
    out: L.slice(0, 3),
  },
  {
    title: 'Prefix sums: one pass, n + 1 numbers',
    caption:
      'Second pattern. sums[k] is the total of the first k temperatures, so sums[0] is 0 and each entry is the previous one plus one temperature. Building it is one O(n) pass.',
    line: 33,
    stack: [],
    res: RES,
    counter: 'one pass: 6 adds',
    sums: SUMS,
    out: L.slice(0, 3),
  },
  {
    title: 'sum(1, 3) is one subtraction',
    caption:
      'temps[1..3] is 1 + 4 + 1. sums[4] holds the first four (3 + 1 + 4 + 1 = 9), sums[1] the first one (3). Subtract: 9 − 3 = 6. No loop over the range at all.',
    line: 35,
    stack: [],
    res: RES,
    counter: 'sums[4] − sums[1] = 6',
    sums: SUMS,
    range: [1, 3],
    pick: [4, 1],
    out: L.slice(0, 4),
  },
  {
    title: 'Any range, O(1)',
    caption:
      'sum(0, 5) is 16 − 0 = 16, the whole array, for the same price. After the O(n) pass, every range query is two reads and a subtraction, however long the range.',
    line: 36,
    stack: [],
    res: RES,
    counter: 'sums[6] − sums[0] = 16',
    sums: SUMS,
    range: [0, 5],
    pick: [6, 0],
    out: L,
  },
]
