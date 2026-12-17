import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Served on localhost:5300 and run in headless Edge over the DevTools protocol
 * (`node scripts/check-browser-lesson.mjs src/lessons/browser/reading-network`). page.requests() is built from the
 * Network domain's events (requestWillBeSent with its initiator, responseReceived, loadingFailed), the rows the
 * Network panel draws; page.request() is one row's Headers tab; page.asFetch() is Copy → Copy as fetch, trimmed to the
 * headers that matter. Output copied verbatim; identical over three runs.
 */
export const code = `// @file: index.html
<!doctype html>
<link rel="stylesheet" href="/style.css">
<p id="name">…</p>
<script src="/app.js"></script>

// @file: style.css
p { font: 16px sans-serif; }

// @file: app.js
async function load() {
  const res = await fetch('/api/user', {
    headers: { 'x-client': 'web' },
  })
  const user = await res.json()
  document.querySelector('#name')
    .textContent = user.name
  fetch('/api/avatar')
  fetch('http://localhost:5399/ping')
    .catch(() => {})
}
load()

// @file: api/user.json
{ "name": "Ada" }
// @status: /api/avatar 404

// @file: run.js
const page = await open('/')
for (const line of page.requests())
  console.log(line)
const r = page.request('/api/user')
const type = r.responseHeaders['content-type']
console.log(r.status, type)
console.log(r.requestHeaders['x-client'])
console.log(page.asFetch('/api/user'))`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: in play now · held: a file or request at rest · ok: answered, served · cost: failed,
 * an error status · idle: not involved.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The lines that sent requests: the HTML tags and the fetch calls. */
  sent: Plate[]
  /** What the Network panel shows: one plate per row or header. */
  panel: Plate[]
  /** The page as it is now. */
  live: Plate[]
}

const OUT = [
  'GET / · 200 · document',
  'GET /style.css · 200 · stylesheet · index.html:2',
  'GET /app.js · 200 · script · index.html:4',
  'GET /api/user · 200 · fetch · app.js:2',
  'GET /api/avatar · 404 · fetch · app.js:8',
  'GET http://localhost:5399/ping · net::ERR_CONNECTION_REFUSED · fetch · app.js:9',
  '200 application/json',
  'web',
  'fetch("http://localhost:5300/api/user", {',
  '  "headers": {',
  '    "x-client": "web",',
  '    "accept": "*/*"',
  '  },',
  '  "method": "GET"',
  '});',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
type S = Plate['state']
const lines = (html: S = 'held', user: S = 'held', avatar: S = 'held', ping: S = 'held') => [
  p('s-html', 'index.html :2,4', html),
  p('s-user', 'fetch user :2', user),
  p('s-av', 'fetch avatar :8', avatar),
  p('s-ping', 'fetch ping :9', ping),
]
const rows = (doc: S, user: S, avatar: S, ping: S, alert = false) => [
  p('n-doc', '/ css js · 200', doc),
  p('n-user', '/api/user 200', user),
  p('n-av', '/api/avatar 404', avatar),
  p('n-ping', 'ping (failed)', ping, alert),
]
const page = (name: S = 'ok') => [p('l-name', 'p#name: Ada', name), p('l-av', 'no avatar', 'idle')]

export const steps: Step[] = [
  {
    title: 'The document comes first',
    caption: 'Row one is the page itself, type document. It has no initiator: you typed the address. Everything after it was asked for by something on the page, and the Initiator column says what.',
    line: at('<!doctype html>'),
    sent: lines('focus'),
    panel: rows('focus', 'idle', 'idle', 'idle').slice(0, 1),
    live: [],
    out: upTo(1),
  },
  {
    title: 'The parser asks for CSS and JS',
    caption: 'style.css and app.js were requested by the HTML parser, so their initiator is the tag’s line: index.html:2 and :4. The Type column says what the browser expected: stylesheet, script.',
    line: at('<script src="/app.js"></script>'),
    sent: lines('focus'),
    panel: rows('focus', 'idle', 'idle', 'idle').slice(0, 1),
    live: [],
    out: upTo(3),
  },
  {
    title: 'A fetch, traced to its line',
    caption: 'type fetch, initiator app.js:2. Click the initiator and Sources opens at that line; hover it for the whole call stack. That is the fastest answer to “who is calling this API?”',
    line: at("const res = await fetch('/api/user', {"),
    sent: lines('held', 'focus'),
    panel: rows('held', 'focus', 'idle', 'idle').slice(0, 2),
    live: page('focus'),
    out: upTo(4),
  },
  {
    title: 'A 404 is still a response',
    caption: 'The server answered 404, and DevTools shows the row in red. To fetch() this is a success: the promise resolves with res.ok false, and the code above never checks it.',
    line: at("fetch('/api/avatar')"),
    sent: lines('held', 'held', 'focus'),
    panel: rows('held', 'held', 'cost', 'idle').slice(0, 3),
    live: page(),
    out: upTo(5),
  },
  {
    title: 'A failed request has no status',
    caption: 'Nothing listens on port 5399, so there is no response at all: the Status column says (failed) and the reason is net::ERR_CONNECTION_REFUSED. The .catch swallowed it, so only the Network panel tells you.',
    line: at("fetch('http://localhost:5399/ping')"),
    sent: lines('held', 'held', 'held', 'focus'),
    panel: rows('held', 'held', 'cost', 'cost', true),
    live: page(),
    out: upTo(6),
  },
  {
    title: 'Headers: what came back',
    caption: 'Click a row and the Headers tab shows the status line and every response header. content-type is the one to check when res.json() throws: here it really is JSON.',
    line: at('console.log(r.status, type)'),
    sent: lines('held', 'focus'),
    panel: [p('n-user', '/api/user 200', 'focus'), p('h-ct', 'content: json', 'ok')],
    live: page(),
    out: upTo(7),
  },
  {
    title: 'Headers: what you sent',
    caption: 'Request headers sit below the response ones. x-client: web is there, so the header your code set really left the browser. If it is missing here, the server never saw it.',
    line: at("console.log(r.requestHeaders['x-client'])"),
    sent: lines('held', 'focus'),
    panel: [p('n-user', '/api/user 200', 'held'), p('h-xc', 'x-client: web', 'ok')],
    live: page(),
    out: upTo(8),
  },
  {
    title: 'Copy as fetch',
    caption: 'Right-click the row → Copy → Copy as fetch gives you the same request as code, to replay in the Console or paste into a bug report. Copy as cURL does the same for a terminal.',
    line: at("console.log(page.asFetch('/api/user'))"),
    sent: lines('held', 'focus'),
    panel: [p('n-user', '/api/user 200', 'held'), p('h-copy', 'fetch(…) copied', 'ok')],
    live: page(),
    out: OUT,
  },
]
