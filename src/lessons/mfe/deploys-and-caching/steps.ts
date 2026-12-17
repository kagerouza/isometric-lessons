import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Built with real webpack 5 and @module-federation/enhanced 2.9, served on localhost:3000 (host) and :3001 (cart),
 * opened in headless Edge with its real HTTP cache (`node scripts/check-mfe-lesson.mjs
 * src/lessons/mfe/deploys-and-caching`). Output copied verbatim; identical over three runs. The checker's servers send
 * `Cache-Control: no-store` unless the driver calls cache(); here remoteEntry.js gets max-age=3600. After the redeploy,
 * page.reload() made no request for remoteEntry.js at all (Edge used its cached copy) and asked for the old chunk: 404.
 * Chunk names carry content hashes, so the listing prints counts, never names.
 */
export const code = `// @file: cart/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
export default {
  output: { chunkFilename: '[contenthash].js' },
  plugins: [new ModuleFederationPlugin({
    name: 'cart',
    filename: 'remoteEntry.js',
    exposes: { './Cart': './src/Cart.js' },
  })],
}

// @file: cart/src/Cart.js
export const mount =
  (el) => { el.textContent = 'cart v1' }

// @file: cart/src/index.js
console.log('cart page')

// @file: host/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
const url = 'http://localhost:3001/remoteEntry.js'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'host',
    remotes: { cart: \`cart@\${url}\` },
  })],
}

// @file: host/src/index.js
import('./bootstrap')

// @file: host/src/bootstrap.js
import { mount } from 'cart/Cart'
mount(document.getElementById('root'))

// @file: run.js
cache('cart', /remoteEntry/, 'max-age=3600')
const page = await open('/')
console.log('page:', await page.text())
const before = files('cart')
write('cart/src/Cart.js', \`export const mount =
  (el) => { el.textContent = 'cart v2' }\`)
await build('cart')
console.log('old files gone:', before.filter((f) =>
  !files('cart').includes(f)).length)
requests()
await page.reload()
const got = requests()
const has = (s) => got.filter((r) => r.includes(s))
console.log('entry requests:', has('Entry').length)
console.log('404s:', has(' 404').length)
console.log('page:', await page.text() || '(empty)')`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: in play now · held: a file or setting at rest · ok: loaded, ran, fresh · cost: stale,
 * crossing between apps, failed · idle: built but not used here.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The host team's app (localhost:3000). */
  host: Plate[]
  /** The page in the browser: what it fetched (or took from its cache), in order, and what it shows. */
  page: Plate[]
  /** The cart team's app (localhost:3001). */
  remote: Plate[]
}

