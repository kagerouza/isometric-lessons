/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 20, PostgreSQL 18 in a fresh
 * database where one is used), three times with identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const { Client } = require('pg')
const db = new Client()

// The AI's second attempt, after review.
async function share({ user, id, body }) {
  const { rows } = await db.query(\`select * from
    notes where id = $1 and owner = $2\`, [id, user])
  if (!rows[0]) return 404
  const n = { ...rows[0], ...body }
  await db.query(\`update notes set reader = $1
    where id = $2\`, [n.reader, n.id])
  return 200
}

async function main() {
  await db.connect()
  await db.query(\`create table notes as select *
    from (values (1, 'ana', null), (2, 'ben', null))
    as t (id, owner, reader)\`)
  console.log(await share({ user: 'ana', id: 2,
    body: { reader: 'ana' } }))
  console.log(await share({ user: 'ana', id: 1,
    body: { id: 2, reader: 'ana' } }))
  const r = await db.query(
    'select reader from notes where id = 2')
  console.log('note 2 reader:', r.rows[0].reader)
  await db.end()
}
main()`,
    answer: '404 · 200 · note 2 reader: ana',
  },
  {
    code: `const http = require('http')

// Reject bodies over 1 MB, says the header.
const server = http.createServer((req, res) => {
  const size = Number(req.headers['content-length'])
  if (size > 1e6) return res.writeHead(413).end()
  let got = 0
  req.on('data', (c) => (got += c.length))
  req.on('end', () => res.end(\`\${got} bytes\`))
})

server.listen(0, '127.0.0.1', async () => {
  const { port } = server.address()
  const url = \`http://127.0.0.1:\${port}\`
  const big = 'a'.repeat(5e6)
  const a = await fetch(url,
    { method: 'POST', body: big })
  console.log(a.status)
  // The same 5 MB, streamed: no content-length.
  const stream = new Blob([big]).stream()
  const b = await fetch(url, { method: 'POST',
    body: stream, duplex: 'half' })
  console.log(b.status, await b.text())
  server.close()
})`,
    answer: '413 · 200 5000000 bytes',
  },
  {
    code: `const MAIL_URL = 'http://app:hunter2@mail.test/send'

// The handler returns only the message: "safe".
async function notify(to) {
  try {
    await fetch(MAIL_URL,
      { method: 'POST', body: to })
    return 'sent'
  } catch (e) {
    return \`500 \${e.message}\`
  }
}

notify('ana@x').then(console.log)`,
    answer: '500 Request cannot be constructed from a URL that includes credentials: http://app:hunter2@mail.test/send',
  },
]
