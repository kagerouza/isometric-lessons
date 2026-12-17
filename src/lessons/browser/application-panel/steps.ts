import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Served on localhost:5300 and run in headless Edge over the DevTools protocol
 * (`node scripts/check-browser-lesson.mjs src/lessons/browser/application-panel`). page.cookies() is
 * Network.getCookies (the Application → Cookies table, flags included), page.storage() reads localStorage (Application
 * → Local storage), page.clearSiteData() is Storage.clearDataForOrigin with every storage type (Application → Storage
 * → Clear site data), page.request() is a row's Headers tab. Output copied verbatim; identical over three runs.
 */
export const code = `// @file: index.html
<!doctype html>
<p id="who"></p>
<script type="module" src="/app.js"></script>

// @file: app.js
await fetch('/login', { method: 'POST' })
console.log('js sees:', document.cookie)
localStorage.setItem('theme', 'dark')
const res = await fetch('/api/me')
const me = await res.json()
document.querySelector('#who').textContent = me.name

// @file: login.json
{ "ok": true }
// @header: login Set-Cookie: sid=42; HttpOnly
// @header: login Set-Cookie: lang=en; Max-Age=60
// @header: login Set-Cookie: ab=b; SameSite=Strict

// @file: api/me.json
{ "name": "Ada" }

// @file: run.js
const page = await open('/')
for (const c of await page.cookies())
  console.log(c)
const me = page.request('/api/me')
console.log(me.requestHeaders.cookie)
console.log(await page.storage())
await page.clearSiteData()
console.log(await page.cookies())
console.log(await page.storage())`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: in play now · held: a header or entry at rest · ok: stored, sent, readable · cost:
 * hidden from JS, refused · idle: cleared, gone.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** What the server sent: the Set-Cookie headers. */
  sent: Plate[]
  /** What the Application panel shows: cookies and storage. */
  panel: Plate[]
  /** What the page's JavaScript can read. */
  live: Plate[]
}

const OUT = [
  'browser · js sees: lang=en; ab=b',
  'ab=b · SameSite=Strict · Session',
  'sid=42 · HttpOnly · Session',
  'lang=en · Expires',
  'sid=42; lang=en; ab=b',
  "{ theme: 'dark' }",
  '[]',
  '{}',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
type S = Plate['state']
const headers = (sid: S = 'held', lang: S = 'held', ab: S = 'held') => [
  p('s-sid', 'sid HttpOnly', sid),
  p('s-lang', 'lang Max-Age=60', lang),
  p('s-ab', 'ab Strict', ab),
]
const jar = (sid: S = 'ok', lang: S = 'ok', ab: S = 'ok', sidAlert = false) => [
  p('d-ab', 'ab · Strict', ab),
  p('d-sid', 'sid · HttpOnly', sid, sidAlert),
  p('d-lang', 'lang · Expires', lang),
]
const js = (sid: S = 'cost') => [p('l-sid', 'sid: hidden', sid), p('l-ck', 'lang=en; ab=b', 'ok')]

export const steps: Step[] = [
  {
    title: 'Three Set-Cookie headers',
    caption: 'The login response sets three cookies, each with different attributes. In Network, the login row’s Cookies tab lists them, and flags any the browser refused to store.',
    line: at('// @header: login Set-Cookie: sid=42; HttpOnly'),
    sent: headers('focus', 'focus', 'focus'),
    panel: [],
    live: [],
    out: [],
  },
  {
    title: 'JavaScript sees two of them',
    caption: 'document.cookie returns lang and ab. sid is missing, and no error says so: HttpOnly cookies are simply left out of what scripts can read.',
    line: at("console.log('js sees:', document.cookie)"),
    sent: headers(),
    panel: [],
    live: js('cost'),
    out: upTo(1),
  },
  {
    title: 'Application → Cookies sees all three',
    caption: 'The Cookies table lists every cookie for the site, with a column per flag. This is the place to check what is stored, because document.cookie can’t show you everything.',
    line: at('for (const c of await page.cookies())'),
    sent: headers(),
    panel: jar('focus', 'focus', 'focus'),
    live: js(),
    out: upTo(4),
  },
  {
    title: 'HttpOnly: stored, but not for scripts',
    caption: 'sid has a tick in the HttpOnly column. The browser keeps it and sends it, but no script on the page can read it, so an XSS bug can’t steal the session with document.cookie.',
    line: at('// @header: login Set-Cookie: sid=42; HttpOnly'),
    sent: headers('focus'),
    panel: jar('focus', 'held', 'held', true),
    live: js('cost'),
    out: upTo(4),
  },
  {
    title: 'Session or Expires',
    caption: 'lang has Max-Age, so it has an expiry date and survives a browser restart. sid and ab have none: Session in the Expires column means they go when the browser closes.',
    line: at('// @header: login Set-Cookie: lang=en; Max-Age=60'),
    sent: headers('held', 'focus'),
    panel: jar('held', 'focus', 'held'),
    live: js(),
    out: upTo(4),
  },
  {
    title: 'The cookies travel with requests',
    caption: 'The next request, /api/me, carries all three in its Cookie header, sid included. HttpOnly hides a cookie from JavaScript, never from the server. SameSite=Strict only stops it on requests from other sites.',
    line: at('console.log(me.requestHeaders.cookie)'),
    sent: headers(),
    panel: [p('d-req', 'GET /api/me', 'focus'), p('d-ck', 'sid; lang; ab', 'ok')],
    live: js(),
    out: upTo(5),
  },
  {
    title: 'Local storage is not a cookie',
    caption: 'theme lives in Local storage: per origin, kept until something deletes it, readable by any script on the page, and never sent to the server. The Application panel lets you edit or delete entries in place.',
    line: at('console.log(await page.storage())'),
    sent: headers(),
    panel: [...jar('held', 'held', 'held'), p('d-ls', 'theme: dark', 'focus')],
    live: [...js(), p('l-ls', 'theme: dark', 'ok')],
    out: upTo(6),
  },
  {
    title: 'Clear site data',
    caption: 'Application → Storage → Clear site data wipes cookies, storage, caches and service workers for this origin only. Deleting cookies one by one leaves the rest behind and looks like a different bug.',
    line: at('await page.clearSiteData()'),
    sent: headers('idle', 'idle', 'idle'),
    panel: [p('d-clr', 'clear site data', 'focus')],
    live: [p('l-none', 'nothing stored', 'idle')],
    out: OUT,
  },
]
