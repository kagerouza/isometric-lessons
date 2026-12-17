import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Built with real webpack 5 and @module-federation/enhanced 2.9, served on localhost:3000 (host) and :3001 (cart),
 * opened in headless Edge (`node scripts/check-mfe-lesson.mjs src/lessons/mfe/routing-across-apps`). Output copied
 * verbatim; identical over three runs. The host's static server answers unknown extension-less paths with index.html,
 * as a real SPA server must, so /cart/42 opens directly. page.click and history.back() run in the same document: the
 * driver counts one document request for the whole run.
 */
export const code = `// @file: cart/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'cart',
    filename: 'remoteEntry.js',
    exposes: { './Cart': './src/index.js' },
  })],
}

// @file: cart/src/index.js
export function mount(el, base, rest) {
  el.innerHTML = rest
    ? \`<h2>item \${rest}</h2><a href=\${base}>all</a>\`
    : \`<h2>cart</h2><a href=\${base}/42>item 42</a>\`
}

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
const root = document.getElementById('root')
async function render() {
  const path = location.pathname
  if (!path.startsWith('/cart')) return
  const { mount } = await import('cart/Cart')
  mount(root, '/cart', path.slice('/cart/'.length))
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a')
  if (!a) return
  e.preventDefault()
  history.pushState(null, '', a.href)
  render()
})
addEventListener('popstate', render)
render()

// @file: run.js
const page = await open('/cart/42')
const where = async () => console.log(
  await page.url(), '→', await page.text('h2'))
await where()
await page.click('a')
await where()
await page.eval('history.back()')
await where()
const n = requests().filter((r) => /\\/cart/.test(r))
console.log('documents loaded:', n.length)`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: in play now · held: a file or setting at rest · ok: loaded, ran, shown · cost: crossing
 * between the apps · idle: not used here.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The host team's app (localhost:3000): the router. */
  host: Plate[]
  /** The page in the browser: the URL, the history entry it is on, and what it shows. */
  page: Plate[]
  /** The cart team's app (localhost:3001). */
  remote: Plate[]
}

const OUT = ['/cart/42 → item 42', '/cart → cart', '/cart/42 → item 42', 'documents loaded: 1']
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
type S = Plate['state']
const host = (prefix: S = 'held', click: S = 'held', push: S = 'held', pop: S = 'held') => [
  p('h-prefix', 'prefix /cart', prefix),
  p('h-click', 'click handler', click),
  p('h-push', 'pushState', push),
  p('h-pop', 'on popstate', pop),
]
const remote = (mount: S = 'held', links: S = 'held') => [
  p('r-config', 'exposes Cart', 'held'),
  p('r-mount', 'mount(base, …)', mount),
  p('r-links', 'links /cart/…', links),
]
const page = (url: string, shows: string, entries: number, s: S = 'ok') => [
  p('p-doc', 'one document', 'ok'),
  p('p-url', `URL ${url}`, s),
  p('p-hist', `history: ${entries}`, s),
  p('p-shows', shows, s),
]

export const steps: Step[] = [
  {
    title: 'The host owns the URL',
    caption:
      'The host decides which app a path belongs to. Everything under /cart is the cart team’s; other prefixes would go to other teams. The cart never sees paths outside its own.',
    line: at("if (!path.startsWith('/cart')) return"),
    host: host('focus'),
    page: [],
    remote: remote(),
    out: [],
  },
  {
    title: 'The cart gets its base and the rest',
    caption:
      'mount receives the prefix it lives under and the rest of the path: \'42\' for /cart/42, \'\' for /cart. The cart decides what that rest means; the host never parses it.',
    line: at("mount(root, '/cart', path.slice('/cart/'.length))"),
    host: host('focus'),
    page: [],
    remote: remote('focus'),
    out: [],
  },
  {
    title: 'Links under the base it was given',
    caption:
      'The cart builds hrefs from base, so the same build works under /cart today and /shop/cart tomorrow. They are real links: open in a new tab works.',
    line: at('item 42</a>'),
    host: host(),
    page: [],
    remote: remote('held', 'focus'),
    out: [],
  },
  {
    title: 'One click handler for the whole page',
    caption:
      'The host listens for clicks on the document, so it sees every link, the cart’s included. It stops the browser’s full page load for them.',
    line: at("document.addEventListener('click'"),
    host: host('held', 'focus'),
    page: [],
    remote: remote(),
    out: [],
  },
  {
    title: 'Only the host writes history',
    caption:
      'The host pushes the new URL and renders again. One click, one history entry, written in one place. No remote calls pushState.',
    line: at("history.pushState(null, '', a.href)"),
    host: host('held', 'held', 'focus'),
    page: [],
    remote: remote(),
    out: [],
  },
  {
    title: 'Back and forward re-render too',
    caption:
      'The back button changes the URL and fires popstate; it doesn’t render anything by itself. The host listens and runs the same render for the URL it lands on.',
    line: at("addEventListener('popstate', render)"),
    host: host('held', 'held', 'held', 'focus'),
    page: [],
    remote: remote(),
    out: [],
  },
  {
    title: 'A deep link opens the right screen',
    caption:
      'The driver opens /cart/42 directly. The server returns index.html, the host sees the /cart prefix, and the cart renders item 42 from the rest of the path.',
    line: at("const page = await open('/cart/42')"),
    host: host('focus'),
    page: page('/cart/42', 'item 42', 1, 'focus'),
    remote: remote('ok'),
    out: upTo(1),
  },
  {
    title: 'A click inside the cart',
    caption:
      'Clicking all goes through the host’s handler: a new entry for /cart, and the cart renders its list. The page doesn’t reload.',
    line: at("await page.click('a')"),
    host: host('held', 'focus', 'focus'),
    page: page('/cart', 'cart', 2, 'focus'),
    remote: remote('ok', 'ok'),
    out: upTo(2),
  },
  {
    title: 'The back button',
    caption:
      'history.back() returns to /cart/42 and fires popstate. The host renders again and the cart shows item 42, the same screen the deep link opened.',
    line: at("await page.eval('history.back()')"),
    host: host('held', 'held', 'held', 'focus'),
    page: page('/cart/42', 'item 42', 2, 'focus'),
    remote: remote('ok'),
    out: upTo(3),
  },
  {
    title: 'One document for all of it',
    caption:
      'The host’s server saw one request for a /cart page: the deep link. The click and the back button stayed inside that document.',
    line: at("console.log('documents loaded:'"),
    host: host('ok', 'ok', 'ok', 'ok'),
    page: page('/cart/42', 'item 42', 2),
    remote: remote('ok', 'ok'),
    out: OUT,
  },
]
