import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with node scripts/check-pg.mjs, three times with identical output. The pg Pool points at port 1 on
 * localhost, so every query is refused: that is the database outage. The server listens on port 0 on 127.0.0.1 and
 * the sample probes itself. decide() models the orchestrator's rules (Kubernetes: liveness failure restarts the
 * container, readiness failure removes it from the Service; 200-399 counts as success).
 */
export const code = `const http = require('http')
const { Pool } = require('pg')

// Old db port: every query on this instance fails.
const db = new Pool({ port: 1 })
const dbOk = () => db.query('select 1')
  .then(() => true, () => false)

const routes = {
  // As written: "the process answers".
  '/health': async () => 200,
  '/orders': async () => (await dbOk() ? 200 : 500),
  // Fixed: two questions, two endpoints.
  '/live': async () => 200,
  '/ready': async () => (await dbOk() ? 200 : 503),
}
const app = http.createServer(async (req, res) =>
  res.writeHead(await routes[req.url]()).end())
let port
const get = async (path) => (await fetch(
  \`http://127.0.0.1:\${port}\${path}\`)).status

// The orchestrator, with Kubernetes' rules:
// liveness fails → restart the instance;
// readiness fails → keep it, send it no traffic.
async function decide(live, ready) {
  if ((await get(live)) >= 400) return 'restart'
  if ((await get(ready)) >= 400) return 'no traffic'
  return 'serve'
}
const plans = [
  ['as written', '/health', '/health'],
  ['fixed', '/live', '/ready'],
  ['db in liveness', '/ready', '/ready'],
]
app.listen(0, '127.0.0.1', async () => {
  port = app.address().port
  for (const path of Object.keys(routes))
    console.log('GET', path, await get(path))
  for (const [name, live, ready] of plans) {
    const verdict = await decide(live, ready)
    console.log(\`\${name}:\`, verdict)
  }
  app.close()
  await db.end()
})`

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
export const PADS = ['database', 'endpoints', 'orchestrator'] as const

const OUT = [
  "GET /health 200",
  "GET /orders 500",
  "GET /live 200",
  "GET /ready 503",
  "as written: serve",
  "fixed: no traffic",
  "db in liveness: restart",
]
const upTo = (n: number) => OUT.slice(0, n)

