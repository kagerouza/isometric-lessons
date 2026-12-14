import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with `node scripts/check-pg-lesson.mjs src/lessons/ship/request-ids`. Output copied verbatim; identical over
 * three runs. Two real local http servers stand in for two services, and an in-memory array for a job queue.
 */
export const code = `import { AsyncLocalStorage } from 'node:async_hooks'
import { once } from 'node:events'
import http from 'node:http'

const als = new AsyncLocalStorage()
const id = () => als.getStore()?.id ?? '-'
const log = (msg) => console.log(\`[\${id()}] \${msg}\`)

// Each service takes the id from the header (or
// makes one up) and runs its handler inside it.
async function serve(handler) {
  const s = http.createServer((req, res) => {
    const rid = req.headers['x-request-id'] ?? 'new'
    als.run({ id: rid }, () => handler(req, res))
  })
  await once(s.listen(0).unref(), 'listening')
  return \`http://localhost:\${s.address().port}\`
}

// A queue whose worker started at boot.
const queue = []
let wake
async function worker() {
  for (;;) {
    while (!queue.length)
      await new Promise((r) => (wake = r))
    const job = queue.shift()
    log('email: receipt')
    const again = () => log('email: receipt')
    als.run({ id: job.id }, again)
    job.done()
  }
}
worker()
const push = (job) => new Promise((done) => {
  queue.push({ ...job, done })
  wake()
})

const stock = await serve((req, res) => {
  log('stock: check sku 7')
  res.end()
})
const orders = await serve(async (req, res) => {
  log('orders: POST /orders')
  await fetch(stock)
  const headers = { 'x-request-id': id() }
  await fetch(stock, { headers })
  await push({ id: id() })
  log('orders: 201')
  res.end()
})
await fetch(orders, {
  headers: { 'x-request-id': 'r-7f3' } })`

/** One log line or message. run: written now · rest: earlier · good: carries the request's id · bad: lost it · off: unused. */
export interface Piece {
  id: string
  label: string
  state: 'run' | 'rest' | 'good' | 'bad' | 'off'
}

export interface Step extends BaseStep {
  orders: Piece[]
  stock: Piece[]
  worker: Piece[]
}

const OUT = [
  '[r-7f3] orders: POST /orders',
  '[new] stock: check sku 7',
  '[r-7f3] stock: check sku 7',
  '[-] email: receipt',
  '[r-7f3] email: receipt',
  '[r-7f3] orders: 201',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Piece['state']): Piece => ({ id, label, state })
const post = (s: Piece['state'] = 'good') => p('o-post', 'r-7f3 · POST', s)
const lost = (s: Piece['state'] = 'bad') => p('s-new', 'new · sku 7', s)
const kept = (s: Piece['state'] = 'good') => p('s-kept', 'r-7f3 · sku 7', s)
const job = (s: Piece['state'] = 'rest') => p('w-job', 'job · r-7f3', s)
const orphan = (s: Piece['state'] = 'bad') => p('w-none', '- · receipt', s)
const mail = (s: Piece['state'] = 'good') => p('w-mail', 'r-7f3 · receipt', s)

export const steps: Step[] = [
  {
    title: 'A request arrives with an id',
    caption:
      'The load balancer (here, the last line) gives each incoming request an id in the x-request-id header. Every line logged for this request should carry it.',
    line: 54,
    orders: [p('o-in', 'r-7f3 arrives', 'run')],
    stock: [],
    worker: [],
    out: [],
  },
  {
    title: 'The handler runs inside the id',
    caption:
      'serve() reads the header and calls als.run. AsyncLocalStorage keeps the id for everything the handler starts, across awaits, so log() finds it without passing it around.',
    line: 45,
    orders: [post('run')],
    stock: [],
    worker: [],
    out: upTo(1),
  },
  {
    title: 'The id stops at the edge',
    caption:
      'The first call to the stock service sends no header. The id lives in this process’s memory; a new process can’t see it. The stock service logs under a new id.',
    line: 46,
    orders: [post()],
    stock: [lost('run')],
    worker: [],
    out: upTo(2),
  },
  {
    title: 'Send it on',
    caption:
      'The second call copies the id into the header. Now the stock service’s line has the same id, and one search finds both services’ lines for this request.',
    line: 48,
    orders: [post()],
    stock: [lost(), kept('run')],
    worker: [],
    out: upTo(3),
  },
  {
    title: 'Into the queue',
    caption:
      'The handler puts a job on a queue and the id goes with it, as data. A worker that started when the process booted will pick it up.',
    line: 49,
    orders: [post()],
    stock: [lost(), kept()],
    worker: [job('run')],
    out: upTo(3),
  },
  {
    title: 'The worker has no id',
    caption:
      'The worker logs and gets "-". AsyncLocalStorage follows the chain of calls and awaits that led here, and the worker’s chain began at boot, not in the request.',
    line: 28,
    orders: [post()],
    stock: [lost(), kept()],
    worker: [job(), orphan('run')],
    out: upTo(4),
  },
  {
    title: 'Restore it from the job',
    caption:
      'The fix: the worker runs each job inside als.run with the id the job carried. Cron jobs, retries and message consumers all need the same step.',
    line: 30,
    orders: [post()],
    stock: [lost(), kept()],
    worker: [job(), orphan(), mail('run')],
    out: upTo(5),
  },
  {
    title: 'The response',
    caption:
      'Back in the handler, the id is still there after three awaits. The request ends with 201.',
    line: 50,
    orders: [post(), p('o-201', 'r-7f3 · 201', 'run')],
    stock: [lost(), kept()],
    worker: [job(), orphan(), mail()],
    out: OUT,
  },
  {
    title: 'Search for one id',
    caption:
      'Searching the logs for r-7f3 now finds four lines from three places. The "new" and "-" lines belong to this request too, but nothing links them to it.',
    line: 54,
    orders: [post(), p('o-201', 'r-7f3 · 201', 'good')],
    stock: [lost(), kept()],
    worker: [job('off'), orphan(), mail()],
    out: OUT,
  },
]
