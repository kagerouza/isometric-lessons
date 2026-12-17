import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with Node 26's built-in runner (`node scripts/check-pg-lesson.mjs src/lessons/testing/behaviour-not-implementation`,
 * which uses scripts/test-reporter.mjs: ✔ / ✖ lines, no timings). Output copied verbatim; identical over repeated runs.
 */
export const code = `const { describe, test } = require('node:test')
const assert = require('node:assert')

// v1: the code the tests were written against.
const v1 = {
  line: (i) => i.price * i.qty,
  total(xs) {
    return xs.reduce((s, i) => s + this.line(i), 0)
  },
}
// v2: a refactor. Same results, no helper call.
const v2 = {
  line: v1.line,
  total: (xs) =>
    xs.reduce((s, i) => s + i.price * i.qty, 0),
}
// v3: a bug. qty is ignored.
const v3 = { line: (i) => i.price, total: v1.total }

const items = [
  { price: 10, qty: 3 },
  { price: 20, qty: 2 },
]
const versions = { v1, v2, v3 }
for (const [name, v] of Object.entries(versions)) {
  describe(name, () => {
    test('calls line() once per item', (t) => {
      const spy = t.mock.method(v, 'line')
      v.total(items)
      assert.strictEqual(spy.mock.callCount(), 2)
    })
    test('totals 70', () => {
      assert.strictEqual(v.total(items), 70)
    })
  })
}`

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

type V = 'v1' | 'v2' | 'v3'
const plates = (v: V): Plate[] => [
  {
    id: 'ver',
    label: v === 'v1' ? 'v1: original' : v === 'v2' ? 'v2: refactor' : 'v3: qty bug',
    state: v === 'v3' ? 'bug' : 'ok',
  },
  {
    id: 'line',
    label: v === 'v3' ? 'line: price' : 'price × qty',
    state: v === 'v3' ? 'bug' : v === 'v2' ? 'idle' : 'ok',
  },
  { id: 'total', label: v === 'v2' ? 'total: inline' : 'total: line()', state: 'ok' },
]
const res = (v: V, spy: Result['state'], tot: Result['state']): Result[] => [
  { id: `${v}-spy`, label: `${spy === 'pass' ? '✔' : spy === 'false' ? '✔' : '✖'} ${v} spy test`, state: spy },
  { id: `${v}-tot`, label: `${tot === 'caught' ? '✖' : '✔'} ${v} totals 70`, state: tot },
]
const OUT1 = ['✔ v1', '  ✔ calls line() once per item', '  ✔ totals 70']
const OUT2 = ['✖ v2', '  ✖ calls line() once per item → expected 2, got 0', '  ✔ totals 70']
const OUT3 = ['✖ v3', '  ✔ calls line() once per item', '  ✖ totals 70 → expected 70, got 30', 'pass 4 · fail 2']

