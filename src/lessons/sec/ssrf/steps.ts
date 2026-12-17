import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with Node 26.15 (`node scripts/check-pg-lesson.mjs src/lessons/sec/ssrf`). Output copied verbatim; identical over
 * three runs. Everything runs on 127.0.0.1: the admin API and the app are two local http servers on random ports. The
 * names app.example and cdn.app.example go through a fake DNS table in the sample (203.0.113.7 is a documentation
 * address standing in for a public one), and the connection goes to the local port behind that name.
 */
export const code = `const http = require('http')
const serve = (fn) => new Promise((ok) => {
  const s = http.createServer(fn).listen(0,
    '127.0.0.1', () => ok(s.address().port))
})
// 1. Fetch whatever URL the user sends.
const preview = (url) =>
  fetch(url).then((r) => r.text())
// 2. Refuse URLs that mention localhost.
const previewBlock = (url) =>
  /localhost|127\\.0\\.0\\.1/.test(url)
    ? 'refused' : preview(url)
// 3. Allowed host, public address, no redirects.
const ALLOW = ['app.example', 'cdn.app.example']
const DNS = {} // fake DNS: host → [address, port]
async function previewSafe(url) {
  const u = new URL(url)
  if (!ALLOW.includes(u.host)) return 'no: host'
  const [ip, port] = DNS[u.host]
  if (/^(0|10|127|169\\.254|192\\.168)\\./.test(ip))
    return 'no: ' + ip
  const r = await fetch(\`http://127.0.0.1:\${port}\`
    + u.pathname + u.search, { redirect: 'manual' })
  if (r.status !== 200) return 'no: ' + r.status
  return r.text()
}
// 4. After login, go to ?next= only on this site.
const safeNext = (next) => {
  const u = new URL(next, 'http://app.example')
  return u.host === 'app.example' ? u.pathname : '/'
}

async function main() {
  const admin = await serve((req, res) =>
    res.end('sk_live_42'))
  const app = await serve((req, res) => {
    const next = req.url.split('?next=')[1]
    if (next) res.writeHead(302, { location: next })
    res.end('a cat')
  })
  DNS['app.example'] = ['203.0.113.7', app]
  DNS['cdn.app.example'] = ['127.0.0.1', admin]
  const inside = \`http://127.0.0.1:\${admin}/\`
  const alt = \`http://127.1:\${admin}/\`
  console.log('preview:', await preview(inside))
  for (const url of [inside, alt])
    console.log('block:', await previewBlock(url))
  for (const url of [alt, 'http://app.example/cat',
    'http://cdn.app.example/',
    'http://app.example/login?next=' + inside])
    console.log('safe:', await previewSafe(url))
  for (const next of ['/inbox', '//evil.example'])
    console.log(next, '→', safeNext(next))
  process.exit()
}
main()`

/** One piece of the decision in the middle. code: what the developer wrote · ok: a check that did its job ·
 * fail: a check that was fooled, or input that got through · off: nothing checked here. */
export interface Check {
  kind: 'code' | 'ok' | 'fail' | 'off'
  label: string
}

/** Something the server can reach: at rest, returned as intended, or reached by the attack. */
export type TargetId = 'admin' | 'app' | 'evil'
export type TargetState = 'rest' | 'ok' | 'leak'

export interface Step extends BaseStep {
  /** The function handling the input, on the plate under it. */
  fn: string
  /** The URL as it arrived (short form). */
  input?: string
  checks: Check[]
  /** What came back to the caller. */
  result?: { label: string; bad: boolean }
  targets: Partial<Record<TargetId, TargetState>>
}

const O1 = 'preview: sk_live_42'
const O2 = 'block: refused'
const O3 = 'block: sk_live_42'
const O4 = 'safe: no: host'
const O5 = 'safe: a cat'
const O6 = 'safe: no: 127.0.0.1'
const O7 = 'safe: no: 302'
const O8 = '/inbox → /inbox'
const O9 = '//evil.example → /'

const rest = { admin: 'rest', app: 'rest' } as const

