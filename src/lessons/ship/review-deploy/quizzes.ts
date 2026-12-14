/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (fresh PostgreSQL database per
 * run), three times with identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `import pg from 'pg'

const db = new pg.Client()
await db.connect()
await db.query(\`CREATE TABLE orders
  (id int, total int, legacy_total int)\`)

// PR: "v2 stops using legacy_total and drops it.
// If anything goes wrong, we roll back to v1."
await db.query(
  'ALTER TABLE orders DROP COLUMN legacy_total')
console.log('v2 deployed')

// Something goes wrong. Roll back to v1:
try {
  await db.query(\`INSERT INTO orders
    (id, total, legacy_total) VALUES (1, 40, 40)\`)
  console.log('v1 insert: ok')
} catch (e) {
  console.log('v1 insert fails:', e.message)
}
await db.end()`,
    answer: 'v2 deployed · v1 insert fails: column "legacy_total" of relation "orders" does not exist',
  },
  {
    code: `// PR: "Fail fast: check the config at boot."
const required = ['DATABASE_URL', 'PAYMENTS_URL']
const env = {
  DATABASE_URL: 'postgres://db',
  PAYMENTS_URL: '', // left blank in the deploy UI
}

const missing = required.filter((k) => !(k in env))
console.log('boot:', missing.length ? 'stop' : 'ok')
try {
  new URL('/charge', env.PAYMENTS_URL)
} catch (e) {
  console.log('first checkout:', e.message)
}`,
    answer: 'boot: ok · first checkout: Invalid URL',
  },
  {
    code: `// The flag comes from an environment variable.
// Ops turned it off for the launch:
const env = { NEW_CHECKOUT: 'false' }

const useNew = env.NEW_CHECKOUT ? true : false
console.log('new checkout:', useNew)`,
    answer: 'new checkout: true',
  },
]
