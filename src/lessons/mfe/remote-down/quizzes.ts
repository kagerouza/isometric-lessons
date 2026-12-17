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
import { mount } from 'cart/Cart'
const root = document.getElementById('root')
root.innerHTML = 'Shop · <span id="slot">…</span>'
mount(document.getElementById('slot'))

// @file: run.js
await stop('cart')
const page = await open('/')
const text = await page.text('#root')
console.log('page shows:', JSON.stringify(text))`,
    answer: 'browser · error · Error: [ Federation Runtime ]: Failed to load script resources. #RUNTIME-008 · page shows: ""',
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
root.innerHTML = 'Shop · <span id="cart">…</span>'
const slot = document.getElementById('cart')
try {
  const { mount } = await import('cart/Cart')
  mount(slot)
} catch (err) {
  slot.textContent = 'cart unavailable'
  console.warn('cart failed:', err.message)
}

// @file: run.js
const page = await open('/')
const text = await page.text('#root')
console.log('page shows:', JSON.stringify(text))`,
    answer:
      'browser · warn · cart failed: [ Federation Runtime ]: The remote entry interface does not contain "init" #RUNTIME-002 · page shows: "Shop · cart unavailable"',
  },
  {
    code: `// PR: "Never let the cart break the page."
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
import { mount } from 'cart/Cart'
const root = document.getElementById('root')
root.innerHTML = 'Shop · <span id="slot">…</span>'
const slot = document.getElementById('slot')
try {
  mount(slot)
} catch {
  slot.textContent = 'cart unavailable'
}

// @file: run.js
await stop('cart')
const page = await open('/')
const text = await page.text('#root')
console.log('page shows:', JSON.stringify(text))`,
    answer: 'browser · error · Error: [ Federation Runtime ]: Failed to load script resources. #RUNTIME-008 · page shows: ""',
  },
]
