import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with Node 26.15 (`node scripts/check-pg-lesson.mjs src/lessons/conc/timeouts`; no database is used). Output
 * copied verbatim; identical over repeated runs. The client and the slow server are one script talking to itself on
 * localhost. Real waits: a 50 ms client limit against 150 ms of server work, wide enough apart that the order never
 * changes, and a warm-up fetch first loads undici (the first fetch takes ~30 ms before it sends anything; without it
 * a busy machine could miss the 50 ms limit). The console prints the order of events, never timings. The clock
 * plate shows the times the code sets.
 */
export const code = `const http = require('node:http')
let charged = 0
const events = []
// The payment takes 150 ms on the server.
const server = http.createServer((req, res) => {
  if (req.url === '/') return res.end() // warm-up
  const careful = req.url === '/careful'
  const work = setTimeout(() => {
    charged++
    events.push(\`charged, total \${charged}\`)
    res.end('paid')
    server.emit('settled')
  }, 150)
  res.on('close', () => {
    if (res.writableEnded || !careful) return
    clearTimeout(work) // nobody is waiting any more
    events.push('client gone, work stopped')
    server.emit('settled')
  })
})
let base
async function pay(path) {
  const serverDone = new Promise((ok) =>
    server.once('settled', ok))
  try {
    const signal = AbortSignal.timeout(50)
    const res = await fetch(base + path, { signal })
    console.log(path, 'client:', await res.text())
  } catch (err) {
    console.log(path, 'client:', err.name)
  } finally {
    console.log(path, 'client: spinner off')
  }
  await serverDone
  console.log(path, 'server:', events.splice(0)[0])
}

server.listen(0, '127.0.0.1', async () => {
  base = \`http://127.0.0.1:\${server.address().port}\`
  await fetch(base) // the first fetch loads undici
  await pay('/pay')
  await pay('/careful')
  console.log('charged in total:', charged)
  server.close()
})`

export interface Client {
  /** idle · waiting (fetch pending, spinner on) · gaveUp (the signal fired) · done (spinner off, finally ran) */
  state: 'idle' | 'waiting' | 'gaveUp' | 'done'
  /** What the client learned, shown as a block on its pad. */
  knows?: string
}

export interface Step extends BaseStep {
  path: '/pay' | '/careful'
  /** The time the code's timers set, from the start of this request. */
  clock: string
  client: Client
  /** The payment work on the server: running · charged · stopped. */
  work?: 'running' | 'charged' | 'stopped'
  /** The message arriving at the server this step. */
  msg?: { label: string; id: string }
  /** Charges the server made; unseen = the client was told it failed. */
  charges: { id: string; label: string }[]
  /** The step where a charge lands that nobody is waiting for. */
  lost?: boolean
}

const O1 = ['/pay client: TimeoutError', '/pay client: spinner off']
const O2 = [...O1, '/pay server: charged, total 1']
const O3 = [...O2, '/careful client: TimeoutError', '/careful client: spinner off']
const O4 = [...O3, '/careful server: client gone, work stopped']
const charge1 = [{ id: 'c1', label: 'charge #1' }]

