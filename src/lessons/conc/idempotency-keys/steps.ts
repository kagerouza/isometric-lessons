import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on PostgreSQL 18 with node-postgres 8 (`node scripts/check-pg-lesson.mjs src/lessons/conc/idempotency-keys`,
 * a fresh database per run). Output copied verbatim; identical over repeated runs. The card provider is simulated:
 * charge() waits 30 ms and counts. "The response is lost" is simulated by ignoring the result (lines 34 and 38).
 * In the Promise.all race the second request's INSERT and SELECT finish well inside the first one's 30 ms charge, so
 * it always finds the key claimed but without a response yet. jsonb stores keys sorted by length, so the stored
 * response prints as { charge: 3, status: 201 }.
 */
export const code = `const { Client } = require('pg')
const wait = require('timers/promises').setTimeout
const db = new Client()
const q = (text, ...v) => db.query(text, v)

// A fake card provider: it counts every charge.
let charges = 0
const charge = () => wait(30).then(() => ++charges)

// 1. No key: the retry is a second charge.
const pay = async () =>
  ({ status: 201, charge: await charge() })

// 2. Claim the key first; store the response.
async function payOnce(key) {
  const claim = await q(\`insert into idem (key)
    values ($1) on conflict do nothing\`, key)
  if (claim.rowCount === 0) {
    const r = await q(\`select response from idem
      where key = $1\`, key)
    return r.rows[0].response ?? { status: 409 }
  }
  const res = { status: 201 }
  res.charge = await charge()
  await q(\`update idem set response = $2
    where key = $1\`, key, res)
  return res
}

async function main() {
  await db.connect()
  await q(\`create table idem
    (key text primary key, response jsonb)\`)
  await pay() // the response is lost on the way
  await pay() // so the client retries
  console.log('no key, charges:', charges)

  await payOnce('k1') // the response is lost again
  const retry = await payOnce('k1')
  console.log('retry:', retry, 'charges:', charges)

  const both = await Promise.all(
    [payOnce('k2'), payOnce('k2')])
  console.log('at once:', both.map((r) => r.status))
  console.log('charges:', charges)
  await db.end()
}
main()`

export interface Step extends BaseStep {
  /** What the client has heard back; tone says whether it is good news. */
  client: { state: string; tone: 'idle' | 'wait' | 'ok' | 'bad' }
  /** Rows of the idem table: key and stored response (pending while the first request is still charging). */
  keys: { key: string; resp?: string }[]
  /** Charges the provider has made; dup marks a charge for a payment already charged. */
  charges: { n: number; dup?: boolean }[]
  /** The request or statement arriving this step, and where it goes. */
  msg?: { to: 'table' | 'provider'; label: string; id: string }
  /** Highlight the key row that decided this step. */
  hit?: string
}

const OUT1 = ['no key, charges: 2']
const OUT2 = [...OUT1, 'retry: { charge: 3, status: 201 } charges: 3']

