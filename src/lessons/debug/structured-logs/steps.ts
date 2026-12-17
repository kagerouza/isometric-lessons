import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node 26.15 (`node structured-logs.js`, or `node scripts/check-web-lesson.mjs src/lessons/debug/structured-logs`).
 * Output copied verbatim; the timers (10 ms, 20 ms) make the order the same on every run.
 */
export const code = `const { AsyncLocalStorage } = require('async_hooks')
const als = new AsyncLocalStorage()
const wait = (ms) =>
  new Promise((r) => setTimeout(r, ms))
let plain = true

// One object per line, plus the id of the request
// that is running right now.
function log(msg, fields = {}) {
  if (plain) return console.log(msg)
  const ctx = als.getStore()
  const line = { req: ctx.id, msg, ...fields }
  console.log(JSON.stringify(line))
}

async function charge(user, ms) {
  log('charging card', { user })
  await wait(ms)
  if (user === 'bo') return log('declined', { ms })
  log('paid', { ms })
}

function handle(id, user, ms) {
  return als.run({ id }, () => charge(user, ms))
}

const both = () => Promise.all([
  handle('r1', 'ann', 20),
  handle('r2', 'bo', 10),
])
both().then(() => {
  plain = false
  return both()
})`

export type Req = 'r1' | 'r2'

export interface Lane {
  /** What the request is doing: running (amber) or waiting on a timer (sky). */
  act?: { label: string; state: 'run' | 'wait' }
  /** The AsyncLocalStorage store this request's async chain carries, if any. */
  store?: string
}

export interface LogLine {
  id: string
  label: string
  /** plain: no request id · tagged: carries its request id · new: just written · bad: the decline nobody can place · pick: matched by a filter · dim: filtered out */
  state: 'new' | 'plain' | 'tagged' | 'bad' | 'pick' | 'dim'
  /** plain log column or structured column */
  col: 'plain' | 'json'
}

export interface Step extends BaseStep {
  lanes: Record<Req, Lane>
  lines: LogLine[]
  focus?: Req
}

const P1 = ['charging card', 'charging card', 'declined', 'paid']
const J = [
  '{"req":"r1","msg":"charging card","user":"ann"}',
  '{"req":"r2","msg":"charging card","user":"bo"}',
  '{"req":"r2","msg":"declined","ms":10}',
  '{"req":"r1","msg":"paid","ms":20}',
]
const l = (id: string, label: string, state: LogLine['state'], col: LogLine['col'] = 'plain'): LogLine => ({
  id,
  label,
  state,
  col,
})
const PLAIN_DONE = [
  l('p1', 'charging card', 'plain'),
  l('p2', 'charging card', 'plain'),
  l('p3', 'declined', 'bad'),
  l('p4', 'paid', 'plain'),
]
const IDLE: Record<Req, Lane> = { r1: {}, r2: {} }

