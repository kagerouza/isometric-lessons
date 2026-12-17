import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with Node 26's built-in runner (`node scripts/check-pg-lesson.mjs src/lessons/testing/coverage-vs-confidence`,
 * which uses scripts/test-reporter.mjs: ✔ / ✖ lines, no timings). Output copied verbatim; identical over repeated runs.
 */
export const code = `const { describe, test } = require('node:test')
const assert = require('node:assert')

// Free shipping from 50. Bug: > should be >=.
const hits = new Set() // a tiny coverage counter
function shipping(total) {
  if (total > 50) {
    hits.add('free')
    return 0
  }
  hits.add('paid')
  return 5
}
const fee = (total, want) => () =>
  assert.strictEqual(shipping(total), want)

describe('weak suite', () => {
  test('100 ships free', fee(100, 0))
  test('10 pays 5', fee(10, 5))
  test('every branch ran', () => {
    assert.strictEqual(hits.size, 2)
  })
})

// Mutants: one small edit each. A good suite
// fails on every one of them.
const mutants = {
  '> to >=': (t) => (t >= 50 ? 0 : 5),
  'always 5': () => 5,
  '> to <': (t) => (t < 50 ? 0 : 5),
}
describe('mutants vs the weak suite', () => {
  for (const [name, m] of Object.entries(mutants))
    test(\`kills \${name}\`, () => {
      const killed = m(100) !== 0 || m(10) !== 5
      assert.ok(killed, 'survived: no test failed')
    })
})

describe('boundary suite', () => {
  test('50 ships free', fee(50, 0))
  test('49 pays 5', fee(49, 5))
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

const plates = (s: Plate['state'] = 'bug'): Plate[] => [
  { id: 'free', label: 'total > 50: 0', state: s },
  { id: 'paid', label: 'else: 5', state: 'ok' },
]
const R1: Result = { id: 'r1', label: '✔ 100 → free', state: 'pass' }
const R2: Result = { id: 'r2', label: '✔ 10 pays 5', state: 'pass' }
const R3: Result = { id: 'r3', label: '✔ 2/2 branches', state: 'false' }
const R4: Result = { id: 'r4', label: '✖ >= survived', state: 'caught' }
const R5: Result = { id: 'r5', label: '✖ 50 → free', state: 'caught' }

const WEAK = ['✔ weak suite', '  ✔ 100 ships free', '  ✔ 10 pays 5', '  ✔ every branch ran']
const MUT = [
  '✖ mutants vs the weak suite',
  '  ✖ kills > to >= → survived: no test failed',
  '  ✔ kills always 5',
  '  ✔ kills > to <',
]
const B1 = ['✖ boundary suite', '  ✖ 50 ships free → expected 0, got 5']
const END = ['  ✔ 49 pays 5', 'pass 6 · fail 2']

export const steps: Step[] = [
  {
    title: 'A boundary with a bug',
    caption:
      'Orders of 50 or more ship free. The code says total > 50, so an order of exactly 50 pays 5. A tiny counter records which branch each call takes.',
    line: 7,
    plates: plates(),
    lit: 'free',
    pieces: [],
    results: [],
    out: [],
  },
  {
    title: 'Two tests, both branches',
    caption:
      'The weak suite checks 100 (free) and 10 (pays 5). Both answers are right, and between them the two calls take both branches.',
    line: 19,
    plates: plates(),
    lit: 'paid',
    test: 'weak suite',
    pieces: [
      { id: 'w1', label: 'shipping(100)→0', kind: 'checked' },
      { id: 'w2', label: 'shipping(10)→5', kind: 'checked' },
    ],
    results: [R1, R2],
    out: [],
  },
  {
    title: 'Coverage: 100%',
    caption:
      'Every branch ran, so a coverage tool reports 100%. That number counts what executed, not what was checked. Nothing here ever asked about 50.',
    line: 21,
    plates: plates(),
    test: 'weak suite',
    pieces: [
      { id: 'w1', label: 'shipping(100)→0', kind: 'checked' },
      { id: 'w2', label: 'shipping(10)→5', kind: 'checked' },
      { id: 'w3', label: 'hits: 2 of 2', kind: 'miss' },
    ],
    results: [R1, R2, R3],
    out: WEAK,
  },
  {
    title: 'Make a mutant',
    caption:
      'Mutation testing asks the opposite question: if the code were slightly wrong, would a test notice? The first mutant changes > to >=, one character.',
    line: 28,
    plates: plates(),
    lit: 'free',
    test: 'mutant >=',
    pieces: [{ id: 'm1', label: 't >= 50 ? 0 : 5', kind: 'run' }],
    results: [R1, R2, R3],
    out: WEAK,
  },
  {
    title: 'It survives',
    caption:
      'Run the weak suite against it: 100 still gives 0 and 10 still gives 5. No test fails, so the suite cannot tell > from >=. Whichever one the code has is untested.',
    line: 36,
    plates: plates(),
    lit: 'free',
    test: 'mutant >=',
    pieces: [
      { id: 'm1', label: 't >= 50 ? 0 : 5', kind: 'run' },
      { id: 'm2', label: 'm(100)→0 ✔', kind: 'wait' },
      { id: 'm3', label: 'm(10)→5 ✔', kind: 'wait' },
      { id: 'm4', label: 'nothing fails', kind: 'miss' },
    ],
    results: [R1, R2, R3, R4],
    out: WEAK,
  },
  {
    title: 'The others die',
    caption:
      'A mutant that always returns 5, or flips > to <, gives a wrong answer for 100, so a test fails: those mutants are killed. Only the boundary is unguarded.',
    line: 35,
    plates: plates(),
    test: 'mutants',
    pieces: [
      { id: 'k1', label: 'always 5: dies', kind: 'checked' },
      { id: 'k2', label: '< : dies', kind: 'checked' },
    ],
    results: [R1, R2, R3, R4],
    out: [...WEAK, ...MUT],
  },
  {
    title: 'Test the boundary',
    caption:
      'The surviving mutant says where to look. The boundary suite checks exactly 50, and the real code answers 5. The bug that 100% coverage walked past is caught.',
    line: 41,
    plates: plates(),
    lit: 'free',
    test: 'boundary suite',
    pieces: [
      { id: 'b1', label: 'shipping(50)', kind: 'run' },
      { id: 'b2', label: 'got 5, not 0', kind: 'checked' },
    ],
    results: [R1, R2, R3, R4, R5],
    out: [...WEAK, ...MUT, ...B1],
  },
  {
    title: 'And just below it',
    caption:
      '49 pays 5, as it should. A boundary needs both sides: the value where the rule starts and the one just before it.',
    line: 42,
    plates: plates(),
    lit: 'paid',
    test: 'boundary suite',
    pieces: [
      { id: 'b1', label: 'shipping(50)', kind: 'run' },
      { id: 'b2', label: 'got 5, not 0', kind: 'checked' },
      { id: 'b3', label: 'shipping(49)→5', kind: 'checked' },
    ],
    results: [R1, R2, R3, R4, R5],
    out: [...WEAK, ...MUT, ...B1, ...END],
  },
  {
    title: 'Coverage finds gaps, not proof',
    caption:
      'Low coverage tells you something is untested. High coverage tells you nothing about the checks. A mutant that survives points at the exact line your tests don\u2019t pin down.',
    line: 7,
    plates: plates(),
    lit: 'free',
    pieces: [],
    results: [R1, R2, R3, R4, R5],
    out: [...WEAK, ...MUT, ...B1, ...END],
  },
]
