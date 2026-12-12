import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node big-o.js`, or `node scripts/check-dsa-lesson.mjs src/lessons/dsa/big-o`).
 * Output copied verbatim. hasDuplicate never finds a duplicate (the values are 0..n-1), so it checks every
 * pair i < j: n(n-1)/2 = 6, 28, 120.
 */
export const code = `let steps = 0

function first(arr) {
  steps++
  return arr[0]
}
function sum(arr) {
  let total = 0
  for (const x of arr) {
    steps++
    total += x
  }
  return total
}
function hasDuplicate(arr) {
  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) {
      steps++
      if (arr[i] === arr[j]) return true
    }
  }
  return false
}
function count(fn, n) {
  steps = 0
  fn(Array.from({ length: n }, (_, i) => i))
  return steps
}

for (const n of [4, 8, 16]) {
  const a = count(first, n)
  const b = count(sum, n)
  const c = count(hasDuplicate, n)
  console.log(\`n=\${n}: first \${a} sum \${b} dup \${c}\`)
}`

export type Fn = 'first' | 'sum' | 'dup'

export interface Step extends BaseStep {
  /** The input size this round. */
  n: 4 | 8 | 16
  /** Which functions have been counted for this n (their cells are on the floor). */
  ran: Fn[]
  /** The function whose steps this step counts. */
  focus?: Fn
  /** The closing step: colour the cost by its growth. */
  verdict?: boolean
}

const OUT = ['n=4: first 1 sum 4 dup 6', 'n=8: first 1 sum 8 dup 28', 'n=16: first 1 sum 16 dup 120']
const ALL: Fn[] = ['first', 'sum', 'dup']

export const steps: Step[] = [
  {
    title: 'Count steps, not seconds',
    caption:
      'A stopwatch measures your machine as much as your code. This sample counts instead: every steps++ is one unit of work, and count() reports how many a function needed for an array of n numbers.',
    line: 1,
    n: 4,
    ran: [],
    out: [],
  },
  {
    title: 'first(): one step',
    caption: 'first reads arr[0] and returns. One step, and it never looks at the rest of the array.',
    line: 4,
    n: 4,
    ran: ['first'],
    focus: 'first',
    out: [],
  },
  {
    title: 'sum(): one step per element',
    caption: 'sum has to visit every element once, so the loop body runs n times. Four elements, four steps.',
    line: 10,
    n: 4,
    ran: ['first', 'sum'],
    focus: 'sum',
    out: [],
  },
  {
    title: 'hasDuplicate(): every pair',
    caption:
      'Two nested loops compare each pair i < j once: 3 pairs start at index 0, 2 at index 1, 1 at index 2. That is 6 steps, one cell per pair.',
    line: 18,
    n: 4,
    ran: ALL,
    focus: 'dup',
    out: [],
  },
  {
    title: 'n = 4',
    caption: '1, 4 and 6. At this size the three are close. Small inputs hide the difference, so grow n.',
    line: 34,
    n: 4,
    ran: ALL,
    out: OUT.slice(0, 1),
  },
  {
    title: 'Double n: first is still 1',
    caption: 'n doubles to 8. first does not care: it still makes one step. Cost that does not depend on n is O(1).',
    line: 31,
    n: 8,
    ran: ['first'],
    focus: 'first',
    out: OUT.slice(0, 1),
  },
  {
    title: 'sum doubles with n',
    caption: 'Twice the elements, twice the steps: 8. When the count grows in step with n, the cost is O(n).',
    line: 10,
    n: 8,
    ran: ['first', 'sum'],
    focus: 'sum',
    out: OUT.slice(0, 1),
  },
  {
    title: 'dup jumps from 6 to 28',
    caption:
      'The triangle of pairs grows in both directions at once. Twice the n gave more than four times the steps.',
    line: 18,
    n: 8,
    ran: ALL,
    focus: 'dup',
    out: OUT.slice(0, 1),
  },
  {
    title: 'n = 8',
    caption: '1, 8, 28. The nested loop has pulled away from the single loop already.',
    line: 34,
    n: 8,
    ran: ALL,
    out: OUT.slice(0, 2),
  },
  {
    title: 'n = 16: first 1, sum 16',
    caption: 'Double again. first stays at 1 and sum moves to 16, exactly in step with n.',
    line: 32,
    n: 16,
    ran: ['first', 'sum'],
    focus: 'sum',
    out: OUT.slice(0, 2),
  },
  {
    title: 'dup: 120',
    caption: '16 × 15 / 2 = 120 pairs. The triangle now covers most of a 16 × 16 square, and the square is n².',
    line: 18,
    n: 16,
    ran: ALL,
    focus: 'dup',
    out: OUT.slice(0, 2),
  },
  {
    title: 'n = 16',
    caption: 'The last line: 1, 16, 120. The same three functions, three very different curves.',
    line: 34,
    n: 16,
    ran: ALL,
    out: OUT,
  },
  {
    title: 'Big-O is how the count grows',
    caption:
      'Double n: first stays put, O(1). sum doubles, O(n). dup roughly quadruples, O(n²). Big-O drops the ½ and the −n in n(n−1)/2 because the n² part decides everything once n is large.',
    n: 16,
    ran: ALL,
    verdict: true,
    out: OUT,
  },
]
