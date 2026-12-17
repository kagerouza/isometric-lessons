import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with Node 26's built-in runner (`node scripts/check-pg-lesson.mjs src/lessons/testing/flaky-tests`, which uses
 * scripts/test-reporter.mjs: ✔ / ✖ lines, no timings). Output copied verbatim; identical over repeated runs. The
 * reporter prints each top-level describe when it finishes; the steps reveal the lines as their tests run.
 */
export const code = `const { describe, test, before, beforeEach } =
  require('node:test')
const assert = require('node:assert')

// The module keeps one cart for the whole process.
let cart = []
const add = (item) => cart.push(item)
const count = () => cart.length

const t = {
  'starts empty': () => {
    assert.strictEqual(count(), 0)
  },
  'adds an item': () => {
    add('pen')
    assert.strictEqual(count(), 1)
  },
}
const reset = () => {
  cart = []
}

// Two runs, two orders: a filter, a new test or a
// shuffle is all it takes to change the order.
describe('run 1', () => {
  before(reset) // a fresh process
  test('starts empty', t['starts empty'])
  test('adds an item', t['adds an item'])
})
describe('run 2', () => {
  before(reset)
  test('adds an item', t['adds an item'])
  test('starts empty', t['starts empty'])
})

// Fixed: every test gets its own state.
describe('fixed, run 2 order', () => {
  beforeEach(reset)
  test('adds an item', t['adds an item'])
  test('starts empty', t['starts empty'])
})`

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

const P: [string, string, string] = ['module state', 'test', 'runner']
const cart = (items: string, tone: Plate['tone'] = 'wait', ring = false): Plate => ({
  id: 'cart',
  label: `cart: [${items}]`,
  tone,
  ring,
})
const RUN1 = ['✔ run 1', '  ✔ starts empty', '  ✔ adds an item']
const RUN2 = ['✖ run 2', '  ✔ adds an item', '  ✖ starts empty → expected 0, got 1']
const FIXED = ['✔ fixed, run 2 order', '  ✔ adds an item', '  ✔ starts empty', 'pass 5 · fail 1']

export const steps: Step[] = [
  {
    title: 'One cart for the process',
    caption:
      'The module keeps its cart in a variable at the top of the file. Every test in the process shares it, whichever file or describe block the test lives in.',
    line: 6,
    pads: P,
    code: [cart('')],
    test: [],
    results: [],
    out: [],
  },
  {
    title: 'Run 1: empty first',
    caption: 'In the first run, “starts empty” goes first. The cart really is empty, so count() is 0 and the test passes.',
    line: 27,
    pads: P,
    code: [cart('')],
    test: [{ id: 't-count', label: 'count() → 0', tone: 'ok' }],
    results: [{ id: 'r1', label: '✔ starts empty', tone: 'ok' }],
    out: [],
  },
  {
    title: 'The test leaves a pen behind',
    caption:
      '“adds an item” adds a pen and checks for 1. It passes too, but the pen is still in the cart when the test ends. Nothing cleans up after it.',
    line: 28,
    pads: P,
    code: [cart('pen', 'bad')],
    test: [
      { id: 't-add', label: "add('pen')", tone: 'run' },
      { id: 't-count', label: 'count() → 1', tone: 'ok' },
    ],
    results: [
      { id: 'r1', label: '✔ starts empty', tone: 'ok' },
      { id: 'r2', label: '✔ adds an item', tone: 'ok' },
    ],
    out: RUN1,
  },
  {
    title: 'Run 2: same tests, other order',
    caption:
      'A second run starts from a fresh process, so the cart is empty again. This time the tests run the other way round: a filter, a new test or a shuffle can do that.',
    line: 31,
    pads: P,
    code: [cart('')],
    test: [],
    results: [{ id: 's1', label: '✔ run 1', tone: 'ok' }],
    out: RUN1,
  },
  {
    title: 'The pen goes in first',
    caption: '“adds an item” runs first now. It passes, and again it leaves the pen in the shared cart.',
    line: 32,
    pads: P,
    code: [cart('pen', 'bad')],
    test: [
      { id: 't-add', label: "add('pen')", tone: 'run' },
      { id: 't-count', label: 'count() → 1', tone: 'ok' },
    ],
    results: [
      { id: 's1', label: '✔ run 1', tone: 'ok' },
      { id: 'r2', label: '✔ adds an item', tone: 'ok' },
    ],
    out: RUN1,
  },
  {
    title: 'Red, and the code is fine',
    caption:
      '“starts empty” finds the pen and fails: expected 0, got 1. Nothing in the module is wrong. The test failed because of what ran before it.',
    line: 33,
    pads: P,
    code: [cart('pen', 'bad', true)],
    test: [{ id: 't-count', label: 'count() → 1', tone: 'bad', ring: true }],
    results: [
      { id: 's1', label: '✔ run 1', tone: 'ok' },
      { id: 'r2', label: '✔ adds an item', tone: 'ok' },
      { id: 'r1', label: '✖ starts empty', tone: 'bad' },
    ],
    out: [...RUN1, ...RUN2],
  },
  {
    title: 'Flaky means a hidden input',
    caption:
      'Each test is correct on its own. Together they depend on order, an input that is not in either test. Rerunning until green hides it; it comes back whenever the order changes.',
    line: 33,
    pads: P,
    code: [cart('pen', 'bad', true)],
    test: [],
    results: [
      { id: 's1', label: '✔ run 1', tone: 'ok' },
      { id: 's2', label: '✖ run 2', tone: 'bad' },
    ],
    out: [...RUN1, ...RUN2],
  },
  {
    title: 'Reset before every test',
    caption:
      'The fix is beforeEach(reset): a fresh cart before each test, not once per run. Same tests, in the order that failed.',
    line: 38,
    pads: P,
    code: [cart('', 'ok')],
    test: [{ id: 't-reset', label: 'beforeEach', tone: 'run' }],
    results: [
      { id: 's1', label: '✔ run 1', tone: 'ok' },
      { id: 's2', label: '✖ run 2', tone: 'bad' },
    ],
    out: [...RUN1, ...RUN2],
  },
  {
    title: 'The pen goes in again',
    caption: '“adds an item” adds its pen and passes, exactly as before.',
    line: 39,
    pads: P,
    code: [cart('pen', 'wait')],
    test: [
      { id: 't-add', label: "add('pen')", tone: 'run' },
      { id: 't-count', label: 'count() → 1', tone: 'ok' },
    ],
    results: [
      { id: 's1', label: '✔ run 1', tone: 'ok' },
      { id: 's2', label: '✖ run 2', tone: 'bad' },
      { id: 'r2', label: '✔ adds an item', tone: 'ok' },
    ],
    out: [...RUN1, ...RUN2],
  },
  {
    title: 'And is cleared before the next test',
    caption:
      'beforeEach empties the cart before “starts empty” runs, so it passes in this order and any other. Each test now sets up everything it depends on.',
    line: 40,
    pads: P,
    code: [cart('', 'ok')],
    test: [
      { id: 't-reset', label: 'beforeEach', tone: 'run' },
      { id: 't-count', label: 'count() → 0', tone: 'ok' },
    ],
    results: [
      { id: 's1', label: '✔ run 1', tone: 'ok' },
      { id: 's2', label: '✖ run 2', tone: 'bad' },
      { id: 's3', label: '✔ fixed', tone: 'ok' },
    ],
    out: [...RUN1, ...RUN2, ...FIXED],
  },
]