export const steps: Step[] = [
  {
    title: 'Two requests at once',
    caption:
      'both() starts two requests: ann (20 ms of work) and bo (10 ms). Logging is plain text for now. r1 runs first and logs "charging card".',
    line: 28,
    focus: 'r1',
    lanes: { r1: { act: { label: 'charge', state: 'run' } }, r2: {} },
    lines: [l('p1', 'charging card', 'new')],
    out: P1.slice(0, 1),
  },
  {
    title: 'Two identical lines',
    caption:
      'r1 is now awaiting its timer, so r2 runs and logs the same text. Two lines, no way to tell which request wrote which.',
    line: 17,
    focus: 'r2',
    lanes: { r1: { act: { label: 'await 20', state: 'wait' } }, r2: { act: { label: 'charge', state: 'run' } } },
    lines: [l('p1', 'charging card', 'plain'), l('p2', 'charging card', 'new')],
    out: P1.slice(0, 2),
  },
  {
    title: 'A card is declined',
    caption:
      'After 10 ms, r2 resumes and logs "declined". r1 is still waiting. The line lands in the same stream, right under the other two.',
    line: 19,
    focus: 'r2',
    lanes: { r1: { act: { label: 'await 20', state: 'wait' } }, r2: { act: { label: 'declined', state: 'run' } } },
    lines: [l('p1', 'charging card', 'plain'), l('p2', 'charging card', 'plain'), l('p3', 'declined', 'new')],
    out: P1.slice(0, 3),
  },
  {
    title: 'Whose card was it?',
    caption:
      'r1 resumes and logs "paid". Now read the log as a stranger would: was ann or bo declined? Order is no help. With a hundred requests at once, it is hopeless.',
    line: 20,
    focus: 'r1',
    lanes: { r1: { act: { label: 'paid', state: 'run' } }, r2: {} },
    lines: PLAIN_DONE,
    out: P1,
  },
  {
    title: 'Each request gets a store',
    caption:
      'Round two, with plain = false. als.run({ id }) runs charge inside a store that belongs to this request. Everything charge starts, timers and awaits included, carries it along.',
    line: 24,
    focus: 'r1',
    lanes: { r1: { act: { label: 'charge', state: 'run' }, store: 'id: r1' }, r2: {} },
    lines: PLAIN_DONE,
    out: P1,
  },
  {
    title: 'log asks who is running',
    caption:
      'log calls als.getStore() and gets { id: "r1" }. It writes one JSON object per line: the request id, the message and any fields. No one passed the id to log.',
    line: 13,
    focus: 'r1',
    lanes: { r1: { act: { label: 'charge', state: 'run' }, store: 'id: r1' }, r2: {} },
    lines: [...PLAIN_DONE, l('j1', 'r1 · charging', 'new', 'json')],
    out: [...P1, J[0]],
  },
  {
    title: 'r2 has its own store',
    caption:
      'r1 awaits and keeps its store while it waits. r2 runs inside a second store and logs with req "r2". Two requests, two stores, no shared variable.',
    line: 24,
    focus: 'r2',
    lanes: {
      r1: { act: { label: 'await 20', state: 'wait' }, store: 'id: r1' },
      r2: { act: { label: 'charge', state: 'run' }, store: 'id: r2' },
    },
    lines: [...PLAIN_DONE, l('j1', 'r1 · charging', 'tagged', 'json'), l('j2', 'r2 · charging', 'new', 'json')],
    out: [...P1, ...J.slice(0, 2)],
  },
  {
    title: 'The store survives the await',
    caption:
      'r2 resumes after its timer. getStore() still returns r2: the store followed the async chain through the await. The decline is tagged with the right request.',
    line: 19,
    focus: 'r2',
    lanes: {
      r1: { act: { label: 'await 20', state: 'wait' }, store: 'id: r1' },
      r2: { act: { label: 'declined', state: 'run' }, store: 'id: r2' },
    },
    lines: [
      ...PLAIN_DONE,
      l('j1', 'r1 · charging', 'tagged', 'json'),
      l('j2', 'r2 · charging', 'tagged', 'json'),
      l('j3', 'r2 · declined', 'new', 'json'),
    ],
    out: [...P1, ...J.slice(0, 3)],
  },
  {
    title: 'Not "the last one set"',
    caption:
      'r1 resumes last. getStore() returns r1, not r2, even though r2 ran more recently. Each line now names its request.',
    line: 20,
    focus: 'r1',
    lanes: { r1: { act: { label: 'paid', state: 'run' }, store: 'id: r1' }, r2: { store: 'id: r2' } },
    lines: [
      ...PLAIN_DONE,
      l('j1', 'r1 · charging', 'tagged', 'json'),
      l('j2', 'r2 · charging', 'tagged', 'json'),
      l('j3', 'r2 · declined', 'tagged', 'json'),
      l('j4', 'r1 · paid', 'tagged', 'json'),
    ],
    out: [...P1, ...J],
  },
  {
    title: 'Filter to one story',
    caption:
      'Because every line is an object with req, a log tool can filter req = "r2" and show bo’s request alone: charged, then declined. The plain log can never be split this way.',
    focus: 'r2',
    lanes: IDLE,
    lines: [
      ...PLAIN_DONE.map((x) => ({ ...x, state: 'dim' as const })),
      l('j1', 'r1 · charging', 'dim', 'json'),
      l('j2', 'r2 · charging', 'pick', 'json'),
      l('j3', 'r2 · declined', 'pick', 'json'),
      l('j4', 'r1 · paid', 'dim', 'json'),
    ],
    out: [...P1, ...J],
  },
]
