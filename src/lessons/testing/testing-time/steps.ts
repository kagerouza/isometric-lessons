import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with Node 26's built-in runner (`node scripts/check-pg-lesson.mjs src/lessons/testing/testing-time`, which uses
 * scripts/test-reporter.mjs: ✔ / ✖ lines, no timings). Output copied verbatim; identical over
 * repeated runs. The reporter prints each top-level describe when it finishes; the steps reveal its lines as the tests
 * they belong to run.
 */
export const code = `const { describe, test } = require('node:test')
const assert = require('node:assert')

// Sessions last 24 hours. Bug: DAY is in seconds,
// but Date.now() counts milliseconds.
const DAY = 24 * 60 * 60
function expired(session, now = Date.now()) {
  return now - session.created > DAY
}

describe('real clock', () => {
  test('a new session is valid', () => {
    const s = { created: Date.now() }
    assert.strictEqual(expired(s), false)
  })
})

describe('injected clock', () => {
  const H = 60 * 60 * 1000 // one hour, in ms
  const s = { created: 0 }
  test('valid after 1 hour', () => {
    assert.strictEqual(expired(s, 1 * H), false)
  })
  test('valid after 23 hours', () => {
    assert.strictEqual(expired(s, 23 * H), false)
  })
  test('expired after 25 hours', () => {
    assert.strictEqual(expired(s, 25 * H), true)
  })
})`

/** The code under test, as named on the left pad, and its bugs. */
export const codeLabel = 'expired()'
export const bugs = [{ id: 'unit', label: 'DAY in s' }]

/**
 * A piece of the test being stepped through. run: the real thing, executing now · double: a stand-in (stub, spy,
 * fake, mock) · lie: what a double says that the real thing would not · never: never checked · caught: a check that
 * ran and caught the bug · ok: a check that ran and is right to pass.
 */
export interface Piece {
  id: string
  label: string
  kind: 'run' | 'double' | 'lie' | 'never' | 'caught' | 'ok'
}

/** One test's line in the runner's report. false: green on broken code · caught: red because of the bug · ok: an earned pass. */
export interface Result {
  id: string
  label: string
  state: 'none' | 'false' | 'caught' | 'ok'
}

export interface Step extends BaseStep {
  /** Which bug the step is about, if any. */
  bug?: string
  /** The test being stepped through. */
  test?: string
  pieces: Piece[]
  results: Result[]
}

