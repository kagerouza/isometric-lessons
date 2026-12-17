/**
 * Quiz code and answers: language-neutral. Each was built and run with scripts/check-mfe-lesson.mjs (real webpack 5 +
 * @module-federation/enhanced 2.9, headless Edge with its HTTP cache), three times with identical output. Answers are
 * the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// @file: cart/webpack.config.js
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
cache('cart', /\\.js$/, 'max-age=31536000, immutable')
cache('cart', /remoteEntry/, 'no-cache')
const page = await open('/')
write('cart/src/Cart.js', \`export const mount =
  (el) => { el.textContent = 'cart v2' }\`)
await build('cart')
requests()
await page.reload()
console.log(requests().filter((r) => r.includes('Entry')))
console.log('page:', await page.text() || '(empty)')`,
    answer: "[ 'cart GET /remoteEntry.js 200' ] · page: cart v2",
  },
  {
    code: `// @file: cart/webpack.config.js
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
// ops fix the header, then the team deploys
cache('cart', /remoteEntry/, 'no-cache')
write('cart/src/Cart.js', \`export const mount =
  (el) => { el.textContent = 'cart v2' }\`)
await build('cart')
requests()
await page.reload()
console.log(requests().filter((r) => r.includes('Entry')))
console.log('page:', await page.text() || '(empty)')`,
    answer: 'browser · error · Uncaught (in promise) ChunkLoadError: Loading chunk 746 failed. · [] · page: (empty)',
  },
  {
    code: `// PR: "Stable chunk names, so a cached entry
//      always finds its chunk."
// @file: cart/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
export default {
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
cache('cart', /\\.js$/, 'max-age=31536000, immutable')
cache('cart', /remoteEntry/, 'no-cache')
const page = await open('/')
write('cart/src/Cart.js', \`export const mount =
  (el) => { el.textContent = 'cart v2' }\`)
await build('cart')
requests()
await page.reload()
console.log(requests().filter((r) => r.includes('Entry')))
console.log('page:', await page.text() || '(empty)')`,
    answer: "[ 'cart GET /remoteEntry.js 200' ] · page: cart v1",
  },
]
