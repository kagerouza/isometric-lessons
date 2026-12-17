import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node 26.15 (`node minimal-repro.js`, or `node scripts/check-web-lesson.mjs src/lessons/debug/minimal-repro`).
 * Output copied verbatim. The tries behind each cut were traced with a logging copy of shrink(): 2 at n = 2, then
 * the cut at try 4 (p4–p7), 6 (p8–p11), 9 (p0, p1), 12 (p14, p15), 15 (p2), 18 (p13), and two last tries that pass.
 */
export const code = `// 16 order lines; the report's total is wrong.
const lines = Array.from({ length: 16 }, (_, i) =>
  ({ sku: 'p' + i, qty: 1 }))
lines[12].sku = 'p3'

function report(lines) {
  const by = new Map(lines.map((l) => [l.sku, l]))
  let qty = 0
  for (const l of by.values()) qty += l.qty
  return qty
}
const fails = (xs) => report(xs) !== xs.length
console.log('all 16 fail:', fails(lines))
console.log('halves:', fails(lines.slice(0, 8)),
  fails(lines.slice(8)))

let tries = 0
function shrink(xs) {
  let n = 2
  while (xs.length >= 2) {
    const k = Math.ceil(xs.length / n)
    let cut = false
    for (let i = 0; i < xs.length && !cut; i += k) {
      const rest = xs.filter((_, j) =>
        j < i || j >= i + k)
      tries++
      if (!fails(rest)) continue
      console.log(\`\${xs.length} → \${rest.length}\`)
      xs = rest
      n = Math.max(n - 1, 2)
      cut = true
    }
    if (cut) continue
    if (n >= xs.length) break
    n = Math.min(n * 2, xs.length)
  }
  return xs
}
const min = shrink(lines)
console.log(min, \`after \${tries} tries\`)`

/** sku of each order line, by index. Line 12 is the second p3. */
export const SKUS = Array.from({ length: 16 }, (_, i) => (i === 12 ? 'p3' : 'p' + i))

export interface Step extends BaseStep {
  /** Indices of the lines still in the input. */
  kept: number[]
  /** Lines the current try leaves out (amber). */
  trial?: number[]
  /** What the check said about this step's input. */
  result?: string
  /** true: the check fails (the bug is still there). */
  failing?: boolean
  tries: number
  /** The bug is found: ring the two lines that cause it. */
  found?: boolean
}

const ALL = SKUS.map((_, i) => i)
const r = (a: number, b: number) => ALL.slice(a, b + 1)
const K1 = [...r(0, 3), ...r(8, 15)]
const K2 = [...r(0, 3), ...r(12, 15)]
const K4 = [2, 3, 12, 13]
const K6 = [3, 12]

const O0 = 'all 16 fail: true'
const O1 = 'halves: false false'
const CUTS = ['16 → 12', '12 → 8', '8 → 6', '6 → 4', '4 → 3', '3 → 2']
const LAST = "[ { sku: 'p3', qty: 1 }, { sku: 'p3', qty: 1 } ] after 20 tries"
const upTo = (n: number) => [O0, O1, ...CUTS.slice(0, n)]

export const steps: Step[] = [
  {
    title: 'A bug in 16 lines',
    caption:
      'report() should count 16 items, one per order line. Line 12 happens to reuse the sku p3. Nobody knows yet that this matters: there are just 16 lines and a wrong total.',
    line: 4,
    kept: ALL,
    tries: 0,
    out: [],
  },
  {
    title: 'First, a check that fails',
    caption:
      'fails() runs the report and compares it with the right answer. A repro starts here: a yes-or-no test you can run in milliseconds. All 16 lines: it fails.',
    line: 13,
    kept: ALL,
    result: 'fails',
    failing: true,
    tries: 0,
    out: [O0],
  },
  {
    title: 'Halving gets stuck',
    caption:
      'Neither half fails on its own. The bug needs one line from each half, so a plain binary search has nowhere to go. Many real bugs need two things together.',
    line: 14,
    kept: ALL,
    trial: r(8, 15),
    result: 'both halves pass',
    tries: 0,
    out: [O0, O1],
  },
  {
    title: 'Remove a quarter instead',
    caption:
      'shrink() tries removing one chunk at a time. Without either half, the bug goes away, so it splits finer. Removing p4 to p7 still fails: those four lines were not needed.',
    line: 28,
    kept: ALL,
    trial: r(4, 7),
    result: 'still fails',
    failing: true,
    tries: 4,
    out: upTo(1),
  },
  {
    title: 'Keep what still fails',
    caption:
      'The input is now 12 lines and still fails. Each cut makes every later try cheaper. Next, removing p8 to p11 still fails too.',
    line: 29,
    kept: K1,
    trial: r(8, 11),
    result: 'still fails',
    failing: true,
    tries: 6,
    out: upTo(2),
  },
  {
    title: 'Smaller chunks',
    caption:
      'Eight lines left. Removing either half of them passes, so the chunk size halves: removing p0 and p1 still fails.',
    line: 35,
    kept: K2,
    trial: [0, 1],
    result: 'still fails',
    failing: true,
    tries: 9,
    out: upTo(3),
  },
  {
    title: 'Two more cuts',
    caption:
      'Removing p14 and p15 still fails, then removing p2 alone. Every successful cut is a line you can stop reading about.',
    line: 28,
    kept: K4,
    trial: [2],
    result: 'still fails',
    failing: true,
    tries: 15,
    out: upTo(5),
  },
  {
    title: 'Down to two lines',
    caption:
      'Removing p13 still fails, leaving two lines. Removing either of them makes the bug disappear, so this is a minimal repro: nothing left can go.',
    line: 34,
    kept: K6,
    result: 'nothing else can go',
    failing: true,
    tries: 20,
    out: [...upTo(6), LAST],
  },
  {
    title: 'Now the bug is obvious',
    caption:
      'Two lines with the same sku. new Map(...) keeps one entry per key, so the second p3 overwrites the first. Fix it by adding quantities per sku, and keep these two lines as the test.',
    line: 7,
    kept: K6,
    result: 'Map keeps one p3',
    failing: true,
    tries: 20,
    found: true,
    out: [...upTo(6), LAST],
  },
]
