/**
 * Quiz code and answers: language-neutral. Each was run in real Node with scripts/check-web.mjs; answers are the
 * printed output, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const http = require('node:http')
const net = require('node:net')

const server = http.createServer((req, res) => {
  let body = ''
  req.on('data', (d) => (body += d))
  req.on('end', () => {
    console.log('body:', body)
    res.end('ok')
  })
})
server.listen(0, () => {
  const sock = net.connect(server.address().port)
  sock.end('POST / HTTP/1.1\\r\\nHost: x\\r\\n' +
    'Content-Length: 3\\r\\n\\r\\nhello')
  let raw = ''
  sock.on('data', (d) => (raw += d))
  sock.on('close', () => {
    const lines = raw.split('\\r\\n')
    const isStatus = (l) => l.startsWith('HTTP/')
    console.log(lines.filter(isStatus))
    server.close()
  })
})`,
    answer: "body: hel · [ 'HTTP/1.1 400 Bad Request' ]",
  },
  {
    code: `const http = require('node:http')
const net = require('node:net')

const server = net.createServer((sock) => {
  sock.once('data', () => sock.end(
    'HTTP/1.1 200 OK\\r\\n' +
    'Transfer-Encoding: chunked\\r\\n\\r\\n' +
    '3\\r\\nabc\\r\\n' + 'a\\r\\n0123456789\\r\\n' +
    '0\\r\\n\\r\\n'))
})
server.listen(0, () => {
  const { port } = server.address()
  http.get(\`http://localhost:\${port}\`, (res) => {
    let body = ''
    res.on('data', (d) => (body += d))
    res.on('end', () => {
      console.log(body.length, body)
      console.log(res.headers['content-length'])
      server.close()
    })
  })
})`,
    answer: '13 abc0123456789 · undefined',
  },
  {
    code: `const http = require('node:http')
const net = require('node:net')

const server = http.createServer((req, res) => {
  console.log(Object.keys(req.headers).join(' '))
  console.log(req.rawHeaders.join(' '))
  console.log(req.headers['x-note'])
  res.end()
  server.close()
})
server.listen(0, () => {
  net.connect(server.address().port).end(
    'GET / HTTP/1.1\\r\\nHOST: x\\r\\n' +
    'X-Note: a\\r\\nx-note: b\\r\\n\\r\\n')
})`,
    answer: 'host x-note · HOST x X-Note a x-note b · a, b',
  },
]