export const steps: Step[] = [
  {
    title: 'Pay, but only wait 50 ms',
    caption:
      'The client calls /pay with AbortSignal.timeout(50): if no answer comes in 50 ms, fetch gives up. The spinner is on. The server needs 150 ms to charge the card.',
    line: 27,
    path: '/pay',
    clock: 't 0 ms',
    client: { state: 'waiting' },
    msg: { label: 'POST /pay', id: 'post-pay' },
    charges: [],
    out: [],
  },
  {
    title: 'The server starts charging',
    caption:
      'The request arrives and the server starts the payment: a 150 ms timer stands in for the call to the card network. Nothing on the server knows about the client’s limit.',
    line: 8,
    path: '/pay',
    clock: 't 0 ms',
    client: { state: 'waiting' },
    work: 'running',
    charges: [],
    out: [],
  },
  {
    title: 'The signal fires',
    caption:
      'At 50 ms the signal aborts. fetch rejects with a TimeoutError and the client stops waiting. The client only knows that it does not know: the payment may fail, or may already be on its way.',
    line: 30,
    path: '/pay',
    clock: 't 50 ms',
    client: { state: 'gaveUp', knows: 'timeout' },
    work: 'running',
    charges: [],
    out: ['/pay client: TimeoutError'],
  },
  {
    title: 'finally cleans up',
    caption:
      'finally runs whether fetch answered or threw, so the spinner always goes off. Put cleanup there: clear timers, release locks, close what the try opened.',
    line: 32,
    path: '/pay',
    clock: 't 50 ms',
    client: { state: 'done', knows: 'timeout' },
    work: 'running',
    charges: [],
    out: O1,
  },
  {
    title: 'The server hears a close',
    caption:
      'Aborting the fetch closes the connection, and the server sees res emit close. This handler only stops work for /careful, so the payment keeps running.',
    line: 15,
    path: '/pay',
    clock: 't 50 ms',
    client: { state: 'done', knows: 'timeout' },
    work: 'running',
    msg: { label: 'conn closed', id: 'close-pay' },
    charges: [],
    out: O1,
  },
  {
    title: 'Charged anyway',
    caption:
      'At 150 ms the card is charged and the server answers into a closed connection. The buyer saw an error, so they will probably click Pay again.',
    line: 10,
    path: '/pay',
    clock: 't 150 ms',
    client: { state: 'done', knows: 'timeout' },
    work: 'charged',
    charges: charge1,
    lost: true,
    out: O1,
  },
  {
    title: 'A timeout is not a failure',
    caption:
      'The script waits for the server to settle, then prints what it did. A client-side timeout ends the waiting, not the work. Treat it as unknown: check the status, or retry with an idempotency key.',
    line: 35,
    path: '/pay',
    clock: 't 150 ms',
    client: { state: 'done', knows: 'timeout' },
    work: 'charged',
    charges: charge1,
    out: O2,
  },
  {
    title: 'The careful handler',
    caption:
      'Now /careful, with the same 50 ms limit and the same 150 ms of work. This time the server listens for the close and can cancel work nobody waits for.',
    line: 42,
    path: '/careful',
    clock: 't 0 ms',
    client: { state: 'waiting' },
    work: 'running',
    msg: { label: 'POST /careful', id: 'post-careful' },
    charges: charge1,
    out: O2,
  },
  {
    title: 'The client gives up again',
    caption:
      'The signal fires at 50 ms; catch logs TimeoutError, finally turns the spinner off. On the client nothing changed: the difference is all on the server.',
    line: 32,
    path: '/careful',
    clock: 't 50 ms',
    client: { state: 'done', knows: 'timeout' },
    work: 'running',
    charges: charge1,
    out: O3,
  },
  {
    title: 'The server stops the work',
    caption:
      'res emits close before the response was written, so the handler clears the timer. The charge never starts. This is cleanup on the server side: stop work whose result no one will read.',
    line: 16,
    path: '/careful',
    clock: 't 50 ms',
    client: { state: 'done', knows: 'timeout' },
    work: 'stopped',
    msg: { label: 'conn closed', id: 'close-careful' },
    charges: charge1,
    out: O3,
  },
  {
    title: 'Stopped in time',
    caption:
      'The server reports that it stopped. Cancelling only helps before the side effect starts: a card network that already took the charge cannot be told to forget it.',
    line: 35,
    path: '/careful',
    clock: 't 50 ms',
    client: { state: 'done', knows: 'timeout' },
    work: 'stopped',
    charges: charge1,
    out: O4,
  },
  {
    title: 'Two timeouts, one charge',
    caption:
      'Both clients saw the same TimeoutError, yet one payment went through. The timeout protects the client’s time; the server decides what really happened.',
    line: 43,
    path: '/careful',
    clock: 't 150 ms',
    client: { state: 'idle' },
    charges: charge1,
    out: [...O4, 'charged in total: 1'],
  },
]
