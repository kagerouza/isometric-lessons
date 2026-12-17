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
export function mount(el, base, rest) {
  el.innerHTML = rest
    ? \`<h2>item \${rest}</h2><a href=/>all</a>\`
    : \`<h2>cart</h2><a href=/42>item 42</a>\`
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
const page = await open('/cart')
const where = async () => console.log(
  await page.url(), '→', await page.text('h2'))
await page.click('a')
await where()
await page.reload()
await where()`,
    answer: '/42 → cart · /42 → null',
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
export function mount(el, base, rest) {
  el.innerHTML = rest
    ? \`<h2>item \${rest}</h2><a href=\${base}>all</a>\`
    : \`<h2>cart</h2><a href=\${base}/42>item 42</a>\`
  // the cart's own router, kept from before
  el.querySelector('a').onclick = (e) =>
    history.pushState(null, '', e.target.href)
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
const page = await open('/cart')
const where = async () => console.log(
  await page.url(), '→', await page.text('h2'))
await page.click('a')
await where()
await page.eval('history.back()')
await where()`,
    answer: '/cart/42 → item 42 · /cart/42 → item 42',
  },
  {
    code: `// PR: "Drop popstate, we never call back()."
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
render()

// @file: run.js
const page = await open('/cart/42')
const where = async () => console.log(
  await page.url(), '→', await page.text('h2'))
await page.click('a')
await where()
await page.eval('history.back()')
await where()`,
    answer: '/cart → cart · /cart/42 → cart',
  },
]
