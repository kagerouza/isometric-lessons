import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with `node scripts/check-pg-lesson.mjs src/lessons/ship/tracing-canaries`. Output copied verbatim; identical over
 * three runs. Three real local http servers on 127.0.0.1 stand in for three services and pass a real W3C traceparent
 * header. Ids come from a seeded generator, durations from a fake clock (no real waits), and the canary's traffic and
 * failures from the same seeded generator: v1 and v2 are a modelled failure rate each, not servers.
 */
export const code = `import http from 'node:http'
import { once } from 'node:events'

// Seeded ids, fake clock: same output every run.
let seed = 42, now = 0
const rnd = () => (seed = seed * 16807 % 2147483647)
  / 2147483647
const hex = (n) => Array.from({ length: n }, () =>
  Math.floor(rnd() * 16).toString(16)).join('')

const spans = []
async function serve(name, ms, next) {
  const s = http.createServer(async (req, res) => {
    const tp = req.headers.traceparent
    const [, trace = hex(32), parent] =
      tp?.split('-') ?? [] // none: start a trace
    const span = { name, parent, at: now }
    span.id = hex(16)
    if (name === 'payments') console.log(tp)
    now += ms // modelled work, not a real wait
    if (next) await fetch(next, { headers: {
      traceparent: \`00-\${trace}-\${span.id}-01\` } })
    spans.push({ ...span, ms: now - span.at })
    res.end()
  }).listen(0, '127.0.0.1')
  await once(s.unref(), 'listening')
  return \`http://127.0.0.1:\${s.address().port}\`
}
const payments = await serve('payments', 180)
const orders = await serve('orders', 20, payments)
await fetch(await serve('gateway', 5, orders))

function tree(parent, pad = '') {
  for (const s of spans)
    if (s.parent === parent) {
      console.log(\`\${pad}\${s.name} \${s.ms} ms\`)
      tree(s.id, pad + '  ')
    }
}
tree(undefined)

// Canary: 5% of requests go to v2. The SLO is
// 99.5% success, so the error budget is 0.5%.
const sent = { v1: 0, v2: 0 }, failed = { ...sent }
const failRate = { v1: 0.001, v2: 0.04 } // modelled
for (let i = 0; i < 2000; i++) {
  const v = rnd() < 0.05 ? 'v2' : 'v1'
  sent[v]++
  if (rnd() < failRate[v]) failed[v]++
}
for (const v of ['v1', 'v2'])
  console.log(v, \`\${failed[v]}/\${sent[v]} failed\`)
const rate = failed.v2 / sent.v2, budget = 0.005
console.log('v2 error rate', rate.toFixed(3),
  rate > budget ? '> budget: roll back' : 'ok')`

/** One plate on a pad. run: in flight or in focus · rest: held · good: carried on, healthy · bad: failed, over budget · off: stopped. */
export interface Piece {
  id: string
  label: string
  state: 'run' | 'rest' | 'good' | 'bad' | 'off'
}

export interface Step extends BaseStep {
  /** trace: the pads are gateway → orders → payments. canary: router → v1 → v2. */
  mode: 'trace' | 'canary'
  left: Piece[]
  mid: Piece[]
  right: Piece[]
}

const OUT = [
  '00-08b463f8841de733351c8db182d77730-7531f81f6b28f3a6-01',
  'gateway 205 ms',
  '  orders 200 ms',
  '    payments 180 ms',
  'v1 1/1912 failed',
  'v2 7/88 failed',
  'v2 error rate 0.080 > budget: roll back',
]
const upTo = (n: number) => OUT.slice(0, n)

type S = Piece['state']
const p = (id: string, label: string, state: S): Piece => ({ id, label, state })

// Span ids from the run: gateway 0fec9c95…, orders 7531f81f…, payments 7b2cc102…; trace 08b463f8….
const gIn = (s: S = 'rest') => p('g-in', 'no traceparent', s)
const gTrace = (s: S = 'rest') => p('g-trace', 'trace 08b463…', s)
const gSpan = (s: S = 'rest', label = 'span 0fec9c') => p('g-span', label, s)
const oIn = (s: S = 'good') => p('o-in', 'parent 0fec9c', s)
const oSpan = (s: S = 'rest', label = 'span 7531f8') => p('o-span', label, s)
const pIn = (s: S = 'good') => p('p-in', 'parent 7531f8', s)
const pSpan = (s: S = 'rest', label = 'span 7b2cc1') => p('p-span', label, s)

const router = (s: S = 'rest') => [p('r-all', '2000 requests', 'rest'), p('r-split', '5% to v2', s)]

