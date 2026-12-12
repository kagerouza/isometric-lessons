import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node: `node scripts/check-web.mjs http-versions.mjs` (or check-web-lesson.mjs). Output copied
 * verbatim, identical over repeated runs: /slow answers after 300 ms and the others after 10 ms, a margin wide enough
 * that the order never changes. Node has no HTTP/3 (QUIC) support, so the last steps explain it without running it.
 */
export const code = `import http from 'node:http'
import http2 from 'node:http2'
import { once } from 'node:events'
const paths = ['/slow', '/a', '/b']
const delay = (p) => (p === '/slow' ? 300 : 10)
const each = (fn) => Promise.all(paths.map(
  (p) => new Promise((ok) => fn(p, ok))))
const url = (srv) =>
  \`http://localhost:\${srv.address().port}\`

// HTTP/1.1: one connection, one request at a time
const h1 = http.createServer((req, res) =>
  setTimeout(() => res.end(), delay(req.url)))
await once(h1.listen(0), 'listening')
const agent = new http.Agent({
  keepAlive: true, maxSockets: 1 })
await each((p, ok) =>
  http.get(url(h1) + p, { agent }, (res) => {
    console.log('h1', p)
    res.resume().on('end', ok)
  }))
console.log('h1 sockets:', agent.totalSocketCount)
agent.destroy()
h1.close()

// HTTP/2: one connection, many streams at once
const h2 = http2.createServer((req, res) =>
  setTimeout(() => res.end(), delay(req.url)))
await once(h2.listen(0), 'listening')
const s = http2.connect(url(h2))
await each((p, ok) => {
  const req = s.request({ ':path': p })
  req.on('response', () =>
    console.log('h2', p, 'stream', req.id))
  req.resume().on('end', ok)
})
s.close(() => h2.close())`

export type Path = 'slow' | 'a' | 'b'
/** waiting on the client, in flight on the connection, being handled by the server, or answered. */
export type Where = 'client' | 'lane' | 'server' | 'done'

export interface Req {
  id: Path
  at: Where
  /** HTTP/2 stream id, once the request has one. */
  stream?: number
}

export interface Step extends BaseStep {
  h1: Req[]
  /** The HTTP/2 row; empty until the second half. */
  h2: Req[]
  /** The request(s) this step is about (amber outline), as 'h1-slow', 'h2-a'… */
  focus: string[]
  /** A TCP packet is lost on the HTTP/2 connection: every stream on it waits. */
  lost?: boolean
  /** Show the second row as HTTP/3 over QUIC instead of HTTP/2 over TCP. */
  quic?: boolean
}

const W = (at: Where, stream?: number) => (id: Path): Req => ({ id, at, stream })
const all = (at: Where) => (['slow', 'a', 'b'] as Path[]).map(W(at))
const H1_DONE = all('done')
const IDS: Record<Path, number> = { slow: 1, a: 3, b: 5 }
const h2 = (at: Record<Path, Where>): Req[] =>
  (['slow', 'a', 'b'] as Path[]).map((id) => ({ id, at: at[id], stream: at[id] === 'client' ? undefined : IDS[id] }))

const O = [
  'h1 /slow',
  'h1 /a',
  'h1 /b',
  'h1 sockets: 1',
  'h2 /a stream 3',
  'h2 /b stream 5',
  'h2 /slow stream 1',
]
const upto = (n: number) => O.slice(0, n)

