import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with Node 26's built-in runner (`node scripts/check-pg-lesson.mjs src/lessons/testing/snapshot-tests`,
 * which uses scripts/test-reporter.mjs: ✔ / ✖ lines, no timings). Output copied verbatim; identical over repeated runs.
 */
export const code = `const { describe, test, after } =
  require('node:test')
const assert = require('node:assert')
const fs = require('fs')
const os = require('os')
const path = require('path')

// A tiny snapshot store; Jest and Vitest do this
// for real. update = running with -u.
const tmp = path.join(os.tmpdir(), 'snap-')
const dir = fs.mkdtempSync(tmp)
after(() => fs.rmSync(dir, { recursive: true }))
function snapshot(value, update = false) {
  const file = path.join(dir, 'receipt.snap')
  if (update || !fs.existsSync(file))
    fs.writeFileSync(file, value)
  const saved = fs.readFileSync(file, 'utf8')
  assert.strictEqual(value, saved)
}

const v1 = (sub, tax) =>
  \`Subtotal \${sub}\\nTax \${tax}\\nTotal \${sub + tax}\`
// v2 reformats the receipt and drops the tax.
const v2 = (sub, tax) =>
  \`Subtotal: \${sub}\\nTax: \${tax}\\nTotal: \${sub}\`
const total = (r) => r.match(/Total:? (\\d+)/)[1]

const run = (name, receipt, update) =>
  describe(name, () => {
    const r = receipt(50, 4)
    test('matches the snapshot', () => {
      snapshot(r, update)
    })
    test('total is 54', () => {
      assert.strictEqual(total(r), '54')
    })
  })

run('run 1: v1, snapshot written', v1)
run('run 2: v2', v2)
run('run 3: v2 with -u', v2, true)
run('run 4: v2', v2)`

/** A plate on the code pad: a piece of the code under test. bug: wrong · ok: right · idle: not involved. */
export interface Plate {
  id: string
  label: string
  state: 'bug' | 'ok' | 'idle'
}

/**
 * A piece of the test being stepped through. run: executing now · wait: a value it is holding · checked: an
 * assertion that ran and told the truth · miss: a check that ran but cannot see the bug · never: never ran.
 */
export interface Piece {
  id: string
  label: string
  kind: 'run' | 'wait' | 'checked' | 'miss' | 'never'
}

/**
 * One line of the runner's report. pass: a true pass · false: green on broken code · caught: red, rightly ·
 * alarm: red on correct code.
 */
export interface Result {
  id: string
  label: string
  state: 'none' | 'pass' | 'false' | 'caught' | 'alarm'
}

export interface Step extends BaseStep {
  plates: Plate[]
  /** The code plate this step is about. */
  lit?: string
  /** The test being stepped through (shown on the middle pad). */
  test?: string
  pieces: Piece[]
  results: Result[]
}

/** The runner's full output, verbatim. */
const OUT = [
  '✔ run 1: v1, snapshot written',
  '  ✔ matches the snapshot',
  '  ✔ total is 54',
  '✖ run 2: v2',
  "  ✖ matches the snapshot → expected 'Subtotal 50\\nTax 4\\nTotal 54', got 'Subtotal: 50\\nTax: 4\\nTotal: 50'",
  "  ✖ total is 54 → expected '54', got '50'",
  '✖ run 3: v2 with -u',
  '  ✔ matches the snapshot',
  "  ✖ total is 54 → expected '54', got '50'",
  '✖ run 4: v2',
  '  ✔ matches the snapshot',
  "  ✖ total is 54 → expected '54', got '50'",
  'pass 4 · fail 4',
]

const plates = (v: 1 | 2): Plate[] =>
  v === 1
    ? [{ id: 'rec', label: 'v1: sub + tax', state: 'ok' }]
    : [
        { id: 'rec', label: 'v2: colons', state: 'ok' },
        { id: 'tax', label: 'Total: sub', state: 'bug' },
      ]