export const steps: Step[] = [
  {
    title: 'Two tests for one function',
    caption:
      'total() adds up price × qty through a helper, line(). One test spies on line() and counts the calls. The other only checks the answer: 70.',
    line: 27,
    plates: plates('v1'),
    pieces: [],
    results: [],
    out: [],
  },
  {
    title: 'v1: both pass',
    caption:
      'Against the original code, line() is called once per item and the total is 70. Two green tests, and they look equally useful.',
    line: 30,
    plates: plates('v1'),
    lit: 'total',
    test: 'v1',
    pieces: [
      { id: 's1', label: 'spy: 2 calls', kind: 'checked' },
      { id: 't1', label: 'total → 70', kind: 'checked' },
    ],
    results: res('v1', 'pass', 'pass'),
    out: OUT1,
  },
  {
    title: 'v2: a harmless refactor',
    caption:
      'Someone inlines the multiplication and stops calling line(). Every caller still gets 70. Nothing a user can see has changed.',
    line: 15,
    plates: plates('v2'),
    lit: 'total',
    test: 'v2',
    pieces: [{ id: 't2', label: 'total → 70', kind: 'run' }],
    results: res('v1', 'pass', 'pass'),
    out: OUT1,
  },
  {
    title: 'The spy test breaks',
    caption:
      'The spy expected two calls and saw none. The code is correct, the test is red, and someone now has to edit a test to allow a refactor. That is the cost of testing how.',
    line: 30,
    plates: plates('v2'),
    lit: 'line',
    test: 'v2',
    pieces: [
      { id: 's2', label: 'spy: 0 calls', kind: 'miss' },
      { id: 't2', label: 'total → 70', kind: 'checked' },
    ],
    results: [
      ...res('v1', 'pass', 'pass'),
      { id: 'v2-spy', label: '✖ v2 spy test', state: 'alarm' },
      { id: 'v2-tot', label: '✔ v2 totals 70', state: 'pass' },
    ],
    out: [...OUT1, ...OUT2],
  },
  {
    title: 'v3: a real bug',
    caption:
      'Now line() forgets qty and returns only the price. total() still calls it once per item, exactly as the spy expects.',
    line: 18,
    plates: plates('v3'),
    lit: 'line',
    test: 'v3',
    pieces: [{ id: 's3', label: 'line(i) → price', kind: 'run' }],
    results: [
      ...res('v1', 'pass', 'pass'),
      { id: 'v2-spy', label: '✖ v2 spy test', state: 'alarm' },
      { id: 'v2-tot', label: '✔ v2 totals 70', state: 'pass' },
    ],
    out: [...OUT1, ...OUT2],
  },
  {
    title: 'The spy test passes',
    caption:
      'Two calls, as before: green. The spy test checks the conversation between functions, and the conversation didn\u2019t change. The answer did.',
    line: 30,
    plates: plates('v3'),
    lit: 'line',
    test: 'v3',
    pieces: [
      { id: 's3', label: 'line(i) → price', kind: 'run' },
      { id: 's4', label: 'spy: 2 calls', kind: 'miss' },
    ],
    results: [
      { id: 'v2-spy', label: '✖ v2 spy test', state: 'alarm' },
      { id: 'v2-tot', label: '✔ v2 totals 70', state: 'pass' },
      { id: 'v3-spy', label: '✔ v3 spy test', state: 'false' },
    ],
    out: [...OUT1, ...OUT2],
  },
  {
    title: 'The behaviour test catches it',
    caption:
      'got 30, not 70. The test that only checked the answer failed on the bug and passed the refactor. It was right both times.',
    line: 33,
    plates: plates('v3'),
    lit: 'total',
    test: 'v3',
    pieces: [
      { id: 's4', label: 'spy: 2 calls', kind: 'miss' },
      { id: 't3', label: 'got 30, not 70', kind: 'checked' },
    ],
    results: [
      { id: 'v2-spy', label: '✖ v2 spy test', state: 'alarm' },
      { id: 'v2-tot', label: '✔ v2 totals 70', state: 'pass' },
      { id: 'v3-spy', label: '✔ v3 spy test', state: 'false' },
      { id: 'v3-tot', label: '✖ v3 totals 70', state: 'caught' },
    ],
    out: [...OUT1, ...OUT2, ...OUT3],
  },
  {
    title: 'Test through the front door',
    caption:
      'Call the public function and check what comes out, or what it saved or sent. Spy only on things outside your code: the network, the clock, a payment provider.',
    line: 33,
    plates: plates('v3'),
    pieces: [],
    results: [
      { id: 'v2-spy', label: '✖ v2 spy test', state: 'alarm' },
      { id: 'v2-tot', label: '✔ v2 totals 70', state: 'pass' },
      { id: 'v3-spy', label: '✔ v3 spy test', state: 'false' },
      { id: 'v3-tot', label: '✖ v3 totals 70', state: 'caught' },
    ],
    out: [...OUT1, ...OUT2, ...OUT3],
  },
]
