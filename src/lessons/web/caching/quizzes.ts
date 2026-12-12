/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-web.mjs (a Node server plus headless
 * Edge); answers are the browser lines without the `browser · ` prefix, joined with " · ". Stable across runs.
 */
export const quizzes = [
  {
    code: `const http = require('node:http')
const page = \`<script>
  const get = async (opts) => {
    const r = await fetch('/data', opts)
    console.log(r.status, await r.text())
  }
  ;(async () => {
    await get()
    await get()
    await get()
    const r = await fetch('/log')
    console.log('server saw:', await r.text())
    done()
  })()
</script>\`
const log = []
const server = http.createServer((req, res) => {
  const { url, headers } = req
  if (url === '/') return res.end(page)
  if (url === '/log') return res.end(log.join(', '))
  const tag = headers['if-none-match']
  log.push(tag ?? 'no tag')
  if (tag === '"v1"') {
    return res.writeHead(304).end()
  }
  res.writeHead(200, {
    'cache-control': 'no-store',
    etag: '"v1"',
  })
  res.end(\`body #\${log.length}\`)
})
server.listen(0, () => {
  const { port } = server.address()
  console.log(\`open http://localhost:\${port}/\`)
})`,
    answer: '200 body #1 · 200 body #2 · 200 body #3 · server saw: no tag, no tag, no tag',
  },
  {
    code: `const http = require('node:http')
const page = \`<script>
  const get = async (opts) => {
    const r = await fetch('/data', opts)
    console.log(r.status, await r.text())
  }
  ;(async () => {
    await get()
    await get()
    await get()
    const r = await fetch('/log')
    console.log('server saw:', await r.text())
    done()
  })()
</script>\`
const log = []
const server = http.createServer((req, res) => {
  const { url, headers } = req
  if (url === '/') return res.end(page)
  if (url === '/log') return res.end(log.join(', '))
  const tag = headers['if-none-match']
  log.push(tag ?? 'no tag')
  if (tag === '"v1"') {
    return res.writeHead(304).end()
  }
  res.writeHead(200, {
    'cache-control': 'no-cache',
    etag: '"v1"',
  })
  res.end(\`body #\${log.length}\`)
})
server.listen(0, () => {
  const { port } = server.address()
  console.log(\`open http://localhost:\${port}/\`)
})`,
    answer: '200 body #1 · 200 body #1 · 200 body #1 · server saw: no tag, "v1", "v1"',
  },
  {
    code: `const http = require('node:http')
const page = \`<script>
  const get = async (opts) => {
    const r = await fetch('/data', opts)
    console.log(r.status, await r.text())
  }
  ;(async () => {
    await get()
    await get({ cache: 'reload' })
    await get()
    const r = await fetch('/log')
    console.log('server saw:', await r.text())
    done()
  })()
</script>\`
const log = []
const server = http.createServer((req, res) => {
  const { url, headers } = req
  if (url === '/') return res.end(page)
  if (url === '/log') return res.end(log.join(', '))
  const tag = headers['if-none-match']
  log.push(tag ?? 'no tag')
  if (tag === '"v1"') {
    return res.writeHead(304).end()
  }
  res.writeHead(200, {
    'cache-control': 'max-age=60',
    etag: '"v1"',
  })
  res.end(\`body #\${log.length}\`)
})
server.listen(0, () => {
  const { port } = server.address()
  console.log(\`open http://localhost:\${port}/\`)
})`,
    answer: '200 body #1 · 200 body #2 · 200 body #2 · server saw: no tag, no tag',
  },
]
