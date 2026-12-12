import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node dynamic-programming.js`, or
 * `node scripts/check-dsa-lesson.mjs src/lessons/dsa/dynamic-programming`). Output copied verbatim.
 * best = [0, 1, 2, 1, 1, 2, 2], pick = [0, 1, 1, 3, 4, 1, 3]. Checks per amount: 1, 1, 2, 3, 3, 3 = 13.
 */
export const code = `const coins = [1, 3, 4]
const amount = 6

function greedy(left) {
  const used = []
  for (const c of [...coins].reverse()) {
    while (left >= c) { left -= c; used.push(c) }
  }
  return used
}
console.log('greedy:', greedy(amount).join(' + '))

const best = [0]
const pick = [0]
let checks = 0
for (let a = 1; a <= amount; a++) {
  best[a] = Infinity
  for (const c of coins) {
    if (c > a) continue
    checks++
    if (best[a - c] + 1 < best[a]) {
      best[a] = best[a - c] + 1
      pick[a] = c
    }
  }
}
console.log('table:', best.join(' '))
console.log('checks:', checks)

const used = []
for (let a = amount; a > 0; a -= pick[a]) {
  used.push(pick[a])
}
console.log('dp:', used.join(' + '))`

/** best[a]: fewest coins that make amount a. */
export const BEST = [0, 1, 2, 1, 1, 2, 2]
/** pick[a]: the coin that gave best[a]. */
export const PICK = [0, 1, 1, 3, 4, 1, 3]

export interface Read {
  /** The cell read: a - coin. */
  from: number
  coin: number
  /** This coin set best[a] (strictly fewer coins than anything before it). */
  win: boolean
}

export interface Step extends BaseStep {
  /** Cells 0..filled hold their answer. -1: the table is still empty. */
  filled: number
  /** The cell being computed this step. */
  current?: number
  /** The earlier cells the current one reads, one per coin that fits. */
  reads?: Read[]
  /** Show the greedy answer on the back row. */
  greedy?: boolean
  /** Cells on the walk back from 6 to 0 (the answer's coins). */
  walk?: number[]
  checks: number
  /** Result plate on the front row. */
  result?: string
}

const L = ['greedy: 4 + 1 + 1', 'table: 0 1 2 1 1 2 2', 'checks: 13', 'dp: 3 + 3']

export const steps: Step[] = [
  {
    title: 'Make 6 from coins 1, 3, 4',
    caption: 'The problem: pay exactly 6 with as few coins as possible, using as many 1s, 3s and 4s as you like.',
    line: 2,
    filled: -1,
    checks: 0,
    out: [],
  },
  {
    title: 'Greedy takes the biggest coin',
    caption:
      'The obvious plan takes the largest coin that still fits: 4, then 1, then 1. Three coins. It looks fine, but 3 + 3 pays 6 with two. Greedy never reconsiders a choice.',
    line: 11,
    filled: -1,
    greedy: true,
    checks: 0,
    out: L.slice(0, 1),
  },
  {
    title: 'The smallest answer first',
    caption:
      'Dynamic programming answers every smaller amount first and writes each answer in a table. best[0] = 0: paying nothing takes no coins.',
    line: 13,
    filled: 0,
    current: 0,
    greedy: true,
    checks: 0,
    out: L.slice(0, 1),
  },
  {
    title: 'best[1]: only coin 1 fits',
    caption: 'To pay 1, the last coin must be 1, leaving 0. best[0] is already in the table: 0 + 1 = 1 coin.',
    line: 22,
    filled: 1,
    current: 1,
    reads: [{ from: 0, coin: 1, win: true }],
    greedy: true,
    checks: 1,
    out: L.slice(0, 1),
  },
  {
    title: 'best[2] = best[1] + 1',
    caption: 'Coin 1 again: pay 1, and the rest (1) is a cell you already solved. 2 coins. Every cell is one look back per coin.',
    line: 22,
    filled: 2,
    current: 2,
    reads: [{ from: 1, coin: 1, win: true }],
    greedy: true,
    checks: 2,
    out: L.slice(0, 1),
  },
  {
    title: 'best[3]: coin 3 wins',
    caption:
      'Two coins fit. Last coin 1 leaves 2: best[2] + 1 = 3. Last coin 3 leaves 0: best[0] + 1 = 1. The table keeps the smaller, 1, and remembers coin 3.',
    line: 23,
    filled: 3,
    current: 3,
    reads: [
      { from: 2, coin: 1, win: false },
      { from: 0, coin: 3, win: true },
    ],
    greedy: true,
    checks: 4,
    out: L.slice(0, 1),
  },
  {
    title: 'best[4]: coin 4 wins',
    caption: 'Three looks back: best[3] + 1 = 2, best[1] + 1 = 2, best[0] + 1 = 1. Coin 4 alone pays 4.',
    line: 23,
    filled: 4,
    current: 4,
    reads: [
      { from: 3, coin: 1, win: false },
      { from: 1, coin: 3, win: false },
      { from: 0, coin: 4, win: true },
    ],
    greedy: true,
    checks: 7,
    out: L.slice(0, 1),
  },
  {
    title: 'best[5]: a tie, the first one stays',
    caption:
      'Coin 1 gives best[4] + 1 = 2. Coin 3 gives 3. Coin 4 gives best[1] + 1 = 2, but 2 < 2 is false, so coin 1 stays the pick.',
    line: 21,
    filled: 5,
    current: 5,
    reads: [
      { from: 4, coin: 1, win: true },
      { from: 2, coin: 3, win: false },
      { from: 1, coin: 4, win: false },
    ],
    greedy: true,
    checks: 10,
    out: L.slice(0, 1),
  },
  {
    title: 'best[6]: coin 3 beats greedy',
    caption:
      'Coin 4 leaves 2, which costs 2 more coins: 3 in total. Coin 3 leaves 3, which costs only 1: 2 in total. Greedy picked 4 here and never looked at 3.',
    line: 23,
    filled: 6,
    current: 6,
    reads: [
      { from: 5, coin: 1, win: false },
      { from: 3, coin: 3, win: true },
      { from: 2, coin: 4, win: false },
    ],
    greedy: true,
    checks: 13,
    out: L.slice(0, 1),
  },
  {
    title: 'The full table, 13 checks',
    caption:
      'Each of the 6 cells looked back once per coin that fit: 13 checks. The cost is amount × coins, no matter how many ways there are to combine them.',
    line: 28,
    filled: 6,
    greedy: true,
    checks: 13,
    out: L.slice(0, 3),
  },
  {
    title: 'Walk back through pick[]',
    caption:
      'The table says how many coins, pick[] says which. pick[6] is 3, so step back to cell 3. pick[3] is 3 again, which leads to 0. Done.',
    line: 32,
    filled: 6,
    walk: [6, 3, 0],
    greedy: true,
    checks: 13,
    out: L.slice(0, 3),
  },
  {
    title: 'dp: 3 + 3',
    caption: 'Two coins, where greedy used three. The answer for 6 was built from answers already in the table, never recomputed.',
    line: 34,
    filled: 6,
    walk: [6, 3, 0],
    greedy: true,
    checks: 13,
    result: 'dp: 3 + 3',
    out: L,
  },
  {
    title: 'The recipe',
    caption:
      'Name the subproblem (best[a]), write how it depends on smaller ones (best[a − c] + 1), fill the table from the smallest. That is memoized recursion, turned into a loop.',
    filled: 6,
    walk: [6, 3, 0],
    greedy: true,
    checks: 13,
    result: 'dp: 3 + 3',
    out: L,
  },
]
