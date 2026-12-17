import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Built with real Vite 8 + @module-federation/vite 1.26 (cart, :3001) and webpack 5 + @module-federation/enhanced 2.9
 * (host, :3000), opened in headless Edge (`node scripts/check-mfe-lesson.mjs src/lessons/mfe/vite-federation`). Output
 * copied verbatim; identical over three runs. Pointing the webpack host at remoteEntry.js itself fails (quiz 1): webpack
 * loads remotes as classic scripts, and Vite's entry is an ES module. varFilename emits a small classic script that
 * sets globalThis.cart and forwards get/init to import('remoteEntry.js').
 */
export const code = `// @file: cart/vite.config.js
import { federation } from '@module-federation/vite'
export default {
  plugins: [federation({
    name: 'cart',
    filename: 'remoteEntry.js',
    varFilename: 'varEntry.js',
    exposes: { './Cart': './src/Cart.js' },
  })],
}

// @file: cart/src/Cart.js
export function mount(el) {
  el.innerHTML = '<p>Cart · built by Vite</p>'
  console.log('cart code runs')
}

// @file: cart/src/main.jsx
console.log('cart on its own page')

// @file: host/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
const url = 'http://localhost:3001/varEntry.js'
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
console.log('host code runs')
mount(document.getElementById('root'))

// @file: run.js
const src = async (f) => (await fetch(
  \`http://localhost:3001/\${f}\`)).text()
for (const f of ['remoteEntry.js', 'varEntry.js'])
  console.log(f, 'is a module:',
    /^export /m.test(await src(f)))
requests()
const page = await open('/')
console.log('page shows:', await page.text('p'))
const [a, b, ...more] = requests()
  .filter((r) => r.startsWith('cart'))
  .map((r) => r.split(' ')[2])
console.log('cart:', a, b, '+', more.length, 'more')`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: in play now · held: a file or setting at rest · ok: loaded, ran, shown · cost: crossing
 * between the two apps · idle: built but not used here.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The host team's webpack app (localhost:3000). */
  host: Plate[]
  /** The page in the browser: what it fetched from the cart, in order, and what it shows. */
  page: Plate[]
  /** The cart team's Vite app (localhost:3001). */
  remote: Plate[]
}

const OUT = [
  'remoteEntry.js is a module: true',
  'varEntry.js is a module: false',
  'browser · host code runs',
  'browser · cart code runs',
  'page shows: Cart · built by Vite',
  'cart: /varEntry.js /remoteEntry.js + 4 more',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
type S = Plate['state']
const host = (config: S = 'held', boot: S = 'held', main: S = 'held') => [
  p('h-config', 'remotes: cart', config),
  p('h-boot', 'bootstrap.js', boot),
  p('h-main', 'main.js', main),
]
const remote = (cart: S = 'held', esm: S = 'held', vars: S = 'held', main: S = 'idle') => [
  p('r-cart', 'Cart.js', cart),
  p('r-esm', 'remoteEntry.js', esm),
  p('r-var', 'varEntry.js', vars),
  p('r-main', 'main.jsx', main),
]
const fetched = (s: S = 'cost', shown?: S) => [
  p('p-var', 'varEntry.js', s),
  p('p-esm', 'remoteEntry.js', s),
  p('p-chunks', '4 more chunks', s),
  ...(shown ? [p('p-cart', '<p> Cart', shown)] : []),
]

export const steps: Step[] = [
  {
    title: 'The same remote, built by Vite',
    caption:
      'cart/ is a Vite app now. federation() from @module-federation/vite takes the same options as the webpack plugin: name, filename, exposes, shared.',
    line: at("import { federation } from '@module-federation/vite'"),
    host: host(),
    page: [],
    remote: remote(),
    out: [],
  },
  {
    title: 'Its remoteEntry.js is an ES module',
    caption:
      'Vite emits remoteEntry.js as an ES module: it starts with import lines and ends in export { get, init }. Only a page that loads it with import() can use it.',
    line: at("filename: 'remoteEntry.js'"),
    host: host(),
    page: [],
    remote: remote('held', 'focus'),
    out: [],
  },
  {
    title: 'varFilename: a script for webpack hosts',
    caption:
      'webpack hosts load remotes with a plain <script> tag and read a global. varFilename makes a second, tiny entry that sets globalThis.cart and forwards get and init to import(remoteEntry.js).',
    line: at("varFilename: 'varEntry.js'"),
    host: host(),
    page: [],
    remote: remote('held', 'held', 'focus'),
    out: [],
  },
  {
    title: 'The contract has not changed',
    caption:
      'Cart.js still exports mount(el). Which bundler built it is the cart team’s business; the host only sees ./Cart and its mount function.',
    line: at('export function mount(el)'),
    host: host(),
    page: [],
    remote: remote('focus'),
    out: [],
  },
  {
    title: 'The webpack host points at varEntry.js',
    caption:
      'The host config is the one from the webpack lesson, with one change: the URL names varEntry.js. A name@url remote is always loaded as a classic script, so it must be the script entry.',
    line: at("const url = 'http://localhost:3001/varEntry.js'"),
    host: host('focus'),
    page: [],
    remote: remote('held', 'held', 'cost'),
    out: [],
  },
  {
    title: 'One entry is a module, one is not',
    caption:
      'The driver fetches both files and looks for an export line. remoteEntry.js has one; varEntry.js has none, because a classic script can’t export.',
    line: at('/^export /m.test(await src(f)))'),
    host: host(),
    page: [],
    remote: remote('held', 'focus', 'focus'),
    out: upTo(2),
  },
  {
    title: 'A script that imports a module',
    caption:
      'The page runs varEntry.js as a script. When the host asks for ./Cart, it calls import() on remoteEntry.js, which pulls in Vite’s chunks: four more files from :3001.',
    line: at("const page = await open('/')"),
    host: host('held', 'held', 'ok'),
    page: fetched(),
    remote: remote('held', 'ok', 'ok'),
    out: upTo(2),
  },
  {
    title: 'webpack’s host runs Vite’s code',
    caption:
      'bootstrap.js gets mount and calls it, and the cart team’s Cart.js draws the paragraph. Neither side knows which bundler the other used.',
    line: at("mount(document.getElementById('root'))"),
    host: host('held', 'focus', 'ok'),
    page: fetched('ok', 'focus'),
    remote: remote('focus', 'ok', 'ok'),
    out: upTo(5),
  },
  {
    title: 'Two entries, then the chunks',
    caption:
      'From the cart server: varEntry.js, then remoteEntry.js, then four chunks. The cart’s own main.jsx never loads. A Vite host would skip varEntry.js and import remoteEntry.js directly.',
    line: at("console.log('cart:', a, b, '+', more.length, 'more')"),
    host: host('held', 'held', 'ok'),
    page: fetched('ok', 'ok'),
    remote: remote('ok', 'ok', 'ok'),
    out: OUT,
  },
]
