import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with Node 20's built-in runner (`node scripts/check-pg-lesson.mjs src/lessons/testing/regression-first`, which uses
 * scripts/test-reporter.mjs: ✔ / ✖ lines, no timings). Output copied verbatim; identical over repeated runs. The
 * reporter prints each top-level describe when it finishes; the steps reveal the lines as their tests run.
 */
export const code = `const { describe, test } = require('node:test')
const assert = require('node:assert')

// Bug report: "With 10 orders, page 4 is missing."
const buggy = (total, size) =>
  Math.floor(total / size)
// A "fix" that only makes the report go away.
const gamed = (total, size) =>
  total === 10 ? 4 : Math.floor(total / size)
const fixed = (total, size) =>
  Math.ceil(total / size)

function regression(pageCount) {
  // From the report, written before any fix.
  test('10 orders, 3 a page: 4 pages', () => {
    assert.strictEqual(pageCount(10, 3), 4)
  })
  // Its neighbour: the same bug, another input.
  test('11 orders, 3 a page: 4 pages', () => {
    assert.strictEqual(pageCount(11, 3), 4)
  })
  // Written after the fix, "to cover it".
  test('9 orders, 3 a page: 3 pages', () => {
    assert.strictEqual(pageCount(9, 3), 3)
  })
}

describe('buggy', () => regression(buggy))
describe('gamed', () => regression(gamed))
describe('fixed', () => regression(fixed))`

/**
 * A plate in the scene. run: executing now · wait: state at rest, queued, a stand-in · ok: a check that ran and told
 * the truth · bad: a bug, leftover state, or a result the code didn't earn · idle: never ran, not run yet.
 */
export interface Plate {
  id: string
  label: string
  tone: 'run' | 'wait' | 'ok' | 'bad' | 'idle'
  /** Marks the line that hides the bug or the false result. */
  ring?: boolean
}

export interface Step extends BaseStep {
  /** Pad names: the code under test (left), the test (middle), the runner (right). */
  pads: [string, string, string]
  code: Plate[]
  test: Plate[]
  results: Plate[]
}

const P: [string, string, string] = ['pageCount()', 'test', 'runner']
const fn = (label: string, tone: Plate['tone'], ring = false): Plate[] => [{ id: 'fn', label, tone, ring }]
const FLOOR = 'floor(t / s)'
const B = [
  '✖ buggy',
  '  ✖ 10 orders, 3 a page: 4 pages → expected 4, got 3',
  '  ✖ 11 orders, 3 a page: 4 pages → expected 4, got 3',
  '  ✔ 9 orders, 3 a page: 3 pages',
]
const G = [
  '✖ gamed',
  '  ✔ 10 orders, 3 a page: 4 pages',
  '  ✖ 11 orders, 3 a page: 4 pages → expected 4, got 3',
  '  ✔ 9 orders, 3 a page: 3 pages',
]
const F = [
  '✔ fixed',
  '  ✔ 10 orders, 3 a page: 4 pages',
  '  ✔ 11 orders, 3 a page: 4 pages',
  '  ✔ 9 orders, 3 a page: 3 pages',
  'pass 6 · fail 3',
]
const RB: Plate = { id: 'sb', label: '✖ buggy', tone: 'ok' }
const RG: Plate = { id: 'sg', label: '✖ gamed', tone: 'ok' }

