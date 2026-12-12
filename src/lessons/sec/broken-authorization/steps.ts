import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on PostgreSQL 18 with node-postgres 8 (`node scripts/check-pg-lesson.mjs src/lessons/sec/broken-authorization`,
 * which runs it in a fresh database). Output copied verbatim; identical over repeated runs. The handlers are the
 * functions a router would call; `user` stands for the id the session middleware already verified.
 */
export const code = `const { Client } = require('pg')
const db = new Client()
const q = (text, v) => db.query(text, v)

// GET /invoices/:id. \`user\` comes from the session,
// so we know who is asking. We never check it.
async function invoice(user, id) {
  const r = await q(
    'select * from invoices where id = $1', [id])
  return r.rows[0] ?? 404
}

// Fixed: the row must also belong to the caller.
async function invoiceSafe(user, id) {
  const r = await q(\`select * from invoices
    where id = $1 and owner = $2\`, [id, user])
  return r.rows[0] ?? 404
}

async function main() {
  await db.connect()
  await q(\`create table invoices
    (id int, owner text, total int)\`)
  await q(\`insert into invoices values
    (1, 'ana', 120), (2, 'ben', 990)\`)

  // ana is logged in and owns invoice 1.
  console.log('ana, id 1:', await invoice('ana', 1))
  console.log('ana, id 2:', await invoice('ana', 2))
  for (const id of [1, 2, 3])
    console.log(\`safe, id \${id}:\`,
      await invoiceSafe('ana', id))
  await db.end()
}
main()`

/** One condition in the WHERE clause. check: the ownership check · missing: the check that should be there. */
export interface Cond {
  kind: 'code' | 'check' | 'missing'
  label: string
}

/** An invoice row: at rest, returned to its owner, or leaked to someone else. */
export interface Row {
  id: string
  label: string
  state: 'rest' | 'ok' | 'leak'
}

export interface Step extends BaseStep {
  /** The request ana sends this step. */
  ask?: string
  /** What the handler answered. */
  reply?: { label: string; tone: 'ok' | 'leak' | 'none' }
  where: Cond[]
  rows: Row[]
  /** The id that does not exist is being asked for (drawn as an empty slot). */
  ghost?: boolean
}

const rows = (one: Row['state'] = 'rest', two: Row['state'] = 'rest'): Row[] => [
  { id: 'i1', label: '1 · ana · 120', state: one },
  { id: 'i2', label: '2 · ben · 990', state: two },
]

const OPEN: Cond[] = [
  { kind: 'code', label: 'id = $1' },
  { kind: 'missing', label: 'owner = ?' },
]
const SAFE: Cond[] = [
  { kind: 'code', label: 'id = $1' },
  { kind: 'check', label: 'owner = $2' },
]

const A1 = "ana, id 1: { id: 1, owner: 'ana', total: 120 }"
const A2 = "ana, id 2: { id: 2, owner: 'ben', total: 990 }"
const S1 = "safe, id 1: { id: 1, owner: 'ana', total: 120 }"
const S2 = 'safe, id 2: 404'
const S3 = 'safe, id 3: 404'

export const steps: Step[] = [
  {
    title: 'Two invoices, two owners',
    caption:
      'Invoice 1 is ana\u2019s, invoice 2 is ben\u2019s. ana is logged in: the session already proved who is asking, and the handler receives that as user.',
    line: 25,
    where: [],
    rows: rows(),
    out: [],
  },
  {
    title: 'ana opens her invoice',
    caption:
      'GET /invoices/1. The handler looks the row up by id, a proper parameter, and returns it. ana sees her own 120. This is the path every test covers.',
    line: 28,
    ask: 'GET /invoices/1',
    reply: { label: '200 · 120', tone: 'ok' },
    where: [{ kind: 'code', label: 'id = $1' }],
    rows: rows('ok'),
    out: [A1],
  },
  {
    title: 'ana changes the 1 to a 2',
    caption:
      'Same handler, same session, a different number in the URL. The query asks only for id 2, so it gets ben\u2019s invoice and returns it. ana now knows ben\u2019s total.',
    line: 29,
    ask: 'GET /invoices/2',
    reply: { label: '200 · 990', tone: 'leak' },
    where: OPEN,
    rows: rows('rest', 'leak'),
    out: [A1, A2],
  },
  {
    title: 'Logged in is not allowed',
    caption:
      'The handler knew who was asking (user is its first argument) and never used it. Authentication answered who; nothing answered may they. Ids in URLs are guessable, and counting them is trivial.',
    line: 7,
    where: OPEN,
    rows: rows('rest', 'leak'),
    out: [A1, A2],
  },
  {
    title: 'Put the owner in the query',
    caption:
      'invoiceSafe adds and owner = $2 with the session\u2019s user. The database now answers the real question: is there an invoice with this id that belongs to this caller?',
    line: 16,
    ask: 'GET /invoices/1',
    reply: { label: '200 · 120', tone: 'ok' },
    where: SAFE,
    rows: rows('ok'),
    out: [A1, A2, S1],
  },
  {
    title: 'Someone else\u2019s id: 404',
    caption:
      'For id 2 the row exists but fails owner = ana, so no row comes back and the handler answers 404. ben\u2019s invoice never leaves the database.',
    line: 32,
    ask: 'GET /invoices/2',
    reply: { label: '404', tone: 'none' },
    where: SAFE,
    rows: rows(),
    out: [A1, A2, S1, S2],
  },
  {
    title: 'A missing id: also 404',
    caption:
      'Invoice 3 does not exist, and the answer is the same 404. A 403 for “exists, not yours” would let anyone map which ids are real. Same status, same body, for both.',
    line: 32,
    ask: 'GET /invoices/3',
    reply: { label: '404', tone: 'none' },
    where: SAFE,
    rows: rows(),
    ghost: true,
    out: [A1, A2, S1, S2, S3],
  },
  {
    title: 'Every query that takes an id',
    caption:
      'Reads, updates, deletes, exports, the list endpoint: each one scopes by the caller in the same statement. A check in a separate step can be forgotten; a WHERE clause travels with the query.',
    line: 16,
    where: SAFE,
    rows: rows(),
    out: [A1, A2, S1, S2, S3],
  },
]
