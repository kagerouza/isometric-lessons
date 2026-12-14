import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real esbuild (`node scripts/check-pg-lesson.mjs src/lessons/ship/secrets-in-the-build`). Output copied
 * verbatim; identical over three runs. The "browser" is a vm context with fetch and nothing else (no process), and
 * the build machine's environment is an object in the sample, where a real build would read process.env.
 */
export const code = `const esbuild = require('esbuild')
const vm = require('vm')

// Browser code: it reads two settings.
const app = \`const u = process.env.API_URL
fetch(u + '/orders', {
  headers: { key: process.env.API_KEY },
})\`

// The environment on the build machine.
const env = {
  API_URL: 'https://api.shop.test',
  API_KEY: 'sk_live_42',
  DB_PASSWORD: 'hunter2',
}

const build = (code, define) => esbuild
  .transformSync(code, { define, minify: true })
  .code.trim()
const run = (code) => {
  const fetch = (u) => console.log('fetch', u)
  try {
    vm.runInNewContext(code, { fetch })
  } catch (e) {
    console.log(\`\${e.name}: \${e.message}\`)
  }
}

// 1. No define: the browser has no process.
run(build(app, {}))

// 2. The usual fix: inline every variable.
const each = {}
for (const k in env)
  each[\`process.env.\${k}\`] = JSON.stringify(env[k])
run(build(app, each))
console.log(build(app, each))

// 3. Or inline the whole object.
const whole = { 'process.env': JSON.stringify(env) }
console.log(build(app, whole))

// 4. Fixed: the browser calls our server,
// and the server adds the key.
console.log(build(\`fetch('/api/orders')\`, each))`

/** A value in the build machine's environment. server: stays on the server · leaked: reached the bundle. */
export interface EnvVar {
  id: string
  label: string
  state: 'server' | 'leaked' | 'focus'
}

/** One rule the build applies, or one piece of the shipped bundle. */
export interface Piece {
  id: string
  label: string
  state: 'run' | 'safe' | 'leak' | 'error' | 'plain'
}

export interface Step extends BaseStep {
  env: EnvVar[]
  rules: Piece[]
  bundle: Piece[]
}

const OUT = [
  "ReferenceError: process is not defined",
  "fetch https://api.shop.test/orders",
  "const u=\"https://api.shop.test\";fetch(u+\"/orders\",{headers:{key:\"sk_live_42\"}});",
  "var e={API_URL:\"https://api.shop.test\",API_KEY:\"sk_live_42\",DB_PASSWORD:\"hunter2\"};const u=e.API_URL;fetch(u+\"/orders\",{headers:{key:e.API_KEY}});",
  "fetch(\"/api/orders\");",
]
const upTo = (n: number) => OUT.slice(0, n)

const url = (state: EnvVar['state'] = 'server'): EnvVar => ({ id: 'url', label: 'API_URL', state })
const key = (state: EnvVar['state'] = 'server'): EnvVar => ({ id: 'key', label: 'API_KEY', state })
const pw = (state: EnvVar['state'] = 'server'): EnvVar => ({ id: 'pw', label: 'DB_PASSWORD', state })
const each: Piece[] = [
  { id: 'r-url', label: 'env.API_URL', state: 'plain' },
  { id: 'r-key', label: 'env.API_KEY', state: 'plain' },
  { id: 'r-pw', label: 'env.DB_PASSWORD', state: 'plain' },
]

export const steps: Step[] = [
  {
    title: 'Code that reads settings',
    caption:
      'The browser code asks process.env for an API URL and an API key. It reads like server code, and an AI writes it the same way for both.',
    line: 5,
    env: [],
    rules: [],
    bundle: [],
    out: [],
  },
  {
    title: 'The build machine knows everything',
    caption:
      'Where the build runs, the environment holds the public URL and two secrets: the API key and a database password. The browser should only ever see the first.',
    line: 12,
    env: [url(), key(), pw()],
    rules: [],
    bundle: [],
    out: [],
  },
  {
    title: 'No process in the browser',
    caption:
      'Built as is, the code still says process.env. Browsers have no process object, so the first line throws. The page is broken, and someone will rush to fix it.',
    line: 30,
    env: [url(), key(), pw()],
    rules: [],
    bundle: [{ id: 'b-env', label: 'process.env…', state: 'error' }],
    out: upTo(1),
  },
  {
    title: 'The usual fix',
    caption:
      'define tells the bundler to replace an expression with a value at build time. The quick fix replaces process.env.X with every variable the machine has.',
    line: 35,
    env: [url('focus'), key('focus'), pw('focus')],
    rules: each.map((r) => ({ ...r, state: 'run' })),
    bundle: [],
    out: upTo(1),
  },
  {
    title: 'It works',
    caption:
      'Now the request goes out to the right URL. The page works, the change gets approved, and the build ships to every visitor.',
    line: 36,
    env: [url(), key(), pw()],
    rules: each,
    bundle: [{ id: 'b-url', label: 'fetch api.shop…', state: 'safe' }],
    out: upTo(2),
  },
  {
    title: 'The key is in the file',
    caption:
      'The shipped code contains "sk_live_42" as plain text. Minifying renamed nothing that matters. Anyone who opens the page can read it in the browser’s developer tools.',
    line: 37,
    env: [url(), key('leaked'), pw()],
    rules: each,
    bundle: [
      { id: 'b-url', label: 'fetch api.shop…', state: 'safe' },
      { id: 'b-key', label: 'key: sk_live_42', state: 'leak' },
    ],
    out: upTo(3),
  },
  {
    title: 'The whole object',
    caption:
      'Another common version defines process.env as one object. Now every variable ships, including the database password the code never reads.',
    line: 41,
    env: [url(), key('leaked'), pw('leaked')],
    rules: [{ id: 'r-all', label: 'env = { …all }', state: 'run' }],
    bundle: [
      { id: 'b-url', label: 'fetch api.shop…', state: 'safe' },
      { id: 'b-key', label: 'key: sk_live_42', state: 'leak' },
      { id: 'b-pw', label: 'pw: hunter2', state: 'leak' },
    ],
    out: upTo(4),
  },
  {
    title: 'Shipped means public',
    caption:
      'The bundle is a file on a CDN, in caches and in every visitor’s browser. Deleting it later doesn’t take it back: once a secret has shipped, rotate it.',
    line: 41,
    env: [url(), key('leaked'), pw('leaked')],
    rules: [{ id: 'r-all', label: 'env = { …all }', state: 'plain' }],
    bundle: [
      { id: 'b-url', label: 'fetch api.shop…', state: 'safe' },
      { id: 'b-key', label: 'key: sk_live_42', state: 'leak' },
      { id: 'b-pw', label: 'pw: hunter2', state: 'leak' },
    ],
    out: upTo(4),
  },
  {
    title: 'Keep the key on the server',
    caption:
      'The fix is not a better define. The browser calls your own server at /api/orders, and the server adds the key from its own environment when it forwards the request.',
    line: 45,
    env: [url(), key(), pw()],
    rules: each,
    bundle: [{ id: 'b-api', label: 'GET /api/orders', state: 'safe' }],
    out: OUT,
  },
  {
    title: 'Anything it reads, it ships',
    caption:
      'The same rules are still defined, but the browser code never asks for a secret, so none is inlined. Treat every value the browser code reads as public.',
    line: 45,
    env: [url(), key(), pw()],
    rules: each,
    bundle: [{ id: 'b-api', label: 'GET /api/orders', state: 'safe' }],
    out: OUT,
  },
]
