/**
 * Quiz code and answers: language-neutral. Each was built and run with scripts/check-mfe-lesson.mjs (real webpack 5 +
 * @module-federation/enhanced 2.9, headless Edge), three times with identical output. Answers are the printed lines
 * joined with " · ".
 */
export const quizzes = [
  {
    code: `// @file: promo/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
export default {
  experiments: { css: true },
  plugins: [new ModuleFederationPlugin({
    name: 'promo',
    filename: 'remoteEntry.js',
    exposes: { './Promo': './src/Promo.js' },
  })],
}

// @file: promo/src/promo.module.css
.btn { color: red; }

// @file: promo/src/Promo.js
import * as s from './promo.module.css'
export function mount(el) {
  el.innerHTML = \`<button class="\${s.btn}">
    Get 10% off</button>\`
}

// @file: promo/src/index.js
console.log('promo page')

// @file: host/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
const url = 'http://localhost:3001/remoteEntry.js'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'host',
    remotes: { promo: \`promo@\${url}\` },
  })],
}

// @file: host/src/index.js
import('./bootstrap')

// @file: host/src/bootstrap.js
import { mount } from 'promo/Promo'
document.body.insertAdjacentHTML('afterbegin',
  '<button class="btn">Buy</button>')
mount(document.getElementById('root'))

// @file: run.js
const page = await open('/')
const color = (sel) => page.eval(\`getComputedStyle(
  document.querySelector('\${sel}')).color\`)
console.log('Buy:', await color('.btn'))
console.log('promo:', await color('#root button'))
const cls = await page.eval(\`document
  .querySelector('#root button').className\`)
console.log('scoped:', cls !== 'btn')`,
    answer: 'Buy: rgb(0, 0, 0) · promo: rgb(255, 0, 0) · scoped: true',
  },
  {
    code: `// @file: promo/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'promo',
    filename: 'remoteEntry.js',
    exposes: { './Promo': './src/Promo.js' },
  })],
}

// @file: promo/src/Promo.js
export function mount(el) {
  const root = el.attachShadow({ mode: 'open' })
  root.innerHTML = \`<style>
    button { color: red; }</style>
    <button>Get 10% off</button>\`
}

// @file: promo/src/index.js
console.log('promo page')

// @file: host/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
const url = 'http://localhost:3001/remoteEntry.js'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'host',
    remotes: { promo: \`promo@\${url}\` },
  })],
}

// @file: host/src/index.js
import('./bootstrap')

// @file: host/src/bootstrap.js
import { mount } from 'promo/Promo'
document.body.insertAdjacentHTML('afterbegin',
  \`<style>button { color: blue; }</style>
  <button id="buy">Buy</button>\`)
mount(document.getElementById('root'))

// @file: run.js
const page = await open('/')
const color = (el) => page.eval(
  \`getComputedStyle(\${el}).color\`)
const buy = "document.getElementById('buy')"
const promo = \`document.getElementById('root')
  .shadowRoot.querySelector('button')\`
console.log('Buy:', await color(buy))
console.log('promo:', await color(promo))`,
    answer: 'Buy: rgb(0, 0, 255) · promo: rgb(255, 0, 0)',
  },
  {
    code: `// PR: "Scope promo's button rule to its card."
// @file: promo/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
export default {
  experiments: { css: true },
  plugins: [new ModuleFederationPlugin({
    name: 'promo',
    filename: 'remoteEntry.js',
    exposes: { './Promo': './src/Promo.js' },
  })],
}

// @file: promo/src/promo.css
.card button { color: red; }

// @file: promo/src/Promo.js
import './promo.css'
export function mount(el) {
  el.className = 'card'
  el.innerHTML = '<button>Get 10% off</button>'
}

// @file: promo/src/index.js
console.log('promo page')

// @file: host/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
const url = 'http://localhost:3001/remoteEntry.js'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'host',
    remotes: { promo: \`promo@\${url}\` },
  })],
}

// @file: host/src/index.js
import('./bootstrap')

// @file: host/src/bootstrap.js
import { mount } from 'promo/Promo'
document.body.insertAdjacentHTML('afterbegin',
  '<div class="card"><button>Buy</button></div>')
mount(document.getElementById('root'))

// @file: run.js
const page = await open('/')
const color = (sel) => page.eval(\`getComputedStyle(
  document.querySelector('\${sel}')).color\`)
console.log('Buy:', await color('.card button'))`,
    answer: 'Buy: rgb(255, 0, 0)',
  },
]