const snap = (run: number, state: Result['state']): Result => ({
  id: `s${run}`,
  label: `${state === 'caught' ? '✖' : '✔'} run ${run} snapshot`,
  state,
})
const tot = (run: number, state: Result['state']): Result => ({
  id: `t${run}`,
  label: `${state === 'caught' ? '✖' : '✔'} run ${run} total`,
  state,
})
const R1 = [snap(1, 'pass'), tot(1, 'pass')]
const R2 = [snap(2, 'caught'), tot(2, 'caught')]
const FILE = (v: 1 | 2): Piece => ({ id: 'file', label: v === 1 ? 'snap: Total 54' : 'snap: Total: 50', kind: 'wait' })

export const steps: Step[] = [
  {
    title: 'A snapshot store',
    caption:
      'snapshot() saves a value to a file the first time and compares against that file every time after. With update set, it overwrites the file first, like running Jest or Vitest with -u.',
    line: 15,
    plates: plates(1),
    pieces: [],
    results: [],
    out: [],
  },
  {
    title: 'Run 1 writes it',
    caption:
      'v1 prints a three-line receipt. There is no file yet, so the snapshot writes it and passes. A second, focused test checks one fact: the total is 54.',
    line: 39,
    plates: plates(1),
    lit: 'rec',
    test: 'run 1',
    pieces: [FILE(1), { id: 'focus', label: 'total → 54', kind: 'checked' }],
    results: R1,
    out: OUT.slice(0, 3),
  },
  {
    title: 'A change with a bug in it',
    caption:
      'v2 adds colons after each label, which someone asked for, and also prints the subtotal as the total, which nobody did. Same pull request.',
    line: 25,
    plates: plates(2),
    lit: 'tax',
    pieces: [FILE(1)],
    results: R1,
    out: OUT.slice(0, 3),
  },
  {
    title: 'Run 2: both fail',
    caption:
      'The snapshot fails with a diff where every line changed. The focused test fails with one fact: got 50, not 54. Both are right, but only one says what\u2019s wrong.',
    line: 40,
    plates: plates(2),
    lit: 'tax',
    test: 'run 2',
    pieces: [FILE(1), { id: 'focus', label: 'got 50, not 54', kind: 'checked' }],
    results: [...R1, ...R2],
    out: OUT.slice(0, 6),
  },
  {
    title: 'Update the snapshot',
    caption:
      'The diff looks like the colon change everyone expected, so the snapshot is updated with -u. The file now holds v2\u2019s output: Total: 50 is the new truth.',
    line: 16,
    plates: plates(2),
    lit: 'tax',
    test: 'run 3 (-u)',
    pieces: [
      { id: 'file', label: 'snap: Total: 50', kind: 'miss' },
      { id: 'w', label: 'writeFileSync', kind: 'run' },
    ],
    results: [...R1, ...R2],
    out: OUT.slice(0, 6),
  },
  {
    title: 'The bug is now expected',
    caption:
      'The snapshot passes. It compares v2 with v2 and will keep passing as long as the bug stays. Only the focused test still fails.',
    line: 41,
    plates: plates(2),
    lit: 'tax',
    test: 'run 3 (-u)',
    pieces: [
      { id: 'file', label: 'snap: Total: 50', kind: 'miss' },
      { id: 'focus', label: 'got 50, not 54', kind: 'checked' },
    ],
    results: [...R1, ...R2, snap(3, 'false'), tot(3, 'caught')],
    out: OUT.slice(0, 9),
  },
  {
    title: 'Run 4: green forever',
    caption:
      'Every later run agrees with the saved bug. If the focused test didn\u2019t exist, the suite would be green and the receipt would charge no tax.',
    line: 42,
    plates: plates(2),
    lit: 'tax',
    test: 'run 4',
    pieces: [
      { id: 'file', label: 'snap: Total: 50', kind: 'miss' },
      { id: 'focus', label: 'got 50, not 54', kind: 'checked' },
    ],
    results: [...R1, ...R2, snap(3, 'false'), tot(3, 'caught'), snap(4, 'false'), tot(4, 'caught')],
    out: OUT,
  },
  {
    title: 'Snapshots catch change, not bugs',
    caption:
      'A snapshot says "something is different", and the person updating it decides whether that\u2019s fine. Keep them small and readable; check the facts that matter with focused assertions.',
    line: 35,
    plates: plates(2),
    lit: 'tax',
    pieces: [],
    results: [...R1, ...R2, snap(3, 'false'), tot(3, 'caught'), snap(4, 'false'), tot(4, 'caught')],
    out: OUT,
  },
]
