import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with Node 26.15 (`node scripts/check-pg-lesson.mjs src/lessons/conc/circuit-breakers`). Output copied verbatim;
 * identical over repeated runs. Everything is simulated: `now` is a fake clock in seconds that the loop advances by 10,
 * and charge() is a fake payment API that throws until t = 60. A real failing call would also wait for its timeout.
 */
export const code = `let now = 0 // a fake clock, in seconds
let reached = 0
// The payment API is down until t = 60.
async function charge() {
  reached++
  if (now < 60) throw new Error('timeout')
  return 'ok'
}

function breaker(fn, limit = 3, cooldown = 30) {
  let state = 'closed', fails = 0, openedAt = 0
  return async () => {
    if (state === 'open') {
      if (now - openedAt < cooldown) return 'fast'
      state = 'half-open'
    }
    try {
      await fn()
      state = 'closed'
      fails = 0
      return 'ok'
    } catch {
      fails++
      if (state === 'half-open' || fails >= limit) {
        state = 'open'
        openedAt = now
      }
      return 'fail'
    }
  }
}

const plain = () => charge().catch(() => 'fail')

async function run(name, call) {
  reached = 0
  const out = []
  for (now = 0; now <= 90; now += 10)
    out.push(await call())
  console.log(name, out.join(' '))
  console.log('  reached the API:', reached)
}
run('no breaker:', plain)
  .then(() => run('breaker:', breaker(charge)))`

export type Outcome = 'ok' | 'fail' | 'fast'
export type BreakerState = 'closed' | 'open' | 'half-open'

export interface Step extends BaseStep {
  /** Outcomes of the calls without a breaker so far, one per 10 s from t = 0. */
  plain: Outcome[]
  /** Outcomes of the calls through the breaker so far. */
  guarded: Outcome[]
  /** The breaker's state after this step. */
  state: BreakerState
  /** Which run the step is about. */
  focus?: 'plain' | 'guarded'
  /** How many calls of each run reached the API so far (shown once the run has started). */
  reached: { plain?: number; guarded?: number }
  /** The breaker just tripped open: the failure point gets a ring. */
  tripped?: boolean
}

const F: Outcome = 'fail'
const PLAIN: Outcome[] = [F, F, F, F, F, F, 'ok', 'ok', 'ok', 'ok']
const OUT1 = ['no breaker: fail fail fail fail fail fail ok ok ok ok', '  reached the API: 10']

export const steps: Step[] = [
  {
    title: 'A dependency that is down',
    caption:
      'charge() stands in for a payment API that fails until t = 60. now is a fake clock in seconds, so the sample can walk through 90 seconds of calls instantly.',
    line: 6,
    plain: [],
    guarded: [],
    state: 'closed',
    reached: {},
    out: [],
  },
  {
    title: 'Without a breaker, every call waits',
    caption:
      'One call every 10 seconds, t = 0 to 90. Six fail and four succeed, and all ten reach the API. In production each failure is a full timeout that a user sits through.',
    line: 41,
    plain: PLAIN,
    guarded: [],
    state: 'closed',
    focus: 'plain',
    reached: { plain: 10 },
    out: OUT1,
  },
  {
    title: 'The breaker starts closed',
    caption:
      'breaker(charge) wraps the same function. Closed means calls pass straight through while it counts failures in a row. limit is 3, cooldown 30 seconds.',
    line: 11,
    plain: PLAIN,
    guarded: [],
    state: 'closed',
    focus: 'guarded',
    reached: { plain: 10, guarded: 0 },
    out: OUT1,
  },
  {
    title: 'Three failures open it',
    caption:
      'At t = 0, 10 and 20 the call goes through and fails. The third failure reaches the limit: the breaker opens and notes the time, t = 20.',
    line: 26,
    plain: PLAIN,
    guarded: [F, F, F],
    state: 'open',
    focus: 'guarded',
    reached: { plain: 10, guarded: 3 },
    tripped: true,
    out: OUT1,
  },
  {
    title: 'Open fails fast',
    caption:
      'At t = 30 and 40 the cooldown has not passed, so the breaker returns at once without calling the API. The caller gets its answer now instead of after a timeout.',
    line: 14,
    plain: PLAIN,
    guarded: [F, F, F, 'fast', 'fast'],
    state: 'open',
    focus: 'guarded',
    reached: { plain: 10, guarded: 3 },
    out: OUT1,
  },
  {
    title: 'Half-open lets one call try',
    caption:
      'At t = 50, 30 seconds have passed. The breaker goes half-open and lets this one call through as a test. The API is still down, so one failure sends it straight back to open.',
    line: 24,
    plain: PLAIN,
    guarded: [F, F, F, 'fast', 'fast', F],
    state: 'open',
    focus: 'guarded',
    reached: { plain: 10, guarded: 4 },
    tripped: true,
    out: OUT1,
  },
  {
    title: 'Still open after recovery',
    caption:
      'The API comes back at t = 60, but the breaker opened again at t = 50, so t = 60 and 70 are rejected anyway. That is the price: a breaker learns about recovery only by testing.',
    line: 14,
    plain: PLAIN,
    guarded: [F, F, F, 'fast', 'fast', F, 'fast', 'fast'],
    state: 'open',
    focus: 'guarded',
    reached: { plain: 10, guarded: 4 },
    out: OUT1,
  },
  {
    title: 'A good test closes it',
    caption:
      'At t = 80 the next test call goes through and succeeds. The breaker closes and resets its failure count, and normal traffic flows again.',
    line: 19,
    plain: PLAIN,
    guarded: [F, F, F, 'fast', 'fast', F, 'fast', 'fast', 'ok'],
    state: 'closed',
    focus: 'guarded',
    reached: { plain: 10, guarded: 5 },
    out: OUT1,
  },
  {
    title: '6 calls instead of 10',
    caption:
      'At t = 90 the call goes straight through. Through the breaker only 6 calls reached the API, and the 4 rejected ones cost nothing: no timeout and no load on a service that was down.',
    line: 41,
    plain: PLAIN,
    guarded: [F, F, F, 'fast', 'fast', F, 'fast', 'fast', 'ok', 'ok'],
    state: 'closed',
    focus: 'guarded',
    reached: { plain: 10, guarded: 6 },
    out: [...OUT1, 'breaker: fail fail fail fast fast fail fast fast ok ok', '  reached the API: 6'],
  },
  {
    title: 'What you trade',
    caption:
      'A breaker turns slow failures into fast ones and gives a struggling service room to recover. In return some calls fail that might have worked: give them a fallback, a cached answer or a clear error.',
    plain: PLAIN,
    guarded: [F, F, F, 'fast', 'fast', F, 'fast', 'fast', 'ok', 'ok'],
    state: 'closed',
    reached: { plain: 10, guarded: 6 },
    out: [...OUT1, 'breaker: fail fail fail fast fast fail fast fast ok ok', '  reached the API: 6'],
  },
]
