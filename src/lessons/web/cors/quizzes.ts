/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-web.mjs (a Node server plus headless
 * Edge, the page on localhost calling 127.0.0.1); answers are the browser lines without the `browser · ` prefix,
 * joined with " · ". Stable across runs.
 */
export const quizzes = [
  {
    code: `const http = require('node:http')
let api
const page = () => \`<script>
  fetch('\${api}/api', {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
  }).then((r) => r.text(), (e) => e.message)
    .then(async (t) => {
      console.log('PUT:', t)
      const r = await fetch('/log')
      console.log('server saw:', await r.text())
      done()
    })
</script>\`
const log = []
const server = http.createServer((req, res) => {
  const { method, url, headers } = req
  if (url === '/') return res.end(page())
  if (url === '/log') return res.end(log.join(', '))
  log.push(\`\${method} \${url}\`)
  res.writeHead(200, {
    'access-control-allow-origin': headers.origin,
    'access-control-allow-methods': 'PUT',
  })
  res.end('saved')
})
server.listen(0, () => {
  const { port } = server.address()
  api = \`http://127.0.0.1:\${port}\`
  console.log(\`open http://localhost:\${port}/\`)
})`,
    answer: 'PUT: Failed to fetch · server saw: OPTIONS /api',
  },
  {
    code: `const http = require('node:http')
let api
const page = () => \`<script>
  const call = (opts) => fetch('\${api}/me', opts)
    .then((r) => r.text(), (e) => e.message)
  ;(async () => {
    console.log('plain:', await call())
    console.log('with cookies:',
      await call({ credentials: 'include' }))
    done()
  })()
</script>\`
const server = http.createServer((req, res) => {
  if (req.url === '/') return res.end(page())
  res.writeHead(200, {
    'access-control-allow-origin': '*',
  })
  res.end('hi')
})
server.listen(0, () => {
  const { port } = server.address()
  api = \`http://127.0.0.1:\${port}\`
  console.log(\`open http://localhost:\${port}/\`)
})`,
    answer: 'plain: hi · with cookies: Failed to fetch',
  },
  {
    code: `const http = require('node:http')
let api
const page = () => \`<script>
  fetch('\${api}/transfer', {
    method: 'POST',
    headers: { 'content-type': 'text/plain' },
    body: 'to=mallory',
  }).then((r) => r.text(), (e) => e.message)
    .then(async (t) => {
      console.log('POST:', t)
      const r = await fetch('/log')
      console.log('server saw:', await r.text())
      done()
    })
</script>\`
const log = []
const server = http.createServer((req, res) => {
  const { method, url } = req
  if (url === '/') return res.end(page())
  if (url === '/log') return res.end(log.join(', '))
  log.push(\`\${method} \${url}\`)
  res.end('done')
})
server.listen(0, () => {
  const { port } = server.address()
  api = \`http://127.0.0.1:\${port}\`
  console.log(\`open http://localhost:\${port}/\`)
})`,
    answer: 'POST: Failed to fetch · server saw: POST /transfer',
  },
]
