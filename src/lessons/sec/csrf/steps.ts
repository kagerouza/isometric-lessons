import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with `node scripts/check-web-lesson.mjs src/lessons/sec/csrf`: one Node server on 127.0.0.1, opened in headless
 * Edge (Chromium) as http://localhost:<port> (the bank) and http://127.0.0.1:<port> (the attacker). Different hosts,
 * so different sites, even on the same port. Output copied verbatim; identical over repeated runs. Chromium accepts
 * Secure cookies on http://localhost, which is how SameSite=None works here without TLS. The token is a constant so
 * the output is stable; a real one is random per session.
 */
export const code = `const http = require('http')
const server = http.createServer(handle)
let bank, evil // one server, reached as two sites
let balance = 100
let checkToken = false // the second defence, off

// The attacker's page: a form that submits itself.
const attack = () => \`<body><form method=post
  action="\${bank}/transfer"></form><script>
  document.forms[0].submit()</script>\`

function handle(req, res) {
  if (req.url === '/login') {
    res.setHeader('set-cookie', [
      'a=1; SameSite=None; Secure',
      'b=1; SameSite=Lax'])
    return res.end(\`<script>
      location = '\${evil}/evil'</script>\`)
  }
  if (req.url === '/evil') return res.end(attack())
  // POST /transfer: the session cookie is a.
  let body = ''
  req.on('data', (chunk) => (body += chunk))
  req.on('end', () => {
    const cookie = req.headers.cookie ?? 'none'
    const form = new URLSearchParams(body)
    const ok = form.get('csrf') === 'k7'
    const result = !cookie.includes('a=1') ? '401'
      : checkToken && !ok ? '403'
      : 'sent 50, balance ' + (balance -= 50)
    console.log('cookies:', cookie, '→', result)
    if (checkToken)
      return res.end('<script>done()</script>')
    checkToken = true // the bank ships the fix
    res.end(\`<script>
      location = '\${evil}/evil'</script>\`)
  })
}

server.listen(0, '127.0.0.1', () => {
  const { port } = server.address()
  bank = \`http://localhost:\${port}\`
  evil = \`http://127.0.0.1:\${port}\`
  console.log(\`open \${bank}/login\`)
})`

/** A bank cookie in the browser's jar: stored, attached to the forged request, or left out by the browser. */
export type CookieState = 'rest' | 'sent' | 'kept'

export interface Step extends BaseStep {
  /** What the tab shows: the bank's login, or the attacker's page. */
  tab?: 'bank' | 'evil'
  /** The forged request leaving the attacker's page this step. */
  post?: boolean
  cookies: { a: CookieState; b: CookieState }
  balance: number
  /** The money moved because of the forged request. */
  stolen?: boolean
  /** The bank's token check: not deployed, deployed, or refusing this request. */
  token: 'off' | 'on' | 'refused'
}

const REST = { a: 'rest', b: 'rest' } as const
const RIDE = { a: 'sent', b: 'kept' } as const
const O1 = 'server · cookies: a=1 → sent 50, balance 50'
const O2 = 'server · cookies: a=1 → 403'

export const steps: Step[] = [
  {
    title: 'Logged in at the bank',
    caption:
      'The reader signs in at the bank on localhost. The bank sets two session-like cookies to compare: a with SameSite=None, b with SameSite=Lax. Its real session is a.',
    line: 14,
    tab: 'bank',
    cookies: REST,
    balance: 100,
    token: 'off',
    out: [],
  },
  {
    title: 'Another site, still logged in',
    caption:
      'Later the reader opens the attacker’s page on 127.0.0.1. A different host means a different site, even on the same port. The bank’s cookies stay in the jar, waiting for requests to localhost.',
    line: 18,
    tab: 'evil',
    cookies: REST,
    balance: 100,
    token: 'off',
    out: [],
  },
  {
    title: 'The form submits itself',
    caption:
      'The page holds a form whose action is the bank’s /transfer, and a script that submits it at once. The reader sees nothing but a page load. The request goes to localhost from 127.0.0.1.',
    line: 10,
    tab: 'evil',
    post: true,
    cookies: REST,
    balance: 100,
    token: 'off',
    out: [],
  },
  {
    title: 'The browser picks cookies',
    caption:
      'For every request the browser attaches the target’s cookies, wherever the request came from, unless SameSite says no. a (None) goes along; b (Lax) stays: Lax skips cross-site POSTs.',
    line: 25,
    tab: 'evil',
    post: true,
    cookies: RIDE,
    balance: 100,
    token: 'off',
    out: [],
  },
  {
    title: 'The bank sees a session',
    caption:
      'The request carries a=1, so it looks exactly like the reader asking. The bank moves 50. Nothing in the request says which page sent it, and the bank never checked.',
    line: 31,
    tab: 'evil',
    cookies: RIDE,
    balance: 50,
    stolen: true,
    token: 'off',
    out: [O1],
  },
  {
    title: 'Why b stayed home',
    caption:
      'Lax sends a cookie on same-site requests and on top-level GET navigations from other sites, never on cross-site POSTs, iframes or fetches. Strict: same-site only. Had the session been b, the bank would have said 401.',
    line: 16,
    tab: 'evil',
    cookies: RIDE,
    balance: 50,
    stolen: true,
    token: 'off',
    out: [O1],
  },
  {
    title: 'Same site is not same origin',
    caption:
      'A site is the scheme plus the registrable domain; ports and subdomains don’t count. A page on localhost:3001 or blog.bank.com is same-site with the bank, so it gets Lax cookies too. SameSite only stops other sites.',
    line: 42,
    tab: 'evil',
    cookies: RIDE,
    balance: 50,
    token: 'off',
    out: [O1],
  },
  {
    title: 'The bank ships a token check',
    caption:
      'Now every transfer must carry a csrf field matching a secret the bank stores with the session and puts in its own forms. The attacker’s page posts again; a still rides along.',
    line: 34,
    tab: 'evil',
    post: true,
    cookies: RIDE,
    balance: 50,
    token: 'on',
    out: [O1],
  },
  {
    title: 'No token, no transfer',
    caption:
      'The forged form has no csrf field, and the attacker cannot read the bank’s pages to copy one: the same-origin policy blocks that. The cookie proves who; the token proves the bank’s own page asked. 403.',
    line: 29,
    tab: 'evil',
    cookies: RIDE,
    balance: 50,
    token: 'refused',
    out: [O1, O2],
  },
  {
    title: 'Two locks on the door',
    caption:
      'Give session cookies SameSite=Lax (or Strict), and check a token or the Origin header on every request that changes something. Never change state on GET: Lax lets top-level GETs through.',
    line: 16,
    tab: 'bank',
    cookies: { a: 'rest', b: 'rest' },
    balance: 50,
    token: 'on',
    out: [O1, O2],
  },
]
