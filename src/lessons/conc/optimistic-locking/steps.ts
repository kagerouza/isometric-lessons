import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on PostgreSQL 18 with node-postgres 8 (`node scripts/check-pg-lesson.mjs src/lessons/conc/optimistic-locking`).
 * Output copied verbatim; identical over repeated runs. Ana and Ben stand for two browser tabs: each loads the
 * document, the user edits for a while (not shown), then saves. One Client sends their statements in order.
 */
export const code = `const { Client } = require('pg')
const db = new Client()
const q = (text, ...v) => db.query(text, v)

const load = async () => (await q(
  'select title, version from docs')).rows[0]

// Write only if nobody saved since we loaded.
const save = (title, version) => q(
  \`update docs set title = $1, version = version + 1
   where version = $2\`, title, version)

async function main() {
  await db.connect()
  await q(\`create table docs
    (title text, version int not null)\`)
  await q(\`insert into docs values ('Draft', 1)\`)

  const ana = await load()
  const ben = await load()
  console.log('loaded:', ana.version, ben.version)

  const r1 = await save('Ana title', ana.version)
  console.log('ana saves:', r1.rowCount)
  const r2 = await save('Ben title', ben.version)
  console.log('ben saves:', r2.rowCount, 'conflict')

  // Reload, show ben what changed, save again.
  const now = await load()
  console.log('reloaded:', now.title, now.version)
  const r3 = await save('Ben title', now.version)
  console.log('ben saves:', r3.rowCount)
  console.log('stored:', await load())
  await db.end()
}
main()`

export type Who = 'ana' | 'ben'

export interface Editor {
  label: string
  /** idle · loaded: holds a copy · saving · saved · conflict: its save matched no row. */
  tone: 'idle' | 'loaded' | 'saving' | 'saved' | 'conflict'
  /** The copy it loaded: title and version. */
  copy?: { title: string; version: number }
}

export interface Step extends BaseStep {
  ana: Editor
  ben: Editor
  row: { title: string; version: number; tone: 'rest' | 'write' }
  stmt?: { id: string; label: string; by: Who }
}

const DRAFT = { title: 'Draft', version: 1 }
const ANA = { title: 'Ana title', version: 2 }
const O1 = ['loaded: 1 1']
const O2 = [...O1, 'ana saves: 1', 'ben saves: 0 conflict']
const O3 = [...O2, 'reloaded: Ana title 2']
const O4 = [...O3, 'ben saves: 1']
const O5 = [...O4, "stored: { title: 'Ben title', version: 3 }"]

export const steps: Step[] = [
  {
    title: 'Ana opens the document',
    caption:
      'The row carries a version number next to its data. Ana’s tab loads the title and the version, 1, and keeps both during the edit.',
    line: 19,
    ana: { label: 'ana: editing', tone: 'loaded', copy: DRAFT },
    ben: { label: 'ben: idle', tone: 'idle' },
    row: { ...DRAFT, tone: 'rest' },
    stmt: { id: 'load-ana', label: 'select', by: 'ana' },
    out: [],
  },
  {
    title: 'Ben opens it too',
    caption:
      'Ben loads the same row and gets version 1 as well. Neither tab locks anything: they may edit for minutes, and holding a row lock that long would stall everyone.',
    line: 21,
    ana: { label: 'ana: editing', tone: 'loaded', copy: DRAFT },
    ben: { label: 'ben: editing', tone: 'loaded', copy: DRAFT },
    row: { ...DRAFT, tone: 'rest' },
    stmt: { id: 'load-ben', label: 'select', by: 'ben' },
    out: O1,
  },
  {
    title: 'Ana saves against version 1',
    caption:
      'save() updates only where version = 1, the version Ana loaded, and bumps it to 2 in the same statement. It matches, so one row changes.',
    line: 24,
    ana: { label: 'ana: 1 row', tone: 'saved', copy: DRAFT },
    ben: { label: 'ben: editing', tone: 'loaded', copy: DRAFT },
    row: { ...ANA, tone: 'write' },
    stmt: { id: 'save-ana', label: 'where v = 1', by: 'ana' },
    out: [...O1, 'ana saves: 1'],
  },
  {
    title: 'Ben saves against version 1',
    caption:
      'Ben’s update also says where version = 1, but the row is at 2 now. No row matches, nothing is written, and rowCount is 0. Ana’s title survives.',
    line: 26,
    ana: { label: 'ana: 1 row', tone: 'saved', copy: DRAFT },
    ben: { label: 'ben: 0 rows', tone: 'conflict', copy: DRAFT },
    row: { ...ANA, tone: 'rest' },
    stmt: { id: 'save-ben', label: 'where v = 1', by: 'ben' },
    out: O2,
  },
  {
    title: 'The check and the write are one statement',
    caption:
      'The version test is in the UPDATE’s WHERE, so the database checks and writes in one step. A SELECT of the version before the UPDATE would reopen the gap.',
    line: 11,
    ana: { label: 'ana: 1 row', tone: 'saved', copy: DRAFT },
    ben: { label: 'ben: 0 rows', tone: 'conflict', copy: DRAFT },
    row: { ...ANA, tone: 'rest' },
    out: O2,
  },
  {
    title: 'Ben reloads',
    caption:
      'rowCount 0 is the signal. Ben’s tab loads the row again and gets Ana’s title at version 2. A real app shows Ben what changed and lets Ben merge.',
    line: 30,
    ana: { label: 'ana: done', tone: 'idle' },
    ben: { label: 'ben: merging', tone: 'loaded', copy: ANA },
    row: { ...ANA, tone: 'rest' },
    stmt: { id: 'reload-ben', label: 'select', by: 'ben' },
    out: O3,
  },
  {
    title: 'Ben saves against version 2',
    caption: 'This time the version Ben holds is the one stored, so the update matches and the row moves to version 3.',
    line: 32,
    ana: { label: 'ana: done', tone: 'idle' },
    ben: { label: 'ben: 1 row', tone: 'saved', copy: ANA },
    row: { title: 'Ben title', version: 3, tone: 'write' },
    stmt: { id: 'save-ben2', label: 'where v = 2', by: 'ben' },
    out: O4,
  },
  {
    title: 'Every save saw the latest version',
    caption:
      'Version 3 holds Ben’s title, written by someone who had seen Ana’s. Without the check, Ben’s first save would have erased Ana’s and nobody would have known.',
    line: 33,
    ana: { label: 'ana: done', tone: 'idle' },
    ben: { label: 'ben: done', tone: 'idle' },
    row: { title: 'Ben title', version: 3, tone: 'rest' },
    out: O5,
  },
  {
    title: 'Optimistic: check at the end',
    caption:
      'No lock is held while people think; conflicts are found at write time. Use it when they are rare. When they are common, retrying wastes work: lock or queue instead.',
    ana: { label: 'ana: done', tone: 'idle' },
    ben: { label: 'ben: done', tone: 'idle' },
    row: { title: 'Ben title', version: 3, tone: 'rest' },
    out: O5,
  },
]
