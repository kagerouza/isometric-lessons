import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with Node 26.15 (`node scripts/check-pg-lesson.mjs src/lessons/sec/secrets`). Output copied verbatim; identical
 * over repeated runs. The "repo" is three files written to a fresh temp folder and deleted at the end: a source file,
 * a built bundle and a diff standing in for git history. sk_live_42 is a made-up key.
 */
export const code = `const fs = require('fs')
const os = require('os')
const path = require('path')

// 1. A request logged as is.
const req = { user: 'ana',
  headers: { authorization: 'Bearer sk_live_42' } }
console.log('log:', JSON.stringify(req))

// 2. Redact secret fields and anything key-shaped.
const KEY = /sk_live_\\w+/g
const redact = (o) => JSON.stringify(o, (k, v) =>
  k === 'authorization' ? '[redacted]'
    : typeof v === 'string' ? v.replace(KEY, '***')
    : v)
console.log('log:', redact(req))

// 3. Config from the environment, checked at start.
function config(env) {
  if (!env.PAY_KEY) throw Error('PAY_KEY missing')
  return { payKey: env.PAY_KEY }
}
try { config({}) }
catch (e) { console.log('start:', e.message) }

// 4. The key was removed from the source. Scan
// everything that ships or is kept.
const repo = fs.mkdtempSync(
  path.join(os.tmpdir(), 'repo-'))
const files = {
  'src/pay.js': 'const key = process.env.PAY_KEY',
  'dist/app.js': 'var k="sk_live_42"',
  'history/c41.diff': "-const key = 'sk_live_42'",
}
for (const [name, text] of Object.entries(files)) {
  const full = path.join(repo, name)
  fs.mkdirSync(path.dirname(full),
    { recursive: true })
  fs.writeFileSync(full, text)
}
const found = Object.keys(files).filter((name) =>
  fs.readFileSync(path.join(repo, name), 'utf8')
    .match(KEY))
console.log('found in:', found)
fs.rmSync(repo, { recursive: true })`

/**
 * One piece of what is written out. code: written by the developer · data: harmless · inject: the secret, in the
 * clear · dead: redacted or missing.
 */
export interface Token {
  kind: 'code' | 'data' | 'inject' | 'dead'
  label: string
}

/** Somewhere the output ends up: untouched, safe, or holding the secret. */
export interface Place {
  id: string
  label: string
  state: 'rest' | 'ok' | 'leak'
}

export interface Step extends BaseStep {
  /** The secret on the server: live, missing from the environment, or revoked. */
  secret: { label: string; where: string; state: 'live' | 'missing' | 'revoked' }
  /** Label of the middle pad: what is being written. */
  channel: string
  pieces: Token[]
  /** Label of the right pad: where it ends up. */
  place: string
  places: Place[]
}

type S = Place['state']
const logs = (s: S = 'rest'): Place[] => [
  { id: 'files', label: 'log files', state: s },
  { id: 'search', label: 'log search', state: s },
]
const repo = (dist: S = 'rest', hist: S = 'rest'): Place[] => [
  { id: 'src', label: 'src/pay.js', state: 'ok' },
  { id: 'dist', label: 'dist/app.js', state: dist },
  { id: 'hist', label: 'history', state: hist },
]
const live = { label: 'sk_live_42', where: 'auth header', state: 'live' as const }
const L1 = 'log: {"user":"ana","headers":{"authorization":"Bearer sk_live_42"}}'
const L2 = 'log: {"user":"ana","headers":{"authorization":"[redacted]"}}'
const START = 'start: PAY_KEY missing'
const FOUND = "found in: [ 'dist/app.js', 'history/c41.diff' ]"
const redacted: Token[] = [
  { kind: 'data', label: 'user: ana' },
  { kind: 'dead', label: '[redacted]' },
]

export const steps: Step[] = [
  {
    title: 'A token in a request',
    caption:
      'A request carries a bearer token, sk_live_42, in its authorization header. The server needs it for this request and nowhere else.',
    line: 7,
    secret: live,
    channel: 'log line',
    pieces: [],
    place: 'logs',
    places: logs(),
    out: [],
  },
  {
    title: 'Logged as is',
    caption:
      'Logging the whole request writes the token in the clear. Logs are copied to files, search tools and vendors, and far more people can read them than can read the database.',
    line: 8,
    secret: live,
    channel: 'log line',
    pieces: [
      { kind: 'data', label: 'user: ana' },
      { kind: 'inject', label: 'sk_live_42' },
    ],
    place: 'logs',
    places: logs('leak'),
    out: [L1],
  },
  {
    title: 'Redact on the way out',
    caption:
      'redact() is a JSON.stringify replacer: it sees every key and value before they are written. Known secret fields, here authorization, become [redacted].',
    line: 16,
    secret: live,
    channel: 'log line',
    pieces: redacted,
    place: 'logs',
    places: logs('ok'),
    out: [L1, L2],
  },
  {
    title: 'And anything key-shaped',
    caption:
      'A second net: any string that looks like a key is masked too, whatever field it hides in, such as an error message with a URL in it. Lists of field names always miss one.',
    line: 14,
    secret: live,
    channel: 'log line',
    pieces: [{ kind: 'code', label: '/sk_live_\\w+/' }, ...redacted],
    place: 'logs',
    places: logs('ok'),
    out: [L1, L2],
  },
  {
    title: 'Secrets come from the environment',
    caption:
      'The payment key is read from the environment, never from the code. config() checks it at startup: a missing key stops the server now, not at the first payment hours later.',
    line: 20,
    secret: { label: 'PAY_KEY: none', where: 'environment', state: 'missing' },
    channel: 'config',
    pieces: [
      { kind: 'code', label: 'env.PAY_KEY' },
      { kind: 'dead', label: 'missing: stop' },
    ],
    place: 'server',
    places: [{ id: 'start', label: 'not started', state: 'ok' }],
    out: [L1, L2, START],
  },
  {
    title: 'Deleted from the source',
    caption:
      'Earlier, the key was written into the code. Someone has since replaced it with process.env.PAY_KEY, so src/pay.js is clean. That is where most people stop looking.',
    line: 31,
    secret: { label: 'sk_live_42', where: 'was in source', state: 'live' },
    channel: 'scan',
    pieces: [{ kind: 'code', label: 'env.PAY_KEY' }],
    place: 'repo',
    places: repo(),
    out: [L1, L2, START],
  },
  {
    title: 'Still shipped, still kept',
    caption:
      'The scanner reads everything that ships or is kept. The built bundle still has the old key, and so does the history diff that removed it. Both are as public as the repo and the site.',
    line: 44,
    secret: { label: 'sk_live_42', where: 'was in source', state: 'live' },
    channel: 'scan',
    pieces: [{ kind: 'code', label: '/sk_live_\\w+/' }],
    place: 'repo',
    places: repo('leak', 'leak'),
    out: [L1, L2, START, FOUND],
  },
  {
    title: 'Rotate, then clean',
    caption:
      'A key that reached a bundle or a pushed commit is public. Revoke it at the provider and put a new one in the environment. Rewriting history without rotating protects nothing.',
    line: 45,
    secret: { label: 'sk_live_42', where: 'revoked', state: 'revoked' },
    channel: 'scan',
    pieces: [],
    place: 'repo',
    places: repo(),
    out: [L1, L2, START, FOUND],
  },
]
