import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with Node 20's built-in runner (`node scripts/check-pg-lesson.mjs src/lessons/testing/property-based`,
 * which uses scripts/test-reporter.mjs: ✔ / ✖ lines, no timings). Output copied verbatim; identical over repeated runs.
 */
export const code = `const { test } = require('node:test')
const assert = require('node:assert')

// Split a bill in cents between n people.
// Bug: the leftover cents vanish.
const split = (cents, n) =>
  Array(n).fill(Math.floor(cents / n))
const sum = (a) => a.reduce((s, x) => s + x, 0)

test('100 among 4', () => {
  const got = split(100, 4)
  assert.deepStrictEqual(got, [25, 25, 25, 25])
})
test('90 among 3', () => {
  assert.deepStrictEqual(split(90, 3), [30, 30, 30])
})

// A tiny property tester; fast-check does this
// for real. Seeded, so every run is the same.
let seed = 42
const rand = (max) => {
  seed = (seed * 48271) % 2147483647
  return seed % max
}
const holds = ([c, n]) => sum(split(c, n)) === c
const ok = ([c, n]) => c >= 0 && n >= 1
const shrink = ([c, n]) => {
  const next = [[c >> 1, n], [c - 1, n], [c, n - 1]]
    .find((x) => ok(x) && !holds(x))
  return next ? shrink(next) : [c, n]
}

test('every cent is kept', () => {
  for (let run = 1; run <= 100; run++) {
    const input = [rand(1000), 1 + rand(10)]
    if (holds(input)) continue
    const small = shrink(input)
    assert.fail(\`split(\${input}) failed on run \` +
      \`\${run}; smallest: split(\${small})\`)
  }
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

/** The runner's full output, verbatim. */
const OUT = [
  '✔ 100 among 4',
  '✔ 90 among 3',
  '✖ every cent is kept → split(382,8) failed on run 1; smallest: split(1,2)',
  'pass 2 · fail 1',
]

const plates: Plate[] = [
  { id: 'fill', label: 'floor(c/n) ×n', state: 'bug' },
  { id: 'left', label: 'leftover: lost', state: 'bug' },
]
const EX1: Result = { id: 'ex1', label: '✔ 100 among 4', state: 'false' }
const EX2: Result = { id: 'ex2', label: '✔ 90 among 3', state: 'false' }
const PROP: Result = { id: 'prop', label: '✖ cents kept', state: 'caught' }
const RULE: Piece = { id: 'rule', label: 'sum(parts) = c', kind: 'wait' }

export const steps: Step[] = [
  {
    title: 'Split a bill',
    caption:
      'split() divides a bill in cents between n people, rounding each share down. Whatever doesn\u2019t divide evenly disappears: 10 cents among 3 gives 3 + 3 + 3.',
    line: 7,
    plates,
    lit: 'fill',
    pieces: [],
    results: [],
    out: [],
  },
  {
    title: 'Examples that divide evenly',
    caption:
      'The two example tests pick 100 among 4 and 90 among 3. Both divide exactly, so there is no leftover to lose, and both pass.',
    line: 15,
    plates,
    lit: 'fill',
    test: 'examples',
    pieces: [
      { id: 'x1', label: '100/4 → 25 ×4', kind: 'checked' },
      { id: 'x2', label: '90/3 → 30 ×3', kind: 'checked' },
    ],
    results: [EX1, EX2],
    out: OUT.slice(0, 2),
  },
  {
    title: 'Write the rule, not an example',
    caption:
      'A property is a statement that must hold for every input. Here: the shares add up to the bill. You don\u2019t pick the inputs; a generator does.',
    line: 25,
    plates,
    test: 'every cent is kept',
    pieces: [RULE],
    results: [EX1, EX2],
    out: OUT.slice(0, 2),
  },
  {
    title: 'Random, but repeatable',
    caption:
      'The generator makes a bill and a number of people. It is seeded, so every run makes the same inputs and a failure can be replayed. The very first one is 382 cents among 8.',
    line: 35,
    plates,
    test: 'every cent is kept',
    pieces: [RULE, { id: 'in', label: 'split(382, 8)', kind: 'run' }],
    results: [EX1, EX2],
    out: OUT.slice(0, 2),
  },
  {
    title: 'The rule breaks',
    caption:
      '382 / 8 rounds down to 47, and 8 × 47 is 376. Six cents are gone. The property found the bug on its first try; the examples were never going to.',
    line: 36,
    plates,
    lit: 'left',
    test: 'every cent is kept',
    pieces: [
      { id: 'rule', label: 'sum 376 ≠ 382', kind: 'checked' },
      { id: 'in', label: 'split(382, 8)', kind: 'run' },
    ],
    results: [EX1, EX2],
    out: OUT.slice(0, 2),
  },
  {
    title: 'Shrink the bill',
    caption:
      '382 among 8 is a real failure but a noisy one. Shrinking tries smaller inputs and keeps any that still fail: halve the cents, 191, 95, 47 … down to 1 cent among 8.',
    line: 28,
    plates,
    test: 'shrink',
    pieces: [
      { id: 'in', label: 'split(382, 8)', kind: 'wait' },
      { id: 's1', label: 'split(1, 8) ✖', kind: 'run' },
    ],
    results: [EX1, EX2],
    out: OUT.slice(0, 2),
  },
  {
    title: 'Then the people',
    caption:
      'Fewer people: 1 among 7, 6 … 2 still fails. 1 among 1 would pass, and 0 cents would pass, so the shrinker stops at the smallest failing case: 1 cent between 2 people.',
    line: 30,
    plates,
    test: 'shrink',
    pieces: [
      { id: 'in', label: 'split(382, 8)', kind: 'wait' },
      { id: 's1', label: 'split(1, 2) ✖', kind: 'checked' },
    ],
    results: [EX1, EX2],
    out: OUT.slice(0, 2),
  },
  {
    title: 'A failure you can read',
    caption:
      'The report gives the input that failed and the smallest one. split(1, 2) returns [0, 0]: you can see the bug without a debugger. fast-check does all of this for real.',
    line: 38,
    plates,
    lit: 'left',
    pieces: [{ id: 's1', label: 'split(1,2): 0,0', kind: 'checked' }],
    results: [EX1, EX2, PROP],
    out: OUT,
  },
]
