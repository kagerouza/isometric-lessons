import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Served on localhost:5300 and run in headless Edge over the DevTools protocol
 * (`node scripts/check-browser-lesson.mjs src/lessons/browser/reading-browser-errors`). The `browser · error ·` lines are
 * what the page's console received: Runtime.exceptionThrown for the unhandled rejection, Log.entryAdded for the
 * browser's own CORS, CSP and MIME messages, first line only. served() is the server's own log. Output copied
 * verbatim; identical over three runs.
 */
export const code = `// @file: index.html
<!doctype html>
<script src="/app.js"></script>
<script src="/lib/chart.js"></script>
<script>console.log('inline ran')</script>

// @file: app.js
const api = 'http://api.test:5300/prices'
fetch(api)
  .then((r) => r.json())
  .catch((e) => console.log('caught:', e.message))
Promise.reject(new Error('no token'))
Promise.reject(new Error('handled'))
  .catch(() => {})

// @file: api.test/prices.json
{ "tea": 4 }

// @header: / X-Content-Type-Options: nosniff
// @header: /lib/ Content-Type: text/html
// @header: / Content-Security-Policy: script-src *
// @file: run.js
await open('/')
console.log(served().join('\\n'))`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: in play now · held: a file or response at rest · ok: ran, allowed, handled ·
 * cost: blocked, failed · idle: never ran.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** What the server sent: files and headers. */
  sent: Plate[]
  /** What the Console shows. */
  panel: Plate[]
  /** The page: what ran, what was blocked. */
  live: Plate[]
}

const OUT = [
  'browser · error · Uncaught (in promise) Error: no token',
  "browser · error · Refused to execute script from 'http://localhost:5300/lib/chart.js' because its MIME type ('text/html') is not executable, and strict MIME type checking is enabled.",
  "browser · error · Executing inline script violates the following Content Security Policy directive 'script-src *'. Either the 'unsafe-inline' keyword, a hash ('sha256-+8XQnhHQWnHaF/HSXaiQd7BngX+tkgoz78JBKQfBTRg='), or a nonce ('nonce-...') is required to enable inline execution. The action has been blocked.",
  "browser · error · Access to fetch at 'http://api.test:5300/prices' from origin 'http://localhost:5300' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.",
  'browser · caught: Failed to fetch',
  'GET / 200',
  'GET /app.js 200',
  'GET /lib/chart.js 404',
  'GET api.test/prices 200',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
type S = Plate['state']
const page = (app: S = 'held', chart: S = 'held', inline: S = 'held', fetch: S = 'held') => [
  p('l-app', 'app.js ran', app),
  p('l-chart', 'chart.js', chart),
  p('l-inline', 'inline script', inline),
  p('l-fetch', 'fetch prices', fetch),
]

export const steps: Step[] = [
  {
    title: 'Uncaught (in promise)',
    caption: 'A promise rejected and nothing had a .catch for it by the end of the task. DevTools prints it red with “(in promise)”: a sync throw would say just “Uncaught”.',
    line: at("Promise.reject(new Error('no token'))"),
    sent: [p('s-app', 'app.js', 'focus')],
    panel: [p('c-rej', 'Uncaught (in…', 'cost', true)],
    live: page('focus', 'idle', 'idle', 'idle'),
    out: upTo(1),
  },
  {
    title: 'Handled: silence',
    caption: 'The same rejection with a .catch prints nothing. So “Uncaught (in promise)” is never about the error itself; it says the error had nowhere to go. Find the promise nobody awaited.',
    line: at("Promise.reject(new Error('handled'))"),
    sent: [p('s-app', 'app.js', 'focus')],
    panel: [p('c-rej', 'Uncaught (in…', 'cost'), p('c-ok', 'handled: —', 'ok')],
    live: page('ok', 'idle', 'idle', 'idle'),
    out: upTo(1),
  },
  {
    title: 'A MIME error that is a 404',
    caption: '“Refused to execute script … MIME type (\'text/html\')” sounds like a server config problem. Here the file is missing: the 404 page is HTML, and nosniff tells the browser not to guess.',
    line: at('<script src="/lib/chart.js"></script>'),
    sent: [p('s-chart', 'chart.js 404', 'cost'), p('s-type', 'text/html', 'focus'), p('s-nosniff', 'nosniff', 'held')],
    panel: [p('c-mime', 'Refused: MIME', 'cost', true)],
    live: page('ok', 'cost', 'idle', 'idle'),
    out: upTo(2),
  },
  {
    title: 'CSP: names the directive',
    caption: 'The inline script never ran. The message names the directive that blocked it, script-src *, and lists the three ways to allow it: unsafe-inline, a hash or a nonce.',
    line: at("<script>console.log('inline ran')</script>"),
    sent: [p('s-csp', 'script-src *', 'focus')],
    panel: [p('c-csp', 'CSP: inline', 'cost', true)],
    live: page('ok', 'cost', 'cost', 'idle'),
    out: upTo(3),
  },
  {
    title: 'Where the policy came from',
    caption: 'The policy is a response header on the document, so Network → the document → Headers shows it. Even * allows every host but no inline code: a policy only grows by what it lists.',
    line: at('Content-Security-Policy: script-src *'),
    sent: [p('s-doc', 'index.html', 'held'), p('s-csp', 'script-src *', 'focus')],
    panel: [p('c-csp', 'CSP: inline', 'cost')],
    live: page('ok', 'cost', 'cost', 'idle'),
    out: upTo(3),
  },
  {
    title: 'CORS: the reason is in the console',
    caption: 'The page on localhost asked api.test for data. The response had no Access-Control-Allow-Origin, so the browser kept it from your code. The message says exactly which header was missing.',
    line: at('fetch(api)'),
    sent: [p('s-api', 'api.test 200', 'held'), p('s-acao', 'no ACAO header', 'focus')],
    panel: [p('c-cors', 'CORS blocked', 'cost', true)],
    live: page('ok', 'cost', 'cost', 'cost'),
    out: upTo(4),
  },
  {
    title: 'Your code sees “Failed to fetch”',
    caption: 'The catch gets a TypeError: Failed to fetch, the same message for CORS, a refused connection or a dropped network. JavaScript is not told why; only the console and Network panel are.',
    line: at(".catch((e) => console.log('caught:'"),
    sent: [p('s-acao', 'no ACAO header', 'held')],
    panel: [p('c-cors', 'CORS blocked', 'held'), p('c-tf', 'Failed to fetch', 'focus')],
    live: page('ok', 'cost', 'cost', 'cost'),
    out: upTo(5),
  },
  {
    title: 'The server saw it differently',
    caption: 'The server answered api.test/prices with 200: the request arrived and succeeded. CORS is enforced in the browser, after the response. chart.js really was a 404. Check both sides before you blame one.',
    line: at("served().join"),
    sent: [p('s-chart', 'chart.js 404', 'cost'), p('s-api', 'api.test 200', 'ok')],
    panel: [p('c-rej', 'Uncaught (in…', 'cost'), p('c-mime', 'Refused: MIME', 'cost'), p('c-csp', 'CSP: inline', 'cost'), p('c-cors', 'CORS blocked', 'cost')],
    live: page('ok', 'cost', 'cost', 'cost'),
    out: OUT,
  },
]