export const steps: Step[] = [
  {
    title: 'One request, three services',
    caption:
      'A checkout goes gateway → orders → payments, three http servers on 127.0.0.1. The request reaches the gateway with no traceparent header: it is the first service to see it.',
    line: 31,
    mode: 'trace',
    left: [gIn('run')],
    mid: [],
    right: [],
    out: [],
  },
  {
    title: 'Start a trace',
    caption:
      'With no header, the gateway makes up a 32-hex-digit trace id for the whole request and a 16-digit span id for its own part. Its span has no parent: it is the root.',
    line: 16,
    mode: 'trace',
    left: [gIn(), gTrace('run'), gSpan('run')],
    mid: [],
    right: [],
    out: [],
  },
  {
    title: 'Pass it on in traceparent',
    caption:
      'The gateway calls orders with traceparent: 00-<trace id>-<its own span id>-01. Orders keeps the trace id, records the gateway’s span as its parent and makes its own span id.',
    line: 22,
    mode: 'trace',
    left: [gIn(), gTrace(), gSpan()],
    mid: [oIn('run'), oSpan('run')],
    right: [],
    out: [],
  },
  {
    title: 'One level down',
    caption:
      'Orders does the same towards payments, which prints the header it got: the same trace id, and orders’ span id as the parent. The trailing 01 says this trace is sampled, so record it.',
    line: 19,
    mode: 'trace',
    left: [gIn(), gTrace(), gSpan()],
    mid: [oIn(), oSpan()],
    right: [pIn('run'), pSpan('run')],
    out: upTo(1),
  },
  {
    title: 'Spans end inside out',
    caption:
      'Each service records its span when it answers: payments first, then orders, then the gateway. Durations come from a fake clock, so payments’ 180 ms of work is modelled, not waited.',
    line: 23,
    mode: 'trace',
    left: [gIn(), gTrace(), gSpan('run', 'total 205 ms')],
    mid: [oIn(), oSpan('run', 'total 200 ms')],
    right: [pIn(), pSpan('run', 'total 180 ms')],
    out: upTo(1),
  },
  {
    title: 'The parent ids make a tree',
    caption:
      'The spans arrive in any order from any process. The parent ids are what join them: start at the span with no parent and print its children, indented, down to payments.',
    line: 40,
    mode: 'trace',
    left: [gIn('off'), gTrace(), gSpan('good', 'total 205 ms')],
    mid: [oIn(), oSpan('good', 'total 200 ms')],
    right: [pIn(), pSpan('good', 'total 180 ms')],
    out: upTo(4),
  },
  {
    title: 'Where the time went',
    caption:
      'Subtract each span’s children: the gateway spent 5 ms of its own, orders 20, payments 180. A request id would have found these lines; only the tree says that payments is the slow part.',
    line: 36,
    mode: 'trace',
    left: [gIn('off'), gTrace(), gSpan('rest', 'self 5 ms')],
    mid: [oIn(), oSpan('rest', 'self 20 ms')],
    right: [pIn(), pSpan('run', 'self 180 ms')],
    out: upTo(4),
  },
  {
    title: 'A canary takes 5%',
    caption:
      'Now a new payments version, v2, is deployed beside v1. The router sends each request to v2 with a seeded 5% chance: 88 of 2000. Both versions’ failure rates are modelled.',
    line: 47,
    mode: 'canary',
    left: router('run'),
    mid: [p('v1-sent', '1912 sent', 'rest')],
    right: [p('v2-sent', '88 sent', 'run')],
    out: upTo(4),
  },
  {
    title: 'Count the failures',
    caption:
      'v1 failed 1 request in 1912. v2 failed 7 in 88. The SLO says 99.5% succeed, so the error budget is 0.5% of requests, and v2 is spending it sixteen times too fast.',
    line: 52,
    mode: 'canary',
    left: router(),
    mid: [p('v1-sent', '1912 sent', 'rest'), p('v1-fail', '1 failed', 'good')],
    right: [p('v2-sent', '88 sent', 'rest'), p('v2-fail', '7 failed', 'bad')],
    out: upTo(6),
  },
  {
    title: 'Over budget: roll back',
    caption:
      'An error rate of 0.080 against a budget of 0.005: the rollout stops and v2 gets no more traffic. 7 requests failed; sent to everyone, the same bug would have failed about 80 (quiz 3).',
    line: 54,
    mode: 'canary',
    left: [p('r-all', '2000 requests', 'rest'), p('r-split', 'all to v1', 'good')],
    mid: [p('v1-sent', '1912 sent', 'good'), p('v1-fail', '1 failed', 'good')],
    right: [p('v2-sent', '88 sent', 'off'), p('v2-fail', '7 failed', 'bad'), p('v2-rate', '0.080 > 0.005', 'bad')],
    out: OUT,
  },
]
