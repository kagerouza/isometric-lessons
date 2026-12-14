/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs, three times with identical output;
 * answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Add the request id to every log line."
let current
const log = (msg) =>
  console.log(\`[\${current}] \${msg}\`)
const db = () => new Promise((r) => setImmediate(r))

async function handle(id, user) {
  current = id
  log(\`load cart of \${user}\`)
  await db()
  log(\`charge \${user}\`)
}

// Two requests at the same time.
await Promise.all([
  handle('r-1', 'ana'),
  handle('r-2', 'ben'),
])`,
    answer: '[r-1] load cart of ana · [r-2] load cart of ben · [r-2] charge ana · [r-2] charge ben',
  },
  {
    code: `const { AsyncLocalStorage } = require('async_hooks')
const { EventEmitter } = require('events')

const als = new AsyncLocalStorage()
const log = (msg) => console.log(
  \`[\${als.getStore()?.id ?? '-'}] \${msg}\`)

// Registered once, at boot.
const bus = new EventEmitter()
bus.on('paid', () => log('send receipt'))

// Later, inside a request:
als.run({ id: 'r-9' }, () => {
  setTimeout(() => log('timer'), 0)
  bus.emit('paid')
})`,
    answer: '[r-9] send receipt · [r-9] timer',
  },
  {
    code: `import { once } from 'node:events'
import http from 'node:http'

// The stock service reads the caller's id.
const s = http.createServer((req, res) => {
  const id = req.headers['X-Request-Id'] ?? 'new'
  console.log('stock sees', id)
  res.end()
})
await once(s.listen(0), 'listening')

const url = \`http://localhost:\${s.address().port}\`
await fetch(url, {
  headers: { 'X-Request-Id': 'r-42' },
})
s.close()`,
    answer: 'stock sees new',
  },
]
