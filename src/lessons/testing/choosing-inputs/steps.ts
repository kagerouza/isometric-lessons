import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with Node 26's built-in runner (`node scripts/check-pg-lesson.mjs src/lessons/testing/choosing-inputs`,
 * which uses scripts/test-reporter.mjs: ✔ / ✖ lines, no timings). Output copied verbatim; identical over repeated runs.
 */
export const code = `const { describe, test } = require('node:test')
const assert = require('node:assert')

// How many pages of \`size\` items for \`count\` items?
function pages(count, size) {
  return Math.floor(count / size) + 1
}
const check = (cases) => {
  for (const [count, want] of cases)
    test(\`\${count} items → \${want}\`, () => {
      assert.strictEqual(pages(count, 10), want)
    })
}

describe('happy path', () => {
  check([
    [25, 3],
    [7, 1],
  ])
})

describe('edges', () => {
  check([
    [0, 0],
    [1, 1],
    [10, 1],
    [11, 2],
  ])
  test('size 0 throws', () => {
    assert.throws(() => pages(5, 0), RangeError)
  })
})`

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

const plates: Plate[] = [
  { id: 'calc', label: 'floor(n/s)+1', state: 'bug' },
  { id: 'size', label: 'no size check', state: 'bug' },
]
const HAPPY: Result = { id: 'happy', label: '✔ happy path', state: 'false' }
const ZERO: Result = { id: 'zero', label: '✖ 0 items → 0', state: 'caught' }
const ONES: Result = { id: 'ones', label: '✔ 1 item → 1', state: 'pass' }
const TEN: Result = { id: 'ten', label: '✖ 10 items → 1', state: 'caught' }
const ELEVEN: Result = { id: 'ones', label: '✔ 1, 11 items', state: 'pass' }
const SIZE0: Result = { id: 'size0', label: '✖ size 0 throws', state: 'caught' }

const H = ['✔ happy path', '  ✔ 25 items → 3', '  ✔ 7 items → 1']
const E0 = ['✖ edges', '  ✖ 0 items → 0 → expected 0, got 1']
const E1 = '  ✔ 1 items → 1'
const E10 = '  ✖ 10 items → 1 → expected 1, got 2'
const END = ['  ✔ 11 items → 2', '  ✖ size 0 throws → Missing expected exception (RangeError).', 'pass 4 · fail 3']
const EDGES: Piece[] = [
  { id: 'e0', label: '0 items', kind: 'wait' },
  { id: 'e1', label: '1 item', kind: 'wait' },
  { id: 'e10', label: '10 items', kind: 'wait' },
  { id: 'e11', label: '11 items', kind: 'wait' },
]
const at = (i: number, p: Piece): Piece[] => EDGES.map((e, j) => (j === i ? p : j < i ? { ...e, kind: 'checked' } : e))

export const steps: Step[] = [
  {
    title: 'Pages for a list',
    caption:
      'pages() says how many pages of 10 a list needs. It divides, rounds down and adds one, which is right for most counts and wrong for two kinds of input.',
    line: 6,
    plates,
    lit: 'calc',
    pieces: [],
    results: [],
    out: [],
  },
  {
    title: 'The happy path passes',
    caption:
      '25 items need 3 pages and 7 items need 1. Both are typical values from the middle of the range, and both happen to land where the formula works.',
    line: 17,
    plates,
    lit: 'calc',
    test: 'happy path',
    pieces: [
      { id: 'h1', label: '25 → 3', kind: 'checked' },
      { id: 'h2', label: '7 → 1', kind: 'checked' },
    ],
    results: [HAPPY],
    out: H,
  },
  {
    title: 'Pick inputs at the edges',
    caption:
      'Bugs gather where behaviour changes: nothing, one, exactly a multiple, one past it, and input that makes no sense. The edges suite picks one value from each.',
    line: 23,
    plates,
    test: 'edges',
    pieces: EDGES,
    results: [HAPPY],
    out: H,
  },
  {
    title: 'Zero items',
    caption:
      'An empty list needs no pages. floor(0 / 10) + 1 is 1, so the UI would show "page 1 of 1" with nothing on it.',
    line: 24,
    plates,
    lit: 'calc',
    test: 'edges',
    pieces: at(0, { id: 'e0', label: '0 → got 1', kind: 'checked' }),
    results: [HAPPY, ZERO],
    out: [...H, ...E0],
  },
  {
    title: 'One item',
    caption:
      'One item, one page. Correct. Passing edge cases are worth keeping too: they pin behaviour a later change could break.',
    line: 25,
    plates,
    test: 'edges',
    pieces: at(1, { id: 'e1', label: '1 → 1', kind: 'checked' }),
    results: [HAPPY, ZERO, ONES],
    out: [...H, ...E0, E1],
  },
  {
    title: 'Exactly one page full',
    caption:
      '10 items fit on one page, but 10 / 10 is exactly 1 and the formula still adds one: 2 pages, the second empty. This is the off-by-one, and only an exact multiple finds it.',
    line: 26,
    plates,
    lit: 'calc',
    test: 'edges',
    pieces: at(2, { id: 'e10', label: '10 → got 2', kind: 'checked' }),
    results: [HAPPY, ZERO, ONES, TEN],
    out: [...H, ...E0, E1, E10],
  },
  {
    title: 'Nonsense input',
    caption:
      '11 items need 2 pages: correct. A page size of 0 should be refused, but 5 / 0 is Infinity in JavaScript, so pages() returns Infinity instead of throwing.',
    line: 30,
    plates,
    lit: 'size',
    test: 'edges',
    pieces: [
      { id: 'e10', label: '10 → got 2', kind: 'checked' },
      { id: 'e11', label: '11 → 2', kind: 'checked' },
      { id: 'z', label: 'size 0→Infinity', kind: 'checked' },
    ],
    results: [HAPPY, ZERO, TEN, ELEVEN, SIZE0],
    out: [...H, ...E0, E1, E10, ...END],
  },
  {
    title: 'Two passing tests, three bugs',
    caption:
      'The happy path was green on code with three wrong answers. For any input, list the edges first: empty, one, the boundary, one past it, the largest, and invalid.',
    line: 6,
    plates,
    pieces: [],
    results: [HAPPY, ZERO, TEN, ELEVEN, SIZE0],
    out: [...H, ...E0, E1, E10, ...END],
  },
]
