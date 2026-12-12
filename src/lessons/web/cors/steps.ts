import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * A server plus a page, run with `node scripts/check-web.mjs cors.js` (headless Edge). The page is opened on
 * http://localhost:PORT and calls the same server as http://127.0.0.1:PORT, a different origin. Output copied
 * verbatim; identical on repeated runs. What the server received comes back through /log (same-origin), so every
 * line is printed by the page in order.
 */
export const code = `const http = require('node:http')
let api
const page = () => \`<script>
  const call = (path, opts) =>
    fetch('\${api}' + path, opts)
      .then((r) => r.text(), (e) => e.message)
  const hdr = { 'content-type': 'application/json' }
  ;(async () => {
    console.log('/closed:', await call('/closed'))
    console.log('/open:', await call('/open'))
    console.log('PUT:', await call('/open',
      { method: 'PUT', headers: hdr }))
    const r = await fetch('/log')
    console.log('server saw:', await r.text())
    done()
  })()
</script>\`
const log = []
const server = http.createServer((req, res) => {
  const { method, url, headers } = req
  if (url === '/') return res.end(page())
  if (url === '/log') return res.end(log.join(', '))
  log.push(\`\${method} \${url}\`)
  if (url === '/closed') return res.end('secret')
  res.writeHead(200, {
    'access-control-allow-origin': headers.origin,
    'access-control-allow-methods': 'PUT',
    'access-control-allow-headers': 'content-type',
  })
  res.end('hello')
})
server.listen(0, () => {
  const { port } = server.address()
  api = \`http://127.0.0.1:\${port}\`
  console.log(\`open http://localhost:\${port}/\`)
})`

/** A message on the network lane. up = page → API, down = API → page. */
export interface Msg {
  id: string
  label: string
  dir: 'up' | 'down'
  /** A response the browser will refuse to hand over (coral), or one it lets through (green). */
  verdict?: 'blocked' | 'allowed'
}

export interface Step extends BaseStep {
  /** What the page is doing. */
  call: string
  msgs: Msg[]
  /** Requests the API server has received, in order. */
  log: string[]
  /** The browser's CORS check on the response that just arrived. */
  gate?: 'blocked' | 'allowed'
  focus?: 'page' | 'server' | 'gate'
}

const L = [
  'browser · /closed: Failed to fetch',
  'browser · /open: hello',
  'browser · PUT: hello',
  'browser · server saw: GET /closed, GET /open, OPTIONS /open, PUT /open',
]
const upto = (n: number) => L.slice(0, n)

export const steps: Step[] = [
  {
    title: 'Two origins, one server',
    caption:
      'The page is served from localhost; it calls the API as 127.0.0.1. Same machine, same port, but a different host, so a different origin. That is all it takes.',
    line: 34,
    call: 'origin: localhost',
    msgs: [],
    log: [],
    focus: 'page',
    out: [],
  },
  {
    title: 'A simple GET is sent at once',
    caption:
      'fetch(/closed) is a plain GET, a "simple" request. The browser sends it straight away, adding an Origin header so the server knows who is asking.',
    line: 9,
    call: "call('/closed')",
    msgs: [{ id: 'get-closed', label: 'GET /closed', dir: 'up' }],
    log: [],
    focus: 'page',
    out: [],
  },
  {
    title: 'The server answers, without permission',
    caption:
      'The server runs the handler and replies "secret", but with no Access-Control-Allow-Origin header. The request already happened: CORS cannot stop it now.',
    line: 24,
    call: "call('/closed')",
    msgs: [{ id: 'res-closed', label: 'no ACAO', dir: 'down', verdict: 'blocked' }],
    log: ['GET /closed'],
    focus: 'server',
    out: [],
  },
  {
    title: 'The browser refuses to hand it over',
    caption:
      'The response reaches the browser, which checks for permission, finds none and rejects the fetch with "Failed to fetch". The page never sees "secret".',
    line: 9,
    call: "call('/closed')",
    msgs: [],
    log: ['GET /closed'],
    gate: 'blocked',
    focus: 'gate',
    out: upto(1),
  },
  {
    title: '/open grants the origin',
    caption:
      'The same kind of GET to /open. This time the response carries Access-Control-Allow-Origin: http://localhost:PORT, the page’s own origin, echoed back.',
    line: 26,
    call: "call('/open')",
    msgs: [{ id: 'res-open', label: 'ACAO ok', dir: 'down', verdict: 'allowed' }],
    log: ['GET /closed', 'GET /open'],
    focus: 'server',
    out: upto(1),
  },
  {
    title: 'Allowed: the page reads it',
    caption: 'The origin matches, so fetch resolves and the page reads "hello". CORS is the server opting in to being read.',
    line: 10,
    call: "call('/open')",
    msgs: [],
    log: ['GET /closed', 'GET /open'],
    gate: 'allowed',
    focus: 'gate',
    out: upto(2),
  },
  {
    title: 'PUT with JSON needs a preflight',
    caption:
      'A PUT with Content-Type: application/json is not simple. Before sending it, the browser asks first with an OPTIONS request naming the method and header it wants.',
    line: 11,
    call: 'PUT /open (json)',
    msgs: [{ id: 'preflight', label: 'OPTIONS', dir: 'up' }],
    log: ['GET /closed', 'GET /open'],
    focus: 'page',
    out: upto(2),
  },
  {
    title: 'The preflight answer lists what is allowed',
    caption:
      'The server replies with Allow-Origin, Allow-Methods: PUT and Allow-Headers: content-type. The browser reads only these headers; the preflight body is ignored.',
    line: 27,
    call: 'PUT /open (json)',
    msgs: [{ id: 'preflight-ok', label: 'allow PUT', dir: 'down', verdict: 'allowed' }],
    log: ['GET /closed', 'GET /open', 'OPTIONS /open'],
    focus: 'server',
    out: upto(2),
  },
  {
    title: 'Then the real PUT goes out',
    caption:
      'Permission granted, so the browser sends the actual PUT, and its response passes the same Allow-Origin check. Two round trips for one fetch call.',
    line: 12,
    call: 'PUT /open (json)',
    msgs: [{ id: 'put', label: 'PUT /open', dir: 'up' }],
    log: ['GET /closed', 'GET /open', 'OPTIONS /open'],
    focus: 'page',
    out: upto(2),
  },
  {
    title: 'PUT: hello',
    caption: 'The real response comes back with Allow-Origin and the page reads it.',
    line: 12,
    call: 'PUT /open (json)',
    msgs: [{ id: 'res-put', label: 'ACAO ok', dir: 'down', verdict: 'allowed' }],
    log: ['GET /closed', 'GET /open', 'OPTIONS /open', 'PUT /open'],
    gate: 'allowed',
    out: upto(3),
  },
  {
    title: 'The server saw everything',
    caption:
      'All four requests reached the server, including the one the page was not allowed to read. CORS blocks reading, not sending: the server must still check who is calling.',
    line: 14,
    call: "fetch('/log')",
    msgs: [],
    log: ['GET /closed', 'GET /open', 'OPTIONS /open', 'PUT /open'],
    focus: 'server',
    out: upto(4),
  },
]
