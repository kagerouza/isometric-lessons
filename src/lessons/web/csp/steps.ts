import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with `node scripts/check-web.mjs csp.js`: a Node server plus the page it serves, opened in headless Edge.
 * Output copied verbatim; four runs gave the same lines in the same order. Only the request for / is logged on the
 * server, because the browser's later requests (/x, /app.js) interleave with its console in varying order.
 * The nonce is a fixed string so the output is stable; a real server makes a new random nonce per response.
 */
export const code = `const http = require('node:http')
const nonce = 'r4nd0m'
const csp = \`script-src 'nonce-\${nonce}' 'self'\` +
  " 'report-sample'"
const page = \`<body>
<script nonce="\${nonce}">
  const ev = 'securitypolicyviolation'
  document.addEventListener(ev,
    (e) => console.log('blocked:', e.sample))
  console.log('nonce script ran')
</script>
<script>console.log('plain inline')</script>
<img src="/x" onerror="console.log('onerror')">
<script src="/app.js"></script>
<script nonce="\${nonce}">
  const s = document.createElement('script')
  s.textContent = "console.log('injected')"
  document.body.append(s)
  setTimeout(done, 300)
</script>\`
const server = http.createServer((req, res) => {
  if (req.url === '/app.js') {
    res.setHeader('content-type', 'text/javascript')
    return res.end("console.log('app.js ran')")
  }
  if (req.url !== '/')
    return res.writeHead(404).end()
  console.log('GET / with', csp)
  res.writeHead(200, {
    'content-security-policy': csp,
  })
  res.end(page)
})
server.listen(0, () => {
  const { port } = server.address()
  console.log(\`open http://localhost:\${port}/\`)
})`

export type ScriptId = 'nonce1' | 'inline' | 'onerror' | 'app' | 'nonce2' | 'injected'
export type ScriptState = 'waiting' | 'ran' | 'blocked'

export interface Step extends BaseStep {
  /** Where the policy is: on the server, travelling with the response, or applied in the browser. */
  policy: 'server' | 'lane' | 'browser'
  /** Scripts the browser has met so far, top to bottom in document order. */
  scripts: { id: ScriptId; state: ScriptState }[]
  /** The script this step is about. */
  focus?: ScriptId
  /** A request for /app.js in flight (to the server) or its response coming back. */
  fetch?: 'request' | 'response'
}

const S = (id: ScriptId, state: ScriptState = 'waiting') => ({ id, state })
const L = [
  "server · GET / with script-src 'nonce-r4nd0m' 'self' 'report-sample'",
  'browser · nonce script ran',
  "browser · blocked: console.log('plain inline')",
  "browser · blocked: console.log('onerror')",
  'browser · app.js ran',
  "browser · blocked: console.log('injected')",
]
const upto = (n: number) => L.slice(0, n)
const PAGE = ['nonce1', 'inline', 'onerror', 'app', 'nonce2'] as const

export const steps: Step[] = [
  {
    title: 'The server writes a policy',
    caption:
      'Content-Security-Policy is a response header. This one says: run a script only if it carries the nonce r4nd0m, or if it is a file from this same origin.',
    line: 3,
    policy: 'server',
    scripts: [],
    out: [],
  },
  {
    title: 'The page arrives with it',
    caption:
      'The header rides on the response for /. From now on the browser checks every script on this page against it, before running anything.',
    line: 29,
    policy: 'lane',
    scripts: PAGE.map((id) => S(id)),
    out: upto(1),
  },
  {
    title: 'The nonce script runs',
    caption:
      'The first <script> has nonce="r4nd0m", which matches the policy. It runs, registers a securitypolicyviolation listener, and logs.',
    line: 10,
    policy: 'browser',
    scripts: [S('nonce1', 'ran'), ...PAGE.slice(1).map((id) => S(id))],
    focus: 'nonce1',
    out: upto(2),
  },
  {
    title: 'A plain inline script is blocked',
    caption:
      'No nonce, so it never runs. The browser fires securitypolicyviolation, and because the policy has report-sample, e.sample holds the start of the blocked code.',
    line: 12,
    policy: 'browser',
    scripts: [S('nonce1', 'ran'), S('inline', 'blocked'), S('onerror'), S('app'), S('nonce2')],
    focus: 'inline',
    out: upto(3),
  },
  {
    title: 'Inline handlers are inline scripts',
    caption:
      'onerror="…" is code in an attribute, and attributes cannot carry a nonce. The image fails to load, the handler should fire, and the policy blocks it.',
    line: 13,
    policy: 'browser',
    scripts: [S('nonce1', 'ran'), S('inline', 'blocked'), S('onerror', 'blocked'), S('app'), S('nonce2')],
    focus: 'onerror',
    out: upto(4),
  },
  {
    title: "'self' allows the file",
    caption:
      "<script src=\"/app.js\"> has no nonce either, but it comes from the page's own origin, and the policy lists 'self'. The browser fetches it.",
    line: 14,
    policy: 'browser',
    scripts: [S('nonce1', 'ran'), S('inline', 'blocked'), S('onerror', 'blocked'), S('app'), S('nonce2')],
    focus: 'app',
    fetch: 'request',
    out: upto(4),
  },
  {
    title: 'app.js runs',
    caption: 'The server answers with JavaScript, and it runs. Files are judged by where they come from; inline code is judged by its nonce.',
    line: 24,
    policy: 'browser',
    scripts: [S('nonce1', 'ran'), S('inline', 'blocked'), S('onerror', 'blocked'), S('app', 'ran'), S('nonce2')],
    focus: 'app',
    fetch: 'response',
    out: upto(5),
  },
  {
    title: 'A trusted script injects one',
    caption:
      'The second nonce script runs and appends a new <script> with textContent. This is how an XSS payload or a careless innerHTML gets code onto a page.',
    line: 18,
    policy: 'browser',
    scripts: [
      S('nonce1', 'ran'),
      S('inline', 'blocked'),
      S('onerror', 'blocked'),
      S('app', 'ran'),
      S('nonce2', 'ran'),
      S('injected'),
    ],
    focus: 'nonce2',
    out: upto(5),
  },
  {
    title: 'The injected script is blocked',
    caption:
      'It is inline and has no nonce, so it is blocked, even though a trusted script created it. Injected code cannot guess the nonce, which is the whole point.',
    line: 17,
    policy: 'browser',
    scripts: [
      S('nonce1', 'ran'),
      S('inline', 'blocked'),
      S('onerror', 'blocked'),
      S('app', 'ran'),
      S('nonce2', 'ran'),
      S('injected', 'blocked'),
    ],
    focus: 'injected',
    out: upto(6),
  },
  {
    title: 'Three ran, three were blocked',
    caption:
      'Only code the server vouched for ran: two scripts with the nonce and one file from its origin. A new random nonce on every response keeps it unguessable.',
    policy: 'browser',
    scripts: [
      S('nonce1', 'ran'),
      S('inline', 'blocked'),
      S('onerror', 'blocked'),
      S('app', 'ran'),
      S('nonce2', 'ran'),
      S('injected', 'blocked'),
    ],
    out: upto(6),
  },
]