export const steps: Step[] = [
  {
    title: 'A database it cannot reach',
    caption:
      'This instance still has the old database port, so every query is refused. The process itself is fine: it starts, listens and answers.',
    line: 5,
    left: [
      { id: 'db', label: 'db port 1', state: 'bad', ring: true },
    ],
    mid: [],
    right: [],
    out: [],
  },
  {
    title: 'A check that asks nothing',
    caption:
      '/health returns 200 without looking at anything. It proves the process answers HTTP, which the load balancer already knew when it connected.',
    line: 11,
    left: [
      { id: 'db', label: 'db port 1', state: 'bad' },
    ],
    mid: [
      { id: 'health', label: '/health', state: 'rest' },
      { id: 'orders', label: '/orders', state: 'rest' },
    ],
    right: [],
    out: [],
  },
  {
    title: 'The check passes',
    caption:
      'The probe asks /health and gets 200. As far as the orchestrator can tell, this instance is healthy and should get its share of traffic.',
    line: 39,
    left: [
      { id: 'db', label: 'db port 1', state: 'bad' },
    ],
    mid: [
      { id: 'health', label: '/health 200', state: 'ok' },
      { id: 'orders', label: '/orders', state: 'rest' },
    ],
    right: [
      { id: 'probe', label: 'GET /health', state: 'run' },
    ],
    out: upTo(1),
  },
  {
    title: 'Customers get 500',
    caption:
      'A real request needs the database and fails. The health check and the users see two different services: one is up, the other is broken.',
    line: 39,
    left: [
      { id: 'db', label: 'db port 1', state: 'bad', ring: true },
    ],
    mid: [
      { id: 'health', label: '/health 200', state: 'ok' },
      { id: 'orders', label: '/orders 500', state: 'bad', ring: true },
    ],
    right: [
      { id: 'probe', label: 'GET /orders', state: 'run' },
    ],
    out: upTo(2),
  },
  {
    title: 'Liveness: can it run?',
    caption:
      '/live answers one question: is this process working at all, or stuck so badly that only a restart helps? It checks nothing outside the process, so it stays 200.',
    line: 14,
    left: [
      { id: 'db', label: 'db port 1', state: 'bad' },
    ],
    mid: [
      { id: 'health', label: '/health 200', state: 'ok' },
      { id: 'orders', label: '/orders 500', state: 'bad' },
      { id: 'live', label: '/live 200', state: 'ok' },
    ],
    right: [
      { id: 'probe', label: 'GET /live', state: 'run' },
    ],
    out: upTo(3),
  },
  {
    title: 'Readiness: can it work now?',
    caption:
      '/ready asks whether this instance can serve real requests right now. It runs a cheap query, gets refused, and answers 503: an honest no.',
    line: 15,
    left: [
      { id: 'db', label: 'db port 1', state: 'bad', ring: true },
    ],
    mid: [
      { id: 'health', label: '/health 200', state: 'ok' },
      { id: 'orders', label: '/orders 500', state: 'bad' },
      { id: 'live', label: '/live 200', state: 'ok' },
      { id: 'ready', label: '/ready 503', state: 'bad' },
    ],
    right: [
      { id: 'probe', label: 'GET /ready', state: 'run' },
    ],
    out: upTo(4),
  },
  {
    title: 'As written: serve',
    caption:
      'With /health as both probes, the orchestrator keeps sending traffic to an instance that fails every order. Nothing alerts, because every check is green.',
    line: 32,
    left: [
      { id: 'db', label: 'db port 1', state: 'bad' },
    ],
    mid: [
      { id: 'health', label: '/health 200', state: 'ok' },
      { id: 'orders', label: '/orders 500', state: 'bad' },
      { id: 'live', label: '/live 200', state: 'ok' },
      { id: 'ready', label: '/ready 503', state: 'bad' },
    ],
    right: [
      { id: 'v1', label: 'old: serve', state: 'bad', ring: true },
    ],
    out: upTo(5),
  },
  {
    title: 'Fixed: no traffic',
    caption:
      'Liveness passes, so the instance is not restarted; readiness fails, so the load balancer skips it. Healthy instances take the traffic, and this one rejoins when the database answers.',
    line: 33,
    left: [
      { id: 'db', label: 'db port 1', state: 'bad' },
    ],
    mid: [
      { id: 'health', label: '/health 200', state: 'ok' },
      { id: 'orders', label: '/orders 500', state: 'bad' },
      { id: 'live', label: '/live 200', state: 'ok' },
      { id: 'ready', label: '/ready 503', state: 'bad' },
    ],
    right: [
      { id: 'v1', label: 'old: serve', state: 'bad' },
      { id: 'v2', label: 'fix: no traffic', state: 'ok' },
    ],
    out: upTo(6),
  },
  {
    title: 'The database in liveness',
    caption:
      'A common mistake points liveness at /ready. Now a database problem means restart, but a restart cannot fix the database: the new process finds the same refused port.',
    line: 34,
    left: [
      { id: 'db', label: 'db port 1', state: 'bad' },
    ],
    mid: [
      { id: 'health', label: '/health 200', state: 'ok' },
      { id: 'orders', label: '/orders 500', state: 'bad' },
      { id: 'live', label: '/live 200', state: 'ok' },
      { id: 'ready', label: '/ready 503', state: 'bad' },
    ],
    right: [
      { id: 'v1', label: 'old: serve', state: 'bad' },
      { id: 'v2', label: 'fix: no traffic', state: 'ok' },
      { id: 'v3', label: 'restart (db)', state: 'bad', ring: true },
    ],
    out: upTo(7),
  },
  {
    title: 'Every instance at once',
    caption:
      'All instances share the database, so they all fail liveness together and all restart. A ten-second database blip becomes a full outage while every instance starts cold.',
    line: 27,
    left: [
      { id: 'db', label: 'db port 1', state: 'bad', ring: true },
    ],
    mid: [],
    right: [
      { id: 'ra', label: 'a: restart', state: 'bad', ring: true },
      { id: 'rb', label: 'b: restart', state: 'bad', ring: true },
      { id: 'rc', label: 'c: restart', state: 'bad', ring: true },
    ],
    out: OUT,
  },
]
