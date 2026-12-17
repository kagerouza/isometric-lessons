import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with Node 26's built-in runner (`node scripts/check-pg-lesson.mjs src/lessons/testing/tests-that-cannot-fail`,
 * which uses scripts/test-reporter.mjs: ✔ / ✖ lines, no timings). Output copied verbatim; identical over repeated runs.
 * The reporter prints each top-level describe when it finishes and runner diagnostics (here Node 26's `ℹ Error: …`
 * about the late assertion) after all tests; the steps reveal the lines as the tests they belong to run.
 */
export const code = `const { describe, test } = require('node:test')
const assert = require('node:assert')

// Two bugs: the discount is never applied, and
// an empty cart should throw but returns 0.
const sum = (c) => c.reduce((s, i) => s + i.cost, 0)
async function total(cart, code) {
  const off = code === 'TEN' ? 0.1 : 0
  return sum(cart) // bug: off is never applied
}
const cart = [{ cost: 20 }, { cost: 30 }]

describe('as written', () => {
  test('TEN takes 10% off', () => {
    total(cart, 'TEN').then((t) => {
      assert.strictEqual(t, 45)
    })
  })
  test('an empty cart is rejected', async () => {
    try {
      await total([], 'TEN')
    } catch (e) {
      assert.match(e.message, /empty/)
    }
  })
  test('TEN on two items', async () => {
    const want = sum(cart) // the code's own formula
    const t = await total(cart, 'TEN')
    assert.strictEqual(t, want)
  })
})

describe('fixed', () => {
  test('TEN takes 10% off', async () => {
    assert.strictEqual(await total(cart, 'TEN'), 45)
  })
  test('an empty cart is rejected', async () => {
    await assert.rejects(total([], 'TEN'), /empty/)
  })
  test('TEN on two items', async () => {
    assert.strictEqual(await total(cart, 'TEN'), 45)
  })
})`

/**
 * A piece of the test being stepped through. run: executing now · wait: queued for later · late: ran after the test
 * ended · never: never ran · mirror: an expected value worked out by the code under test · caught: an assertion that
 * ran inside the test and failed on the bug.
 */
export interface Piece {
  id: string
  label: string
  kind: 'run' | 'wait' | 'late' | 'never' | 'mirror' | 'caught'
}

/** One test's line in the runner's report. false: green on broken code · caught: red because of the bug. */
export interface Result {
  id: string
  label: string
  state: 'none' | 'false' | 'caught'
}

export interface Step extends BaseStep {
  /** Which bug in total() the current test is about, if any. */
  bug?: 'off' | 'empty'
  /** The test being stepped through. */
  test?: string
  pieces: Piece[]
  results: Result[]
  /** The runner's `ℹ Error` line about the late assertion (Node 20 called it a warning). */
  warning?: boolean
}

const r = (a: Result['state'], b: Result['state'], c: Result['state']): Result[] => [
  { id: 'r1', label: a === 'caught' ? '✖ 10% off' : a === 'false' ? '✔ 10% off' : '10% off', state: a },
  { id: 'r2', label: b === 'caught' ? '✖ empty cart' : b === 'false' ? '✔ empty cart' : 'empty cart', state: b },
  { id: 'r3', label: c === 'caught' ? '✖ two items' : c === 'false' ? '✔ two items' : 'two items', state: c },
]

const WRITTEN = [
  '✔ as written',
  '  ✔ TEN takes 10% off',
  '  ✔ an empty cart is rejected',
  '  ✔ TEN on two items',
]
const F1 = ['✖ fixed', '  ✖ TEN takes 10% off → expected 45, got 50']
const F2 = '  ✖ an empty cart is rejected → Missing expected rejection.'
const F3 = '  ✖ TEN on two items → expected 45, got 50'
const END = [
  'ℹ Error: Test "TEN takes 10% off" generated asynchronous activity after the test ended.',
  'pass 3 · fail 3',
]

