import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with Node 26's built-in runner (`node scripts/check-pg-lesson.mjs src/lessons/testing/failure-paths`, which uses
 * scripts/test-reporter.mjs: ✔ / ✖ lines, no timings). Output copied verbatim; identical over repeated runs. The
 * reporter prints each top-level describe when it finishes; the steps reveal the lines as their tests run.
 */
export const code = `const { describe, test } = require('node:test')
const { deepStrictEqual, throws } =
  require('node:assert')

// Two bugs, both on failure paths: an unknown
// account still debits ana, and -50 is accepted.
function bank() {
  const acc = { ana: 100, ben: 0 }
  function transfer(from, to, amount) {
    acc[from] -= amount
    if (!(to in acc)) {
      throw new Error(\`no account: \${to}\`)
    }
    acc[to] += amount
  }
  return { acc, transfer }
}

describe('happy path only', () => {
  test('moves 30 from ana to ben', () => {
    const { acc, transfer } = bank()
    transfer('ana', 'ben', 30)
    deepStrictEqual(acc, { ana: 70, ben: 30 })
  })
  test('throws for an unknown account', () => {
    const { transfer } = bank()
    throws(() => transfer('ana', 'zed', 10))
  })
})

describe('failure paths', () => {
  test('a failed transfer moves nothing', () => {
    const { acc, transfer } = bank()
    throws(() => transfer('ana', 'zed', 10), {
      message: 'no account: zed',
    })
    deepStrictEqual(acc, { ana: 100, ben: 0 })
  })
  test('a negative amount is refused', () => {
    const { transfer } = bank()
    throws(() => transfer('ana', 'ben', -50), {
      message: /amount/,
    })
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

const P: [string, string, string] = ['accounts', 'test', 'runner']
const acc = (ana: number, ben: number, bad = false): Plate[] => [
  { id: 'ana', label: `ana: ${ana}`, tone: bad ? 'bad' : 'wait', ring: bad },
  { id: 'ben', label: `ben: ${ben}`, tone: ben < 0 ? 'bad' : 'wait' },
]
const HAPPY = ['✔ happy path only', '  ✔ moves 30 from ana to ben', '  ✔ throws for an unknown account']
const F1 = ['✖ failure paths', '  ✖ a failed transfer moves nothing → expected { ana: 100, ben: 0 }, got { ana: 90, ben: 0 }']
const F2 = '  ✖ a negative amount is refused → Missing expected exception.'
const R_HAPPY: Plate = { id: 'r1', label: '✔ moves 30', tone: 'ok' }

export const steps: Step[] = [
  {
    title: 'A fresh bank per test',
    caption:
      'bank() builds two accounts and a transfer function. Each test calls it, so no test can see another test’s money. transfer() has two bugs, both on paths where something goes wrong.',
    line: 8,
    pads: P,
    code: acc(100, 0),
    test: [],
    results: [],
    out: [],
  },
  {
    title: 'The happy path works',
    caption: 'Moving 30 from ana to ben leaves 70 and 30. The test checks both balances and passes, correctly.',
    line: 22,
    pads: P,
    code: acc(70, 30),
    test: [
      { id: 't-call', label: 'transfer 30', tone: 'run' },
      { id: 't-eq', label: '70 and 30', tone: 'ok' },
    ],
    results: [R_HAPPY],
    out: [],
  },
  {
    title: 'It threw. Test passes',
    caption:
      'Sending 10 to zed, who doesn’t exist, throws, and throws() with no second argument accepts any error at all. The test ends there. Nobody looks at ana.',
    line: 27,
    pads: P,
    code: acc(90, 0, true),
    test: [
      { id: 't-call', label: 'transfer to zed', tone: 'run' },
      { id: 't-thr', label: 'any error: ok', tone: 'bad', ring: true },
    ],
    results: [R_HAPPY, { id: 'r2', label: '✔ throws', tone: 'bad' }],
    out: [],
  },
  {
    title: 'The money left before the check',
    caption:
      'transfer() takes the money from ana first and only then finds that zed doesn’t exist. The throw stops it, but the debit has already happened: ana is down to 90.',
    line: 10,
    pads: P,
    code: acc(90, 0, true),
    test: [{ id: 't-debit', label: 'debit, throw', tone: 'bad' }],
    results: [R_HAPPY, { id: 'r2', label: '✔ throws', tone: 'bad' }],
    out: [],
  },
  {
    title: 'Green, and never asked',
    caption:
      'Both tests pass. Neither one checks what a failure leaves behind, and no test sends a negative amount. The happy path is where bugs are least likely to be.',
    line: 29,
    pads: P,
    code: acc(90, 0, true),
    test: [{ id: 't-neg', label: 'amount -50?', tone: 'idle' }],
    results: [R_HAPPY, { id: 'r2', label: '✔ throws', tone: 'bad' }],
    out: HAPPY,
  },
  {
    title: 'Check which error',
    caption:
      'The failure-path test passes a validation object to throws(): the message must be exactly “no account: zed”. It is, so this part passes. Now the test goes on.',
    line: 34,
    pads: P,
    code: acc(90, 0, true),
    test: [
      { id: 't-call', label: 'transfer to zed', tone: 'run' },
      { id: 't-msg', label: 'message: zed', tone: 'ok' },
    ],
    results: [R_HAPPY, { id: 'r2', label: '✔ throws', tone: 'bad' }],
    out: HAPPY,
  },
  {
    title: 'Check what it left behind',
    caption:
      'After the error, both balances should be untouched. ana has 90, not 100: expected { ana: 100, ben: 0 }, got { ana: 90, ben: 0 }. The first bug is caught.',
    line: 37,
    pads: P,
    code: acc(90, 0, true),
    test: [
      { id: 't-msg', label: 'message: zed', tone: 'ok' },
      { id: 't-left', label: 'expected 100', tone: 'ok' },
    ],
    results: [R_HAPPY, { id: 'r3', label: '✖ moves nothing', tone: 'ok' }],
    out: [...HAPPY, ...F1],
  },
  {
    title: 'Try the input nobody tried',
    caption:
      'Sending −50 should be refused. transfer() accepts it: ana goes up by 50 and ben goes negative. throws() sees no exception at all and fails.',
    line: 41,
    pads: P,
    code: acc(150, -50, true),
    test: [
      { id: 't-neg', label: 'transfer -50', tone: 'run' },
      { id: 't-none', label: 'no exception', tone: 'ok' },
    ],
    results: [
      R_HAPPY,
      { id: 'r3', label: '✖ moves nothing', tone: 'ok' },
      { id: 'r4', label: '✖ negative', tone: 'ok' },
    ],
    out: [...HAPPY, ...F1, F2],
  },
  {
    title: 'Check everything before you change anything',
    caption:
      'The fix for both: validate the amount and both accounts first, then move the money. And for every error a function can throw, test which error it is and what state it leaves.',
    line: 10,
    pads: P,
    code: acc(100, 0),
    test: [
      { id: 't-v1', label: 'amount > 0', tone: 'ok' },
      { id: 't-v2', label: 'both accounts', tone: 'ok' },
      { id: 't-v3', label: 'then move', tone: 'run' },
    ],
    results: [
      R_HAPPY,
      { id: 'r3', label: '✖ moves nothing', tone: 'ok' },
      { id: 'r4', label: '✖ negative', tone: 'ok' },
    ],
    out: [...HAPPY, ...F1, F2, 'pass 2 · fail 2'],
  },
]
