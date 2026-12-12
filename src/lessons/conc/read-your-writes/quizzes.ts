/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (PostgreSQL 18, node-postgres 8,
 * Node 20), three times with identical output; answers are stdout, lines joined with " · ". Replicas are simulated:
 * a second table copied on demand, or plain objects with a log position.
 */
export const quizzes = [
  {
    code: `const { Client } = require('pg')
const db = new Client()
const q = (text) => db.query(text)

// main is the primary, replica a copy that lags.
async function addComment(text) {
  await q(\`insert into main values ('\${text}')\`)
  const r = await q('select count(*) from replica')
  return \`you see \${r.rows[0].count} comments\`
}

async function main() {
  await db.connect()
  await q('create table main (body text)')
  await q("insert into main values ('hi'),('nice')")
  await q('create table replica as table main')
  console.log(await addComment('thanks'))
  await q('truncate replica')
  await q('insert into replica select * from main')
  console.log('later:', (await q(
    'select count(*) from replica')).rows[0].count)
  await db.end()
}
main()`,
    answer: 'you see 2 comments · later: 3',
  },
  {
    code: `// Fake nodes: each remembers how far it has got.
const primary = { name: 'primary', lsn: 5 }
const replica = { name: 'replica', lsn: 3 }

function pick(token) {
  return replica.lsn > token ? replica : primary
}

const token = 5 // the user's last write
const reads = []
for (const lsn of [4, 5, 6, 7]) {
  replica.lsn = lsn
  reads.push(pick(token).name)
}
console.log(reads.join(' '))`,
    answer: 'primary primary replica replica',
  },
  {
    code: `// Two replicas with different lag; the balancer
// sends each read to the next one in turn.
const replicas = [
  { lsn: 2, name: 'Ana Lee' },
  { lsn: 1, name: 'Ana' },
]
let next = 0
const read = () => replicas[next++ % 2].name

const seen = []
for (let i = 0; i < 4; i++) seen.push(read())
console.log(seen.join(' -> '))`,
    answer: 'Ana Lee -> Ana -> Ana Lee -> Ana',
  },
]
