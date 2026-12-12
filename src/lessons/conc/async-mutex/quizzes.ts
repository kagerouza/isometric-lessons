/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 20, PostgreSQL 18 in a fresh
 * database where one is used), three times with identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `class Mutex {
  #tail = Promise.resolve()
  run(fn) {
    const result = this.#tail.then(fn)
    this.#tail = result
    return result
  }
}

const m = new Mutex()
const job = (name, fails) => async () => {
  if (fails) throw new Error(\`\${name} failed\`)
  return \`\${name} ok\`
}
const runs = [
  m.run(job('a', true)), m.run(job('b')),
  m.run(job('c'))]
Promise.allSettled(runs).then((all) => {
  for (const r of all) console.log(r.status,
    r.value ?? r.reason.message)
})`,
    answer: 'rejected a failed · rejected a failed · rejected a failed',
  },
  {
    code: `class Mutex {
  #tail = Promise.resolve()
  run(fn) {
    const result = this.#tail.then(fn)
    this.#tail = result.catch(() => {})
    return result
  }
}

const log = []
const task = (name) => async () => {
  log.push(\`\${name}1\`)
  await null
  log.push(\`\${name}2\`)
}
Promise.all([task('a')(), task('b')()])
  .then(() => console.log('plain:', log.join(' ')))
  .then(() => {
    log.length = 0
    const m = new Mutex()
    return Promise.all([
      m.run(task('a')), m.run(task('b'))])
  })
  .then(() => console.log('mutex:', log.join(' ')))`,
    answer: 'plain: a1 b1 a2 b2 · mutex: a1 a2 b1 b2',
  },
  {
    code: `const { Client } = require('pg')
// Two app servers, each with its own connection.
const s1 = new Client()
const s2 = new Client()

async function bump(db) {
  await db.query('begin')
  // Waits here while another session holds key 42.
  await db.query('select pg_advisory_xact_lock(42)')
  const r = await db.query('select n from hits')
  await db.query('update hits set n = $1',
    [r.rows[0].n + 1])
  await db.query('commit') // releases the lock
}

async function main() {
  await s1.connect(); await s2.connect()
  await s1.query('create table hits (n int)')
  await s1.query('insert into hits values (0)')
  await Promise.all([bump(s1), bump(s2)])
  const r = await s1.query('select n from hits')
  console.log('hits:', r.rows[0].n)
  await s1.end(); await s2.end()
}
main()`,
    answer: 'hits: 2',
  },
]
