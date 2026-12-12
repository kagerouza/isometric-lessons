import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with `node scripts/check-web.mjs realtime.js`: a Node server plus the page it serves, opened in headless Edge.
 * Output copied verbatim; three runs gave identical output. The server hands out update n on every third poll
 * (Math.floor(polls / 3)), so the number of polls is fixed rather than timing-dependent; the server logs nothing,
 * and the page asks /stats for the counts at the end.
 */
export const code = `const http = require('node:http')
let polls = 0, streams = 0
const page = \`<script>
  const get = (u) => fetch(u).then((r) => r.text())
  const poll = async (seen) => {
    const n = +(await get('/poll'))
    if (n > seen) console.log('poll: update', n)
    if (n < 2) return setTimeout(() => poll(n), 20)
    const es = new EventSource('/events')
    es.onmessage = async (e) => {
      console.log('sse: update', e.data)
      if (e.data !== '2') return
      es.close()
      console.log(await get('/stats'))
      done()
    }
  }
  poll(0)
</script>\`
const server = http.createServer((req, res) => {
  if (req.url === '/poll')
    return res.end(String(Math.floor(++polls / 3)))
  if (req.url === '/stats') return res.end(
    \`polls \${polls}, streams \${streams}\`)
  if (req.url === '/') return res.end(page)
  streams++
  res.writeHead(200,
    { 'content-type': 'text/event-stream' })
  let n = 0
  const t = setInterval(() =>
    res.write(\`data: \${++n}\\n\\n\`), 50)
  req.on('close', () => clearInterval(t))
})
server.listen(0, () => {
  const { port } = server.address()
  console.log(\`open http://localhost:\${port}/\`)
})`

export interface Step extends BaseStep {
  /** What crosses the network this step. */
  packet?: { dir: 'request' | 'response' | 'push'; label: string }
  /** The long-lived event-stream response. */
  stream?: 'open' | 'closed'
  /** Requests the server has counted so far. */
  polls: number
  streams: number
  /** Lines the page has logged, newest last. */
  seen: string[]
  /** The part in focus: the page, the server, or the counters. */
  focus?: 'page' | 'server' | 'count'
}

const L = [
  'browser · poll: update 1',
  'browser · poll: update 2',
  'browser · sse: update 1',
  'browser · sse: update 2',
  'browser · polls 6, streams 1',
]
const upto = (n: number) => L.slice(0, n)
const SEEN = ['poll: update 1', 'poll: update 2', 'sse: update 1', 'sse: update 2']
const seen = (n: number) => SEEN.slice(0, n)

export const steps: Step[] = [
  {
    title: 'Polling asks first',
    caption:
      'The page cannot hear from the server unless it asks. poll() sends GET /poll: one full request, one full response, then the connection has nothing more to say.',
    line: 6,
    packet: { dir: 'request', label: 'GET /poll' },
    polls: 0,
    streams: 0,
    seen: [],
    focus: 'page',
    out: [],
  },
  {
    title: 'Nothing new yet',
    caption:
      'The server counts the poll and answers 0: no update so far. The page logs nothing and asks again 20 ms later. This round trip bought no information.',
    line: 22,
    packet: { dir: 'response', label: '0' },
    polls: 1,
    streams: 0,
    seen: [],
    focus: 'server',
    out: [],
  },
  {
    title: 'Poll 3 finds update 1',
    caption:
      'Poll 2 also comes back empty. Poll 3 gets 1, which is more than the page has seen, so it logs it. Two of three requests were wasted.',
    line: 7,
    packet: { dir: 'response', label: '1' },
    polls: 3,
    streams: 0,
    seen: seen(1),
    focus: 'page',
    out: upto(1),
  },
  {
    title: 'Polls 4 to 6 find update 2',
    caption:
      'Two more empty answers, then 2. With a shorter interval updates arrive sooner but more requests come back empty; with a longer one, fewer requests and later updates.',
    line: 7,
    packet: { dir: 'response', label: '2' },
    polls: 6,
    streams: 0,
    seen: seen(2),
    focus: 'page',
    out: upto(2),
  },
  {
    title: 'EventSource opens one request',
    caption:
      'Server-Sent Events turn it around. new EventSource sends one GET /events, and the server answers with text/event-stream but never ends the response.',
    line: 9,
    packet: { dir: 'request', label: 'GET /events' },
    polls: 6,
    streams: 0,
    seen: seen(2),
    focus: 'page',
    out: upto(2),
  },
  {
    title: 'The response stays open',
    caption:
      'Headers are sent and the body keeps going. The connection is now a one-way pipe from server to page, and the server can write into it whenever it likes.',
    line: 28,
    stream: 'open',
    polls: 6,
    streams: 1,
    seen: seen(2),
    focus: 'server',
    out: upto(2),
  },
  {
    title: 'The server pushes update 1',
    caption:
      'res.write sends "data: 1" followed by a blank line. The browser parses it as one event and fires onmessage. No request was needed for it.',
    line: 31,
    stream: 'open',
    packet: { dir: 'push', label: 'data: 1' },
    polls: 6,
    streams: 1,
    seen: seen(3),
    focus: 'page',
    out: upto(3),
  },
  {
    title: 'Update 2, same connection',
    caption: 'Fifty milliseconds later the next event comes down the same response. Each update costs a few bytes, not a request.',
    line: 11,
    stream: 'open',
    packet: { dir: 'push', label: 'data: 2' },
    polls: 6,
    streams: 1,
    seen: seen(4),
    focus: 'page',
    out: upto(4),
  },
  {
    title: 'es.close() ends the stream',
    caption:
      'Without close, EventSource would keep the connection and reconnect by itself if it dropped. The server sees the request close and stops its timer.',
    line: 13,
    stream: 'closed',
    polls: 6,
    streams: 1,
    seen: seen(4),
    focus: 'page',
    out: upto(4),
  },
  {
    title: 'Six requests against one',
    caption:
      'Both got the same two updates. Polling spent six requests and was always up to one interval late; the stream spent one request and delivered each update right away.',
    line: 14,
    stream: 'closed',
    polls: 6,
    streams: 1,
    seen: seen(4),
    focus: 'count',
    out: upto(5),
  },
  {
    title: 'WebSockets: both directions',
    caption:
      'SSE only pushes from server to page. A WebSocket starts as an HTTP request, gets 101 Switching Protocols, and then both sides send frames on one connection. The second quiz builds one.',
    stream: 'closed',
    polls: 6,
    streams: 1,
    seen: seen(4),
    out: upto(5),
  },
]
