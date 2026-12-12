import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on PostgreSQL 18 with node-postgres 8 (`node scripts/check-pg-lesson.mjs src/lessons/conc/async-mutex`).
 * Output copied verbatim; identical over repeated runs. One Client runs queries in the order sent, so in the
 * unlocked rounds both SELECTs finish before either UPDATE. "Two servers" are two Mutex objects in one process: each
 * server of a real deployment has its own, which is the point. Two bumps per round, not three: node-postgres 8.23
 * prints a deprecation warning once a third query queues behind a busy client.
 */
export const code = `const { Client } = require('pg')
const db = new Client()
const q = (text, ...v) => db.query(text, v)

// Each run() starts when the previous one settles.
class Mutex {
  #tail = Promise.resolve()
  run(fn) {
    const result = this.#tail.then(fn)
    this.#tail = result.catch(() => {})
    return result
  }
}

async function bump() {
  const r = await q('select n from hits')
  await q('update hits set n = $1', r.rows[0].n + 1)
}
const total = async () =>
  (await q('select n from hits')).rows[0].n
const reset = () => q('update hits set n = 0')

async function main() {
  await db.connect()
  await q('create table hits (n int)')
  await q('insert into hits values (0)')

  await Promise.all([bump(), bump()])
  console.log('no lock:', await total())

  await reset()
  const m = new Mutex()
  await Promise.all([m.run(bump), m.run(bump)])
  console.log('one mutex:', await total())

  await reset()
  const server1 = new Mutex()
  const server2 = new Mutex()
  await Promise.all([
    server1.run(bump), server2.run(bump)])
  console.log('a mutex per server:', await total())
  await db.end()
}
main()`

export type Who = 'a' | 'b'

export interface Actor {
  /** The pad's title: a request, or a server with its own mutex. */
  pad: string
  label: string
  /** idle · queued: waiting for the mutex · run: running bump() · done · lost: its write was overwritten. */
  tone: 'idle' | 'queued' | 'run' | 'done' | 'lost'
  /** The value its SELECT returned. */
  read?: number
}

export interface Step extends BaseStep {
  a: Actor
  b: Actor
  hits: { n: number; tone: 'rest' | 'write' | 'lost' }
  /** shared: one Mutex, held by `at` (or free); each: one Mutex per server, both held at once. */
  mutex?: { mode: 'shared'; at?: Who } | { mode: 'each' }
  stmt?: { id: string; label: string; by: Who | 'both' }
}

const REQ = { a: 'request a', b: 'request b' }
const OUT1 = ['no lock: 1']
const OUT2 = [...OUT1, 'one mutex: 2']
const OUT3 = [...OUT2, 'a mutex per server: 1']

