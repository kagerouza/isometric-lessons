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
export const mount = (el) => el.append('prod build')

// @file: beta/webpack.config.js
export { default } from '../cart/webpack.config.js'

// @file: beta/src/index.js
export const mount = (el) => el.append('beta build')

// @file: host/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'host',
  })],
}

// @file: host/src/index.js
import('./bootstrap')

// @file: host/src/bootstrap.js
import { registerRemotes, loadRemote }
  from '@module-federation/enhanced/runtime'
const at = (port) =>
  \`http://localhost:\${port}/remoteEntry.js\`
registerRemotes([{ name: 'cart', entry: at(3001) }])
registerRemotes([{ name: 'cart', entry: at(3002) }])
const { mount } = await loadRemote('cart/Cart')
mount(document.getElementById('root'))

// @file: run.js
const page = await open('/')
console.log('page shows:', await page.text('#root'))`,
    answer: 'page shows: prod build',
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
export const mount = (el) => el.append('prod build')

// @file: beta/webpack.config.js
export { default } from '../cart/webpack.config.js'

// @file: beta/src/index.js
export const mount = (el) => el.append('beta build')

// @file: host/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'host',
  })],
}

// @file: host/src/index.js
import('./bootstrap')

// @file: host/src/bootstrap.js
import { registerRemotes, loadRemote }
  from '@module-federation/enhanced/runtime'
const res = await fetch('/remotes.json')
registerRemotes(await res.json())
const { mount } = await loadRemote('cart/Cart')
mount(document.getElementById('root'))

// @file: run.js
write('host/dist/remotes.json', JSON.stringify([{
  name: 'basket',
  entry: 'http://localhost:3001/remoteEntry.js' }]))
const page = await open('/')
console.log('root is empty:',
  (await page.text('#root')) === '')`,
    answer: 'browser · error · Error: [ Federation Runtime ]: Failed to locate remote. #RUNTIME-004 · root is empty: true',
  },
  {
    code: `// PR: "Import remotes.json: one request fewer."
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
export const mount = (el) => el.append('prod build')

// @file: beta/webpack.config.js
export { default } from '../cart/webpack.config.js'

// @file: beta/src/index.js
export const mount = (el) => el.append('beta build')

// @file: host/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'host',
  })],
}

// @file: host/src/index.js
import('./bootstrap')

// @file: host/src/remotes.json
[{ "name": "cart", "entry":
  "http://localhost:3002/remoteEntry.js" }]

// @file: host/src/bootstrap.js
import { registerRemotes, loadRemote }
  from '@module-federation/enhanced/runtime'
import remotes from './remotes.json'
registerRemotes(remotes)
const { mount } = await loadRemote('cart/Cart')
mount(document.getElementById('root'))

// @file: run.js
write('host/dist/remotes.json', JSON.stringify([{
  name: 'cart',
  entry: 'http://localhost:3001/remoteEntry.js' }]))
const page = await open('/')
console.log('prod shows:', await page.text('#root'))`,
    answer: 'prod shows: beta build',
  },
]
