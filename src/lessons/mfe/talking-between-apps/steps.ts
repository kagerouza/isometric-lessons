import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Built with real webpack 5 and @module-federation/enhanced 2.9, served on localhost:3000 (host) and :3001 (cart),
 * opened in headless Edge (`node scripts/check-mfe-lesson.mjs src/lessons/mfe/talking-between-apps`). Output copied
 * verbatim; identical over three runs. The store is a plain local module the host shares under the key `store`
 * (import: './src/store.js', singleton); the cart consumes it with import: false, so its build contains no copy.
 * Without requiredVersion on the host's share, its build warns that it can't determine a version for store.
 */
export const code = `// @file: cart/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'cart',
    filename: 'remoteEntry.js',
    exposes: { './Cart': './src/index.js' },
    shared: { store: { import: false,
      singleton: true, requiredVersion: false } },
  })],
}

// @file: cart/src/index.js
import { store } from 'store'
export function mount(el, { user }) {
  el.innerHTML = \`<button>add for \${user}</button>\`
  el.querySelector('button').onclick = () => {
    store.count++
    dispatchEvent(new CustomEvent('cart:add'))
  }
}

// @file: host/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
const url = 'http://localhost:3001/remoteEntry.js'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'host',
    remotes: { cart: \`cart@\${url}\` },
    shared: { store: { import: './src/store.js',
      singleton: true, requiredVersion: false } },
  })],
}

// @file: host/src/store.js
export const store = { count: 0 }

// @file: host/src/index.js
import('./bootstrap')

// @file: host/src/bootstrap.js
import { store } from 'store'
import { mount } from 'cart/Cart'
const root = document.getElementById('root')
root.innerHTML = '<b>0</b> <span></span>'
addEventListener('cart:add', () =>
  (root.firstChild.textContent = store.count))
mount(root.lastChild, { user: 'ana' })

// @file: run.js
const page = await open('/')
await page.click('button')
await page.click('button')
console.log('cart says:', await page.text('button'))
console.log('host badge:', await page.text('b'))`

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
  /** The host team's app (localhost:3000). */
  host: Plate[]
  /** The page in the browser: what crosses between the two apps, and what it shows. */
  page: Plate[]
  /** The cart team's app (localhost:3001). */
  remote: Plate[]
}

const OUT = ['cart says: add for ana', 'host badge: 2']
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
type S = Plate['state']
const host = (props: S = 'held', listen: S = 'held', share: S = 'held', store: S = 'held') => [
  p('h-props', 'mount({ user })', props),
  p('h-listen', 'on cart:add', listen),
  p('h-share', 'shares store', share),
  p('h-store', 'store.js', store),
]
const remote = (props: S = 'held', bump: S = 'held', fire: S = 'held', copy: S = 'idle') => [
  p('r-props', 'reads user', props),
  p('r-bump', 'store.count++', bump),
  p('r-fire', 'fires cart:add', fire),
  p('r-copy', 'no store copy', copy),
]
type Cross = { props?: S; event?: S; store?: S; badge?: S }
const page = ({ props, event, store, badge }: Cross) => [
  ...(props ? [p('p-props', '{ user: ana }', props)] : []),
  ...(event ? [p('p-event', 'event cart:add', event)] : []),
  ...(store ? [p('p-store', 'one store', store)] : []),
  ...(badge ? [p('p-badge', 'badge: 2', badge)] : []),
]

export const steps: Step[] = [
  {
    title: 'Props: the host hands data down',
    caption:
      'The host calls mount with an object: { user: \'ana\' }. It is the most direct channel, and it ties the host to the cart’s mount signature, which no build checks.',
    line: at("mount(root.lastChild, { user: 'ana' })"),
    host: host('focus'),
    page: page({ props: 'cost' }),
    remote: remote(),
    out: [],
  },
  {
    title: 'The cart reads them once',
    caption:
      'The cart takes user out of its props and draws a button. Rename the prop on either side and the other one gets undefined, at runtime, with no error.',
    line: at('export function mount(el, { user })'),
    host: host(),
    page: page({ props: 'ok' }),
    remote: remote('focus'),
    out: [],
  },
  {
    title: 'Events: the cart announces, nobody waits',
    caption:
      'On a click the cart dispatches a cart:add event on window. It doesn’t know who listens, or if anyone does. The only contract is the event’s name (and its detail, if it sends one).',
    line: at("dispatchEvent(new CustomEvent('cart:add'))"),
    host: host(),
    page: page({ props: 'ok', event: 'cost' }),
    remote: remote('held', 'held', 'focus'),
    out: [],
  },
  {
    title: 'The host listens',
    caption:
      'The host subscribes to cart:add on window. Any app on the page could do the same: an event couples names, not code. A listener added after the event fired never sees it.',
    line: at("addEventListener('cart:add', () =>"),
    host: host('held', 'focus'),
    page: page({ props: 'ok', event: 'cost' }),
    remote: remote(),
    out: [],
  },
  {
    title: 'A store both apps import',
    caption:
      'The cart imports store like a package and bumps store.count. Unlike an event, the value stays there for anyone who reads it later.',
    line: at("import { store } from 'store'"),
    host: host(),
    page: page({ props: 'ok', event: 'ok', store: 'cost' }),
    remote: remote('held', 'focus'),
    out: [],
  },
  {
    title: 'The host provides it, once',
    caption:
      'The host shares its own store.js under the key store, as a singleton. The page gets one instance, whichever app imports it.',
    line: at("shared: { store: { import: './src/store.js',"),
    host: host('held', 'held', 'focus', 'focus'),
    page: page({ props: 'ok', event: 'ok', store: 'cost' }),
    remote: remote(),
    out: [],
  },
  {
    title: 'The cart brings no copy',
    caption:
      'import: false means the cart’s build contains no store: it must get the host’s. That is the tightest tie of the three: the cart can’t run without a host that provides store in the shape it expects.',
    line: at('shared: { store: { import: false,'),
    host: host(),
    page: page({ props: 'ok', event: 'ok', store: 'cost' }),
    remote: remote('held', 'held', 'held', 'focus'),
    out: [],
  },
  {
    title: 'The props arrived',
    caption:
      'The driver clicks the cart’s button twice. The button says add for ana: the host’s props reached the cart’s code.',
    line: at("console.log('cart says:'"),
    host: host('ok'),
    page: page({ props: 'ok', event: 'ok', store: 'ok' }),
    remote: remote('ok', 'ok', 'ok'),
    out: upTo(1),
  },
  {
    title: 'The badge read the shared store',
    caption:
      'Each click bumped store.count in the cart and fired cart:add; the host’s listener read the same store and drew 2. Event for when, store for what.',
    line: at("console.log('host badge:'"),
    host: host('ok', 'ok', 'ok', 'ok'),
    page: page({ props: 'ok', event: 'ok', store: 'ok', badge: 'focus' }),
    remote: remote('ok', 'ok', 'ok'),
    out: OUT,
  },
]
