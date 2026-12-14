import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with node scripts/check-pg.mjs (plain Node, no database), three times with identical output. Both instances
 * are real http servers on port 0 on 127.0.0.1 in one process; the load balancer is send() (round robin) plus
 * healthTick(), one run of its health check. SIGTERM is delivered with process.emit, which runs the real handler:
 * Node on Windows never runs SIGTERM handlers, and on Linux the signal comes from the orchestrator. The handler
 * is awaited before the next requests are sent, so the order is the same on every run.
 */
export const code = `const http = require('http')
const { once } = require('events')

let finish // ends the slow request on cue
async function start() {
  const s = http.createServer(async (req, res) => {
    if (req.url === '/ready') res.writeHead(s.ready)
    if (req.url === '/slow')
      await new Promise((r) => (finish = r))
    res.end('ok')
  })
  s.ready = 200
  await once(s.listen(0, '127.0.0.1'), 'listening')
  s.url = \`http://127.0.0.1:\${s.address().port}\`
  return s
}
// The load balancer: round robin over \`pool\`, plus
// a health check that runs once per clock tick.
let pool, turn, served, dropped
const send = (path = '/') =>
  fetch(pool[turn++ % pool.length].url + path)
    .then(() => served++, () => dropped++)
async function healthTick(all) {
  const up = await Promise.all(all.map((s) =>
    fetch(s.url + '/ready').then((r) => r.ok)))
  pool = all.filter((s, i) => up[i])
}

async function restartA(onSigterm) {
  const a = await start(), b = await start()
  ;[pool, turn, served, dropped] = [[a, b], 0, 0, 0]
  const slow = send('/slow') // in flight on a
  await once(a, 'request')
  const handled = once(process, 'SIGTERM')
    .then(() => onSigterm(a, b))
  process.emit('SIGTERM') // from the orchestrator
  await handled
  for (let i = 0; i < 4; i++) await send()
  finish()
  await slow
  console.log('served', served, 'dropped', dropped)
  b.close()
}
// As written: stop at once.
function quit(a) {
  a.close()
  a.closeAllConnections()
}
// Fixed: fail readiness, wait one tick, then drain.
async function drain(a, b) {
  a.ready = 503
  await healthTick([a, b])
  a.close()
}
restartA(quit).then(() => restartA(drain))`

/** One plate in the scene. run: in flight now · rest: running / at rest · ok: served, healthy, the fix ·
 * bad: failed, dropped, wrong · idle: stopped or doing nothing. ring marks the failure point. */
export interface Plate {
  id: string
  label: string
  state: 'run' | 'rest' | 'ok' | 'bad' | 'idle'
  ring?: boolean
}

export interface Step extends BaseStep {
  left: Plate[]
  mid: Plate[]
  right: Plate[]
}

/** Pad names, left to right. */
export const PADS = ['clients', 'load balancer', 'instances'] as const

const OUT = [
  "served 2 dropped 3",
  "served 5 dropped 0",
]
const upTo = (n: number) => OUT.slice(0, n)

