import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Served on localhost:5300 and run in headless Edge over the DevTools protocol
 * (`node scripts/check-browser-lesson.mjs src/lessons/browser/reload-and-caches`). page.reload() is Page.reload,
 * with ignoreCache for a hard reload (Shift+reload) and Network.clearBrowserCache first for “Empty cache and hard
 * reload”; page.requests() reads the Network domain's events, including fromDiskCache, requestServedFromCache and
 * fromServiceWorker (the Size column); served() is the server's own log. Every file answers with an ETag and
 * Cache-Control: no-cache unless a rule says otherwise. Output copied verbatim; identical over three runs.
 */
export const code = `// @file: index.html
<!doctype html>
<script src="/app.js"></script>

// @file: app.js
setTimeout(() => fetch('/data.json'), 300)

// @file: data.json
{ "v": 1 }
// @header: data.json Cache-Control: max-age=3600

// @file: pwa/index.html
<!doctype html>
<script src="app.js"></script>

// @file: pwa/app.js
console.log('app v1')
navigator.serviceWorker.register('sw.js')

// @file: pwa/sw.js
const files = ['./', 'app.js']
self.oninstall = (e) => e.waitUntil(
  caches.open('v1').then((c) => c.addAll(files)))
self.onfetch = (e) => e.respondWith(
  caches.match(e.request)
    .then((hit) => hit || fetch(e.request)))

// @file: run.js
const page = await open('/')
page.requests()
async function list(how) {
  await page.reload(how)
  await wait(600)
  console.log(page.requests().join('\\n'))
  const h = page.request('/app.js').requestHeaders
  console.log('etag sent:', h['if-none-match'])
}
await list()
await list({ hard: true })
await list({ empty: true })
const pwa = await open('/pwa/')
await pwa.eval('navigator.serviceWorker.ready')
served()
await pwa.reload()
console.log(pwa.requests().slice(-2).join('\\n'))
console.log('server got:', served())
await pwa.reload({ hard: true })
console.log('server got:', served())`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: in play now · held: a file at rest · ok: fresh from the server · cost: stale, served
 * without asking · idle: cached copy kept but not used.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The server and what it was asked. */
  sent: Plate[]
  /** What the Network panel shows for each file. */
  panel: Plate[]
  /** The browser's caches: HTTP cache, service worker. */
  live: Plate[]
}

