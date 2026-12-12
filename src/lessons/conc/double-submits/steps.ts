import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on PostgreSQL 18 with node-postgres 8 and Node 20's fetch (`node scripts/check-pg-lesson.mjs
 * src/lessons/conc/double-submits`, which runs it in a fresh database). Output copied verbatim; identical over repeated
 * runs. The two clicks are two fetch calls started together; the server is a local http server in the same script,
 * and one pg Client runs the two requests' queries in the order they arrive.
 */
export const code = `const http = require('node:http')
const { Client } = require('pg')
const db = new Client()

// POST /orders: store it, answer with the order id.
async function createOrder(req, res) {
  let body = ''
  for await (const chunk of req) body += chunk
  const { item, requestId } = JSON.parse(body)
  let r = await db.query(
    \`insert into orders (request_id, item)
     values ($1, $2) on conflict (request_id)
     do nothing returning id\`, [requestId, item])
  if (r.rowCount === 0) r = await db.query(
    'select id from orders where request_id = $1',
    [requestId])
  res.end(String(r.rows[0].id))
}
const server = http.createServer(createOrder)
let base
const post = (body) => fetch(\`\${base}/orders\`, {
  method: 'POST', body: JSON.stringify(body),
}).then((res) => res.text())
const twice = (b) => Promise.all([post(b), post(b)])

async function main() {
  await db.connect()
  await db.query(\`create table orders (id serial,
    request_id text unique, item text)\`)
  server.listen(0)
  base = \`http://localhost:\${server.address().port}\`

  const plain = { item: 'lamp' }
  console.log('no id:', await twice(plain))

  // Two clicks, one id made when the form loaded.
  const form = { item: 'lamp', requestId: 'f-7c1' }
  console.log('with id:', await twice(form))

  const n = await db.query(
    'select count(*)::int as n from orders')
  console.log('orders stored:', n.rows[0].n)
  server.close(); await db.end()
}
main()`

export type Who = 'a' | 'b'

export interface Click {
  /** idle · sent (waiting for the answer) · answered (an order id came back). */
  state: 'idle' | 'sent' | 'answered'
  /** The order id this click got back, shown as a block on its pad. */
  got?: string
  /** The id it got is a second order for the same intent. */
  dup?: boolean
}

export interface Step extends BaseStep {
  /** Rows in the orders table that this part of the run is about; dup marks a second order for one intent. */
  rows: { id: string; label: string; dup?: boolean }[]
  /** Whether the requests carry a request id (and the unique index on it matters). */
  withId: boolean
  clicks: Record<Who, Click>
  /** The statement arriving at the table this step. */
  stmt?: { by: Who; label: string; id: string }
  /** The unique index turned the second insert away. */
  refused?: boolean
}

const idle: Click = { state: 'idle' }
const OUT1 = ["no id: [ '1', '2' ]"]
const OUT2 = [...OUT1, "with id: [ '3', '3' ]"]

export const steps: Step[] = [
  {
    title: 'Two clicks, two requests',
    caption:
      'The buyer clicks Order twice because the page looked stuck. The browser sends two identical POSTs. From the server, they look like two buyers who want the same lamp.',
    line: 34,
    withId: false,
    rows: [],
    clicks: { a: { state: 'sent' }, b: { state: 'sent' } },
    out: [],
  },
  {
    title: 'The first one inserts',
    caption:
      'The first request inserts an order. Its request_id is NULL because the form sent none, so ON CONFLICT has nothing to compare. Order 1 is stored.',
    line: 13,
    withId: false,
    rows: [{ id: 'o1', label: '#1 lamp' }],
    clicks: { a: { state: 'sent' }, b: { state: 'sent' } },
    stmt: { by: 'a', label: '1: insert', id: 'ins-a1' },
    out: [],
  },
  {
    title: 'So does the second',
    caption:
      'The second insert also has a NULL request_id. A unique index never treats two NULLs as equal, so nothing conflicts and order 2 is stored.',
    line: 13,
    withId: false,
    rows: [
      { id: 'o1', label: '#1 lamp' },
      { id: 'o2', label: '#2 lamp', dup: true },
    ],
    clicks: { a: { state: 'sent' }, b: { state: 'sent' } },
    stmt: { by: 'b', label: '2: insert', id: 'ins-b1' },
    out: [],
  },
  {
    title: 'Two orders for one intent',
    caption:
      'Each click gets its own order id back. The buyer will be charged twice and shipped two lamps. Disabling the button helps, but a slow network, a reload or a retry still sends a second request.',
    line: 34,
    withId: false,
    rows: [
      { id: 'o1', label: '#1 lamp' },
      { id: 'o2', label: '#2 lamp', dup: true },
    ],
    clicks: { a: { state: 'answered', got: 'order 1' }, b: { state: 'answered', got: 'order 2', dup: true } },
    out: OUT1,
  },
  {
    title: 'An id per intent',
    caption:
      'The form makes a request id once, when it loads, and every submit of that form sends it. Both clicks now carry f-7c1, so the unique index on request_id finally has something to compare.',
    line: 37,
    withId: true,
    rows: [],
    clicks: { a: { state: 'sent' }, b: { state: 'sent' } },
    out: OUT1,
  },
  {
    title: 'The first one inserts',
    caption:
      'The first request inserts f-7c1 and RETURNING hands back its id: order 3. That is the order the buyer meant.',
    line: 13,
    withId: true,
    rows: [{ id: 'o3', label: '#3 f-7c1' }],
    clicks: { a: { state: 'sent' }, b: { state: 'sent' } },
    stmt: { by: 'a', label: '1: insert', id: 'ins-a2' },
    out: OUT1,
  },
  {
    title: 'The second one conflicts',
    caption:
      'The second insert finds f-7c1 already in the unique index. DO NOTHING skips it, so no order is created and rowCount is 0.',
    line: 13,
    withId: true,
    rows: [{ id: 'o3', label: '#3 f-7c1' }],
    clicks: { a: { state: 'answered', got: 'order 3' }, b: { state: 'sent' } },
    stmt: { by: 'b', label: '2: insert', id: 'ins-b2' },
    refused: true,
    out: OUT1,
  },
  {
    title: 'It answers with the first order',
    caption:
      'Instead of an error, the server looks up the order that request id already made and returns it. To the second click, it looks exactly like success.',
    line: 16,
    withId: true,
    rows: [{ id: 'o3', label: '#3 f-7c1' }],
    clicks: { a: { state: 'answered', got: 'order 3' }, b: { state: 'sent' } },
    stmt: { by: 'b', label: '2: select id', id: 'sel-b2' },
    out: OUT1,
  },
  {
    title: 'Same answer, one order',
    caption:
      'Both clicks get order 3. The browser can show either response; the buyer sees one order whichever arrives first.',
    line: 38,
    withId: true,
    rows: [{ id: 'o3', label: '#3 f-7c1' }],
    clicks: { a: { state: 'answered', got: 'order 3' }, b: { state: 'answered', got: 'order 3' } },
    out: OUT2,
  },
  {
    title: 'Three orders, two meant',
    caption:
      'The count covers both parts: orders 1 and 2 from the clicks without an id, order 3 from the form with one. Make the id when the intent starts, not on each click, and let a unique index spot the repeat.',
    line: 42,
    withId: true,
    rows: [{ id: 'o3', label: '#3 f-7c1' }],
    clicks: { a: idle, b: idle },
    out: [...OUT2, 'orders stored: 3'],
  },
]
