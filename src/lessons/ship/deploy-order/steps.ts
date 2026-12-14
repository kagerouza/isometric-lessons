import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on a real PostgreSQL 18 (`node scripts/check-pg-lesson.mjs src/lessons/ship/deploy-order`). Output copied
 * verbatim; identical over three runs. One pg Client plays every version of the app: v1, v2 and v3 are the queries
 * each version sends, and the rolling deploys in between are the comments.
 */
export const code = `const { Client } = require('pg')
const db = new Client()

const run = async (who, sql, args) => {
  try {
    const r = await db.query(sql, args)
    console.log(who, 'ok', r.rowCount)
  } catch (e) {
    console.log(who, 'ERROR', e.message)
  }
}
const sql = (s) => db.query(s)
const alter = (s) => sql('alter table users ' + s)
// What each version of the app sends.
const v1Add = 'insert into users (name) values ($1)'
const v1List = 'select name from users'
const v2Add = 'insert into users (name, full_name)'
  + ' values ($1, $1)'
const v3List = 'select full_name from users'

async function main() {
  await db.connect()
  await sql('create table users (name text)')
  await run('v1', v1Add, ['Ana'])

  // Wrong: rename first, while v1 still runs.
  await alter('rename name to full_name')
  await run('v1', v1List)
  await run('v1', v1Add, ['Ben'])
  await alter('rename full_name to name') // undo

  // Deploy 1, expand: add the column, write both.
  await alter('add full_name text')
  await run('v1', v1Add, ['Ben'])
  await run('v2', v2Add, ['Cy'])
  await run('backfill', 'update users set full_name'
    + ' = name where full_name is null')
  // Deploy 2: read the new column.
  await run('v3', v3List)
  // Deploy 3, contract: no v1 or v2 is left.
  await alter('drop name')
  await run('v3', v3List)
  await db.end()
}
main()`

/** One plate in the scene: a running version, a statement, a column. */
export interface Plate {
  id: string
  label: string
  /** run: in flight now · data: running or stored · ok: worked, compatible · bad: failed · off: idle */
  state: 'run' | 'data' | 'ok' | 'bad' | 'off'
}

export interface Step extends BaseStep {
  left: Plate[]
  mid: Plate[]
  right: Plate[]
}

const OUT = [
  'v1 ok 1',
  'v1 ERROR column "name" does not exist',
  'v1 ERROR column "name" of relation "users" does not exist',
  'v1 ok 1',
  'v2 ok 1',
  'backfill ok 2',
  'v3 ok 3',
  'v3 ok 3',
]
const upTo = (n: number) => OUT.slice(0, n)

const v1 = (state: Plate['state'] = 'data'): Plate => ({ id: 'a-v1', label: 'v1: name', state })
const v2 = (state: Plate['state'] = 'data'): Plate => ({ id: 'a-v2', label: 'v2: both', state })
const v3 = (state: Plate['state'] = 'data'): Plate => ({ id: 'a-v3', label: 'v3: full_name', state })
const name = (state: Plate['state'] = 'data'): Plate => ({ id: 't-name', label: 'name', state })
const full = (state: Plate['state'] = 'data'): Plate => ({ id: 't-full', label: 'full_name', state })
const rows = (n: number): Plate => ({ id: 't-rows', label: `rows: ${n}`, state: 'off' })
const q = (id: string, label: string, state: Plate['state']): Plate => ({ id: `q-${id}`, label, state })

export const steps: Step[] = [
  {
    title: 'Version 1 is live',
    caption:
      'v1 of the app stores a user’s name in a column called name. Every query it sends names that column. Here one pg client plays each version by sending its queries.',
    line: 24,
    left: [v1('run')],
    mid: [q('ins1', 'insert (name)', 'ok')],
    right: [name(), rows(1)],
    out: upTo(1),
  },
  {
    title: 'Rename it in one go',
    caption:
      'v2 wants the column called full_name. The obvious migration renames it, and migrations run before the new code is deployed. For a while, v1 is still the code taking traffic.',
    line: 27,
    left: [v1()],
    mid: [q('ren', 'rename column', 'run')],
    right: [full('run'), rows(1)],
    out: upTo(1),
  },
  {
    title: 'Old code, new schema',
    caption:
      'v1 asks for name, and there is no column called name any more. Every page that lists users fails, from the moment the migration commits until the last v1 server is replaced.',
    line: 28,
    left: [v1('bad')],
    mid: [q('sel', 'select name', 'bad')],
    right: [full(), rows(1)],
    out: upTo(2),
  },
  {
    title: 'Writes fail too',
    caption:
      'Sign-ups fail the same way. A rolling deploy takes minutes, so this is minutes of errors. Deploying the code first doesn’t help: then v2 would ask for a column that doesn’t exist yet.',
    line: 29,
    left: [v1('bad')],
    mid: [q('ins2', 'insert (name)', 'bad')],
    right: [full(), rows(1)],
    out: upTo(3),
  },
  {
    title: 'Expand: add, don’t rename',
    caption:
      'Undo the rename and start again in three deploys. Deploy 1 only adds full_name next to name. Adding a nullable column changes nothing for code that doesn’t know it exists.',
    line: 33,
    left: [v1()],
    mid: [q('add', 'add full_name', 'run')],
    right: [name(), full('ok'), rows(1)],
    out: upTo(3),
  },
  {
    title: 'Old code still works',
    caption:
      'v1 inserts a name exactly as before. Its new row has full_name empty, and that is fine for now: nothing reads full_name yet.',
    line: 34,
    left: [v1('run')],
    mid: [q('ins3', 'insert (name)', 'ok')],
    right: [name(), full(), rows(2)],
    out: upTo(4),
  },
  {
    title: 'v2 writes both',
    caption:
      'Deploy 1 also ships v2, which writes both columns and still reads name. While v1 and v2 run side by side, both keep working.',
    line: 35,
    left: [v1(), v2('run')],
    mid: [q('ins4', 'insert both', 'ok')],
    right: [name(), full(), rows(3)],
    out: upTo(5),
  },
  {
    title: 'Fill the old rows',
    caption:
      'Once no v1 is left, nothing writes name alone any more. A backfill copies name into the rows that are missing full_name: Ana and Ben. Now every row has both.',
    line: 36,
    left: [v2()],
    mid: [q('fill', 'backfill 2 rows', 'ok')],
    right: [name(), full('ok'), rows(3)],
    out: upTo(6),
  },
  {
    title: 'Deploy 2: switch the reads',
    caption:
      'v3 reads full_name and stops writing name. It is safe because every row already has a full_name. If v3 misbehaves, rolling back to v2 is still safe too: name is still there.',
    line: 39,
    left: [v2(), v3('run')],
    mid: [q('read', 'read full_name', 'ok')],
    right: [name(), full(), rows(3)],
    out: upTo(7),
  },
  {
    title: 'Deploy 3: contract',
    caption:
      'Only when no v1 or v2 server is left, and you no longer want to roll back to one, does the last migration drop name. Nothing running uses it.',
    line: 41,
    left: [v3()],
    mid: [q('drop', 'drop name', 'run')],
    right: [full(), rows(3)],
    out: upTo(7),
  },
  {
    title: 'Three deploys, no errors',
    caption:
      'Expand, migrate, contract. Each step works with the code before it and the code after it, so a deploy never has to be instant and never has a broken middle.',
    line: 42,
    left: [v3()],
    mid: [q('read2', 'read full_name', 'ok')],
    right: [full(), rows(3)],
    out: OUT,
  },
]
