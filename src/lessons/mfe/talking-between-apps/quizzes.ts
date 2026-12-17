/**
 * Quiz code and answers: language-neutral. Each was built and run with scripts/check-mfe-lesson.mjs (real webpack 5 +
 * @module-federation/enhanced 2.9, headless Edge), three times with identical output. Answers are the printed lines
 * joined with " · ".
 */
export const quizzes = [
  {
    code: `// @file: cart/webpack.config.js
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
// the cart team renamed user to name, and deployed
import { store } from 'store'
export function mount(el, { name }) {
  el.innerHTML = \`<button>add for \${name}</button>\`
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
console.log('cart says:', await page.text('button'))`,
    answer: 'cart says: add for undefined',
  },
  {
    code: `// @file: cart/webpack.config.js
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
  store.count = 2 // restored from the last visit
  dispatchEvent(new CustomEvent('cart:add'))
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
mount(root.lastChild, { user: 'ana' })
addEventListener('cart:add', () =>
  (root.firstChild.textContent = store.count))

// @file: run.js
const page = await open('/')
console.log('host badge:', await page.text('b'))`,
    answer: 'host badge: 0',
  },
  {
    code: `// PR: "Ship our own store, so the cart runs alone."
// @file: cart/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'cart',
    filename: 'remoteEntry.js',
    exposes: { './Cart': './src/index.js' },
  })],
}

// @file: cart/src/store.js
export const store = { count: 0 }

// @file: cart/src/index.js
import { store } from './store.js'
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
console.log('host badge:', await page.text('b'))`,
    answer: 'cart says: add for ana · host badge: 0',
  },
]