export const steps: Step[] = [
  {
    title: 'Two bumps, no lock',
    caption:
      'bump() reads the counter, adds one in JavaScript and writes it back: the read-modify-write from the last lesson. Two requests call it at once.',
    line: 28,
    a: { pad: REQ.a, label: 'a: bump()', tone: 'run' },
    b: { pad: REQ.b, label: 'b: bump()', tone: 'run' },
    hits: { n: 0, tone: 'rest' },
    out: [],
  },
  {
    title: 'Both read 0',
    caption: 'Both SELECTs are sent before either UPDATE, so a and b each read 0 and each plan to write 1.',
    line: 16,
    a: { pad: REQ.a, label: 'a: read 0', tone: 'run', read: 0 },
    b: { pad: REQ.b, label: 'b: read 0', tone: 'run', read: 0 },
    hits: { n: 0, tone: 'rest' },
    stmt: { id: 'sel1', label: 'select × 2', by: 'both' },
    out: [],
  },
  {
    title: 'Two bumps, one count',
    caption:
      'Both write 1. One increment is lost, exactly as before. The fix this lesson tries: let only one bump run at a time.',
    line: 29,
    a: { pad: REQ.a, label: 'a: wrote 1', tone: 'done', read: 0 },
    b: { pad: REQ.b, label: 'b: wrote 1', tone: 'lost', read: 0 },
    hits: { n: 1, tone: 'lost' },
    stmt: { id: 'upd1', label: 'update × 2', by: 'both' },
    out: OUT1,
  },
  {
    title: 'a takes the mutex',
    caption:
      'run() chains each job onto the previous one: #tail.then(fn). The tail is already settled, so a starts. b is chained behind a and cannot start until a’s promise settles.',
    line: 9,
    a: { pad: REQ.a, label: 'a: bump()', tone: 'run' },
    b: { pad: REQ.b, label: 'b: queued', tone: 'queued' },
    hits: { n: 0, tone: 'rest' },
    mutex: { mode: 'shared', at: 'a' },
    out: OUT1,
  },
  {
    title: 'a reads and writes alone',
    caption: 'a reads 0 and writes 1. b’s SELECT has not even been sent, so it cannot read the old value.',
    line: 17,
    a: { pad: REQ.a, label: 'a: wrote 1', tone: 'done', read: 0 },
    b: { pad: REQ.b, label: 'b: queued', tone: 'queued' },
    hits: { n: 1, tone: 'write' },
    stmt: { id: 'a-upd', label: 'a: update 1', by: 'a' },
    mutex: { mode: 'shared', at: 'a' },
    out: OUT1,
  },
  {
    title: 'b runs next and reads 1',
    caption:
      'a’s promise settles, so the tail resolves and b’s job starts. Its SELECT now sees the 1 that a wrote. The catch on line 10 keeps the chain going even if a job throws.',
    line: 16,
    a: { pad: REQ.a, label: 'a: done', tone: 'idle', read: 0 },
    b: { pad: REQ.b, label: 'b: read 1', tone: 'run', read: 1 },
    hits: { n: 1, tone: 'rest' },
    stmt: { id: 'b-sel', label: 'b: select', by: 'b' },
    mutex: { mode: 'shared', at: 'b' },
    out: OUT1,
  },
  {
    title: 'Two bumps, two counts',
    caption:
      'b writes 2. Taking turns made the read-modify-write safe, at the cost of running the bumps one after another.',
    line: 34,
    a: { pad: REQ.a, label: 'a: done', tone: 'idle', read: 0 },
    b: { pad: REQ.b, label: 'b: wrote 2', tone: 'done', read: 1 },
    hits: { n: 2, tone: 'write' },
    stmt: { id: 'b-upd', label: 'b: update 2', by: 'b' },
    mutex: { mode: 'shared' },
    out: OUT2,
  },
  {
    title: 'Now run two servers',
    caption:
      'Deploy the app twice and each process creates its own Mutex. The sample makes two to show it. Each mutex is free, so each server’s bump starts at once.',
    line: 40,
    a: { pad: 'server 1', label: 'a: bump()', tone: 'run' },
    b: { pad: 'server 2', label: 'b: bump()', tone: 'run' },
    hits: { n: 0, tone: 'rest' },
    mutex: { mode: 'each' },
    out: OUT2,
  },
  {
    title: 'Both read 0 again',
    caption: 'Neither mutex knows the other exists. Both SELECTs go out before either UPDATE, and both read 0.',
    line: 16,
    a: { pad: 'server 1', label: 'a: read 0', tone: 'run', read: 0 },
    b: { pad: 'server 2', label: 'b: read 0', tone: 'run', read: 0 },
    hits: { n: 0, tone: 'rest' },
    stmt: { id: 'sel3', label: 'select × 2', by: 'both' },
    mutex: { mode: 'each' },
    out: OUT2,
  },
  {
    title: 'The lost update is back',
    caption:
      'Both write 1. A mutex lives in one process’s memory, so it orders that process’s requests only. Behind a load balancer it is a race again.',
    line: 41,
    a: { pad: 'server 1', label: 'a: wrote 1', tone: 'done', read: 0 },
    b: { pad: 'server 2', label: 'b: wrote 1', tone: 'lost', read: 0 },
    hits: { n: 1, tone: 'lost' },
    stmt: { id: 'upd3', label: 'update × 2', by: 'both' },
    mutex: { mode: 'each' },
    out: OUT3,
  },
  {
    title: 'Lock where every server can see it',
    caption:
      'Across processes, take the lock in the shared store: an atomic update, select … for update, a PostgreSQL advisory lock. Keep the in-process mutex for things only one process touches.',
    a: { pad: 'server 1', label: 'a: wrote 1', tone: 'done', read: 0 },
    b: { pad: 'server 2', label: 'b: wrote 1', tone: 'lost', read: 0 },
    hits: { n: 1, tone: 'lost' },
    mutex: { mode: 'each' },
    out: OUT3,
  },
]