export const steps: Step[] = [
  {
    title: 'Broken code, three tests',
    caption:
      'total() should take 10% off for the code TEN and throw on an empty cart. It does neither. Three tests were written for exactly those two cases.',
    line: 9,
    pieces: [],
    results: r('none', 'none', 'none'),
    out: [],
  },
  {
    title: 'Test 1 starts a promise',
    caption:
      'The first test calls total() and attaches a then(). The assertion inside it is queued to run later, when the promise settles. The test function itself returns straight away.',
    line: 15,
    bug: 'off',
    test: '10% off',
    pieces: [
      { id: 'p-call', label: 'total(cart)', kind: 'run' },
      { id: 'p-then', label: 'then(assert 45)', kind: 'wait' },
    ],
    results: r('none', 'none', 'none'),
    out: [],
  },
  {
    title: 'Green before the check',
    caption:
      'The test returned without a promise, so the runner has nothing to wait for. No assertion has failed yet, so it records a pass. The check has not even run.',
    line: 18,
    bug: 'off',
    test: '10% off',
    pieces: [
      { id: 'p-call', label: 'total(cart)', kind: 'run' },
      { id: 'p-then', label: 'then(assert 45)', kind: 'wait' },
    ],
    results: r('false', 'none', 'none'),
    out: [],
  },
  {
    title: 'The assertion fails too late',
    caption:
      'Now the promise settles and the assertion runs: 50 is not 45. The test is already over, so it can\u2019t fail any more: Node reports the error after everything else, and the test stays ✔.',
    line: 16,
    bug: 'off',
    test: '10% off',
    pieces: [
      { id: 'p-call', label: 'total(cart)', kind: 'run' },
      { id: 'p-then', label: 'assert: too late', kind: 'late' },
    ],
    results: r('false', 'none', 'none'),
    warning: true,
    out: [],
  },
  {
    title: 'Test 2 expects a throw',
    caption:
      'The second test awaits total([]) inside try, expecting it to throw. It doesn\u2019t: the empty cart just sums to 0, and the try block finishes normally.',
    line: 21,
    bug: 'empty',
    test: 'empty cart',
    pieces: [
      { id: 'p-try', label: 'await total([])', kind: 'run' },
      { id: 'p-ret', label: 'returned 0', kind: 'wait' },
      { id: 'p-catch', label: 'catch: match', kind: 'wait' },
    ],
    results: r('false', 'none', 'none'),
    warning: true,
    out: [],
  },
  {
    title: 'The catch never runs',
    caption:
      'Nothing was thrown, so the catch block, the only assertion in this test, is skipped. A test with no assertion that runs passes. Green again.',
    line: 23,
    bug: 'empty',
    test: 'empty cart',
    pieces: [
      { id: 'p-try', label: 'await total([])', kind: 'run' },
      { id: 'p-ret', label: 'returned 0', kind: 'wait' },
      { id: 'p-catch', label: 'never ran', kind: 'never' },
    ],
    results: r('false', 'false', 'none'),
    warning: true,
    out: [],
  },
  {
    title: 'Test 3 asks the code',
    caption:
      'The third test works out its expected value with sum(), the same formula total() uses. If the formula is wrong, the expected value is wrong in the same way.',
    line: 27,
    bug: 'off',
    test: 'two items',
    pieces: [
      { id: 'p-want', label: 'want = sum = 50', kind: 'mirror' },
      { id: 'p-t', label: 't = total = 50', kind: 'run' },
    ],
    results: r('false', 'false', 'none'),
    warning: true,
    out: [],
  },
  {
    title: 'Three green tests, two bugs',
    caption:
      '50 equals 50, so it passes. The suite reports three passes on code that gets both cases wrong. Each test would have passed whatever total() returned.',
    line: 29,
    bug: 'off',
    test: 'two items',
    pieces: [
      { id: 'p-want', label: 'want = sum = 50', kind: 'mirror' },
      { id: 'p-t', label: 't = total = 50', kind: 'run' },
      { id: 'p-eq', label: '50 === 50', kind: 'mirror' },
    ],
    results: r('false', 'false', 'false'),
    warning: true,
    out: WRITTEN,
  },
  {
    title: 'Await it',
    caption:
      'The fixed test 1 awaits total() before asserting. The test isn\u2019t finished until the assertion has run, so the failure lands where it belongs: expected 45, got 50.',
    line: 35,
    bug: 'off',
    test: '10% off',
    pieces: [
      { id: 'f-await', label: 'await total', kind: 'run' },
      { id: 'f-assert', label: 'expected 45', kind: 'caught' },
    ],
    results: r('caught', 'false', 'false'),
    warning: true,
    out: [...WRITTEN, ...F1],
  },
  {
    title: 'Assert the rejection',
    caption:
      'assert.rejects fails when the promise resolves instead of rejecting. There is no branch left that can quietly skip the check: total([]) returned 0, so the test fails.',
    line: 38,
    bug: 'empty',
    test: 'empty cart',
    pieces: [
      { id: 'f-rej', label: 'assert.rejects', kind: 'run' },
      { id: 'f-miss', label: 'no rejection', kind: 'caught' },
    ],
    results: r('caught', 'caught', 'false'),
    warning: true,
    out: [...WRITTEN, ...F1, F2],
  },
  {
    title: 'Write the answer down',
    caption:
      'Expect 45, worked out by hand, not by the code. Three tests now fail for the two bugs. Before trusting any test, break the code and watch it fail.',
    line: 41,
    bug: 'off',
    test: 'two items',
    pieces: [
      { id: 'f-lit', label: 'expected 45', kind: 'caught' },
      { id: 'f-got', label: 'got 50', kind: 'run' },
    ],
    results: r('caught', 'caught', 'caught'),
    warning: true,
    out: [...WRITTEN, ...F1, F2, F3, ...END],
  },
]
