import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Served on localhost:5300 and run in headless Edge over the DevTools protocol
 * (`node scripts/check-browser-lesson.mjs src/lessons/browser/localhost-is-special`). Every *.test name resolves to
 * 127.0.0.1 (--host-resolver-rules), so shop.test is the same server and the same bytes as localhost, over plain http;
 * only the origin differs. page.cookies() is Network.getCookies for the page's origin (the Application panel's
 * Cookies view). Output copied verbatim; identical over three runs.
 */
export const code = `// @header: /login Set-Cookie: sid=1; Secure
// @file: index.html
<!doctype html>
<script src="/app.js"></script>

// @file: login.html
<!doctype html>
<p>Signed in</p>

// @file: app.js
console.log('secure:', isSecureContext)
console.log('subtle:', typeof crypto.subtle)
console.log('sw:', 'serviceWorker' in navigator)

// @file: run.js
const local = await open('/')
await local.go('/login')
console.log('localhost:', await local.cookies())
const shop = await open('/', { host: 'shop.test' })
await shop.go('/login')
console.log('shop.test:', await shop.cookies())`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: in play now · held: a file or header at rest · ok: available, kept ·
 * cost: missing, rejected · idle: not looked at yet.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The one server: its files and headers. */
  sent: Plate[]
  /** The page opened as http://localhost. */
  panel: Plate[]
  /** The same page opened as http://shop.test. */
  live: Plate[]
}

const OUT = [
  'browser · secure: true',
  'browser · subtle: object',
  'browser · sw: true',
  "localhost: [ 'sid=1 · Secure · Session' ]",
  'browser · secure: false',
  'browser · subtle: undefined',
  'browser · sw: false',
  'shop.test: []',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
type S = Plate['state']
const server = (cookie: S = 'held', app: S = 'held') => [p('s-idx', 'index.html', 'held'), p('s-app', 'app.js', app), p('s-cookie', 'Set-Cookie', cookie)]
/** The localhost tab: 1 = secure context, 2 = plus the APIs, 3 = plus the cookie. */
const local = (n: 1 | 2 | 3, s: S = 'held') =>
  [p('d-sec', 'secure: true', s), p('d-subtle', 'crypto.subtle', s), p('d-sw', 'serviceWorker', s), p('d-cookie', 'sid=1 kept', s)].slice(0, [0, 1, 3, 4][n])

export const steps: Step[] = [
  {
    title: 'One server, one Secure cookie',
    caption: 'The server answers /login with Set-Cookie: sid=1; Secure. Secure means “only over HTTPS”, and this server only speaks plain http.',
    line: at('// @header: /login Set-Cookie: sid=1; Secure'),
    sent: server('focus'),
    panel: [],
    live: [],
    out: [],
  },
  {
    title: 'localhost is a secure context',
    caption: 'Over plain http, isSecureContext is true. Browsers treat localhost and 127.0.0.1 as trustworthy, because traffic to your own machine can’t be read or changed on the way.',
    line: at("console.log('secure:', isSecureContext)"),
    sent: server('held', 'focus'),
    panel: local(1, 'ok'),
    live: [],
    out: upTo(1),
  },
  {
    title: 'Secure-only APIs are there',
    caption: 'crypto.subtle and navigator.serviceWorker exist only in secure contexts. On localhost both are there, so your hashing, service worker and clipboard code all work.',
    line: at("console.log('sw:', 'serviceWorker' in navigator)"),
    sent: server('held', 'focus'),
    panel: local(2, 'ok'),
    live: [],
    out: upTo(3),
  },
  {
    title: 'The Secure cookie is kept',
    caption: 'After /login, the Application panel’s Cookies view lists sid=1 with Secure ticked. Over http, but on localhost, the browser accepts it.',
    line: at("console.log('localhost:', await local.cookies())"),
    sent: server('focus'),
    panel: local(3, 'ok'),
    live: [],
    out: upTo(4),
  },
  {
    title: 'Same server, another name',
    caption: 'shop.test resolves to 127.0.0.1 too: same machine, same files, same bytes. But the origin is http://shop.test, and the browser judges the name, not the IP. Not a secure context.',
    line: at("const shop = await open('/', { host: 'shop.test' })"),
    sent: server('held', 'focus'),
    panel: local(3),
    live: [p('l-sec', 'secure: false', 'cost', true)],
    out: upTo(5),
  },
  {
    title: 'The APIs are gone',
    caption: 'crypto.subtle is undefined and serviceWorker isn’t in navigator. Code that calls them without checking throws on shop.test, on a LAN IP, and on any staging server over http.',
    line: at("console.log('subtle:', typeof crypto.subtle)"),
    sent: server('held', 'focus'),
    panel: local(3),
    live: [p('l-sec', 'secure: false', 'cost'), p('l-subtle', 'no subtle', 'cost', true), p('l-sw', 'sw: missing', 'cost')],
    out: upTo(7),
  },
  {
    title: 'The Secure cookie is rejected',
    caption: 'The same Set-Cookie arrives, and the cookie jar stays empty. In the Network panel the response’s Cookies tab shows it with a warning: Secure over an insecure connection.',
    line: at("console.log('shop.test:', await shop.cookies())"),
    sent: server('focus'),
    panel: local(3),
    live: [p('l-sec', 'secure: false', 'cost'), p('l-subtle', 'no subtle', 'cost'), p('l-cookie', 'sid=1 rejected', 'cost', true)],
    out: OUT,
  },
  {
    title: '“Works on my machine”',
    caption: 'Nothing in the code changed between the two tabs. When a login, a service worker or crypto works locally and fails on a phone at 192.168.x.x, check the origin first.',
    line: at("await shop.go('/login')"),
    sent: server(),
    panel: local(3, 'ok'),
    live: [p('l-sec', 'secure: false', 'cost', true), p('l-subtle', 'no subtle', 'cost'), p('l-cookie', 'sid=1 rejected', 'cost')],
    out: OUT,
  },
]
