import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node scripts/check-dsa-lesson.mjs src/lessons/llm/failures`). Output copied verbatim; identical
 * over three runs. The API is simulated: it fails in a fixed order (429 with retry-after, 529, a timeout), then answers,
 * cut off when max_tokens is too small (one word = one token here). Time is a fake clock; jitter comes from mulberry32.
 */
export const code = `// fake model: fails in this order, then answers
const ANSWER = 'Order 42 ships Tuesday'.split(' ')
const FAILS = [{ status: 429, retryAfter: 3 },
  { status: 529 }, { status: 'timeout' }]
let calls = 0
function api({ max_tokens }) {
  const err = FAILS[calls++]
  if (err) throw err
  const text = ANSWER.slice(0, max_tokens).join(' ')
  const cut = max_tokens < ANSWER.length
  return { content: [{ type: 'text', text }],
    stop_reason: cut ? 'max_tokens' : 'end_turn' }
}
const req = { max_tokens: 3 }
let r
while (!r) try { r = api(req) } catch {}
console.log('naive:', calls, 'calls by 0s:',
  r.content[0].text)
let seed = 42 // mulberry32: seeded jitter
function rand() {
  let t = (seed += 0x6d2b79f5)
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
let now = 0 // fake clock, seconds
function call(req, maxAttempts = 4) {
  for (let n = 1; ; n++) {
    try { return api(req) } catch (err) {
      if (n === maxAttempts) throw err
      const wait = err.retryAfter ??
        +(2 ** n * (0.5 + rand() / 2)).toFixed(1)
      console.log(err.status, '→ wait', wait + 's')
      now += wait
    }
  }
}
calls = 0
r = call(req)
if (r.stop_reason === 'max_tokens') {
  console.log('max_tokens: retry with 6')
  r = call({ max_tokens: 6 })
}
console.log('fixed:', calls, 'calls by', now + 's:',
  r.content[0].text)`

/** A plate on a pad. focus: in flight now · held: at rest · ok: answered, complete, the fix · cost: a failure or a cut-off · idle: not used. */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
}

export interface Step extends BaseStep {
  /** Left pad: the request, the retry policy and the fake clock. */
  code: Plate[]
  /** Middle pad: the attempts against the API, oldest first. */
  api: Plate[]
  /** Right pad: the answer's tokens and its stop_reason. */
  answer: Plate[]
  /** Where something went wrong this step. */
  alert?: 'api' | 'answer'
}

const OUT = [
  'naive: 4 calls by 0s: Order 42 ships',
  '429 → wait 3s',
  '529 → wait 3.2s',
  'timeout → wait 5.8s',
  'max_tokens: retry with 6',
  'fixed: 5 calls by 12s: Order 42 ships Tuesday',
]
const upTo = (n: number) => OUT.slice(0, n)

type S = Plate['state']
const p = (id: string, label: string, state: S = 'held'): Plate => ({ id, label, state })
const req = (n: number, s: S = 'held') => p('c-req', `max_tokens: ${n}`, s)
const policy = (label: string, s: S = 'held') => p('c-policy', label, s)
const clock = (t: string, s: S = 'held') => p('c-clock', `clock: ${t}`, s)
const a429 = (label: string, s: S = 'cost') => p('a-1', label, s)
const a529 = (label: string, s: S = 'cost') => p('a-2', label, s)
const aTime = (label: string, s: S = 'cost') => p('a-3', label, s)
const aCut = (s: S = 'held') => p('a-4', '200 max_tokens', s)
const aFull = (s: S = 'ok') => p('a-5', '200 end_turn', s)
const words = (n: number, s: S) => ['Order', '42', 'ships', 'Tuesday'].slice(0, n).map((w, i) => p(`w-${i}`, w, s))
const stop = (label: string, s: S) => p('r-stop', label, s)

export const steps: Step[] = [
  {
    title: 'Three failures, then a short answer',
    caption:
      'The fake API fails three times in a row: a 429 rate limit that says “retry after 3 s”, a 529 overloaded, and a timeout. Then it answers, but max_tokens is 3 and the answer needs 4.',
    line: 3,
    code: [req(3, 'focus'), policy('retry: ?', 'idle'), clock('0s')],
    api: [],
    answer: [],
    out: [],
  },
  {
    title: 'Naive: retry at once',
    caption:
      'The naive loop catches everything and calls again immediately. Four calls land in the same instant: the rate limit and the overload get hit again before they had any chance to clear.',
    line: 16,
    code: [req(3), policy('retry: at once', 'cost'), clock('0s')],
    api: [a429('429'), a529('529'), aTime('timeout'), aCut('focus')],
    answer: words(3, 'held'),
    alert: 'api',
    out: [],
  },
  {
    title: 'A cut-off answer looks complete',
    caption:
      'The fourth call succeeds with stop_reason "max_tokens". The naive code never looks, and prints “Order 42 ships” as if that were the whole answer. Nothing errored; the answer is just wrong.',
    line: 17,
    code: [req(3), policy('retry: at once', 'cost'), clock('0s')],
    api: [a429('429'), a529('529'), aTime('timeout'), aCut('held')],
    answer: [...words(3, 'cost'), stop('max_tokens', 'cost')],
    alert: 'answer',
    out: upTo(1),
  },
  {
    title: 'Respect retry-after',
    caption:
      'The fixed call starts over with a fresh API. The 429 carries retry-after: 3, so it waits exactly that long. The server knows when your quota refills; guessing shorter just earns another 429.',
    line: 31,
    code: [req(3), policy('backoff + cap', 'ok'), clock('3s', 'focus')],
    api: [a429('429 · wait 3s', 'focus')],
    answer: [],
    out: upTo(2),
  },
  {
    title: 'Back off, with jitter',
    caption:
      'The 529 has no retry-after, so the wait is 2ⁿ seconds times a random factor between 0.5 and 1: 3.2 s here. The jitter spreads clients that failed together so they don’t all return together (quiz 3).',
    line: 32,
    code: [req(3), policy('backoff + cap', 'ok'), clock('6.2s', 'focus')],
    api: [a429('429 · wait 3s', 'held'), a529('529 · wait 3.2s', 'focus')],
    answer: [],
    out: upTo(3),
  },
  {
    title: 'A timeout is retryable here',
    caption:
      'The timeout doubles the base wait again: 5.8 s. Retrying is safe because a model call alone changes nothing. Once a tool has sent an email, retrying the whole run sends it twice (quiz 2).',
    line: 33,
    code: [req(3), policy('backoff + cap', 'ok'), clock('12s', 'focus')],
    api: [a429('429 · wait 3s', 'held'), a529('529 · wait 3.2s', 'held'), aTime('timeout · 5.8s', 'focus')],
    answer: [],
    out: upTo(4),
  },
  {
    title: 'Cap the attempts',
    caption:
      'maxAttempts is 4: the fourth failure would be thrown, not retried. The official SDK already retries twice with backoff, so a loop like this around it multiplies attempts (quiz 1). Use one layer.',
    line: 30,
    code: [req(3), policy('max 4 attempts', 'focus'), clock('12s')],
    api: [a429('429 · wait 3s', 'held'), a529('529 · wait 3.2s', 'held'), aTime('timeout · 5.8s', 'held'), aCut('ok')],
    answer: words(3, 'held'),
    out: upTo(4),
  },
  {
    title: 'Check why it stopped',
    caption:
      'The fourth attempt succeeds, and the fixed code reads stop_reason before it reads the text. "max_tokens" means the answer was cut off: a success status with an incomplete answer.',
    line: 40,
    code: [req(3), policy('backoff + cap', 'ok'), clock('12s')],
    api: [a429('429 · wait 3s', 'held'), a529('529 · wait 3.2s', 'held'), aTime('timeout · 5.8s', 'held'), aCut('held')],
    answer: [...words(3, 'cost'), stop('max_tokens', 'focus')],
    out: upTo(5),
  },
  {
    title: 'Ask for room, not again',
    caption:
      'Sending the same request again would be cut off the same way. The fix doubles max_tokens to 6 and the answer comes back whole, with stop_reason "end_turn".',
    line: 42,
    code: [req(6, 'focus'), policy('backoff + cap', 'ok'), clock('12s')],
    api: [a429('429 · wait 3s', 'held'), a529('529 · wait 3.2s', 'held'), aTime('timeout · 5.8s', 'held'), aCut('held'), aFull('focus')],
    answer: [...words(4, 'ok'), stop('end_turn', 'ok')],
    out: OUT,
  },
  {
    title: 'Five calls in twelve seconds',
    caption:
      'Naive: four calls in no time and a wrong answer. Fixed: five calls spread over 12 s on the fake clock and the whole answer. Each wait was chosen, capped and printed, so you can see the schedule.',
    line: 44,
    code: [req(6), policy('backoff + cap', 'ok'), clock('12s', 'focus')],
    api: [a429('429 · wait 3s', 'held'), a529('529 · wait 3.2s', 'held'), aTime('timeout · 5.8s', 'held'), aCut('held'), aFull()],
    answer: [...words(4, 'ok'), stop('end_turn', 'ok')],
    out: OUT,
  },
]
