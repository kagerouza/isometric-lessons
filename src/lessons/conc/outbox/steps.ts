import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on PostgreSQL 18 with node-postgres 8 (`node scripts/check-pg-lesson.mjs src/lessons/conc/outbox`, a fresh
 * database per run). Output copied verbatim; identical over repeated runs. The broker is simulated: publish() throws
 * while `down` is true and otherwise appends to `sent`. The relay's crash is simulated by returning before the
 * delete (`relay(true)`). The orders and outbox tables are real PostgreSQL.
 */
export const code = `const { Client } = require('pg')
const db = new Client()
const q = (text, ...v) => db.query(text, v)

// A fake broker that is down while \`down\` is true.
const sent = []
let down = true
const publish = async (event) => {
  if (down) throw new Error('broker down')
  sent.push(event)
}

// 1. Dual write: save the order, then publish.
async function placeOrder(id) {
  await q('insert into orders values ($1)', id)
  await publish(\`order \${id}\`)
}

// 2. Outbox: the event commits with the order.
async function placeOrderOutbox(id) {
  await q('begin')
  await q('insert into orders values ($1)', id)
  await q('insert into outbox values ($1)', id)
  await q('commit')
}

// The relay publishes each row, then deletes it.
async function relay(crash) {
  const r = await q('select id from outbox')
  for (const { id } of r.rows) {
    await publish(\`order \${id}\`)
    if (crash) return // dies before the delete
    await q('delete from outbox where id = $1', id)
  }
}

async function main() {
  await db.connect()
  await q(\`create table orders (id int primary key);
    create table outbox (id int primary key)\`)
  const log = (e) => console.log(e.message)
  await placeOrder(1).catch(log)
  const { rows } = await q('select * from orders')
  console.log('orders:', rows.length, 'sent:', sent)

  await placeOrderOutbox(2)
  await relay().catch(log) // broker still down
  down = false
  await relay(true) // publishes, then dies
  await relay()
  console.log('sent:', sent)
  await db.end()
}
main()`

export interface Step extends BaseStep {
  /** What the app is doing. */
  app: { label: string; tone: 'idle' | 'run' | 'fail' | 'ok' }
  /** Committed order ids; lost marks an order whose event never left. */
  orders: { id: number; lost?: boolean }[]
  /** Rows in the outbox table. */
  outbox: number[]
  broker: 'down' | 'up'
  /** Events the broker has accepted; dup marks a second copy. */
  sent: { id: string; dup?: boolean }[]
  /** What is travelling this step. failed: it bounced. */
  msg?: { to: 'db' | 'broker'; label: string; id: string; failed?: boolean }
}

const L1 = ['broker down', 'orders: 1 sent: []']

export const steps: Step[] = [
  {
    title: 'Save the order',
    caption:
      'placeOrder(1) inserts the order. With no transaction around it, the INSERT commits on its own: order 1 now exists for good.',
    line: 15,
    app: { label: 'placeOrder 1', tone: 'run' },
    orders: [{ id: 1 }],
    outbox: [],
    broker: 'down',
    sent: [],
    msg: { to: 'db', label: 'insert order 1', id: 'o1' },
    out: [],
  },
  {
    title: 'The publish fails',
    caption:
      'Next it publishes "order 1" so other services hear about it. The broker is down and the call throws. The order is committed; its event is gone.',
    line: 16,
    app: { label: 'broker down', tone: 'fail' },
    orders: [{ id: 1, lost: true }],
    outbox: [],
    broker: 'down',
    sent: [],
    msg: { to: 'broker', label: 'order 1', id: 'e1', failed: true },
    out: ['broker down'],
  },
  {
    title: 'Two systems disagree',
    caption:
      'One order in the database, nothing on the broker. Shipping will never hear about order 1. Publishing first is no better: a failed INSERT after it announces an order that never existed.',
    line: 44,
    app: { label: 'idle', tone: 'idle' },
    orders: [{ id: 1, lost: true }],
    outbox: [],
    broker: 'down',
    sent: [],
    out: L1,
  },
  {
    title: 'Write the event with the order',
    caption:
      'placeOrderOutbox(2) inserts the order and an outbox row in one transaction. Both commit or neither does, and the broker is not involved at all.',
    line: 24,
    app: { label: 'commit', tone: 'ok' },
    orders: [{ id: 1, lost: true }, { id: 2 }],
    outbox: [2],
    broker: 'down',
    sent: [],
    msg: { to: 'db', label: 'order+outbox 2', id: 'o2' },
    out: L1,
  },
  {
    title: 'The relay tries',
    caption:
      'A separate relay reads the outbox and publishes each row. The broker is still down, so the publish throws, and the row simply stays in the outbox.',
    line: 47,
    app: { label: 'relay', tone: 'run' },
    orders: [{ id: 1, lost: true }, { id: 2 }],
    outbox: [2],
    broker: 'down',
    sent: [],
    msg: { to: 'broker', label: 'order 2', id: 'e2a', failed: true },
    out: [...L1, 'broker down'],
  },
  {
    title: 'The broker is back',
    caption: 'The next relay run publishes "order 2", and this time the broker accepts it.',
    line: 49,
    app: { label: 'relay', tone: 'run' },
    orders: [{ id: 1, lost: true }, { id: 2 }],
    outbox: [2],
    broker: 'up',
    sent: [{ id: 'order 2' }],
    msg: { to: 'broker', label: 'order 2', id: 'e2b' },
    out: [...L1, 'broker down'],
  },
  {
    title: 'The relay dies before the delete',
    caption:
      'The relay crashes after publishing but before deleting the row. Publishing and deleting are two systems again, so this gap cannot be closed; the outbox only moves it to a safe place.',
    line: 32,
    app: { label: 'relay crashed', tone: 'fail' },
    orders: [{ id: 1, lost: true }, { id: 2 }],
    outbox: [2],
    broker: 'up',
    sent: [{ id: 'order 2' }],
    out: [...L1, 'broker down'],
  },
  {
    title: 'Published again',
    caption:
      'The next run finds row 2 still there and publishes it again, then deletes it. Nothing is ever lost, but the event went out twice.',
    line: 50,
    app: { label: 'relay', tone: 'run' },
    orders: [{ id: 1, lost: true }, { id: 2 }],
    outbox: [],
    broker: 'up',
    sent: [{ id: 'order 2' }, { id: 'order 2', dup: true }],
    msg: { to: 'broker', label: 'order 2', id: 'e2c' },
    out: [...L1, 'broker down'],
  },
  {
    title: 'At least once, on purpose',
    caption:
      'The outbox trades "maybe never" for "at least once". That is the better deal: consumers dedupe by event id, as in the at-least-once lesson.',
    line: 51,
    app: { label: 'idle', tone: 'idle' },
    orders: [{ id: 1, lost: true }, { id: 2 }],
    outbox: [],
    broker: 'up',
    sent: [{ id: 'order 2' }, { id: 'order 2', dup: true }],
    out: [...L1, 'broker down', "sent: [ 'order 2', 'order 2' ]"],
  },
]
