import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on PostgreSQL 18 with node-postgres 8 (`node scripts/check-pg-lesson.mjs src/lessons/pg/serializable`, a fresh
 * database per run). Output copied verbatim; identical over three runs. Under Serializable the failure is raised by b's
 * UPDATE (line 15), after a has committed: "could not serialize access due to read/write dependencies among
 * transactions", SQLSTATE 40001. The sample prints only the code.
 */
export const code = `const { Client } = require('pg')
const a = new Client()
const b = new Client()
const sql = (c, text, ...v) => c.query(text, v)
const onCall = async (c) => (await sql(c,
  'select count(*)::int n from doc where on_call',
)).rows[0].n
const none = async () => {}

// Go off call, but only if someone else stays on.
async function leave(c, name, level, meanwhile) {
  await sql(c, \`begin isolation level \${level}\`)
  const n = await onCall(c)
  await meanwhile()
  if (n > 1) await sql(c, \`update doc
    set on_call = false where name = $1\`, name)
  await sql(c, 'commit')
}

async function main() {
  await a.connect(); await b.connect()
  await sql(a,
    'create table doc (name text, on_call bool)')
  const reset = () => sql(a, \`delete from doc;
    insert into doc values
      ('ann', true), ('bo', true)\`)
  await reset()
  const rr = 'repeatable read'
  await leave(b, 'bo', rr,
    () => leave(a, 'ann', rr, none))
  console.log(rr, 'on call:', await onCall(a))

  await reset()
  const s = 'serializable'
  for (let attempt = 1; ; attempt++) {
    try {
      await leave(b, 'bo', s, attempt > 1 ? none
        : () => leave(a, 'ann', s, none))
      break
    } catch (e) {
      await sql(b, 'rollback')
      console.log(\`attempt \${attempt}:\`, e.code)
    }
  }
  console.log(s, 'on call:', await onCall(a))
  await a.end(); await b.end()
}
main()`

export type Who = 'a' | 'b'

export interface Doc {
  name: 'ann' | 'bo'
  onCall: boolean
  /** fresh: written this step · rest: committed earlier. */
  state: 'fresh' | 'rest'
}

export interface Session {
  /** idle · rr / ser: inside a Repeatable Read / Serializable transaction · done: committed · failed: got 40001. */
  tx: 'idle' | 'rr' | 'ser' | 'done' | 'failed'
  /** What its count returned. */
  holds?: string
}

export interface Step extends BaseStep {
  docs: Doc[]
  sessions: Record<Who, Session>
  stmt?: { by: Who; label: string; id: string }
  /** Nobody is on call: the rule both sessions checked is broken. */
  broken?: boolean
}

const idle: Session = { tx: 'idle' }
const D = (ann: boolean, bo: boolean, fresh?: 'ann' | 'bo'): Doc[] => [
  { name: 'ann', onCall: ann, state: fresh === 'ann' ? 'fresh' : 'rest' },
  { name: 'bo', onCall: bo, state: fresh === 'bo' ? 'fresh' : 'rest' },
]
const O1 = ['repeatable read on call: 0']
const O2 = [...O1, 'attempt 1: 40001']
const O3 = [...O2, 'serializable on call: 1']