const OUT = [
  'page: cart v1',
  'old files gone: 1',
  'browser · error · Uncaught (in promise) ChunkLoadError: Loading chunk 746 failed.',
  'entry requests: 0',
  '404s: 1',
  'page: (empty)',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
type S = Plate['state']
const host = (config: S = 'held', boot: S = 'held') => [p('h-config', 'remotes: cart', config), p('h-boot', 'bootstrap.js', boot), p('h-main', 'main.js', 'held')]
const v1 = (config: S = 'held', entry: S = 'held', chunk: S = 'held') => [
  p('r-config', '[contenthash]', config),
  p('r-cart1', 'Cart.js v1', 'held'),
  p('r-entry', 'remoteEntry.js', entry),
  p('r-chunk1', 'chunk v1', chunk),
]
const v2 = (entry: S = 'ok', chunk: S = 'ok') => [
  p('r-config', '[contenthash]', 'held'),
  p('r-cart2', 'Cart.js v2', 'held'),
  p('r-entry', 'remoteEntry.js', entry),
  p('r-chunk2', 'chunk v2', chunk),
]
const visit1 = [p('p-main', 'main.js :3000', 'ok'), p('p-entry', 'entry · cached', 'held'), p('p-chunk', 'chunk v1 :3001', 'ok'), p('p-shows', 'cart v1', 'ok')]
const visit2 = (shows: boolean) => [
  p('p-main', 'main.js :3000', 'ok'),
  p('p-entry', 'entry (cached)', 'cost'),
  p('p-chunk', 'chunk v1 · 404', 'cost', true),
  ...(shows ? [p('p-shows', '(empty)', 'cost', true)] : []),
]

export const steps: Step[] = [
  {
    title: 'Chunk names carry a hash',
    caption:
      'chunkFilename: \'[contenthash].js\' names each chunk after its content. Change the code and the name changes, so a browser can cache a chunk for good.',
    line: at("chunkFilename: '[contenthash].js'"),
    host: host(),
    page: [],
    remote: v1('focus'),
    out: [],
  },
  {
    title: 'The entry is cached for an hour',
    caption:
      'remoteEntry.js keeps the same name on every deploy, and the server tells browsers to keep it for an hour. That one header is the bug.',
    line: at("cache('cart', /remoteEntry/, 'max-age=3600')"),
    host: host(),
    page: [],
    remote: v1('held', 'cost'),
    out: [],
  },
  {
    title: 'First visit: the page shows v1',
    caption:
      'The page loads main.js, then remoteEntry.js, which names the v1 chunk by its hash, then that chunk. The browser stores the entry in its HTTP cache.',
    line: at("console.log('page:', await page.text())"),
    host: host('held', 'ok'),
    page: visit1,
    remote: v1('held', 'ok', 'ok'),
    out: upTo(1),
  },
  {
    title: 'The cart team redeploys',
    caption:
      'Cart.js changes and the cart app rebuilds. The new remoteEntry.js names a new chunk, and the build cleans dist, so the v1 chunk is deleted from the server.',
    line: at("await build('cart')"),
    host: host(),
    page: visit1,
    remote: v2('focus', 'focus'),
    out: upTo(1),
  },
  {
    title: 'One file is gone',
    caption:
      'Comparing the file lists before and after: exactly one name disappeared, the old chunk. remoteEntry.js kept its name; only its content changed.',
    line: at("console.log('old files gone:'"),
    host: host(),
    page: visit1,
    remote: v2(),
    out: upTo(2),
  },
  {
    title: 'The reload trusts its cache',
    caption:
      'The user reloads. The entry is still fresh for this browser, so Edge takes it from its cache and never asks the server. The stale entry still points at chunk v1.',
    line: at('await page.reload()'),
    host: host('held', 'ok'),
    page: visit2(false),
    remote: v2('idle', 'idle'),
    out: upTo(3),
  },
  {
    title: 'A 404 and a ChunkLoadError',
    caption:
      'The server log has no request for the entry and one 404: the old chunk. webpack’s runtime turns the failed load into ChunkLoadError, and the import that needed it rejects.',
    line: at("console.log('404s:'"),
    host: host('held', 'cost'),
    page: visit2(false),
    remote: v2('idle', 'idle'),
    out: upTo(5),
  },
  {
    title: 'The page is blank',
    caption:
      'Nothing mounts. Every user with the entry in cache sees this until it expires, an hour at worst. Users who never visited, or whose copy expired, are fine, which makes it hard to reproduce.',
    line: at("console.log('page:', await page.text() || '(empty)')"),
    host: host('held', 'cost'),
    page: visit2(true),
    remote: v2('idle', 'idle'),
    out: OUT,
  },
  {
    title: 'The fix: cache by name',
    caption:
      'Give remoteEntry.js no-cache, so each load revalidates it, and give hashed chunks max-age=31536000, immutable. A new entry then names a new chunk that no browser has yet. Quiz 1 runs it.',
    line: at("cache('cart', /remoteEntry/, 'max-age=3600')"),
    host: host(),
    page: [p('p-main', 'main.js :3000', 'ok'), p('p-entry', 'entry no-cache', 'ok'), p('p-chunk', 'chunk v2 :3001', 'ok'), p('p-shows', 'cart v2', 'ok')],
    remote: v2('focus', 'ok'),
    out: OUT,
  },
]
