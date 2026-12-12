/**
 * Quiz code and answers: language-neutral. Each was run in real Node with scripts/check-web.mjs, several times with the
 * same result; answers are the printed output, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `import http from 'node:http'
import { once } from 'node:events'
const delay = (p) => (p === '/slow' ? 300 : 10)
const srv = http.createServer((req, res) =>
  setTimeout(() => res.end(), delay(req.url)))
await once(srv.listen(0), 'listening')
const { port } = srv.address()
const agent = new http.Agent({
  keepAlive: true, maxSockets: 2 })
await Promise.all(['/slow', '/a', '/b'].map((p) =>
  new Promise((ok) => http.get(
    \`http://localhost:\${port}\${p}\`, { agent },
    (res) => {
      console.log(p)
      res.resume().on('end', ok)
    }))))
console.log('sockets:', agent.totalSocketCount)
agent.destroy()
srv.close()`,
    answer: '/a · /b · /slow · sockets: 2',
  },
  {
    code: `import http2 from 'node:http2'
import { once } from 'node:events'
const srv = http2.createServer((_, r) => r.end())
await once(srv.listen(0), 'listening')
const { port } = srv.address()
const s = http2.connect(\`http://localhost:\${port}\`)
const reqs = ['/1', '/2', '/3', '/4']
  .map((p) => s.request({ ':path': p }))
console.log(reqs.map((r) => r.id))
await Promise.all(
  reqs.map((r) => once(r.resume(), 'end')))
console.log(reqs.map((r) => r.id).join(' '))
s.close(() => srv.close())`,
    answer: '[ undefined, undefined, undefined, undefined ] · 1 3 5 7',
  },
  {
    code: `import http2 from 'node:http2'
import { once } from 'node:events'
const srv = http2.createServer((req, res) => {
  console.log(req.httpVersion, req.method, req.url)
  console.log(Object.keys(req.headers).join(' '))
  res.end()
})
await once(srv.listen(0), 'listening')
const { port } = srv.address()
const s = http2.connect(\`http://localhost:\${port}\`)
const req = s.request({
  ':path': '/x', 'X-Note': 'hi' })
req.resume()
await once(req, 'end')
s.close(() => srv.close())`,
    answer: '2.0 GET /x · :path :method :authority :scheme x-note',
  },
]
