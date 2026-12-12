/**
 * Quiz code and answers: language-neutral. Each is a Node server plus the page it serves, run with
 * scripts/check-web.mjs in headless Edge; answers are the page's lines without the `browser · ` prefix, joined with
 * " · ". Everything is reported from the page, because server and browser lines can arrive in either order.
 */
export const quizzes = [
  {
    code: `const http = require('node:http')
let connections = 0
const page = \`<script>
  const es = new EventSource('/events')
  es.onmessage = (e) => {
    console.log(e.data)
    if (e.lastEventId !== '3') return
    es.close()
    done()
  }
</script>\`
const server = http.createServer((req, res) => {
  if (req.url === '/') return res.end(page)
  const last = req.headers['last-event-id'] ?? '-'
  const id = last === '-' ? 1 : +last + 1
  connections++
  res.writeHead(200,
    { 'content-type': 'text/event-stream' })
  res.end(\`retry: 10\\nid: \${id}\\n\` +
    \`data: conn \${connections}, last \${last}\\n\\n\`)
})
server.listen(0, () => {
  const { port } = server.address()
  console.log(\`open http://localhost:\${port}/\`)
})`,
    answer: 'conn 1, last - · conn 2, last 1 · conn 3, last 2',
  },
  {
    code: `const http = require('node:http')
const { createHash } = require('node:crypto')
const GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11'
const page = \`<script>
  const ws = new WebSocket('ws://' + location.host)
  ws.onopen = () => console.log('open')
  ws.onmessage = (e) => {
    console.log('message', e.data)
    done()
  }
</script>\`
const server = http.createServer((req, res) =>
  res.end(page))
server.on('upgrade', (req, socket) => {
  const accept = createHash('sha1')
    .update(req.headers['sec-websocket-key'] + GUID)
    .digest('base64')
  socket.write(
    'HTTP/1.1 101 Switching Protocols\\r\\n' +
    'Upgrade: websocket\\r\\n' +
    'Connection: Upgrade\\r\\n' +
    \`Sec-WebSocket-Accept: \${accept}\\r\\n\\r\\n\`)
  const text = Buffer.from(
    \`\${req.method} \${req.headers.upgrade}\`)
  // one frame: FIN + text opcode, length, payload
  socket.write(Buffer.concat(
    [Buffer.from([0x81, text.length]), text]))
})
server.listen(0, () => {
  const { port } = server.address()
  console.log(\`open http://localhost:\${port}/\`)
})`,
    answer: 'open · message GET websocket',
  },
  {
    code: `const http = require('node:http')
let hits = 0
const page = \`<script>
  const es = new EventSource('/events')
  es.onmessage = () => console.log('message')
  es.onerror = async () => {
    console.log('error, readyState', es.readyState)
    await new Promise((r) => setTimeout(r, 300))
    const n = await (await fetch('/hits')).text()
    console.log('hits', n)
    done()
  }
</script>\`
const server = http.createServer((req, res) => {
  if (req.url === '/') return res.end(page)
  if (req.url === '/hits')
    return res.end(String(hits))
  hits++
  res.writeHead(200,
    { 'content-type': 'text/plain' })
  res.end('data: hi\\n\\n')
})
server.listen(0, () => {
  const { port } = server.address()
  console.log(\`open http://localhost:\${port}/\`)
})`,
    answer: 'error, readyState 2 · hits 1',
  },
]