export const steps: Step[] = [
  {
    title: 'Start from the report',
    caption:
      'A customer has 10 orders, 3 to a page, and can only reach page 3: the tenth order is never shown. Before touching the code, turn the report into a test.',
    line: 4,
    pads: P,
    code: fn(FLOOR, 'wait'),
    test: [],
    results: [],
    out: [],
  },
  {
    title: 'Red first, for the right reason',
    caption:
      'The test from the report runs against today’s code and fails: expected 4, got 3. That is the bug the customer saw. A regression test that has never been red hasn’t proved it can see the bug.',
    line: 15,
    pads: P,
    code: fn(FLOOR, 'bad', true),
    test: [{ id: 't10', label: '10, 3 → 3 pages', tone: 'ok' }],
    results: [{ id: 'r10', label: '✖ 10 orders', tone: 'ok' }],
    out: B.slice(0, 2),
  },
  {
    title: 'Its neighbour fails too',
    caption:
      'The bug isn’t about 10. Any total that leaves a partial last page loses it; 11 orders shows the same thing. The second test pins the rule, not the one number in the report.',
    line: 19,
    pads: P,
    code: fn(FLOOR, 'bad', true),
    test: [
      { id: 't10', label: '10, 3 → 3 pages', tone: 'ok' },
      { id: 't11', label: '11, 3 → 3 pages', tone: 'ok' },
    ],
    results: [
      { id: 'r10', label: '✖ 10 orders', tone: 'ok' },
      { id: 'r11', label: '✖ 11 orders', tone: 'ok' },
    ],
    out: B.slice(0, 3),
  },
  {
    title: 'A test that was always green',
    caption:
      '9 orders fills exactly 3 pages, so floor() gets it right. This test passes against the buggy code. Added after the fix “to cover it”, it would never have failed: it doesn’t test the bug at all.',
    line: 23,
    pads: P,
    code: fn(FLOOR, 'bad'),
    test: [{ id: 't9', label: '9, 3 → 3 pages', tone: 'bad', ring: true }],
    results: [
      { id: 'r10', label: '✖ 10 orders', tone: 'ok' },
      { id: 'r11', label: '✖ 11 orders', tone: 'ok' },
      { id: 'r9', label: '✔ 9 orders', tone: 'bad' },
    ],
    out: B,
  },
  {
    title: 'A fix that only fits the report',
    caption:
      'The first “fix” special-cases 10. The test from the report turns green, which is all a single example can ask for. The code is still wrong.',
    line: 8,
    pads: P,
    code: fn('10 ? 4 : …', 'bad', true),
    test: [{ id: 't10', label: '10, 3 → 4 pages', tone: 'bad' }],
    results: [RB, { id: 'g10', label: '✔ 10 orders', tone: 'bad' }],
    out: [...B, ...G.slice(0, 2)],
  },
  {
    title: 'The neighbour catches it',
    caption:
      '11 orders still gets 3 pages: expected 4, got 3. Green on the reported input and red one step away is a fix for the test, not the bug.',
    line: 29,
    pads: P,
    code: fn('10 ? 4 : …', 'bad', true),
    test: [
      { id: 't10', label: '10, 3 → 4 pages', tone: 'bad' },
      { id: 't11', label: '11, 3 → 3 pages', tone: 'ok' },
    ],
    results: [RB, { id: 'g10', label: '✔ 10 orders', tone: 'bad' }, { id: 'g11', label: '✖ 11 orders', tone: 'ok' }],
    out: [...B, ...G],
  },
  {
    title: 'Fix the rule',
    caption: 'Pages round up: Math.ceil(total / size). A partial last page is still a page.',
    line: 10,
    pads: P,
    code: fn('ceil(t / s)', 'ok'),
    test: [],
    results: [RB, RG],
    out: [...B, ...G],
  },
  {
    title: 'Red to green, the same tests',
    caption:
      'All three pass. The first two have been red against the old code, so this green means something: they will fail again if anyone brings the bug back.',
    line: 30,
    pads: P,
    code: fn('ceil(t / s)', 'ok'),
    test: [
      { id: 't10', label: '10, 3 → 4 pages', tone: 'ok' },
      { id: 't11', label: '11, 3 → 4 pages', tone: 'ok' },
      { id: 't9', label: '9, 3 → 3 pages', tone: 'ok' },
    ],
    results: [RB, RG, { id: 'sf', label: '✔ fixed', tone: 'ok' }],
    out: [...B, ...G, ...F],
  },
]