export const steps: Step[] = [
  {
    title: 'Three requests, one slow',
    caption:
      'The client asks for /slow, /a and /b, in that order. The server answers /slow after 300 ms and the other two after 10 ms. First over HTTP/1.1, then over HTTP/2.',
    line: 5,
    h1: all('client'),
    h2: [],
    focus: ['h1-slow'],
    out: [],
  },
  {
    title: 'HTTP/1.1: one request per connection at a time',
    caption:
      'The agent keeps one connection open (keepAlive) and allows only one (maxSockets: 1). On an HTTP/1.1 connection a request must get its full response before the next one goes out.',
    line: 16,
    h1: [W('lane')('slow'), W('client')('a'), W('client')('b')],
    h2: [],
    focus: ['h1-slow'],
    out: [],
  },
  {
    title: 'The others wait behind it',
    caption:
      '/slow reaches the server and takes 300 ms. /a and /b are ready to go, but they sit in the agent’s queue. This is head-of-line blocking: the first in line holds everyone up.',
    line: 13,
    h1: [W('server')('slow'), W('client')('a'), W('client')('b')],
    h2: [],
    focus: ['h1-a', 'h1-b'],
    out: [],
  },
  {
    title: '/slow answers, then /a goes',
    caption: 'Only when /slow’s response is complete does the connection carry /a. Its 10 ms of work started 300 ms late.',
    line: 19,
    h1: [W('done')('slow'), W('lane')('a'), W('client')('b')],
    h2: [],
    focus: ['h1-a'],
    out: upto(1),
  },
  {
    title: 'Strictly in order',
    caption:
      '/a, then /b, each waiting for the one before. Browsers worked around this by opening up to six connections per host, which costs a handshake each.',
    line: 19,
    h1: H1_DONE,
    h2: [],
    focus: ['h1-b'],
    out: upto(3),
  },
  {
    title: 'All on one socket',
    caption: 'totalSocketCount is 1: keep-alive reused the same TCP connection for all three, one after another.',
    line: 22,
    h1: H1_DONE,
    h2: [],
    focus: [],
    out: upto(4),
  },
  {
    title: 'HTTP/2: one connection, many streams',
    caption:
      'http2.connect opens one connection too. But HTTP/2 cuts every message into binary frames tagged with a stream id, so frames from different requests can share the connection.',
    line: 30,
    h1: H1_DONE,
    h2: h2({ slow: 'client', a: 'client', b: 'client' }),
    focus: [],
    out: upto(4),
  },
  {
    title: 'All three go at once',
    caption:
      'Each s.request() opens a new stream right away: 1, 3 and 5. Streams the client opens get odd ids, the server’s get even ones. Nothing queues.',
    line: 32,
    h1: H1_DONE,
    h2: h2({ slow: 'server', a: 'server', b: 'server' }),
    focus: ['h2-slow', 'h2-a', 'h2-b'],
    out: upto(4),
  },
  {
    title: '/a comes back first',
    caption: '/a needs 10 ms and nothing is in front of it, so stream 3 answers first even though /slow was sent first.',
    line: 34,
    h1: H1_DONE,
    h2: h2({ slow: 'server', a: 'done', b: 'lane' }),
    focus: ['h2-a'],
    out: upto(5),
  },
  {
    title: 'Then /b, and /slow last',
    caption:
      'Responses arrive in the order they finish, not the order they were sent: 3, 5, then 1. The slow request no longer blocks the fast ones.',
    line: 34,
    h1: H1_DONE,
    h2: h2({ slow: 'done', a: 'done', b: 'done' }),
    focus: ['h2-slow'],
    out: upto(7),
  },
  {
    title: 'TCP still has one line',
    caption:
      'HTTP/2 fixed blocking between requests, not inside TCP. TCP delivers bytes in order, so one lost packet stalls every stream on the connection until it is resent.',
    h1: H1_DONE,
    h2: h2({ slow: 'lane', a: 'lane', b: 'lane' }),
    focus: [],
    lost: true,
    out: upto(7),
  },
  {
    title: 'HTTP/3 moves streams onto QUIC',
    caption:
      'HTTP/3 runs over QUIC, on UDP. QUIC orders data per stream, so a lost packet only stalls the stream it belonged to. Node cannot run it yet, so this step is not in the sample.',
    h1: H1_DONE,
    h2: h2({ slow: 'lane', a: 'done', b: 'done' }),
    focus: ['h2-slow'],
    lost: true,
    quic: true,
    out: upto(7),
  },
  {
    title: 'Same HTTP, different transport',
    caption:
      'Methods, status codes and headers are identical in all three versions. What changes is how messages share a connection: one at a time, interleaved over TCP, or independent streams over QUIC.',
    h1: H1_DONE,
    h2: h2({ slow: 'done', a: 'done', b: 'done' }),
    focus: [],
    out: upto(7),
  },
]
