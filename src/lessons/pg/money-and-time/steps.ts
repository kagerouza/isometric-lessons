import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on PostgreSQL 18 with node-postgres 8 (`node scripts/check-pg-lesson.mjs src/lessons/pg/money-and-time`, which
 * runs it in a fresh database). Output copied verbatim; identical over repeated runs. The sample sets the session time
 * zone itself (UTC, then Asia/Baku, which is UTC+4 with no daylight saving), so the output does not depend on the
 * machine. It never prints a plain timestamp parsed by node-postgres: that one is read in the Node process's own
 * local zone and would differ between machines (see the Traps).
 */
export const code = `const { Client } = require('pg')
const db = new Client()
const one = async (sql) =>
  (await db.query(sql)).rows[0]

async function main() {
  await db.connect()
  await db.query("set time zone 'UTC'")
  await db.query(\`create table pay (
    f float8, n numeric(12, 2),
    t timestamp, tz timestamptz)\`)
  await db.query(\`insert into pay
    select 0.1, 0.1, now(), now()
    from generate_series(1, 3)\`)

  const sum = await one(
    'select sum(f) as f, sum(n) as n from pay')
  console.log('float sum:', sum.f)
  console.log('numeric sum:', sum.n, typeof sum.n)

  await db.query(\`update pay set
    t = '2026-03-01 09:00',
    tz = '2026-03-01 09:00'\`)
  await db.query("set time zone 'Asia/Baku'")
  const r = await one(
    'select t::text, tz::text from pay limit 1')
  console.log('timestamp:  ', r.t)
  console.log('timestamptz:', r.tz)

  const { tz } = await one(
    'select tz from pay limit 1')
  console.log('in JS:', tz instanceof Date)
  console.log('instant:', tz.toISOString())
  await db.end()
}
main()`

/** Which pad this step is about. */
export type Zone = 'float' | 'numeric' | 'js' | 'ts' | 'tstz' | 'session'

export interface Step extends BaseStep {
  focus?: Zone
  /** How many 0.1 values each money column holds. */
  rows: number
  /** The float8 sum, shortened for the scene (the console shows it in full). */
  floatSum?: string
  numericSum?: string
  /** The session's TimeZone setting. */
  zone: string
  /** timestamp: the wall-clock text it stores. */
  ts?: string
  /** timestamptz: the instant it stores (always UTC inside), and how this session displays it. */
  tstz?: { stored: string; shown: string }
  /** What node-postgres handed to JavaScript. */
  js: string[]
}

const O1 = ['float sum: 0.30000000000000004']
const O2 = [...O1, 'numeric sum: 0.30 string']
const O3 = [...O2, 'timestamp:   2026-03-01 09:00:00', 'timestamptz: 2026-03-01 13:00:00+04']
const O4 = [...O3, 'in JS: true']
const O5 = [...O4, 'instant: 2026-03-01T09:00:00.000Z']

const money = { rows: 3, floatSum: '0.300…04', numericSum: '0.30' }
const written = { ts: '09:00', tstz: { stored: '09:00 UTC', shown: '09:00+00' } }

export const steps: Step[] = [
  {
    title: 'Pin the session time zone',
    caption:
      'Every connection has a TimeZone setting, taken from the server or the client by default. The sample sets it to UTC first, so the output is the same on every machine.',
    line: 8,
    focus: 'session',
    rows: 0,
    zone: 'UTC',
    js: [],
    out: [],
  },
  {
    title: 'The same 0.1, two types',
    caption:
      'Three rows, each storing 0.1 twice: once as float8, a binary floating-point number, and once as numeric(12, 2), an exact decimal with two digits after the point.',
    line: 13,
    rows: 3,
    zone: 'UTC',
    js: [],
    out: [],
  },
  {
    title: 'float8 adds binary fractions',
    caption:
      '0.1 has no exact binary form, so float8 stores the nearest double. Three of them add up to 0.30000000000000004, the same answer JavaScript gives for 0.1 + 0.1 + 0.1.',
    line: 18,
    focus: 'float',
    rows: 3,
    floatSum: money.floatSum,
    zone: 'UTC',
    js: [],
    out: O1,
  },
  {
    title: 'numeric stays exact',
    caption:
      'numeric adds decimal digits, so the sum is exactly 0.30. node-postgres returns it as the string "0.30": turning it into a JavaScript number would bring the binary error back.',
    line: 19,
    focus: 'numeric',
    ...money,
    zone: 'UTC',
    js: ["'0.30' string"],
    out: O2,
  },
  {
    title: 'Write 09:00 into both',
    caption:
      'Both columns get the text 2026-03-01 09:00. timestamptz reads it in the session zone, UTC, and stores that instant. timestamp stores the wall-clock text and no zone at all.',
    line: 23,
    focus: 'tstz',
    ...money,
    zone: 'UTC',
    ...written,
    js: ["'0.30' string"],
    out: O2,
  },
  {
    title: 'Move the session to Baku',
    caption:
      'Same rows, same connection, new setting: Asia/Baku is UTC+4. Nothing stored changes. Only the way values are read in and shown changes.',
    line: 24,
    focus: 'session',
    ...money,
    zone: 'Asia/Baku',
    ...written,
    js: ["'0.30' string"],
    out: O2,
  },
  {
    title: 'timestamp does not move',
    caption:
      'timestamp still says 09:00. It never knew which 09:00 it was: in Baku, in London, or on the server. Every reader has to guess the zone.',
    line: 27,
    focus: 'ts',
    ...money,
    zone: 'Asia/Baku',
    ...written,
    js: ["'0.30' string"],
    out: O3.slice(0, -1),
  },
  {
    title: 'timestamptz shows the same instant',
    caption:
      'timestamptz shows 13:00+04: the same instant as 09:00 UTC, written for a Baku session. Despite the name, it stores no zone, only the instant, and converts on the way out.',
    line: 28,
    focus: 'tstz',
    ...money,
    zone: 'Asia/Baku',
    ts: written.ts,
    tstz: { stored: '09:00 UTC', shown: '13:00+04' },
    js: ["'0.30' string"],
    out: O3,
  },
  {
    title: 'JavaScript gets a Date',
    caption:
      'node-postgres turns timestamptz into a JavaScript Date. A Date is an instant too, so nothing is lost on the way.',
    line: 32,
    focus: 'js',
    ...money,
    zone: 'Asia/Baku',
    ts: written.ts,
    tstz: { stored: '09:00 UTC', shown: '13:00+04' },
    js: ["'0.30' string", 'Date'],
    out: O4,
  },
  {
    title: 'The instant survived',
    caption:
      'toISOString prints the instant in UTC: 09:00Z, exactly what went in. The session zone only changed how the database displayed it.',
    line: 33,
    focus: 'js',
    ...money,
    zone: 'Asia/Baku',
    ts: written.ts,
    tstz: { stored: '09:00 UTC', shown: '13:00+04' },
    js: ["'0.30' string", '09:00:00.000Z'],
    out: O5,
  },
  {
    title: 'Two types to choose by default',
    caption:
      'Money: numeric, or an integer count of cents, never float. Moments in time: timestamptz. Keep the values as strings or Dates in JavaScript until you format them.',
    ...money,
    zone: 'Asia/Baku',
    ts: written.ts,
    tstz: { stored: '09:00 UTC', shown: '13:00+04' },
    js: ["'0.30' string", '09:00:00.000Z'],
    out: O5,
  },
]
