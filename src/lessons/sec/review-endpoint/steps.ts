import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on PostgreSQL 18 with node-postgres 8 (`node scripts/check-pg-lesson.mjs src/lessons/sec/review-endpoint`, which
 * runs it in a fresh database). Output copied verbatim; identical over repeated runs. share() is the handler a router
 * would call for POST /api/notes/:id/share; `user` stands for the verified session, `id` for the URL segment and `body`
 * for the parsed JSON. Each reply is cut to 50 characters so the 5 MB one fits on a line. The replay in step 10 was
 * run with a fixed share() (reader required and ≤ 100 chars, one scoped UPDATE … RETURNING, generic 500) against
 * the same six requests: shared "groceries" with cara · 400 · 404 · 400 · 400 · 413, and note 2 stayed ben's.
 */
export const code = `const { Client } = require('pg')
const db = new Client()
const q = (text, v) => db.query(text, v)
const DB_URL = 'pg://app:hunter2@db'

// POST /api/notes/:id/share, as the AI wrote it.
// \`user\` is the logged-in caller.
async function share({ user, id, body }) {
  try {
    const { rows } = await q(
      \`select * from notes where id = \${id}\`)
    const n = { ...rows[0], ...body }
    await q(\`update notes set owner = $1,
      reader = $2 where id = $3\`,
      [n.owner, n.reader, n.id])
    return \`shared "\${n.body}" with \${n.reader}\`
  } catch (e) {
    return \`500 \${e.message} \${DB_URL}\`
  }
}

async function main() {
  await db.connect()
  await q(\`create table notes (id int, owner text,
    body text, reader text)\`)
  await q(\`insert into notes values
    (1, 'ana', 'groceries', null),
    (2, 'ben', 'salary: 9000', null)\`)
  const send = async (id, body = {}) => console.log(
    (await share({ user: 'ana', id, body }))
      .slice(0, 50))

  await send('1', { reader: 'cara' }) // as designed
  await send("0 union select 1, 'ana', body,"
    + " 'cara' from notes where id = 2") // 1.
  await send('2', { reader: 'ana' }) // 2.
  await send('1', { id: 2, owner: 'ana' }) // 3.
  await send('x') // 4.
  await send('1', { reader: 'a'.repeat(5e6) }) // 5.
  const r = await q(\`select id, owner,
    length(reader) from notes order by id\`)
  console.log(r.rows.map((n) => Object.values(n)))
  await db.end()
}
main()`

/** One item of the review checklist: not looked at yet, proven open by a request, or fixed. */
export type Hole = 'unknown' | 'open' | 'fixed'

export interface Note {
  id: string
  label: string
  state: 'rest' | 'ok' | 'leak'
}

export interface Step extends BaseStep {
  /** The request in flight, shown on the request pad. */
  req?: string
  /** What came back, and whether it gave something away. */
  reply?: { label: string; leak: boolean }
  /** The five checklist items, in order of damage. */
  holes: [Hole, Hole, Hole, Hole, Hole]
  /** The item this step is about. */
  focus?: number
  notes: Note[]
  /** The database password from DB_URL. */
  secret: 'rest' | 'leak'
}

const notes = (one: Note = N1, two: Note = N2): Note[] => [one, two]
const N1: Note = { id: 'n1', label: 'note 1 · ana', state: 'rest' }
const N2: Note = { id: 'n2', label: 'note 2 · ben', state: 'rest' }
const READ2: Note = { ...N2, state: 'leak' }
const TAKEN2: Note = { id: 'n2', label: 'note 2 · ana!', state: 'leak' }
const BIG1: Note = { id: 'n1', label: 'note 1 · 5 MB', state: 'leak' }

const O = [
  'shared "groceries" with cara',
  'shared "salary: 9000" with cara',
  'shared "salary: 9000" with ana',
  'shared "groceries" with cara',
  '500 column "x" does not exist pg://app:hunter2@db',
  'shared "groceries" with aaaaaaaaaaaaaaaaaaaaaaaaaa',
  "[ [ 1, 'ana', 5000000 ], [ 2, 'ana', 4 ] ]",
]
const upTo = (n: number) => O.slice(0, n)

