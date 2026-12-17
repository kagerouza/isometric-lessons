/**
 * Quiz code and answers: language-neutral. Each was built and run with scripts/check-mfe-lesson.mjs (real webpack 5 +
 * @module-federation/enhanced 2.9, no minifying, headless Edge), three times with identical output. Answers are the
 * printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// @file: reviews/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'reviews',
    filename: 'remoteEntry.js',
    exposes: { './Reviews': './src/Reviews.jsx' },
    shared: ['react', 'react-dom/client'],
  })],
}

// @file: reviews/src/Reviews.jsx
import { createRoot } from 'react-dom/client'
export function mount(el) {
  createRoot(el).render(<p>4.8 stars</p>)
}

// @file: reviews/src/index.js
console.log('reviews page')

// @file: host/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
const url = 'http://localhost:3001/remoteEntry.js'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'host',
    remotes: { reviews: \`reviews@\${url}\` },
    shared: ['react', 'react-dom/client'],
  })],
}

// @file: host/src/index.js
import('./bootstrap')

// @file: host/src/bootstrap.jsx
import { createRoot } from 'react-dom/client'
import { mount } from 'reviews/Reviews'
const root = document.getElementById('root')
createRoot(root).render(<h1>Shop</h1>)
mount(document.body.appendChild(
  document.createElement('section')))

// @file: run.js
await open('/')
const port = { host: 3000, reviews: 3001 }
let kb = 0, reacts = 0
for (const r of requests()) {
  const [app, , path] = r.split(' ')
  const url = \`http://localhost:\${port[app]}\${path}\`
  const js = await (await fetch(url)).text()
  kb += js.length / 1024
  if (js.includes('react.production')) reacts++
}
console.log('copies of React:', reacts)
console.log('KB:', Math.round(kb))`,
    answer: 'copies of React: 1 · KB: 1074',
  },
  {
    code: `// @file: reviews/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'reviews',
    filename: 'remoteEntry.js',
    exposes: { './Reviews': './src/Reviews.jsx' },
  })],
}

// @file: reviews/src/Reviews.jsx
import { createRoot } from 'react-dom/client'
export function mount(el) {
  createRoot(el).render(<p>4.8 stars</p>)
}

// @file: reviews/src/index.js
console.log('reviews page')

// @file: host/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
const url = 'http://localhost:3001/remoteEntry.js'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'host',
    remotes: { reviews: \`reviews@\${url}\` },
    shared: ['react', 'react-dom/client'],
  })],
}

// @file: host/src/index.js
import('./bootstrap')

// @file: host/src/bootstrap.jsx
import { createRoot } from 'react-dom/client'
import { mount } from 'reviews/Reviews'
const root = document.getElementById('root')
createRoot(root).render(<h1>Shop</h1>)
mount(document.body.appendChild(
  document.createElement('section')))

// @file: run.js
await open('/')
const port = { host: 3000, reviews: 3001 }
let kb = 0, reacts = 0
for (const r of requests()) {
  const [app, , path] = r.split(' ')
  const url = \`http://localhost:\${port[app]}\${path}\`
  const js = await (await fetch(url)).text()
  kb += js.length / 1024
  if (js.includes('react.production')) reacts++
}
console.log('copies of React:', reacts)
console.log('KB:', Math.round(kb))`,
    answer: 'copies of React: 2 · KB: 1717',
  },
  {
    code: `// PR: "Share React and ReactDOM: load them once."
// @file: reviews/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'reviews',
    filename: 'remoteEntry.js',
    exposes: { './Reviews': './src/Reviews.jsx' },
    shared: ['react', 'react-dom'],
  })],
}

// @file: reviews/src/Reviews.jsx
import { createRoot } from 'react-dom/client'
export function mount(el) {
  createRoot(el).render(<p>4.8 stars</p>)
}

// @file: reviews/src/index.js
console.log('reviews page')

// @file: host/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
const url = 'http://localhost:3001/remoteEntry.js'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'host',
    remotes: { reviews: \`reviews@\${url}\` },
    shared: ['react', 'react-dom'],
  })],
}

// @file: host/src/index.js
import('./bootstrap')

// @file: host/src/bootstrap.jsx
import { createRoot } from 'react-dom/client'
import { mount } from 'reviews/Reviews'
const root = document.getElementById('root')
createRoot(root).render(<h1>Shop</h1>)
mount(document.body.appendChild(
  document.createElement('section')))

// @file: run.js
await open('/')
const port = { host: 3000, reviews: 3001 }
let kb = 0, reacts = 0, doms = 0
for (const r of requests()) {
  const [app, , path] = r.split(' ')
  const url = \`http://localhost:\${port[app]}\${path}\`
  const js = await (await fetch(url)).text()
  kb += js.length / 1024
  if (js.includes('react.production')) reacts++
  if (js.includes('react-dom-client')) doms++
}
console.log('copies of React:', reacts)
console.log('copies of ReactDOM:', doms)
console.log('KB:', Math.round(kb))`,
    answer: 'copies of React: 1 · copies of ReactDOM: 2 · KB: 1697',
  },
]
