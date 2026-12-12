import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * A server plus a page, run with `node scripts/check-web.mjs cookies.js` (headless Edge, served over
 * http://localhost). Output copied verbatim; identical on repeated runs. The server echoes the Cookie header it
 * received, so every line is printed by the page in order. Edge accepts the Secure cookie over plain http here
 * because http://localhost counts as a secure context.
 */
export const code = `const http = require('node:http')
const page = \`<script>
  const ask = (path) =>
    fetch(path).then((r) => r.text())
  ;(async () => {
    console.log('js sees:', document.cookie)
    console.log('/me gets:', await ask('/me'))
    console.log('/api gets:', await ask('/api/me'))
    await ask('/logout')
    console.log('logged out:', await ask('/api/me'))
    done()
  })()
</script>\`
const server = http.createServer((req, res) => {
  const { url, headers } = req
  if (url === '/') {
    res.setHeader('set-cookie', [
      'theme=dark',
      'sid=42; HttpOnly',
      'csrf=x9; Path=/api',
      'pref=1; Secure',
    ])
    return res.end(page)
  }
  if (url === '/logout') {
    res.setHeader('set-cookie', 'sid=; Max-Age=0')
    return res.end()
  }
  res.end(headers.cookie ?? '(none)')
})
server.listen(0, () => {
  const { port } = server.address()
  console.log(\`open http://localhost:\${port}/\`)
})`

export type CookieId = 'theme' | 'sid' | 'csrf' | 'pref'

export interface Step extends BaseStep {
  /** Cookies in the browser's jar, in the order they were set. */
  jar: CookieId[]
  /** The cookie this step is about (amber). */
  focus?: CookieId
  /** Cookies visible to the current reader: document.cookie, or the request being sent. */
  shown?: CookieId[]
  /** Who is reading the jar this step. */
  reader?: 'js' | 'request'
  /** What the page is doing. */
  call: string
  /** In flight on the network lane. */
  msg?: { id: string; label: string; dir: 'up' | 'down' }
  /** The cookies in the Cookie header the server last received, in header order. */
  received?: CookieId[]
}

const L = [
  'browser · js sees: theme=dark; pref=1',
  'browser · /me gets: theme=dark; sid=42; pref=1',
  'browser · /api gets: csrf=x9; theme=dark; sid=42; pref=1',
  'browser · logged out: csrf=x9; theme=dark; pref=1',
]
const upto = (n: number) => L.slice(0, n)
const ALL: CookieId[] = ['theme', 'sid', 'csrf', 'pref']

export const steps: Step[] = [
  {
    title: 'The page arrives with four Set-Cookie headers',
    caption:
      'The response to GET / carries four Set-Cookie headers. The browser, not your JavaScript, files each one in its cookie jar for localhost, with its attributes.',
    line: 17,
    jar: [],
    call: 'load /',
    msg: { id: 'set', label: 'Set-Cookie', dir: 'down' },
    out: [],
  },
  {
    title: 'A plain cookie',
    caption:
      'theme=dark has no attributes: it is sent with every request to this site, and scripts can read and overwrite it. It lives until the browser session ends.',
    line: 18,
    jar: ALL,
    focus: 'theme',
    call: 'load /',
    out: [],
  },
  {
    title: 'HttpOnly hides it from scripts',
    caption:
      'sid=42 is the session id. HttpOnly keeps it out of document.cookie, so a script injected into the page cannot read it and send it elsewhere. Requests still carry it.',
    line: 19,
    jar: ALL,
    focus: 'sid',
    call: 'load /',
    out: [],
  },
  {
    title: 'Path limits where it goes',
    caption:
      'csrf=x9 has Path=/api: it rides only on requests to /api and below. A script on / cannot see it either, because document.cookie follows the page’s own path.',
    line: 20,
    jar: ALL,
    focus: 'csrf',
    call: 'load /',
    out: [],
  },
  {
    title: 'Secure, and localhost counts',
    caption:
      'Secure means "only over HTTPS". This is plain http, yet Edge keeps pref=1: http://localhost is treated as a secure context. On any other http host it would be dropped.',
    line: 21,
    jar: ALL,
    focus: 'pref',
    call: 'load /',
    out: [],
  },
  {
    title: 'What document.cookie sees',
    caption:
      'From the page at /, scripts see theme and pref. sid is HttpOnly and csrf belongs to /api, so neither appears, even though both sit in the jar.',
    line: 6,
    jar: ALL,
    reader: 'js',
    shown: ['theme', 'pref'],
    call: 'document.cookie',
    out: upto(1),
  },
  {
    title: 'A request to /me',
    caption:
      'The browser attaches every cookie whose path and attributes match: theme, sid and pref. HttpOnly does not stop sending; only Path=/api keeps csrf at home.',
    line: 7,
    jar: ALL,
    reader: 'request',
    shown: ['theme', 'sid', 'pref'],
    call: "fetch('/me')",
    msg: { id: 'me', label: 'GET /me +3', dir: 'up' },
    received: ['theme', 'sid', 'pref'],
    out: upto(2),
  },
  {
    title: 'A request to /api/me',
    caption:
      'Now all four match. csrf comes first: cookies with longer paths are listed before shorter ones in the Cookie header.',
    line: 8,
    jar: ALL,
    reader: 'request',
    shown: ['csrf', 'theme', 'sid', 'pref'],
    call: "fetch('/api/me')",
    msg: { id: 'api', label: 'GET /api +4', dir: 'up' },
    received: ['csrf', 'theme', 'sid', 'pref'],
    out: upto(3),
  },
  {
    title: 'Logging out deletes sid',
    caption:
      'The server answers /logout with sid=; Max-Age=0. A cookie that expires immediately is removed from the jar: that is how a server deletes one.',
    line: 26,
    jar: ['theme', 'csrf', 'pref'],
    focus: 'sid',
    call: "fetch('/logout')",
    msg: { id: 'logout', label: 'Max-Age=0', dir: 'down' },
    received: ['csrf', 'theme', 'sid', 'pref'],
    out: upto(3),
  },
  {
    title: 'The session is gone',
    caption:
      'The next request to /api/me carries csrf, theme and pref. No sid, so the server no longer knows who this is.',
    line: 10,
    jar: ['theme', 'csrf', 'pref'],
    reader: 'request',
    shown: ['csrf', 'theme', 'pref'],
    call: "fetch('/api/me')",
    msg: { id: 'api2', label: 'GET /api +3', dir: 'up' },
    received: ['csrf', 'theme', 'pref'],
    out: upto(4),
  },
  {
    title: 'The jar decides, not your code',
    caption:
      'The server sets cookies, the browser stores them and picks which ride along on each request. Attributes decide: HttpOnly hides, Path narrows, Secure needs HTTPS, Max-Age=0 deletes.',
    jar: ['theme', 'csrf', 'pref'],
    call: 'done',
    received: ['csrf', 'theme', 'pref'],
    out: upto(4),
  },
]