export const steps: Step[] = [
  {
    title: 'Somebody must stay on call',
    caption:
      'Two doctors are on call, and the rule is that at least one stays. leave() checks the rule before going off call: count who is on call, and update only if it is more than one.',
    line: 27,
    docs: D(true, true),
    sessions: { a: idle, b: idle },
    out: [],
  },
  {
    title: 'b counts two',
    caption:
      'Bo (session b) starts a Repeatable Read transaction and counts the doctors on call: 2. So far it is safe for Bo to leave.',
    line: 13,
    docs: D(true, true),
    sessions: { a: idle, b: { tx: 'rr', holds: 'n = 2' } },
    stmt: { by: 'b', label: 'b: count', id: 'rr-b-count' },
    out: [],
  },
  {
    title: 'Meanwhile a counts two',
    caption:
      'Before Bo writes, Ann (session a) runs the same check in her own transaction. Her snapshot also has both on call: 2.',
    line: 13,
    docs: D(true, true),
    sessions: { a: { tx: 'rr', holds: 'n = 2' }, b: { tx: 'rr', holds: 'n = 2' } },
    stmt: { by: 'a', label: 'a: count', id: 'rr-a-count' },
    out: [],
  },
  {
    title: 'Ann goes off call',
    caption: 'Ann updates her own row and commits. One doctor is left, so the rule still holds.',
    line: 17,
    docs: D(false, true, 'ann'),
    sessions: { a: { tx: 'done', holds: 'n = 2' }, b: { tx: 'rr', holds: 'n = 2' } },
    stmt: { by: 'a', label: 'a: ann off', id: 'rr-a-upd' },
    out: [],
  },
  {
    title: 'Bo goes off call too',
    caption:
      'Bo still believes the count is 2 and updates his own row. It is a different row from Ann\u2019s, so nothing conflicts: Repeatable Read lets the commit through.',
    line: 17,
    docs: D(false, false, 'bo'),
    sessions: { a: idle, b: { tx: 'done', holds: 'n = 2' } },
    stmt: { by: 'b', label: 'b: bo off', id: 'rr-b-upd' },
    broken: true,
    out: [],
  },
  {
    title: 'Write skew',
    caption:
      'Nobody is on call. Each transaction checked the rule and was right about its snapshot, but each changed a row the other had read. No lock and no lost update: a write skew.',
    line: 31,
    docs: D(false, false),
    sessions: { a: idle, b: idle },
    broken: true,
    out: O1,
  },
  {
    title: 'Again, serializable',
    caption:
      'Reset, and run the same race in Serializable transactions. Both count 2 again. Postgres also notes what each one read, so it can check later whether the reads still hold.',
    line: 38,
    docs: D(true, true),
    sessions: { a: { tx: 'ser', holds: 'n = 2' }, b: { tx: 'ser', holds: 'n = 2' } },
    stmt: { by: 'a', label: 'a: count', id: 's-a-count' },
    out: O1,
  },
  {
    title: 'Ann commits first',
    caption:
      'Ann goes off call and commits. Nothing is wrong yet: one transaction on its own can always commit.',
    line: 17,
    docs: D(false, true, 'ann'),
    sessions: { a: { tx: 'done', holds: 'n = 2' }, b: { tx: 'ser', holds: 'n = 2' } },
    stmt: { by: 'a', label: 'a: ann off', id: 's-a-upd' },
    out: O1,
  },
  {
    title: 'Bo\u2019s write is refused',
    caption:
      'Bo read Ann\u2019s row before she changed it, and now writes a row Ann read. No serial order of the two gives that result, so Postgres cancels Bo\u2019s UPDATE with SQLSTATE 40001.',
    line: 15,
    docs: D(false, true),
    sessions: { a: idle, b: { tx: 'failed', holds: 'n = 2' } },
    stmt: { by: 'b', label: 'b: bo off', id: 's-b-upd' },
    out: O1,
  },
  {
    title: 'Roll back, try again',
    caption:
      '40001 means "retry me". The loop rolls back, logs the attempt and runs the whole transaction again, check included. A retry that only repeated the UPDATE would skip the check.',
    line: 42,
    docs: D(false, true),
    sessions: { a: idle, b: idle },
    out: O2,
  },
  {
    title: 'The retry sees the truth',
    caption:
      'Attempt 2 takes a new snapshot that includes Ann\u2019s commit. The count is 1, so Bo stays on call and the transaction commits without writing anything.',
    line: 13,
    docs: D(false, true),
    sessions: { a: idle, b: { tx: 'done', holds: 'n = 1' } },
    stmt: { by: 'b', label: 'b: count', id: 's-b-count2' },
    out: O2,
  },
  {
    title: 'The rule holds',
    caption:
      'One doctor on call. Serializable gives the result of some one-at-a-time order, as long as every transaction is wrapped in a retry loop like this one.',
    line: 45,
    docs: D(false, true),
    sessions: { a: idle, b: idle },
    out: O3,
  },
]