export const steps: Step[] = [
  {
    title: 'Two instances',
    caption:
      'Two copies of the same server, a and b. Each answers /ready with its own status, and both start at 200.',
    line: 6,
    left: [],
    mid: [
      { id: 'pool', label: 'pool: a, b', state: 'rest' },
    ],
    right: [
      { id: 'a', label: 'a: ready 200', state: 'rest' },
      { id: 'b', label: 'b: ready 200', state: 'rest' },
    ],
    out: [],
  },
  {
    title: 'Round robin',
    caption:
      'The load balancer sends each request to the next instance in its pool. It learns that an instance is going away only from its health check.',
    line: 21,
    left: [],
    mid: [
      { id: 'pool', label: 'pool: a, b', state: 'run' },
    ],
    right: [
      { id: 'a', label: 'a: ready 200', state: 'rest' },
      { id: 'b', label: 'b: ready 200', state: 'rest' },
    ],
    out: [],
  },
  {
    title: 'A request in flight',
    caption:
      'A slow request lands on a and is still being handled. Real traffic always has some: uploads, reports, a slow query.',
    line: 32,
    left: [
      { id: 'slow', label: 'GET /slow', state: 'run' },
    ],
    mid: [
      { id: 'pool', label: 'pool: a, b', state: 'rest' },
    ],
    right: [
      { id: 'a', label: 'a: ready 200', state: 'rest' },
      { id: 'b', label: 'b: ready 200', state: 'rest' },
      { id: 'fly', label: 'a: 1 in flight', state: 'run' },
    ],
    out: [],
  },
  {
    title: 'SIGTERM',
    caption:
      'A rolling deploy stops a first. On Linux the orchestrator sends SIGTERM; here process.emit runs the same handler, because Node on Windows never does.',
    line: 36,
    left: [
      { id: 'slow', label: 'GET /slow', state: 'run' },
    ],
    mid: [
      { id: 'pool', label: 'pool: a, b', state: 'rest' },
    ],
    right: [
      { id: 'a', label: 'a: SIGTERM', state: 'run' },
      { id: 'b', label: 'b: ready 200', state: 'rest' },
      { id: 'fly', label: 'a: 1 in flight', state: 'run' },
    ],
    out: [],
  },
  {
    title: 'Stop at once',
    caption:
      'The usual handler closes the server and cuts every connection. The slow request dies half done, and a stops accepting new ones.',
    line: 47,
    left: [
      { id: 'slow', label: 'GET /slow', state: 'bad' },
    ],
    mid: [
      { id: 'pool', label: 'pool: a, b', state: 'rest' },
    ],
    right: [
      { id: 'a', label: 'a: stopped', state: 'idle' },
      { id: 'b', label: 'b: ready 200', state: 'rest' },
      { id: 'fly', label: 'cut mid-request', state: 'bad', ring: true },
    ],
    out: [],
  },
  {
    title: 'The pool still has a',
    caption:
      'Nobody told the load balancer. Four more requests arrive and round robin sends every second one to a closed port: connection refused.',
    line: 38,
    left: [
      { id: 'reqs', label: 'GET / ×4', state: 'run' },
    ],
    mid: [
      { id: 'pool', label: 'pool: a, b', state: 'bad', ring: true },
    ],
    right: [
      { id: 'a', label: 'a: stopped', state: 'idle' },
      { id: 'b', label: 'b: ready 200', state: 'rest' },
      { id: 'fly', label: 'refused ×2', state: 'bad' },
    ],
    out: [],
  },
  {
    title: 'Three requests lost',
    caption:
      'Two served, three dropped, from one ordinary restart. Users see 502s every deploy, and with ten instances restarting one by one it happens ten times.',
    line: 41,
    left: [],
    mid: [
      { id: 'pool', label: 'pool: a, b', state: 'bad' },
      { id: 'served', label: 'served 2', state: 'ok' },
      { id: 'dropped', label: 'dropped 3', state: 'bad', ring: true },
    ],
    right: [
      { id: 'a', label: 'a: stopped', state: 'idle' },
      { id: 'b', label: 'b: ready 200', state: 'rest' },
    ],
    out: upTo(1),
  },
  {
    title: 'Fail readiness first',
    caption:
      'The fixed handler starts by saying "not ready": /ready returns 503. The server keeps serving everything already sent its way.',
    line: 51,
    left: [
      { id: 'slow', label: 'GET /slow', state: 'run' },
    ],
    mid: [
      { id: 'pool', label: 'pool: a, b', state: 'rest' },
    ],
    right: [
      { id: 'a', label: 'a: ready 503', state: 'run' },
      { id: 'b', label: 'b: ready 200', state: 'rest' },
      { id: 'fly', label: 'a: 1 in flight', state: 'run' },
    ],
    out: upTo(1),
  },
  {
    title: 'Wait for the balancer',
    caption:
      'Then it waits until the load balancer\'s health check has seen the 503. In the sample that is one tick; in production, the check interval times the failure threshold.',
    line: 52,
    left: [
      { id: 'slow', label: 'GET /slow', state: 'run' },
    ],
    mid: [
      { id: 'pool', label: 'pool: b', state: 'ok' },
    ],
    right: [
      { id: 'a', label: 'a: ready 503', state: 'rest' },
      { id: 'b', label: 'b: ready 200', state: 'rest' },
      { id: 'fly', label: 'a: 1 in flight', state: 'run' },
    ],
    out: upTo(1),
  },
  {
    title: 'Then drain',
    caption:
      'Only now does it call close(). That stops new connections and waits for the request in flight to finish. The next four requests all go to b.',
    line: 53,
    left: [
      { id: 'reqs', label: 'GET / ×4', state: 'run' },
    ],
    mid: [
      { id: 'pool', label: 'pool: b', state: 'ok' },
    ],
    right: [
      { id: 'a', label: 'a: draining', state: 'rest' },
      { id: 'b', label: 'b: ready 200', state: 'ok' },
      { id: 'fly', label: 'a: 1 in flight', state: 'ok' },
    ],
    out: upTo(1),
  },
  {
    title: 'Nothing dropped',
    caption:
      'Five served, none dropped. The restart is invisible to clients: the order is readiness, wait, then close, and skipping any step loses requests.',
    line: 41,
    left: [],
    mid: [
      { id: 'pool', label: 'pool: b', state: 'ok' },
      { id: 'served', label: 'served 5', state: 'ok' },
      { id: 'dropped', label: 'dropped 0', state: 'ok' },
    ],
    right: [
      { id: 'a', label: 'a: drained', state: 'idle' },
      { id: 'b', label: 'b: ready 200', state: 'ok' },
    ],
    out: OUT,
  },
]
