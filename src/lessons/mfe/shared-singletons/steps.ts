import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Built with real webpack 5, @module-federation/enhanced 2.9 and React 19, served on localhost:3000 (host) and :3001
 * (cart), opened in headless Edge (`node scripts/check-mfe-lesson.mjs src/lessons/mfe/shared-singletons`). Output
 * copied verbatim; identical over three runs. The cart starts without `shared`, so its chunk carries its own React and
 * the hook throws (React 19's form of "invalid hook call"). The driver then redeploys the cart with React shared.
 */
export const code = `// @file: cart/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'cart',
    filename: 'remoteEntry.js',
    exposes: { './Cart': './src/Cart.jsx' },
  })],
}

// @file: cart/src/Cart.jsx
import { useState } from 'react'
export default function Cart() {
  const [n] = useState(3)
  return <b>cart: {n} items</b>
}

// @file: cart/src/index.js
console.log('cart on its own page')

// @file: host/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
const url = 'http://localhost:3001/remoteEntry.js'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'host',
    remotes: { cart: \`cart@\${url}\` },
    shared: { react: { singleton: true } },
  })],
}

// @file: host/src/index.js
import('./bootstrap')

// @file: host/src/bootstrap.jsx
import { createRoot } from 'react-dom/client'
import Cart from 'cart/Cart'
createRoot(document.getElementById('root'))
  .render(<Cart />)

// @file: run.js
const page = await open('/')
write('cart/webpack.config.js',
\`import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
export default { plugins: [
  new ModuleFederationPlugin({ name: 'cart',
    filename: 'remoteEntry.js',
    exposes: { './Cart': './src/Cart.jsx' },
    shared: { react: { singleton: true } } })] }\`)
await build('cart')
await page.reload()
console.log('page shows:', await page.text())`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: in play now · held: a file or setting at rest · ok: loaded, ran, shared once · cost:
 * crossing between the apps, duplicated, failed · idle: built but not loaded.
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
  /** The cart team's app (localhost:3001). */
  remote: Plate[]
}

const OUT = ["browser · error · Uncaught TypeError: Cannot read properties of null (reading 'useState')", 'page shows: cart: 3 items']
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
type S = Plate['state']
const host = (shared: S = 'held', react: S = 'held', dom: S = 'held') => [
  p('h-shared', 'shared: react', shared),
  p('h-react', 'React (host)', react),
  p('h-dom', 'react-dom', dom),
]
/** before: no shared, React bundled into the Cart chunk · after: React shared, the cart's own copy is a fallback */
const cartBefore = (cart: S = 'held', react: S = 'held', alert = false) => [
  p('r-shared', 'no shared', 'held'),
  p('r-cart', 'Cart.jsx', cart),
  p('r-react', 'React (bundled)', react, alert),
]
const cartAfter = (shared: S = 'held', cart: S = 'held', fallback: S = 'idle') => [
  p('r-shared2', 'shared: react', shared),
  p('r-cart', 'Cart.jsx', cart),
  p('r-react2', 'React fallback', fallback),
]
const broken = (alert = false) => [
  p('p-main', 'main.js :3000', 'ok'),
  p('p-react', 'React :3000', 'ok'),
  p('p-cart', 'Cart+React', 'cost', alert),
]
const fixed = (shown: S = 'ok') => [
  p('p-main', 'main.js :3000', 'ok'),
  p('p-react', 'React :3000', 'ok'),
  p('p-cart2', 'Cart :3001', 'ok'),
  p('p-shown', 'cart: 3 items', shown),
]

export const steps: Step[] = [
  {
    title: 'The remote uses a hook',
    caption:
      'Cart.jsx is an ordinary React component with useState. It doesn’t render itself: the host will render it inside its own React tree.',
    line: at("import { useState } from 'react'"),
    host: host(),
    page: [],
    remote: cartBefore('focus'),
    out: [],
  },
  {
    title: 'The cart builds React in',
    caption:
      'The cart’s config has no shared, so webpack treats react like any other import and bundles a full copy of it into the Cart chunk.',
    line: at("exposes: { './Cart'"),
    host: host(),
    page: [],
    remote: cartBefore('held', 'focus'),
    out: [],
  },
  {
    title: 'The host offers its React',
    caption:
      'The host lists react under shared. Its own copy goes into a share scope that remotes can use, instead of being sealed inside its bundle. singleton asks for exactly one copy on the page.',
    line: at('shared: { react: { singleton: true } },'),
    host: host('focus', 'focus'),
    page: [],
    remote: cartBefore(),
    out: [],
  },
  {
    title: 'The host renders the cart',
    caption:
      'react-dom in the host renders <Cart />. While it renders, react-dom hands the current hooks to the React it was built with: the host’s copy.',
    line: at('.render(<Cart />)'),
    host: host('held', 'ok', 'focus'),
    page: broken(),
    remote: cartBefore('held', 'cost'),
    out: [],
  },
  {
    title: 'The hook reads the wrong React',
    caption:
      'useState in Cart.jsx calls the cart’s own React, which no renderer ever set up, so its hooks are null. This TypeError is how React 19 reports an invalid hook call.',
    line: at('const [n] = useState(3)'),
    host: host('held', 'ok', 'ok'),
    page: broken(true),
    remote: cartBefore('focus', 'cost', true),
    out: upTo(1),
  },
  {
    title: 'The cart shares React too',
    caption:
      'The cart team adds the same shared entry to its config. Sharing is agreed by both sides: the host offering React is not enough if the remote doesn’t ask for it.',
    line: at("write('cart/webpack.config.js'"),
    host: host(),
    page: broken(),
    remote: cartAfter('focus'),
    out: upTo(1),
  },
  {
    title: 'Only the cart redeploys',
    caption:
      'The cart rebuilds alone. Its Cart chunk no longer holds React; it asks the share scope at runtime, and keeps its own copy only as a fallback for pages that offer none.',
    line: at("await build('cart')"),
    host: host(),
    page: broken(),
    remote: cartAfter('held', 'focus'),
    out: upTo(1),
  },
  {
    title: 'One React, and the hook works',
    caption:
      'After a reload the page fetches React once, from the host, and both apps use it. The hook finds the renderer’s state and the cart shows 3 items.',
    line: at("console.log('page shows:'"),
    host: host('ok', 'ok', 'ok'),
    page: fixed(),
    remote: cartAfter('ok', 'ok'),
    out: OUT,
  },
]
