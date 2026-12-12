import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on PostgreSQL 18 with node-postgres 8 (`node scripts/check-pg-lesson.mjs src/lessons/conc/at-least-once`, a
 * fresh database per run). Output copied verbatim; identical over repeated runs. The broker is simulated by
 * consume(): it hands the same message to the handler until it is acked, and the consumer "crashes" (skips the ack)
 * after the first delivery. The balance and the processed table are real PostgreSQL.
 */
export const code = `const { Client } = require('pg')
const db = new Client()
const q = (text, ...v) => db.query(text, v)
const credit = (n) =>
  q('update acct set balance = balance + $1', n)

// A fake broker: it redelivers until a message is
// acked. The consumer crashes before its first ack.
async function consume(msg, handle) {
  for (let delivery = 1; ; delivery++) {
    await handle(msg)
    if (delivery === 1) continue // crash: no ack
    return delivery // ack
  }
}

// Handler 1: apply the effect.
const plain = (msg) => credit(msg.amount)

// Handler 2: the id and the effect commit together.
async function once(msg) {
  await q('begin')
  const r = await q(\`insert into processed
    values ($1) on conflict do nothing\`, msg.id)
  if (r.rowCount === 1) await credit(msg.amount)
  await q('commit')
}

const bal = async () => (await q(
  'select balance from acct')).rows[0].balance

async function main() {
  await db.connect()
  await q('create table acct (balance int)')
  await q('create table processed (id text unique)')
  const msg = { id: 'm1', amount: 50 }

  await q('insert into acct values (0)')
  let n = await consume(msg, plain)
  console.log(\`plain: \${n} deliveries\`, await bal())

  await q('update acct set balance = 0')
  n = await consume(msg, once)
  console.log(\`once: \${n} deliveries\`, await bal())
  await db.end()
}
main()`

export interface Step extends BaseStep {
  /** The message waiting in the broker, if not yet acked, and how many times it has been delivered. */
  broker: { queued: boolean; deliveries: number }
  /** What the consumer is doing. */
  consumer: 'idle' | 'handling' | 'crashed' | 'skipped' | 'acked'
  handler?: 'plain' | 'once'
  balance: number
  /** The balance shows a message counted twice. */
  doubled?: boolean
  /** Message ids recorded in the processed table. */
  processed: string[]
  /** What is travelling this step: a delivery to the consumer or a statement to the database. */
  msg?: { to: 'consumer' | 'db'; label: string; id: string }
}

const OUT1 = ['plain: 2 deliveries 100']

export const steps: Step[] = [
  {
    title: 'One message, +50',
    caption:
      'The broker holds one message: credit account m1 with 50. The balance starts at 0. A broker promises to deliver each message at least once, and keeps it until the consumer acks it.',
    line: 38,
    broker: { queued: true, deliveries: 0 },
    consumer: 'idle',
    handler: 'plain',
    balance: 0,
    processed: [],
    out: [],
  },
  {
    title: 'Delivery 1',
    caption: 'The broker hands m1 to the consumer, which runs the plain handler on it.',
    line: 11,
    broker: { queued: true, deliveries: 1 },
    consumer: 'handling',
    handler: 'plain',
    balance: 0,
    processed: [],
    msg: { to: 'consumer', label: 'm1 · try 1', id: 'd1' },
    out: [],
  },
  {
    title: 'The effect happens',
    caption: 'The handler credits 50. The UPDATE commits on its own: the balance is now 50, which is right.',
    line: 18,
    broker: { queued: true, deliveries: 1 },
    consumer: 'handling',
    handler: 'plain',
    balance: 50,
    processed: [],
    msg: { to: 'db', label: '+50', id: 'c1' },
    out: [],
  },
  {
    title: 'Crash before the ack',
    caption:
      'The consumer dies before it can ack: a deploy, an out-of-memory kill, a lost connection to the broker. The broker never heard back, so m1 is still waiting.',
    line: 12,
    broker: { queued: true, deliveries: 1 },
    consumer: 'crashed',
    handler: 'plain',
    balance: 50,
    processed: [],
    out: [],
  },
  {
    title: 'Delivery 2',
    caption:
      'The broker does exactly what it promised and delivers m1 again. From the consumer\u2019s side it is a fresh message; nothing says it was handled before.',
    line: 11,
    broker: { queued: true, deliveries: 2 },
    consumer: 'handling',
    handler: 'plain',
    balance: 50,
    processed: [],
    msg: { to: 'consumer', label: 'm1 · try 2', id: 'd2' },
    out: [],
  },
  {
    title: 'Counted twice',
    caption:
      'The handler credits 50 again and acks. The balance is 100 for one message of 50. At-least-once delivery plus a plain handler is at-least-once effect.',
    line: 40,
    broker: { queued: false, deliveries: 2 },
    consumer: 'acked',
    handler: 'plain',
    balance: 100,
    doubled: true,
    processed: [],
    msg: { to: 'db', label: '+50', id: 'c2' },
    out: OUT1,
  },
  {
    title: 'Remember what you handled',
    caption:
      'Same crash, with the once handler. It opens a transaction and inserts m1 into processed, where id is unique. The insert works, so it credits 50 and commits both together.',
    line: 25,
    broker: { queued: true, deliveries: 1 },
    consumer: 'handling',
    handler: 'once',
    balance: 50,
    processed: ['m1'],
    msg: { to: 'db', label: 'processed m1', id: 'o1' },
    out: OUT1,
  },
  {
    title: 'Crash again',
    caption:
      'The consumer crashes before the ack again, and the broker will redeliver. This time the database already knows m1, because the id committed with the credit.',
    line: 12,
    broker: { queued: true, deliveries: 1 },
    consumer: 'crashed',
    handler: 'once',
    balance: 50,
    processed: ['m1'],
    out: OUT1,
  },
  {
    title: 'The duplicate is skipped',
    caption:
      'On delivery 2 the insert into processed hits the unique id: ON CONFLICT DO NOTHING, rowCount 0. The handler skips the credit and commits. The balance stays 50.',
    line: 25,
    broker: { queued: true, deliveries: 2 },
    consumer: 'skipped',
    handler: 'once',
    balance: 50,
    processed: ['m1'],
    msg: { to: 'db', label: 'processed m1', id: 'o2' },
    out: OUT1,
  },
  {
    title: 'Delivered twice, applied once',
    caption:
      'The ack finally lands. The broker still delivered twice; the consumer made the second one harmless. The id must commit with the effect: in a separate step, a crash between them reopens the gap.',
    line: 44,
    broker: { queued: false, deliveries: 2 },
    consumer: 'acked',
    handler: 'once',
    balance: 50,
    processed: ['m1'],
    out: [...OUT1, 'once: 2 deliveries 50'],
  },
]
