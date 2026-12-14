import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node (`node scripts/check-pg-lesson.mjs src/lessons/ship/stale-clients`). Output copied verbatim;
 * identical over three runs. The server is a local http server on port 0; the "tabs" are fetch calls that remember
 * the chunk name the page gave them. Chunk names are a real SHA-256 of the version string, so they are stable. v3's
 * chunk (cart-e0d274.js) is computed the same way; the sample doesn't print it.
 */
export const code = `const http = require('http')
const crypto = require('crypto')
const hash = (s) => crypto.createHash('sha256')
  .update(s).digest('hex').slice(0, 6)

let files = {} // what the server has right now
function deploy(version, { keepOld = false } = {}) {
  if (!keepOld) files = {}
  const chunk = \`/assets/cart-\${hash(version)}.js\`
  files[chunk] = \`render cart \${version}\`
  files['/'] = \`<script data-cart="\${chunk}">\`
}
const server = http.createServer((req, res) => {
  const body = files[req.url]
  if (!body) return res.writeHead(404).end()
  res.setHeader('cache-control', req.url === '/'
    ? 'no-cache' : 'max-age=31536000, immutable')
  res.end(body)
})
server.listen(0, '127.0.0.1', async () => {
  const { port } = server.address()
  const base = \`http://127.0.0.1:\${port}\`
  const get = (path) => fetch(base + path)
  const status = async (p) => (await get(p)).status
  const cache = async (p) =>
    (await get(p)).headers.get('cache-control')
  // A tab loads the page and keeps its chunk name.
  const openTab = async () => {
    const html = await (await get('/')).text()
    return html.match(/"(.+)"/)[1]
  }

  deploy('v1')
  const tab1 = await openTab()
  console.log('tab 1 has', tab1)
  console.log('/', await cache('/'))
  console.log('chunk', await cache(tab1))

  deploy('v2') // replaces every file
  const tab2 = await openTab()
  console.log('tab 2 has', tab2)
  console.log('tab 1 cart:', await status(tab1))
  deploy('v3', { keepOld: true })
  console.log('tab 2 cart:', await status(tab2))
  server.close()
})`

/** One plate in the scene: a tab, a request, a file on the server. */
export interface Plate {
  id: string
  label: string
  /** run: in flight or new · data: at rest · ok: served, works · bad: 404, broken · off: idle */
  state: 'run' | 'data' | 'ok' | 'bad' | 'off'
}

export interface Step extends BaseStep {
  left: Plate[]
  mid: Plate[]
  right: Plate[]
}

const OUT = [
  'tab 1 has /assets/cart-3bfc26.js',
  '/ no-cache',
  'chunk max-age=31536000, immutable',
  'tab 2 has /assets/cart-fb04dc.js',
  'tab 1 cart: 404',
  'tab 2 cart: 200',
]
const upTo = (n: number) => OUT.slice(0, n)

type S = Plate['state']
const p = (id: string, label: string, state: S = 'data'): Plate => ({ id, label, state })
const index = (state: S = 'data') => p('f-index', 'index.html', state)
const c1 = (state: S = 'data') => p('f-c1', 'cart-3bfc26.js', state)
const c2 = (state: S = 'data') => p('f-c2', 'cart-fb04dc.js', state)
const c3 = (state: S = 'data') => p('f-c3', 'cart-e0d274.js', state)
const tab1 = (state: S = 'data') => p('t-1', 'tab 1: 3bfc26', state)
const tab2 = (state: S = 'data') => p('t-2', 'tab 2: fb04dc', state)
const req = (id: string, label: string, state: S) => p(`r-${id}`, label, state)

export const steps: Step[] = [
  {
    title: 'Files named by their content',
    caption:
      'The build names each file after a hash of what is in it, so a new version gets a new name. Deploy v1: the server has index.html and one chunk, the cart, loaded when the user opens it.',
    line: 33,
    left: [],
    mid: [],
    right: [index(), c1('run')],
    out: [],
  },
  {
    title: 'A tab opens the page',
    caption:
      'Tab 1 loads index.html, which names the cart chunk it should load later. The tab keeps that name for as long as it stays open: hours, sometimes days.',
    line: 35,
    left: [tab1('run')],
    mid: [req('index1', 'GET /', 'ok')],
    right: [index(), c1()],
    out: upTo(1),
  },
  {
    title: 'Two cache rules',
    caption:
      'index.html is no-cache: the browser checks with the server every time, so it learns about deploys. A hashed chunk is immutable: its name changes when it does, so it can be cached for a year.',
    line: 37,
    left: [tab1()],
    mid: [req('h-index', '/: no-cache', 'ok'), req('h-chunk', 'js: immutable', 'ok')],
    right: [index(), c1()],
    out: upTo(3),
  },
  {
    title: 'Deploy v2',
    caption:
      'The deploy replaces the folder: a new index.html, a new chunk, and the old chunk is gone. Tab 1 knows nothing about it. It is still running v1’s code.',
    line: 39,
    left: [tab1()],
    mid: [],
    right: [index('run'), c2('run')],
    out: upTo(3),
  },
  {
    title: 'New tabs are fine',
    caption:
      'Tab 2 opens after the deploy. It gets the new index.html, because index is never cached without checking, and the new chunk name.',
    line: 41,
    left: [tab1(), tab2('ok')],
    mid: [req('index2', 'GET /', 'ok')],
    right: [index(), c2()],
    out: upTo(4),
  },
  {
    title: 'The old tab clicks Cart',
    caption:
      'Tab 1 asks for cart-3bfc26.js, which no longer exists: 404. In the browser that is a ChunkLoadError, and the cart button just does nothing. Nothing in the server’s logs looks wrong.',
    line: 42,
    left: [tab1('bad'), tab2()],
    mid: [req('get1', 'GET 3bfc26: 404', 'bad')],
    right: [index(), c2()],
    out: upTo(5),
  },
  {
    title: 'Keep old assets',
    caption:
      'Deploy v3 differently: add the new files and keep the previous ones. Hashed names never collide, so old and new chunks can sit side by side. Clean up after a few days.',
    line: 43,
    left: [tab1(), tab2()],
    mid: [],
    right: [index('run'), c2(), c3('run')],
    out: upTo(5),
  },
  {
    title: 'Old tabs keep working',
    caption:
      'Tab 2 was opened under v2 and asks for v2’s chunk after the v3 deploy: 200. Keeping old assets covers tabs from recent deploys; a reload on ChunkLoadError covers the rest (quiz 3).',
    line: 44,
    left: [tab1(), tab2('ok')],
    mid: [req('get2', 'GET fb04dc: 200', 'ok')],
    right: [index(), c2('ok'), c3()],
    out: OUT,
  },
  {
    title: 'The same goes for APIs',
    caption:
      'Old tabs also call your API the old way. Keep old endpoints working for a while after a change, and tell clients the current build so a stale tab can reload itself (quiz 2).',
    line: 44,
    left: [tab1(), tab2()],
    mid: [],
    right: [index(), c2(), c3()],
    out: OUT,
  },
]
