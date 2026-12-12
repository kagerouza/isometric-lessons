import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on PostgreSQL 18 with node-postgres 8 (`node scripts/check-pg-lesson.mjs src/lessons/pg/pagination`, which runs
 * it in a fresh database). Output copied verbatim; identical over repeated runs. plan() runs EXPLAIN (ANALYZE,
 * BUFFERS OFF, COSTS OFF, TIMING OFF, SUMMARY OFF) and prints each plan node with its real "actual rows" count, so the
 * console shows rows produced, not timings. The scene's ten index slices each stand for 10 000 ids.
 */
export const code = `const { Client } = require('pg')
const db = new Client()
const ids = async (sql) => (await db.query(sql))
  .rows.map((r) => r.id).join(' ')
// Each plan node, with the rows it really returned.
const plan = async (q) => (await db.query(
  \`explain (analyze, buffers off, costs off,
   timing off, summary off) \${q}\`)).rows
  .map((r) => r['QUERY PLAN'])
  .filter((l) => l.includes('actual rows'))
  .map((l) => l.replace(/^[ ->]*/, '')
    .replace(/ using \\S+ on \\S+/, '')
    .replace(/ \\(actual rows=(\\d+).*/, ': $1'))
  .join(' · ')

async function main() {
  await db.connect()
  await db.query(\`create table posts as
    select g as id
    from generate_series(1, 100000) g\`)
  await db.query(
    'alter table posts add primary key (id)')
  await db.query('analyze posts')
  const newest =
    'select id from posts order by id desc'

  console.log('offset', await plan(
    \`\${newest} offset 49990 limit 10\`))
  console.log('keyset', await plan(
    'select id from posts where id < 50011' +
    ' order by id desc limit 10'))

  console.log('page 1:', await ids(
    \`\${newest} limit 3\`))
  await db.query(
    'insert into posts values (100001)')
  console.log('offset page 2:',
    await ids(\`\${newest} offset 3 limit 3\`))
  console.log('keyset page 2:', await ids(
    \`select id from posts where id < 99998
     order by id desc limit 3\`))
  await db.end()
}
main()`

/** One slice of the primary key index (10 000 ids), read newest first. */
export type Slice = 'idle' | 'read' | 'thrown'

export interface Step extends BaseStep {
  /** Ten slices of the index, from the newest ids (100k) down to the oldest (1). */
  slices: Slice[]
  /** The slice whose last 10 entries are the rows the query returned. */
  hit?: number
  /** The counter plate: rows the scan produced and rows the query returned. */
  scan?: { read: string; returned: string }
  /** The newest ids, in order, as the list a reader pages through. */
  list: number[]
  /** Ids on the page being shown, and how they look: page (fresh), repeat (already seen), new. */
  marks: Record<number, 'page' | 'repeat' | 'new'>
}

const IDLE: Slice[] = Array(10).fill('idle')
const AT_REST: Slice[] = Array(10).fill('read')
const OFFSET: Slice[] = ['thrown', 'thrown', 'thrown', 'thrown', 'thrown', 'idle', 'idle', 'idle', 'idle', 'idle']
const KEYSET = IDLE
const BEFORE = [100000, 99999, 99998, 99997, 99996, 99995]
const AFTER = [100001, ...BEFORE]

const O1 = ['offset Limit: 10 · Index Only Scan Backward: 50000']
const O2 = [...O1, 'keyset Limit: 10 · Index Only Scan Backward: 10']
const O3 = [...O2, 'page 1: 100000 99999 99998']
const O4 = [...O3, 'offset page 2: 99998 99997 99996']
const O5 = [...O4, 'keyset page 2: 99997 99996 99995']

export const steps: Step[] = [
  {
    title: '100 000 posts and a primary key',
    caption:
      'The table holds ids 1 to 100 000, with a B-tree index on id. Each slice on the back row stands for 10 000 index entries, newest on the left.',
    line: 22,
    slices: AT_REST,
    list: BEFORE,
    marks: {},
    out: [],
  },
  {
    title: 'Newest first means reading backward',
    caption:
      'order by id desc can walk the same index from its high end. No sort is needed: the index already holds the ids in order.',
    line: 25,
    slices: IDLE,
    list: BEFORE,
    marks: {},
    out: [],
  },
  {
    title: 'OFFSET still reads every skipped row',
    caption:
      'Page 5000 of 10 rows: offset 49990 limit 10. The index scan produces 50 000 rows, and Limit throws away the first 49 990. Only the last 10 reach you.',
    line: 28,
    slices: OFFSET,
    hit: 4,
    scan: { read: '50000', returned: '10' },
    list: BEFORE,
    marks: {},
    out: O1,
  },
  {
    title: 'The cost grows with the page number',
    caption:
      'Page 1 reads 10 rows, page 5000 reads 50 000. Deep pages get slower in a straight line, and every one of those rows is work the server does and discards.',
    line: 28,
    slices: OFFSET,
    hit: 4,
    scan: { read: '50000', returned: '10' },
    list: BEFORE,
    marks: {},
    out: O1,
  },
  {
    title: 'Keyset: start after the last id seen',
    caption:
      'The same page, asked differently: where id < 50011, the last id on the previous page. The index seeks straight to 50010 and reads 10 entries, then stops.',
    line: 31,
    slices: KEYSET,
    hit: 4,
    scan: { read: '10', returned: '10' },
    list: BEFORE,
    marks: {},
    out: O2,
  },
  {
    title: 'Page 1 of the feed',
    caption: 'Now pages of 3. A reader loads page 1 and sees the three newest posts: 100000, 99999 and 99998.',
    line: 34,
    slices: IDLE,
    list: BEFORE,
    marks: { 100000: 'page', 99999: 'page', 99998: 'page' },
    out: O3,
  },
  {
    title: 'A new post arrives',
    caption:
      'Before the reader asks for page 2, someone publishes post 100001. It goes to the front of the list, and every other post moves one place back.',
    line: 36,
    slices: IDLE,
    list: AFTER,
    marks: { 100001: 'new' },
    out: O3,
  },
  {
    title: 'OFFSET 3 shows 99998 again',
    caption:
      'Page 2 skips the first three rows of the list as it is now. 99998 has slid into fourth place, so the reader sees it twice. Deleting a row would make one vanish instead.',
    line: 38,
    slices: IDLE,
    list: AFTER,
    marks: { 100001: 'new', 99998: 'repeat', 99997: 'page', 99996: 'page' },
    out: O4,
  },
  {
    title: 'Keyset continues where the reader left off',
    caption:
      'where id < 99998 asks for posts older than the last one seen. New rows at the front can’t shift that, so page 2 is 99997, 99996 and 99995.',
    line: 41,
    slices: IDLE,
    list: AFTER,
    marks: { 100001: 'new', 99997: 'page', 99996: 'page', 99995: 'page' },
    out: O5,
  },
  {
    title: 'Pass the cursor, not the page number',
    caption:
      'Keyset pagination costs the same on every page and never repeats or skips rows. The price: no jumping to page 5000, only next and previous. Sort by a unique key, or add one as a tiebreaker.',
    slices: KEYSET,
    hit: 4,
    scan: { read: '10', returned: '10' },
    list: AFTER,
    marks: { 100001: 'new', 99997: 'page', 99996: 'page', 99995: 'page' },
    out: O5,
  },
]