export const steps: Step[] = [
  {
    title: 'Two servers on 127.0.0.1',
    caption:
      'An internal admin API that answers anyone who can reach it with a key, and the app at app.example. Only the app is meant to face the web; the admin API trusts its network.',
    line: 34,
    fn: 'serve()',
    checks: [],
    targets: rest,
    out: [],
  },
  {
    title: 'Preview fetches anything',
    caption:
      'The preview endpoint fetches the URL the user typed, from inside the network. Point it at 127.0.0.1 and the server reads its own admin API and hands the key back. That is SSRF.',
    line: 8,
    fn: 'preview',
    input: '127.0.0.1/',
    checks: [
      { kind: 'off', label: 'no check' },
      { kind: 'code', label: 'fetch(url)' },
    ],
    result: { label: 'sk_live_42', bad: true },
    targets: { admin: 'leak', app: 'rest' },
    out: [O1],
  },
  {
    title: 'A blocklist on the text',
    caption: 'previewBlock refuses URLs whose text mentions localhost or 127.0.0.1. The obvious attempt is refused.',
    line: 11,
    fn: 'previewBlock',
    input: '127.0.0.1/',
    checks: [{ kind: 'ok', label: 'regex: match' }],
    result: { label: 'refused', bad: false },
    targets: rest,
    out: [O1, O2],
  },
  {
    title: 'Another spelling of 127.0.0.1',
    caption:
      'http://127.1/ does not match the regex. But the URL parser fills in the missing zeros, so fetch connects to 127.0.0.1 anyway. A check on the text and the code that connects read the URL differently.',
    line: 12,
    fn: 'previewBlock',
    input: '127.1/',
    checks: [
      { kind: 'fail', label: 'regex: missed' },
      { kind: 'fail', label: 'URL: 127.0.0.1' },
    ],
    result: { label: 'sk_live_42', bad: true },
    targets: { admin: 'leak', app: 'rest' },
    out: [O1, O2, O3],
  },
  {
    title: 'Fix, part 1: an allow-list',
    caption:
      'previewSafe parses the URL first and only accepts hosts on a short list. There are endless ways to spell an internal address and only a few hosts you mean to fetch: list those.',
    line: 18,
    fn: 'previewSafe',
    input: '127.1/',
    checks: [
      { kind: 'code', label: 'host 127.0.0.1' },
      { kind: 'ok', label: 'not on list' },
    ],
    result: { label: 'no: host', bad: false },
    targets: rest,
    out: [O1, O2, O3, O4],
  },
  {
    title: 'An allowed host still works',
    caption:
      'app.example is on the list, its address is public, and the answer is a plain 200. The check costs nothing for the URLs the feature is for.',
    line: 25,
    fn: 'previewSafe',
    input: 'app.example/cat',
    checks: [
      { kind: 'ok', label: 'host allowed' },
      { kind: 'ok', label: '203.0.113.7' },
      { kind: 'ok', label: 'status 200' },
    ],
    result: { label: 'a cat', bad: false },
    targets: { admin: 'rest', app: 'ok' },
    out: [O1, O2, O3, O4, O5],
  },
  {
    title: 'Fix, part 2: check the address',
    caption:
      'A listed name can still point inside: a stale DNS record, or DNS the attacker controls. So resolve the name, refuse private and loopback addresses, and connect to the address you checked.',
    line: 21,
    fn: 'previewSafe',
    input: 'cdn.app.example',
    checks: [
      { kind: 'ok', label: 'host allowed' },
      { kind: 'fail', label: 'dns: 127.0.0.1' },
      { kind: 'ok', label: 'private: stop' },
    ],
    result: { label: 'no: 127.0.0.1', bad: false },
    targets: rest,
    out: [O1, O2, O3, O4, O5, O6],
  },
  {
    title: 'Fix, part 3: no redirects',
    caption:
      "The app's own /login?next= redirects anywhere. fetch would follow that 302 straight to the admin API, past every check. redirect: 'manual' stops at the 302, and previewSafe refuses it.",
    line: 23,
    fn: 'previewSafe',
    input: '/login?next=…',
    checks: [
      { kind: 'ok', label: 'host allowed' },
      { kind: 'ok', label: '203.0.113.7' },
      { kind: 'fail', label: '302 → inside' },
      { kind: 'ok', label: 'not followed' },
    ],
    result: { label: 'no: 302', bad: false },
    targets: { admin: 'rest', app: 'ok' },
    out: [O1, O2, O3, O4, O5, O6, O7],
  },
  {
    title: 'The open redirect itself',
    caption:
      'That /login handler is a bug of its own. A phishing mail links to app.example/login?next=//evil.example; the victim signs in on the real site and lands on a lookalike that asks for the password again.',
    line: 38,
    fn: '/login?next=',
    input: '//evil.example',
    checks: [
      { kind: 'off', label: 'no check' },
      { kind: 'code', label: 'Location: next' },
    ],
    result: { label: '→ evil.example', bad: true },
    targets: { admin: 'rest', app: 'rest', evil: 'leak' },
    out: [O1, O2, O3, O4, O5, O6, O7],
  },
  {
    title: 'Fix: stay on this site',
    caption:
      'safeNext resolves next against our own origin, the way a browser would, and keeps only the path if the host is still ours. //evil.example is a full URL to a browser, so it becomes /.',
    line: 30,
    fn: 'safeNext',
    input: '//evil.example',
    checks: [
      { kind: 'code', label: 'new URL(next)' },
      { kind: 'ok', label: 'host differs' },
    ],
    result: { label: '/', bad: false },
    targets: { admin: 'rest', app: 'ok', evil: 'rest' },
    out: [O1, O2, O3, O4, O5, O6, O7, O8, O9],
  },
]