export const steps: Step[] = [
  {
    title: 'A day in the wrong unit',
    caption:
      'DAY is 86,400: a day in seconds. Date.now() counts milliseconds, so a session expires after 86.4 seconds instead of 24 hours.',
    line: 6,
    bug: 'unit',
    pieces: [],
    results: [
      {
        id: 'r1',
        label: 'real clock',
        state: 'none',
      },
      {
        id: 'r2',
        label: '1 hour',
        state: 'none',
      },
      {
        id: 'r3',
        label: '23 hours',
        state: 'none',
      },
      {
        id: 'r4',
        label: '25 hours',
        state: 'none',
      },
    ],
    out: [],
  },
  {
    title: 'Test with the real clock',
    caption:
      'The first test creates a session at Date.now() and asks straight away whether it has expired. Between the two calls, about 0 ms pass.',
    line: 13,
    test: 'real clock',
    pieces: [
      {
        id: 'c-made',
        label: 'created: now',
        kind: 'run',
      },
      {
        id: 'c-age',
        label: 'age ≈ 0 ms',
        kind: 'run',
      },
    ],
    results: [
      {
        id: 'r1',
        label: 'real clock',
        state: 'none',
      },
      {
        id: 'r2',
        label: '1 hour',
        state: 'none',
      },
      {
        id: 'r3',
        label: '23 hours',
        state: 'none',
      },
      {
        id: 'r4',
        label: '25 hours',
        state: 'none',
      },
    ],
    out: [],
  },
  {
    title: 'Valid, because no time passed',
    caption:
      'A 0 ms old session is valid under either unit, so the test passes. The bug appears after 86 seconds, and this test never reaches that moment.',
    line: 14,
    bug: 'unit',
    test: 'real clock',
    pieces: [
      {
        id: 'c-made',
        label: 'created: now',
        kind: 'run',
      },
      {
        id: 'c-age',
        label: 'age ≈ 0 ms',
        kind: 'run',
      },
      {
        id: 'c-86',
        label: 'after 86 s?',
        kind: 'never',
      },
    ],
    results: [
      {
        id: 'r1',
        label: '✔ real clock',
        state: 'false',
      },
      {
        id: 'r2',
        label: '1 hour',
        state: 'none',
      },
      {
        id: 'r3',
        label: '23 hours',
        state: 'none',
      },
      {
        id: 'r4',
        label: '25 hours',
        state: 'none',
      },
    ],
    out: ['✔ real clock', '  ✔ a new session is valid'],
  },
  {
    title: 'Pass the clock in',
    caption:
      'expired() takes now as a parameter that defaults to Date.now(). Production calls it with one argument; tests pass any time they like, with no waiting.',
    line: 7,
    test: '1 hour',
    pieces: [
      {
        id: 'i-made',
        label: 'created: 0',
        kind: 'double',
      },
      {
        id: 'i-now',
        label: 'now: 1 hour',
        kind: 'double',
      },
    ],
    results: [
      {
        id: 'r1',
        label: '✔ real clock',
        state: 'false',
      },
      {
        id: 'r2',
        label: '1 hour',
        state: 'none',
      },
      {
        id: 'r3',
        label: '23 hours',
        state: 'none',
      },
      {
        id: 'r4',
        label: '25 hours',
        state: 'none',
      },
    ],
    out: ['✔ real clock', '  ✔ a new session is valid'],
  },
  {
    title: 'Expired after an hour',
    caption:
      'One hour is 3,600,000 ms, far more than 86,400. expired() returns true and the test fails: the bug, found without waiting a second.',
    line: 22,
    bug: 'unit',
    test: '1 hour',
    pieces: [
      {
        id: 'i-made',
        label: 'created: 0',
        kind: 'double',
      },
      {
        id: 'i-now',
        label: 'now: 1 hour',
        kind: 'double',
      },
      {
        id: 'i-got',
        label: 'expired: true',
        kind: 'caught',
      },
    ],
    results: [
      {
        id: 'r1',
        label: '✔ real clock',
        state: 'false',
      },
      {
        id: 'r2',
        label: '✖ 1 hour',
        state: 'caught',
      },
      {
        id: 'r3',
        label: '23 hours',
        state: 'none',
      },
      {
        id: 'r4',
        label: '25 hours',
        state: 'none',
      },
    ],
    out: ['✔ real clock', '  ✔ a new session is valid'],
  },
  {
    title: 'Just inside the boundary',
    caption:
      'At 23 hours the session should still be valid. It isn’t. Testing just inside a limit is what catches a limit set too low.',
    line: 25,
    bug: 'unit',
    test: '23 hours',
    pieces: [
      {
        id: 'j-made',
        label: 'created: 0',
        kind: 'double',
      },
      {
        id: 'j-now',
        label: 'now: 23 hours',
        kind: 'double',
      },
      {
        id: 'j-got',
        label: 'expired: true',
        kind: 'caught',
      },
    ],
    results: [
      {
        id: 'r1',
        label: '✔ real clock',
        state: 'false',
      },
      {
        id: 'r2',
        label: '✖ 1 hour',
        state: 'caught',
      },
      {
        id: 'r3',
        label: '✖ 23 hours',
        state: 'caught',
      },
      {
        id: 'r4',
        label: '25 hours',
        state: 'none',
      },
    ],
    out: ['✔ real clock', '  ✔ a new session is valid'],
  },
  {
    title: 'Just outside it',
    caption:
      'At 25 hours expired() is true, as it should be. This pass is earned, but alone it would hide the bug: test both sides of every boundary.',
    line: 28,
    test: '25 hours',
    pieces: [
      {
        id: 'k-made',
        label: 'created: 0',
        kind: 'double',
      },
      {
        id: 'k-now',
        label: 'now: 25 hours',
        kind: 'double',
      },
      {
        id: 'k-got',
        label: 'expired: true',
        kind: 'ok',
      },
    ],
    results: [
      {
        id: 'r1',
        label: '✔ real clock',
        state: 'false',
      },
      {
        id: 'r2',
        label: '✖ 1 hour',
        state: 'caught',
      },
      {
        id: 'r3',
        label: '✖ 23 hours',
        state: 'caught',
      },
      {
        id: 'r4',
        label: '✔ 25 hours',
        state: 'ok',
      },
    ],
    out: [
      '✔ real clock',
      '  ✔ a new session is valid',
      '✖ injected clock',
      '  ✖ valid after 1 hour → expected false, got true',
      '  ✖ valid after 23 hours → expected false, got true',
      '  ✔ expired after 25 hours',
      'pass 2 · fail 2',
    ],
  },
  {
    title: 'Time is an input',
    caption:
      'Treat the current time like any other argument: inject it, and test just before and after each limit. Fake timers do the same for setTimeout and Date.',
    line: 19,
    pieces: [],
    results: [
      {
        id: 'r1',
        label: '✔ real clock',
        state: 'false',
      },
      {
        id: 'r2',
        label: '✖ 1 hour',
        state: 'caught',
      },
      {
        id: 'r3',
        label: '✖ 23 hours',
        state: 'caught',
      },
      {
        id: 'r4',
        label: '✔ 25 hours',
        state: 'ok',
      },
    ],
    out: [
      '✔ real clock',
      '  ✔ a new session is valid',
      '✖ injected clock',
      '  ✖ valid after 1 hour → expected false, got true',
      '  ✖ valid after 23 hours → expected false, got true',
      '  ✔ expired after 25 hours',
      'pass 2 · fail 2',
    ],
  },
]
