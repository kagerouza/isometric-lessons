import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Built with real webpack 5 and @module-federation/enhanced 2.9, served on localhost:3000 (host) and :3001 (cart),
 * opened in headless Edge (`node scripts/check-mfe-lesson.mjs src/lessons/mfe/remote-down`). Output copied verbatim;
 * identical over three runs. stop('cart') closes the cart's server (connection refused), start('cart') reopens it; the
 * page is reloaded after each. With a static `import … from 'cart/Cart'` and the cart down, the page renders nothing
 * (quiz 1). Found while drafting: an element with id="cart" makes window.cart exist, and the runtime takes it for the
 * container (RUNTIME-002, quiz 2).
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
export const mount = (el) =>
  (el.textContent = 'cart: 2 items')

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
const root = document.getElementById('root')
root.innerHTML = 'Shop · <span id="slot">…</span>'
const slot = document.getElementById('slot')
try {
  const { mount } = await import('cart/Cart')
  mount(slot)
} catch (err) {
  slot.textContent = 'cart unavailable'
  console.warn('cart failed:', err.message)
}

// @file: run.js
const page = await open('/')
const show = async (label) => {
  await page.reload()
  console.log(label, await page.text('#root'))
}
await show('cart up:')
await stop('cart')
await show('cart down:')
await start('cart')
await show('back up:')`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: in play now · held: a file or setting at rest · ok: loaded, ran, shown · cost: crossing
 * between the apps, or failed (with alert) · idle: not used here.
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
  /** The page in the browser: what it fetched, in order, and what it shows. */
  page: Plate[]
  /** The cart team's app (localhost:3001) and its server. */
  remote: Plate[]
}

const OUT = [
  'cart up: Shop · cart: 2 items',
  'browser · warn · cart failed: [ Federation Runtime ]: Failed to load script resources. #RUNTIME-008',
  'cart down: Shop · cart unavailable',
  'back up: Shop · cart: 2 items',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
type S = Plate['state']
const host = (config: S = 'held', shop: S = 'held', imp: S = 'held', fallback: S = 'held') => [
  p('h-config', 'remotes: cart', config),
  p('h-shop', 'draws Shop', shop),
  p('h-import', 'import() cart', imp),
  p('h-catch', 'catch: fallback', fallback),
]
const remote = (server: S = 'ok', down = false) => [
  p('r-config', 'exposes Cart', 'held'),
  p('r-entry', 'remoteEntry.js', 'held'),
  p('r-server', down ? 'server down' : 'server :3001', server, down),
]
const up = (s: S = 'ok') => [
  p('p-main', 'main.js :3000', 'ok'),
  p('p-shop', 'Shop', 'ok'),
  p('p-entry', 'entry :3001', s),
  p('p-cart', 'cart: 2 items', s === 'cost' ? 'focus' : 'ok'),
]
const down = [
  p('p-main', 'main.js :3000', 'ok'),
  p('p-shop', 'Shop', 'ok'),
  p('p-entry', 'entry :3001', 'cost', true),
  p('p-fallback', 'fallback text', 'focus'),
]

export const steps: Step[] = [
  {
    title: 'The host only has an address',
    caption:
      'The host knows the cart as a URL. Whether a server answers there is decided at runtime: it can be down, halfway through a deploy, or blocked by the user’s network.',
    line: at('remotes: { cart:'),
    host: host('focus'),
    page: [],
    remote: remote('held'),
    out: [],
  },
  {
    title: 'The host draws its own part first',
    caption:
      'bootstrap.js puts the shop’s own content on the page and an empty slot for the cart. Nothing here depends on the cart being reachable.',
    line: at("root.innerHTML = 'Shop"),
    host: host('held', 'focus'),
    page: [],
    remote: remote('held'),
    out: [],
  },
  {
    title: 'Import the remote where you can catch it',
    caption:
      'import() returns a promise. If the cart’s entry can’t load, that promise rejects inside this try, instead of failing the whole module before any of its code runs.',
    line: at("const { mount } = await import('cart/Cart')"),
    host: host('held', 'held', 'focus'),
    page: [],
    remote: remote('held'),
    out: [],
  },
  {
    title: 'A fallback in the cart’s slot only',
    caption:
      'The catch writes a short message where the cart would be and logs the reason. The error stays inside the slot that failed.',
    line: at("slot.textContent = 'cart unavailable'"),
    host: host('held', 'held', 'held', 'focus'),
    page: [],
    remote: remote('held'),
    out: [],
  },
  {
    title: 'With the cart up',
    caption:
      'The page draws Shop, fetches the cart’s entry and chunk from :3001, and the cart fills its slot. The catch never runs.',
    line: at("await show('cart up:')"),
    host: host('held', 'ok', 'ok'),
    page: up('cost'),
    remote: remote('ok'),
    out: upTo(1),
  },
  {
    title: 'The cart’s server goes down',
    caption:
      'stop(\'cart\') closes the cart’s server, the way a crash or a broken deploy would. The host is untouched and still serves main.js from :3000.',
    line: at("await stop('cart')"),
    host: host(),
    page: up(),
    remote: remote('cost', true),
    out: upTo(1),
  },
  {
    title: 'Only the cart’s slot is lost',
    caption:
      'After a reload, the script tag for remoteEntry.js fails, the runtime rejects with RUNTIME-008, and the catch shows the fallback. Shop is still there.',
    line: at("await show('cart down:')"),
    host: host('held', 'ok', 'held', 'focus'),
    page: down,
    remote: remote('cost', true),
    out: upTo(3),
  },
  {
    title: 'Back without a host deploy',
    caption:
      'start(\'cart\') brings the server back, and the next page load shows the cart again. Nobody rebuilt or redeployed the host.',
    line: at("await show('back up:')"),
    host: host('held', 'ok', 'ok'),
    page: up(),
    remote: remote('ok'),
    out: OUT,
  },
]
