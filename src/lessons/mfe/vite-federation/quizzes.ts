/**
 * Quiz code and answers: language-neutral. Each was built and run with scripts/check-mfe-lesson.mjs (real Vite 8 +
 * @module-federation/vite 1.26, webpack 5 + @module-federation/enhanced 2.9, headless Edge), three times with identical
 * output. Answers are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// @file: cart/vite.config.js
import { federation } from '@module-federation/vite'
export default {
  plugins: [federation({
    name: 'cart',
    filename: 'remoteEntry.js',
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
console.log('host code runs')
mount(document.getElementById('root'))

// @file: run.js
const page = await open('/')
console.log('page shows:', await page.text('p'))`,
    answer:
      'browser · error · Uncaught SyntaxError: Cannot use import statement outside a module · browser · error · Error: [ Federation Runtime ]: Failed to get remoteEntry exports. #RUNTIME-001 · page shows: null',
  },
  {
    code: `// @file: cart/vite.config.js
import { federation } from '@module-federation/vite'
export default {
  plugins: [federation({
    name: 'cart',
    filename: 'remoteEntry.js',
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

// @file: host/vite.config.js
import { federation } from '@module-federation/vite'
export default {
  plugins: [federation({
    name: 'host',
    remotes: { cart: {
      type: 'module',
      name: 'cart',
      entry: 'http://localhost:3001/remoteEntry.js',
    } },
  })],
}

// @file: host/src/main.jsx
import { mount } from 'cart/Cart'
console.log('host code runs')
mount(document.getElementById('root'))

// @file: run.js
const page = await open('/')
console.log('window.cart:',
  await page.eval('typeof window.cart'))`,
    answer: 'browser · host code runs · browser · cart code runs · window.cart: undefined',
  },
  {
    code: `// PR: "Drop varFilename, Vite hosts never use it."
// @file: cart/vite.config.js
import { federation } from '@module-federation/vite'
export default {
  plugins: [federation({
    name: 'cart',
    filename: 'remoteEntry.js',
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
const page = await open('/')
console.log('page shows:', await page.text('p'))`,
    answer: 'browser · error · Error: [ Federation Runtime ]: Failed to load script resources. #RUNTIME-008 · page shows: null',
  },
]