const OUT = [
  'GET / · 304 · document',
  'GET /app.js · 304 · script · index.html:2',
  'GET /data.json · 200 (disk cache) · fetch · app.js:1',
  'etag sent: "a1567ee0670b"',
  'GET / · 200 · document',
  'GET /app.js · 200 · script · index.html:2',
  'GET /data.json · 200 (disk cache) · fetch · app.js:1',
  'etag sent: undefined',
  'GET / · 200 · document',
  'GET /app.js · 200 · script · index.html:2',
  'GET /data.json · 200 · fetch · app.js:1',
  'etag sent: undefined',
  'browser · app v1',
  'browser · app v1',
  'GET /pwa/ · 200 (ServiceWorker) · document',
  'GET /pwa/app.js · 200 (ServiceWorker) · script · index.html:2',
  'server got: []',
  'browser · app v1',
  "server got: [ 'GET /pwa/ 200', 'GET /pwa/app.js 200' ]",
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
type S = Plate['state']
const files = (s: S = 'held', d: S = 'held') => [p('s-doc', 'index, app.js', s), p('s-data', 'data.json 1h', d)]
const rows = (doc: string, app: string, data: string, ds: S, ss: S = 'ok', alert = false) => [
  p('n-doc', `/ ${doc}`, ss),
  p('n-app', `app.js ${app}`, ss),
  p('n-data', `data ${data}`, ds, alert),
]
const cache = (s: S = 'held') => [p('c-http', 'HTTP cache', s)]

export const steps: Step[] = [
  {
    title: 'What the server says about caching',
    caption: 'Every file comes with an ETag. index.html and app.js say no-cache: keep a copy, but ask before using it. data.json says max-age=3600: use the copy for an hour without asking.',
    line: at('// @header: data.json Cache-Control: max-age=3600'),
    sent: files('focus', 'focus'),
    panel: [],
    live: cache(),
    out: [],
  },
  {
    title: 'Reload: 304 Not Modified',
    caption: 'A normal reload asks again about every no-cache file. The server compares ETags and answers 304 with no body: the copy is still good. Each 304 is a round trip, but a small one.',
    line: at('await list()'),
    sent: files('focus'),
    panel: rows('304', '304', '…', 'idle', 'held').slice(0, 2),
    live: cache(),
    out: upTo(2),
  },
  {
    title: 'Reload: max-age skips the server',
    caption: 'data.json is still fresh, so the browser doesn’t ask at all. The Size column says (disk cache) and the server never sees the request. That is what max-age buys, and what makes a stale file stick.',
    line: at("setTimeout(() => fetch('/data.json'), 300)"),
    sent: files('held', 'idle'),
    panel: rows('304', '304', 'disk', 'cost', 'held'),
    live: cache('ok'),
    out: upTo(3),
  },
  {
    title: 'How the browser asked',
    caption: 'Click app.js, then Request Headers: If-None-Match carries the ETag of the copy the browser holds. That header is what turns a download into a 304.',
    line: at("console.log('etag sent:'"),
    sent: files('focus'),
    panel: [p('n-app', 'app.js 304', 'focus'), p('n-inm', 'If-None-Match', 'ok')],
    live: cache(),
    out: upTo(4),
  },
  {
    title: 'Hard reload: no questions, full downloads',
    caption: 'Shift+reload (Ctrl+Shift+R) sends no If-None-Match, so every file the page loads comes back 200 with a body. etag sent is undefined: the browser pretended it had nothing.',
    line: at('await list({ hard: true })'),
    sent: files('focus'),
    panel: rows('200', '200', 'disk', 'cost', 'ok'),
    live: cache('idle'),
    out: upTo(8),
  },
  {
    title: 'But a later fetch still hits the cache',
    caption: 'data.json is fetched after the page loaded, so the hard reload doesn’t cover it: it still comes from disk cache. Files loaded later by code can stay stale through a hard reload.',
    line: at('await list({ hard: true })'),
    sent: files('held', 'idle'),
    panel: rows('200', '200', 'disk', 'cost', 'held', true),
    live: cache('ok'),
    out: upTo(8),
  },
  {
    title: 'Empty cache and hard reload',
    caption: 'With DevTools open, right-click the reload button for “Empty cache and hard reload”. The cache is wiped first, so data.json has nothing to come from: everything is 200 from the server.',
    line: at('await list({ empty: true })'),
    sent: files('focus', 'focus'),
    panel: rows('200', '200', '200', 'ok', 'ok'),
    live: [p('c-http', 'HTTP cache', 'idle')],
    out: upTo(12),
  },
  {
    title: 'A service worker answers first',
    caption: 'In /pwa/, a service worker cached the page and app.js at install. On reload it answers both from its own cache: the Size column says (ServiceWorker), and the server got nothing. A deploy can’t reach this tab.',
    line: at('pwa.requests().slice(-2)'),
    sent: [p('s-pwa', '/pwa/ files', 'idle')],
    panel: [p('n-pdoc', '/pwa/ (SW)', 'cost'), p('n-papp', 'app.js (SW)', 'cost')],
    live: [p('c-sw', 'sw cache v1', 'focus', true)],
    out: upTo(17),
  },
  {
    title: 'Hard reload bypasses it',
    caption: 'A hard reload skips the service worker for one load, so the server sees both requests. On the next plain reload the worker is back. To stop it for good: Application → Service workers → Unregister, or Clear site data.',
    line: at('await pwa.reload({ hard: true })'),
    sent: [p('s-pwa', '/pwa/ files', 'ok')],
    panel: [p('n-pdoc', '/pwa/ 200', 'ok'), p('n-papp', 'app.js 200', 'ok')],
    live: [p('c-sw', 'sw cache v1', 'idle')],
    out: OUT,
  },
]
