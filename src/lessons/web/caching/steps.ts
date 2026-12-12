import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * A server plus a page, run with `node scripts/check-web.mjs caching.js` (headless Edge, served over
 * http://localhost). Output copied verbatim; identical on repeated runs. The server never logs to stdout: what it
 * received comes back through /log, so every line is printed by the page in order.
 */
export const code = `const http = require('node:http')
const page = \`<script>
  const get = async (opts) => {
    const r = await fetch('/data', opts)
    console.log(r.status, await r.text())
  }
  ;(async () => {
    await get()
    await get()
    await get({ cache: 'no-cache' })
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
})`

/** A message in flight on the network lane. up = browser → server, down = server → browser. */
export interface Msg {
  id: string
  label: string
  dir: 'up' | 'down'
}

export interface Step extends BaseStep {
  /** What the page is doing (the block on the browser side). */
  call: string
  /** The HTTP cache entry, if any. fresh: usable without asking; hit: just answered a fetch; check: being revalidated. */
  cache?: { label: string; state: 'stored' | 'hit' | 'check' }
  /** In flight this step. */
  msgs: Msg[]
  /** What the server has received so far (one plate per request). */
  log: string[]
  /** The zone in focus. */
  focus?: 'page' | 'cache' | 'server'
}

const L = [
  'browser · 200 body #1',
  'browser · 200 body #1',
  'browser · 200 body #1',
  'browser · server saw: no tag, "v1"',
]
const upto = (n: number) => L.slice(0, n)
const STORED = { label: 'v1 · fresh 60s', state: 'stored' as const }

export const steps: Step[] = [
  {
    title: 'The first fetch goes to the server',
    caption:
      'The page calls get(). The HTTP cache is empty, so the browser sends GET /data over the network. It has no ETag to offer yet.',
    line: 8,
    call: 'get() #1',
    msgs: [{ id: 'req1', label: 'GET /data', dir: 'up' }],
    log: [],
    focus: 'page',
    out: [],
  },
  {
    title: 'The server sends a body and two headers',
    caption:
      'The server sees no If-None-Match and answers 200 with body #1. Cache-Control: max-age=60 says how long the copy is fresh; ETag "v1" names this version.',
    line: 27,
    call: 'get() #1',
    msgs: [{ id: 'res1', label: '200 · v1', dir: 'down' }],
    log: ['1 · no tag'],
    focus: 'server',
    out: [],
  },
  {
    title: 'The browser keeps a copy',
    caption:
      'The response goes into the HTTP cache with its ETag and its 60 seconds of freshness, and fetch resolves: 200, body #1.',
    line: 5,
    call: 'get() #1',
    cache: STORED,
    msgs: [],
    log: ['1 · no tag'],
    focus: 'cache',
    out: upto(1),
  },
  {
    title: 'The second fetch never leaves',
    caption:
      'The copy is still fresh, so the cache answers on its own. No request crosses the network and the server never hears about it.',
    line: 9,
    call: 'get() #2',
    cache: { ...STORED, state: 'hit' },
    msgs: [],
    log: ['1 · no tag'],
    focus: 'cache',
    out: upto(2),
  },
  {
    title: 'no-cache means ask first',
    caption:
      'cache: "no-cache" lets the browser use the copy only after the server confirms it. It sends the stored ETag back as If-None-Match: "v1".',
    line: 10,
    call: 'get() no-cache',
    cache: { ...STORED, state: 'check' },
    msgs: [{ id: 'req3', label: 'GET + "v1"', dir: 'up' }],
    log: ['1 · no tag'],
    focus: 'page',
    out: upto(2),
  },
  {
    title: '304: nothing changed',
    caption:
      'The tag matches, so the server answers 304 Not Modified with no body. Only headers cross the network, which is what makes revalidation cheap.',
    line: 24,
    call: 'get() no-cache',
    cache: { ...STORED, state: 'check' },
    msgs: [{ id: 'res3', label: '304 · empty', dir: 'down' }],
    log: ['1 · no tag', '2 · "v1"'],
    focus: 'server',
    out: upto(2),
  },
  {
    title: 'fetch reports 200, not 304',
    caption:
      'The browser renews the copy and hands fetch the cached response. The page sees 200 and body #1: a 304 never reaches your code for a normal fetch.',
    line: 5,
    call: 'get() no-cache',
    cache: { ...STORED, state: 'hit' },
    msgs: [],
    log: ['1 · no tag', '2 · "v1"'],
    focus: 'cache',
    out: upto(3),
  },
  {
    title: 'Three fetches, two requests',
    caption:
      'The server’s own log tells the story: one full request, one revalidation with the tag, and the middle fetch never arrived at all.',
    line: 12,
    call: 'fetch("/log")',
    cache: STORED,
    msgs: [],
    log: ['1 · no tag', '2 · "v1"'],
    focus: 'server',
    out: upto(4),
  },
  {
    title: 'Freshness, then validation',
    caption:
      'max-age decides how long the browser may skip the server entirely. After that, the ETag lets it ask "still v1?" and get a 304 instead of the whole body.',
    call: 'done',
    cache: STORED,
    msgs: [],
    log: ['1 · no tag', '2 · "v1"'],
    out: upto(4),
  },
]