export const steps: Step[] = [
  {
    title: 'A charge, and silence',
    caption:
      'pay() asks the provider to charge the card. The charge succeeds, but the response is lost on the way back: a timeout, a dropped connection. The client only knows it heard nothing.',
    line: 34,
    client: { state: 'no answer', tone: 'bad' },
    keys: [],
    charges: [{ n: 1 }],
    msg: { to: 'provider', label: 'charge', id: 'p1' },
    out: [],
  },
  {
    title: 'The retry charges again',
    caption:
      'So the client does the sensible thing and retries. The server cannot tell a retry from a new payment, so the provider charges the card a second time.',
    line: 35,
    client: { state: '201 · #2', tone: 'ok' },
    keys: [],
    charges: [{ n: 1 }, { n: 2, dup: true }],
    msg: { to: 'provider', label: 'charge', id: 'p2' },
    out: [],
  },
  {
    title: 'Two charges, one payment',
    caption:
      'Every part behaved correctly, and the customer paid twice. Retrying is the only safe reaction to silence, so the server must make retries harmless.',
    line: 36,
    client: { state: 'idle', tone: 'idle' },
    keys: [],
    charges: [{ n: 1 }, { n: 2, dup: true }],
    out: OUT1,
  },
  {
    title: 'Claim the key first',
    caption:
      'payOnce() gets a key the client generated once for this payment, k1. Before charging, it inserts the key. The primary key means only one request can ever claim it.',
    line: 17,
    client: { state: 'waiting', tone: 'wait' },
    keys: [{ key: 'k1', resp: 'pending' }],
    charges: [{ n: 1 }, { n: 2, dup: true }],
    msg: { to: 'table', label: 'insert k1', id: 'k1-claim' },
    hit: 'k1',
    out: OUT1,
  },
  {
    title: 'Charge, then store the answer',
    caption:
      'The claim worked, so this request charges (#3) and saves the response next to the key. Then the response is lost again, just like before.',
    line: 26,
    client: { state: 'no answer', tone: 'bad' },
    keys: [{ key: 'k1', resp: '201 · #3' }],
    charges: [{ n: 1 }, { n: 2, dup: true }, { n: 3 }],
    msg: { to: 'provider', label: 'charge', id: 'p3' },
    hit: 'k1',
    out: OUT1,
  },
  {
    title: 'The retry gets the first answer',
    caption:
      'The client retries with the same key. The insert finds k1 taken (rowCount 0), so the request reads the stored response and returns it. No new charge.',
    line: 21,
    client: { state: '201 · #3', tone: 'ok' },
    keys: [{ key: 'k1', resp: '201 · #3' }],
    charges: [{ n: 1 }, { n: 2, dup: true }, { n: 3 }],
    msg: { to: 'table', label: 'insert k1', id: 'k1-retry' },
    hit: 'k1',
    out: OUT1,
  },
  {
    title: 'Same response, same charge',
    caption:
      'The retry printed charge 3 and the count is still 3. For the client, a retry with the key is indistinguishable from getting the first response.',
    line: 40,
    client: { state: '201 · #3', tone: 'ok' },
    keys: [{ key: 'k1', resp: '201 · #3' }],
    charges: [{ n: 1 }, { n: 2, dup: true }, { n: 3 }],
    out: OUT2,
  },
  {
    title: 'Two requests at once',
    caption:
      'Now a retry arrives while the first request is still charging: the client gave up too early. Both send the same key k2. The first INSERT claims it.',
    line: 17,
    client: { state: 'waiting ×2', tone: 'wait' },
    keys: [
      { key: 'k1', resp: '201 · #3' },
      { key: 'k2', resp: 'pending' },
    ],
    charges: [{ n: 1 }, { n: 2, dup: true }, { n: 3 }],
    msg: { to: 'table', label: 'insert k2', id: 'k2-a' },
    hit: 'k2',
    out: OUT2,
  },
  {
    title: 'In progress: 409',
    caption:
      'The second INSERT finds k2 claimed, but its response is still empty: the first request has not finished charging. Instead of charging too, it answers 409 Conflict: try again later.',
    line: 21,
    client: { state: '409', tone: 'wait' },
    keys: [
      { key: 'k1', resp: '201 · #3' },
      { key: 'k2', resp: 'pending' },
    ],
    charges: [{ n: 1 }, { n: 2, dup: true }, { n: 3 }],
    msg: { to: 'table', label: 'insert k2', id: 'k2-b' },
    hit: 'k2',
    out: OUT2,
  },
  {
    title: 'The first one finishes',
    caption:
      'The first request charges (#4) and stores its response. A later retry with k2 would now get that 201. One payment, one charge.',
    line: 44,
    client: { state: '201 · 409', tone: 'ok' },
    keys: [
      { key: 'k1', resp: '201 · #3' },
      { key: 'k2', resp: '201 · #4' },
    ],
    charges: [{ n: 1 }, { n: 2, dup: true }, { n: 3 }, { n: 4 }],
    msg: { to: 'provider', label: 'charge', id: 'p4' },
    hit: 'k2',
    out: [...OUT2, 'at once: [ 201, 409 ]'],
  },
  {
    title: 'Retry-safe by design',
    caption:
      'The client makes one key per intent and reuses it on every retry. The server claims the key atomically before the side effect and replays the stored answer after it.',
    line: 45,
    client: { state: 'idle', tone: 'idle' },
    keys: [
      { key: 'k1', resp: '201 · #3' },
      { key: 'k2', resp: '201 · #4' },
    ],
    charges: [{ n: 1 }, { n: 2, dup: true }, { n: 3 }, { n: 4 }],
    out: [...OUT2, 'at once: [ 201, 409 ]', 'charges: 4'],
  },
]
