import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with node scripts/check-pg.mjs (plain Node, no database), three times with identical output. The builds are
 * real esbuild transforms; the hashes are the first 8 hex characters of the output's SHA-256. The "browser" is a
 * Node vm context with fetch and window, and window.__CONFIG__ stands in for what each server's /config.js sets.
 */
export const code = `const esbuild = require('esbuild')
const crypto = require('crypto')
const vm = require('vm')

const hash = (s) => crypto.createHash('sha256')
  .update(s).digest('hex').slice(0, 8)

// The browser: runs a bundle, records the request.
// config is what the server's /config.js sets.
function open(bundle, config) {
  let sent
  vm.runInNewContext(bundle, {
    window: { __CONFIG__: config },
    fetch: (url) => { sent = url },
  })
  return sent
}

// As written: one build per environment.
const app = \`fetch(API_URL + '/orders')\`
const build = (url) => esbuild.transformSync(app, {
  define: { API_URL: JSON.stringify(url) },
  minify: true,
}).code
const staging = build('https://staging.api.test')
const prod = build('https://api.shop.test')
console.log('staging', hash(staging))
console.log('prod', hash(prod))
console.log(staging.trim())

// Release day: the tested staging build goes live.
console.log('prod calls', open(staging))

// Fixed: build once, read settings at run time.
const once = esbuild.transformSync(
  \`fetch(window.__CONFIG__.apiUrl + '/orders')\`,
  { minify: true },
).code
const envs = {
  staging: { apiUrl: 'https://staging.api.test' },
  prod: { apiUrl: 'https://api.shop.test' },
}
for (const [name, config] of Object.entries(envs)) {
  console.log(name, hash(once), open(once, config))
}`

/** One plate in the scene. run: in flight now · rest: running / at rest · ok: served, healthy, the fix ·
 * bad: failed, dropped, wrong · idle: stopped or doing nothing. ring marks the failure point. */
export interface Plate {
  id: string
  label: string
  state: 'run' | 'rest' | 'ok' | 'bad' | 'idle'
  ring?: boolean
}

export interface Step extends BaseStep {
  left: Plate[]
  mid: Plate[]
  right: Plate[]
}

/** Pad names, left to right. */
export const PADS = ['source', 'build', 'servers'] as const

const OUT = [
  "staging 31d6d836",
  "prod 996e736b",
  "fetch(\"https://staging.api.test/orders\");",
  "prod calls https://staging.api.test/orders",
  "staging 100aad23 https://staging.api.test/orders",
  "prod 100aad23 https://api.shop.test/orders",
]
const upTo = (n: number) => OUT.slice(0, n)

