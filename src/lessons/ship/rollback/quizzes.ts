/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (PostgreSQL 18 or plain Node), three times with identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const { Client } = require('pg')
const db = new Client()
const q = (sql, args) => db.query(sql, args)
const show = (who, sql) => q(sql).then(({ rows }) =>
  console.log(who, rows.map((u) =>
    \`\${u.name}:\${u.theme}\`).join(' ')))

async function main() {
  await db.connect()
  await q(\`create table users (name text,
    theme text)\`)
  await q(\`insert into users
    values ('ana', 'dark')\`)
  // PR: "v2 adds prefs and writes both columns.
  // theme is dropped in a later release."
  await q('alter table users add prefs jsonb')
  await q(\`insert into users values ('ben', 'light',
    '{"theme": "light"}')\`)
  // Roll back to v1, which writes theme only.
  await q(\`insert into users (name, theme)
    values ('cy', 'dark')\`)
  await show('v1', 'select name, theme from users')
  // Roll forward: v2 reads prefs, falls back.
  await show('v2', \`select name, coalesce(
    prefs->>'theme', theme) as theme from users\`)
  await db.end()
}
main()`,
    answer: "v1 ana:dark ben:light cy:dark · v2 ana:dark ben:light cy:dark",
  },
  {
    code: `// Sessions live in a shared store (Redis in
// production), so they outlive any one deploy.
const store = new Map()

// v2 nests the user in its session format.
const v2 = {
  login: (sid, id) => store.set(sid,
    JSON.stringify({ v: 2, user: { id } })),
}
// v1, after the rollback, reads its own format.
const v1 = {
  whoami(sid) {
    const s = JSON.parse(store.get(sid))
    return s.userId ?? 'logged out'
  },
}

v2.login('s1', 42)
// v2 is rolled back. The user clicks again.
console.log('s1:', v1.whoami('s1'))`,
    answer: "s1: logged out",
  },
  {
    code: `// v2 added a status: 'refunded'.
const orders = [
  { id: 'a1', status: 'paid' },
  { id: 'a2', status: 'refunded' }, // by v2
]

// v1, after the rollback.
function label(o) {
  switch (o.status) {
    case 'paid': return 'Paid'
    case 'shipped': return 'On its way'
  }
  throw new Error('unknown status ' + o.status)
}

for (const o of orders) {
  try {
    console.log(o.id, label(o))
  } catch (e) {
    console.log(o.id, 'ERROR', e.message)
  }
}`,
    answer: "a1 Paid · a2 ERROR unknown status refunded",
  },
]