export const steps: Step[] = [
  {
    title: 'A plausible endpoint',
    caption:
      'An AI wrote this share handler and it works: load the note, apply the body, save, reply. Review it by following each input (id, body, errors) to where it ends up, not by asking whether it runs.',
    line: 8,
    holes: ['unknown', 'unknown', 'unknown', 'unknown', 'unknown'],
    notes: notes(),
    secret: 'rest',
    out: [],
  },
  {
    title: 'The happy path',
    caption:
      'ana shares her own note 1 with cara. The reply is right and the test the AI wrote would pass. Five requests later, it will have handed out ben\u2019s data and the database password.',
    line: 33,
    req: 'id 1, cara',
    reply: { label: 'shared w/ cara', leak: false },
    holes: ['unknown', 'unknown', 'unknown', 'unknown', 'unknown'],
    notes: notes({ ...N1, state: 'ok' }),
    secret: 'rest',
    out: upTo(1),
  },
  {
    title: '1. The id is glued into SQL',
    caption:
      'Line 11 pastes id into the query text. A UNION reads ben\u2019s note body into the row, and the reply prints it. Worst first: this one reads any table the app can.',
    line: 34,
    req: 'id 0 union …',
    reply: { label: '"salary: 9000"', leak: true },
    holes: ['open', 'unknown', 'unknown', 'unknown', 'unknown'],
    focus: 0,
    notes: notes(N1, READ2),
    secret: 'rest',
    out: upTo(2),
  },
  {
    title: '2. Nobody checks the owner',
    caption:
      'user is a parameter and never used. With a plain id 2, ana shares ben\u2019s note with herself, and the reply shows its body too.',
    line: 36,
    req: 'id 2, ana',
    reply: { label: 'ben\u2019s, to ana', leak: true },
    holes: ['open', 'open', 'unknown', 'unknown', 'unknown'],
    focus: 1,
    notes: notes(N1, READ2),
    secret: 'rest',
    out: upTo(3),
  },
  {
    title: '3. The body is spread over the row',
    caption:
      'Line 12 lets the body override any column, id and owner included. ana sends her own id 1 with id: 2, owner: ana in the body and takes note 2. The reply looks normal.',
    line: 37,
    req: 'id 1 {id: 2}',
    reply: { label: 'looks normal', leak: false },
    holes: ['open', 'open', 'open', 'unknown', 'unknown'],
    focus: 2,
    notes: notes(N1, TAKEN2),
    secret: 'rest',
    out: upTo(4),
  },
  {
    title: '4. The error tells too much',
    caption:
      'id x makes the query fail, and the catch returns the message plus DB_URL: the database user and password, to anyone who sends a bad id. It also confirms the id is glued in.',
    line: 38,
    req: 'id x',
    reply: { label: '500 + password', leak: true },
    holes: ['open', 'open', 'open', 'open', 'unknown'],
    focus: 3,
    notes: notes(N1, TAKEN2),
    secret: 'leak',
    out: upTo(5),
  },
  {
    title: '5. No limit on size',
    caption:
      'A 5 MB reader is stored as is. Nothing caps the body, the field or how often anyone may call: a loop of these fills the disk or the bill.',
    line: 39,
    req: '5 MB reader',
    reply: { label: 'stored', leak: false },
    holes: ['open', 'open', 'open', 'open', 'open'],
    focus: 4,
    notes: notes(BIG1, TAKEN2),
    secret: 'leak',
    out: upTo(6),
  },
  {
    title: 'The damage',
    caption:
      'Note 2 now belongs to ana, note 1 holds 5 million characters, and ben\u2019s salary and the database password went out in replies. Every request was an ordinary POST.',
    line: 42,
    holes: ['open', 'open', 'open', 'open', 'open'],
    notes: notes(BIG1, TAKEN2),
    secret: 'leak',
    out: O,
  },
  {
    title: 'Fix 1 and 2 in one query',
    caption:
      'Make id a parameter and scope by the caller: where id = $1 and owner = $2, with $2 the session\u2019s user, and answer 404 when no row comes back. The UNION is now just a strange id.',
    line: 11,
    holes: ['fixed', 'fixed', 'open', 'open', 'open'],
    notes: notes(BIG1, TAKEN2),
    secret: 'leak',
    out: O,
  },
  {
    title: 'Fix 3, 4 and 5',
    caption:
      'Take only reader from the body and validate it. Log errors in full; reply 500 internal error. Cap sizes and rate-limit the route. Replayed against the fixed handler, the six requests get: shared, 400, 404, 400, 400, 413.',
    line: 12,
    holes: ['fixed', 'fixed', 'fixed', 'fixed', 'fixed'],
    notes: notes(),
    secret: 'rest',
    out: O,
  },
  {
    title: 'The checklist',
    caption:
      'For every endpoint, AI-written or not: where does each input end up, who may do this to this record, which fields may the client set, what does an error reveal, and how big and how often.',
    line: 8,
    holes: ['fixed', 'fixed', 'fixed', 'fixed', 'fixed'],
    notes: notes(),
    secret: 'rest',
    out: O,
  },
]