export const steps: Step[] = [
  {
    title: 'A URL the code needs',
    caption:
      'The app calls its API at API_URL. Staging and production use different APIs, so something has to put the right URL into the code.',
    line: 20,
    left: [
      { id: 'src', label: 'source', state: 'rest' },
      { id: 'surl', label: 'staging URL', state: 'rest' },
      { id: 'purl', label: 'prod URL', state: 'rest' },
    ],
    mid: [],
    right: [],
    out: [],
  },
  {
    title: 'Build per environment',
    caption:
      'The usual answer: define API_URL while building, once with the staging URL and once with the production one. Each pipeline stage runs its own build.',
    line: 22,
    left: [
      { id: 'src', label: 'source', state: 'rest' },
      { id: 'surl', label: 'staging URL', state: 'rest' },
      { id: 'purl', label: 'prod URL', state: 'rest' },
    ],
    mid: [
      { id: 'def', label: 'define API_URL', state: 'run' },
    ],
    right: [],
    out: [],
  },
  {
    title: 'Two builds, two files',
    caption:
      'The hashes differ, so these are different files. Whatever was tested on staging, production gets a build no test has ever run.',
    line: 27,
    left: [
      { id: 'src', label: 'source', state: 'rest' },
      { id: 'surl', label: 'staging URL', state: 'rest' },
      { id: 'purl', label: 'prod URL', state: 'rest' },
    ],
    mid: [
      { id: 'b1', label: 'build 31d6d836', state: 'rest' },
      { id: 'b2', label: 'build 996e736b', state: 'rest' },
    ],
    right: [],
    out: upTo(2),
  },
  {
    title: 'The URL is in the file',
    caption:
      'esbuild replaced API_URL and joined the strings. The staging address is now plain text inside the bundle; nothing outside the file can change it.',
    line: 29,
    left: [
      { id: 'src', label: 'source', state: 'rest' },
      { id: 'surl', label: 'staging URL', state: 'rest' },
      { id: 'purl', label: 'prod URL', state: 'rest' },
    ],
    mid: [
      { id: 'b1', label: 'build 31d6d836', state: 'run' },
      { id: 'baked', label: 'has staging URL', state: 'bad' },
      { id: 'b2', label: 'build 996e736b', state: 'idle' },
    ],
    right: [],
    out: upTo(3),
  },
  {
    title: 'Promote what was tested',
    caption:
      'So the team does the careful thing: release exactly the files QA approved on staging. The deploy copies build 31d6d836 to production.',
    line: 31,
    left: [
      { id: 'src', label: 'source', state: 'rest' },
      { id: 'surl', label: 'staging URL', state: 'rest' },
      { id: 'purl', label: 'prod URL', state: 'rest' },
    ],
    mid: [
      { id: 'b1', label: 'build 31d6d836', state: 'rest' },
      { id: 'baked', label: 'has staging URL', state: 'bad' },
      { id: 'b2', label: 'build 996e736b', state: 'idle' },
    ],
    right: [
      { id: 's1', label: 'staging: 31d6', state: 'ok' },
      { id: 'p1', label: 'prod: 31d6', state: 'run' },
    ],
    out: upTo(3),
  },
  {
    title: 'Production calls staging',
    caption:
      'Real customers now send orders to the staging API. Rebuilding for production ships untested files; promoting ships the wrong URL. Build-time settings leave no good option.',
    line: 32,
    left: [
      { id: 'src', label: 'source', state: 'rest' },
      { id: 'surl', label: 'staging URL', state: 'rest' },
      { id: 'purl', label: 'prod URL', state: 'rest' },
    ],
    mid: [
      { id: 'b1', label: 'build 31d6d836', state: 'rest' },
      { id: 'baked', label: 'has staging URL', state: 'bad' },
      { id: 'b2', label: 'build 996e736b', state: 'idle' },
    ],
    right: [
      { id: 's1', label: 'staging: 31d6', state: 'ok' },
      { id: 'p1', label: 'prod: 31d6', state: 'bad', ring: true },
      { id: 'call', label: 'calls staging', state: 'bad' },
    ],
    out: upTo(4),
  },
  {
    title: 'Build once, no URL',
    caption:
      'The fix leaves the URL out of the build. The bundle reads window.__CONFIG__.apiUrl when it runs, so one file can serve any environment.',
    line: 36,
    left: [
      { id: 'src', label: 'source', state: 'run' },
    ],
    mid: [
      { id: 'once', label: 'build 100aad23', state: 'run' },
    ],
    right: [],
    out: upTo(4),
  },
  {
    title: 'Settings from the server',
    caption:
      'Each environment\'s server sends a tiny /config.js before the bundle. It is one line setting a small object, changed without a build, and it must never hold a secret.',
    line: 13,
    left: [
      { id: 'src', label: 'source', state: 'rest' },
      { id: 'scfg', label: 'staging cfg', state: 'rest' },
      { id: 'pcfg', label: 'prod cfg', state: 'rest' },
    ],
    mid: [
      { id: 'once', label: 'build 100aad23', state: 'rest' },
    ],
    right: [],
    out: upTo(4),
  },
  {
    title: 'Same file on staging',
    caption:
      'Staging serves build 100aad23 with its own config, and the request goes to the staging API. QA tests this exact file.',
    line: 44,
    left: [
      { id: 'src', label: 'source', state: 'rest' },
      { id: 'scfg', label: 'staging cfg', state: 'run' },
      { id: 'pcfg', label: 'prod cfg', state: 'rest' },
    ],
    mid: [
      { id: 'once', label: 'build 100aad23', state: 'rest' },
    ],
    right: [
      { id: 's2', label: 'staging: 100a', state: 'ok' },
    ],
    out: upTo(5),
  },
  {
    title: 'Same file in production',
    caption:
      'Production serves the same hash with its config, and orders go to the real API. What was tested is what shipped, byte for byte.',
    line: 44,
    left: [
      { id: 'src', label: 'source', state: 'rest' },
      { id: 'scfg', label: 'staging cfg', state: 'rest' },
      { id: 'pcfg', label: 'prod cfg', state: 'run' },
    ],
    mid: [
      { id: 'once', label: 'build 100aad23', state: 'rest' },
    ],
    right: [
      { id: 's2', label: 'staging: 100a', state: 'ok' },
      { id: 'p2', label: 'prod: 100a', state: 'ok' },
    ],
    out: OUT,
  },
]
