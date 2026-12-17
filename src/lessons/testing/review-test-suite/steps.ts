import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with Node 26's built-in runner (`node scripts/check-pg-lesson.mjs src/lessons/testing/review-test-suite`, which uses
 * scripts/test-reporter.mjs: ✔ / ✖ lines, no timings). Output copied verbatim; identical over repeated runs. The
 * reporter prints each top-level describe when it finishes; the steps reveal the lines as their tests run.
 */
export const code = `const { describe, test } = require('node:test')
const assert = require('node:assert')
// An AI wrote buy() and the first suite.
const sum = (items) =>
  items.reduce((s, i) => s + i.cost, 0)
async function buy(items, pay) {
  const total = sum(items)
  await pay(total)
  return { paid: true, total: total.toFixed(2) }
}
const cart = [{ cost: 5, qty: 2 }]
const yes = async () => ({ ok: true })
const no = async () => ({ ok: false })

describe('as submitted', () => {
  test('charges the cart', () => {
    buy(cart, yes)
      .then((r) => assert.strictEqual(r.total, 10))
  })
  test('total matches the sum', async () => {
    const r = await buy(cart, yes)
    const want = sum(cart).toFixed(2)
    assert.strictEqual(r.total, want)
  })
  test('marks the order paid', async () => {
    assert.ok((await buy(cart, yes)).paid)
  })
  test('total is a number', async () => {
    assert.equal((await buy(cart, yes)).total, 5)
  })
})

describe('reviewed', () => {
  test('charges qty × cost', async () => {
    const r = await buy(cart, yes)
    assert.strictEqual(r.total, 10)
  })
  test('a declined card is not paid', async () => {
    const r = await buy(cart, no)
    assert.strictEqual(r.paid, false)
  })
  test('an empty cart is refused', async () => {
    await assert.rejects(buy([], yes), /empty/)
  })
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

const P: [string, string, string] = ['buy()', 'test', 'runner']
type T = Plate['tone']
const code3 = (sum: T, paid: T, total: T, ring?: 'sum' | 'paid' | 'total'): Plate[] => [
  { id: 'c-sum', label: 'sum: no qty', tone: sum, ring: ring === 'sum' },
  { id: 'c-paid', label: 'paid: true', tone: paid, ring: ring === 'paid' },
  { id: 'c-total', label: "total: '5.00'", tone: total, ring: ring === 'total' },
]
const S1: Plate = { id: 's1', label: '✔ charges cart', tone: 'bad' }
const S2: Plate = { id: 's2', label: '✔ matches sum', tone: 'bad' }
const S3: Plate = { id: 's3', label: '✔ marks paid', tone: 'bad' }
const S4: Plate = { id: 's4', label: '✔ is a number', tone: 'bad' }
const SG: Plate = { id: 'sg', label: '✔ as submitted', tone: 'bad' }
const AS = [
  '✔ as submitted',
  '  ✔ charges the cart',
  '  ✔ total matches the sum',
  '  ✔ marks the order paid',
  '  ✔ total is a number',
]
const RV = [
  '✖ reviewed',
  "  ✖ charges qty × cost → expected 10, got '5.00'",
  '  ✖ a declined card is not paid → expected false, got true',
  '  ✖ an empty cart is refused → Missing expected rejection.',
]
const END = [
  'ℹ Error: Test "charges the cart" generated asynchronous activity after the test ended.',
  'pass 4 · fail 3',
]

export const steps: Step[] = [
  {
    title: 'A green PR to review',
    caption:
      'An AI wrote buy() and four tests, and all four pass. buy() has three bugs: it ignores qty, marks every order paid, and returns the total as a string. Read the tests as evidence.',
    line: 3,
    pads: P,
    code: code3('wait', 'wait', 'wait'),
    test: [],
    results: [],
    out: [],
  },
  {
    title: 'Hole 1: nothing waits for the check',
    caption:
      'buy() returns a promise that nobody awaits, so the test ends and passes before .then runs. The assertion would fail, after the test is over. The only trace is an error line at the end of the run, not a ✖.',
    line: 17,
    pads: P,
    code: code3('wait', 'wait', 'wait'),
    test: [
      { id: 't-call', label: 'buy() no await', tone: 'bad', ring: true },
      { id: 't-then', label: 'then: total 10', tone: 'idle' },
    ],
    results: [S1],
    out: AS.slice(0, 2),
  },
  {
    title: 'Hole 2: the code checks itself',
    caption:
      'The expected value comes from sum(), the same function buy() uses. Whatever sum() gets wrong, the test expects it too: 5.00 equals 5.00. Expected values must come from the requirement: 2 × 5 is 10.',
    line: 22,
    pads: P,
    code: code3('bad', 'wait', 'wait', 'sum'),
    test: [
      { id: 't-want', label: 'want = sum()', tone: 'bad', ring: true },
      { id: 't-eq', label: "'5.00' = '5.00'", tone: 'bad' },
    ],
    results: [S1, S2],
    out: AS.slice(0, 3),
  },
  {
    title: 'Hole 3: a payment that never fails',
    caption:
      'The fake payment always answers ok, so “marks the order paid” can only pass. buy() ignores the answer and sets paid: true; this double will never show it.',
    line: 26,
    pads: P,
    code: code3('bad', 'bad', 'wait', 'paid'),
    test: [
      { id: 't-yes', label: 'pay: always ok', tone: 'bad', ring: true },
      { id: 't-ok', label: 'paid truthy', tone: 'bad' },
    ],
    results: [S1, S2, S3],
    out: AS.slice(0, 4),
  },
  {
    title: 'Hole 4: loose equality',
    caption:
      "assert.equal compares with ==, and '5.00' == 5 is true. The test is called “total is a number” and passes with a string, which also hides the wrong amount.",
    line: 29,
    pads: P,
    code: code3('bad', 'bad', 'bad', 'total'),
    test: [{ id: 't-loose', label: "'5.00' == 5", tone: 'bad', ring: true }],
    results: [S1, S2, S3, S4],
    out: AS,
  },
  {
    title: 'Hole 5: only the happy path',
    caption:
      'Every test buys the same cart with a card that works. No declined card, no empty cart. The suite is green and has not asked about anything that can go wrong.',
    line: 31,
    pads: P,
    code: code3('bad', 'bad', 'bad'),
    test: [
      { id: 't-no', label: 'declined card?', tone: 'idle' },
      { id: 't-empty', label: 'empty cart?', tone: 'idle' },
    ],
    results: [S1, S2, S3, S4],
    out: AS,
  },
  {
    title: 'Await, and expect a number you worked out',
    caption:
      "The reviewed test awaits buy() and expects 10, worked out by hand from 2 × 5. It fails: expected 10, got '5.00'. The qty bug and the string bug, both in one line.",
    line: 36,
    pads: P,
    code: code3('bad', 'bad', 'bad', 'sum'),
    test: [
      { id: 't-call', label: 'await buy()', tone: 'run' },
      { id: 't-ten', label: 'strict: 10', tone: 'ok' },
    ],
    results: [SG, { id: 'v1', label: '✖ qty × cost', tone: 'ok' }],
    out: [...AS, ...RV.slice(0, 2)],
  },
  {
    title: 'A double that can say no',
    caption:
      'With a fake payment that declines, the order should not be paid. It is: expected false, got true. A double has to be able to give the answers the real thing gives.',
    line: 40,
    pads: P,
    code: code3('bad', 'bad', 'bad', 'paid'),
    test: [
      { id: 't-no', label: 'pay: declined', tone: 'wait' },
      { id: 't-false', label: 'paid: false', tone: 'ok' },
    ],
    results: [
      SG,
      { id: 'v1', label: '✖ qty × cost', tone: 'ok' },
      { id: 'v2', label: '✖ declined', tone: 'ok' },
    ],
    out: [...AS, ...RV.slice(0, 3)],
  },
  {
    title: 'Ask what should go wrong',
    caption:
      'An empty cart should be refused. buy() charges 0 and returns: Missing expected rejection. Three failures, all from the same code that was green a moment ago.',
    line: 43,
    pads: P,
    code: code3('bad', 'bad', 'bad'),
    test: [{ id: 't-empty', label: 'rejects empty', tone: 'ok' }],
    results: [
      SG,
      { id: 'v1', label: '✖ qty × cost', tone: 'ok' },
      { id: 'v2', label: '✖ declined', tone: 'ok' },
      { id: 'v3', label: '✖ empty cart', tone: 'ok' },
    ],
    out: [...AS, ...RV],
  },
  {
    title: 'The error line was the only clue',
    caption:
      'The run ends with Node’s error about the un-awaited test. The test itself stays ✔; node --test marks the file, not the test, as failed and exits 1. Read that line, not just the pass count.',
    line: 17,
    pads: P,
    code: code3('bad', 'bad', 'bad'),
    test: [{ id: 't-call', label: 'buy() no await', tone: 'bad', ring: true }],
    results: [
      SG,
      { id: 'v1', label: '✖ qty × cost', tone: 'ok' },
      { id: 'v2', label: '✖ declined', tone: 'ok' },
      { id: 'v3', label: '✖ empty cart', tone: 'ok' },
    ],
    out: [...AS, ...RV, ...END],
  },
]
