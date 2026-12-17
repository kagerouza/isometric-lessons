/**
 * Quiz code and answers: language-neutral. Each was built and run with scripts/check-mfe-lesson.mjs (real webpack 5 +
 * @module-federation/enhanced 2.9, React 19, headless Edge), three times with identical output. Answers are the printed
 * lines joined with " · ".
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
    exposes: { './Cart': './src/Cart.jsx' },
    shared: ['react'],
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
    shared: ['react'],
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
console.log('page shows:', await page.text())`,
    answer: 'page shows: cart: 3 items',
  },
  {
    code: `// @file: cart/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'cart',
    filename: 'remoteEntry.js',
    exposes: { './Cart': './src/Cart.jsx' },
    shared: { react: { singleton: true } },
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
const share = await page.eval(\`__FEDERATION__
  .__SHARE__['host:0.0.0'].default.react\`)
const react = Object.values(share)[0]
console.log('react from', react.from)
console.log('used by', react.useIn.join(', '))`,
    answer: 'react from host · used by host, cart',
  },
  {
    code: `// PR: "The cart shares React; the host needn't."
// @file: cart/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'cart',
    filename: 'remoteEntry.js',
    exposes: { './Cart': './src/Cart.jsx' },
    shared: { react: { singleton: true } },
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
await open('/')`,
    answer: "browser · error · Uncaught TypeError: Cannot read properties of null (reading 'useState')",
  },
]
