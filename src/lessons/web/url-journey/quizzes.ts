/**
 * Quiz code and answers: language-neutral. Each was run in real Node (scripts/check-web.mjs, plain Node mode);
 * answers are the printed output, verbatim, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const http = require('node:http')

const server = http.createServer((req, res) => {
  res.end()
})
server.listen(0, () => {
  const { port } = server.address()
  const seen = []
  const req = http.get(\`http://127.0.0.1:\${port}/\`)
  req.on('socket', (s) => {
    s.on('lookup', () => seen.push('lookup'))
    s.on('connect', () => seen.push('connect'))
  })
  req.on('response', (res) => {
    res.resume()
    console.log(seen.join(' '))
    server.close()
  })
})`,
    answer: 'connect',
  },
  {
    code: `const http = require('node:http')

const server = http.createServer((req, res) => {
  console.log('server sees', req.url)
  res.end()
})
server.listen(0, () => {
  const { port } = server.address()
  const base = \`http://localhost:\${port}\`
  http.get(\`\${base}/shop?id=7#reviews\`, (res) => {
    res.resume()
    server.close()
  })
})`,
    answer: 'server sees /shop?id=7',
  },
  {
    code: `const http = require('node:http')
const { once } = require('node:events')

const server = http.createServer((req, res) => {
  console.log('server:', req.url)
  if (req.url === '/old') {
    res.writeHead(301, { location: '/new' })
  }
  res.end()
})
server.listen(0, async () => {
  const { port } = server.address()
  const url = \`http://localhost:\${port}/old\`
  const req = http.get(url)
  const [first] = await once(req, 'response')
  console.log('http.get:', first.statusCode)
  first.resume()
  const res = await fetch(url)
  const path = new URL(res.url).pathname
  console.log('fetch:', res.status, path,
    res.redirected)
  server.close()
})`,
    answer: 'server: /old · http.get: 301 · server: /old · server: /new · fetch: 200 /new true',
  },
]
