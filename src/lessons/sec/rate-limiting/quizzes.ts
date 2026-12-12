/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 20, PostgreSQL 18 in a fresh
 * database where one is used), three times with identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `let now = 0
function limiter(size, perMin) {
  const buckets = new Map()
  return (key) => {
    const b = buckets.get(key)
      ?? { n: size, at: now }
    b.n = Math.min(size,
      b.n + ((now - b.at) / 60000) * perMin)
    b.at = now
    buckets.set(key, b)
    if (b.n < 1) return false
    b.n -= 1
    return true
  }
}

// Login: 5 tries, then 1 a minute, per account.
const allow = limiter(5, 1)
const users = Array.from({ length: 1000 },
  (_, i) => \`user\${i}\`)

// One common password against every account.
let tried = 0, refused = 0
for (const u of users) {
  if (allow(u)) tried++
  else refused++
  now += 100
}
console.log('tried:', tried, 'refused:', refused)
console.log('took:', now / 1000, 's')`,
    answer: 'tried: 1000 refused: 0 · took: 100 s',
  },
  {
    code: `let now = 0
function limiter(size) {
  const buckets = new Map()
  return (key) => {
    const b = buckets.get(key) ?? { n: size }
    if (b.n < 1) return false
    b.n -= 1
    buckets.set(key, b)
    return true
  }
}

// Two app servers behind a load balancer;
// each process builds its own limiter.
const servers = [limiter(5), limiter(5)]

let allowed = 0
for (let i = 0; i < 20; i++) {
  const server = servers[i % 2] // round robin
  if (server('ana')) allowed++
}
console.log('allowed:', allowed)`,
    answer: 'allowed: 10',
  },
  {
    code: `const { Pool } = require('pg')
const db = new Pool() // 8 requests at once

// A shared counter: one row per account and minute.
async function allow(user, minute) {
  const r = await db.query(\`insert into tries
    values ($1, $2, 1)
    on conflict (who, minute)
    do update set n = tries.n + 1
    returning n\`, [user, minute])
  return r.rows[0].n <= 5
}

async function main() {
  await db.query(\`create table tries (who text,
    minute int, n int, primary key (who, minute))\`)
  const all = await Promise.all(Array.from(
    { length: 8 }, () => allow('ana', 0)))
  console.log(all.filter(Boolean).length,
    'of', all.length, 'allowed')
  await db.end()
}
main()`,
    answer: '5 of 8 allowed',
  },
]
