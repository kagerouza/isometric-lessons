/**
 * Quiz code and answers: language-neutral. Each was built and run with scripts/check-mfe-lesson.mjs (real webpack 5 +
 * @module-federation/enhanced 2.9, headless Edge), three times with identical output. Answers are the printed lines
 * joined with " · ".
 */
export const quizzes = [
  {
    code: `// @file: host/node_modules/greet/package.json
{ "name": "greet", "version": "1.4.0" }

// @file: host/node_modules/greet/index.js
export const v = 'greet 1.4.0'

// @file: cart/node_modules/greet/package.json
{ "name": "greet", "version": "2.1.0" }

// @file: cart/node_modules/greet/index.js
export const v = 'greet 2.1.0'

// @file: cart/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'cart',
    filename: 'remoteEntry.js',
    exposes: { './Cart': './src/Cart.js' },
    shared: { greet: {
      requiredVersion: '^2.0.0' } },
  })],
}

// @file: cart/src/Cart.js
import { v } from 'greet'
export const mount = () =>
  console.log('cart uses', v)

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
    shared: { greet: {
      requiredVersion: '^1.0.0' } },
  })],
}

// @file: host/src/index.js
import('./bootstrap')

// @file: host/src/bootstrap.js
import { v } from 'greet'
import { mount } from 'cart/Cart'
console.log('host uses', v)
mount()

// @file: run.js
await open('/')`,
    answer: 'browser · host uses greet 1.4.0 · browser · cart uses greet 2.1.0',
  },
  {
    code: `// @file: host/node_modules/greet/package.json
{ "name": "greet", "version": "1.4.0" }

// @file: host/node_modules/greet/index.js
export const v = 'greet 1.4.0'

// @file: cart/node_modules/greet/package.json
{ "name": "greet", "version": "2.1.0" }

// @file: cart/node_modules/greet/index.js
export const v = 'greet 2.1.0'

// @file: cart/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'cart',
    filename: 'remoteEntry.js',
    exposes: { './Cart': './src/Cart.js' },
    shared: { greet: { singleton: true,
      requiredVersion: '^2.0.0' } },
  })],
}

// @file: cart/src/Cart.js
import { v } from 'greet'
export const mount = () =>
  console.log('cart uses', v)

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
    shared: { greet: { singleton: true,
      requiredVersion: '^1.0.0',
      strictVersion: true } },
  })],
}

// @file: host/src/index.js
import('./bootstrap')

// @file: host/src/bootstrap.js
import { v } from 'greet'
import { mount } from 'cart/Cart'
console.log('host uses', v)
mount()

// @file: run.js
await open('/')`,
    answer:
      'browser · error · Error: [ Federation Runtime ]: Version 2.1.0 from cart of shared singleton module greet does not satisfy the requirement of host which needs ^1.0.0)',
  },
  {
    code: `// PR: "Drop requiredVersion: no more warning."
// @file: host/node_modules/greet/package.json
{ "name": "greet", "version": "1.4.0" }

// @file: host/node_modules/greet/index.js
export const v = 'greet 1.4.0'

// @file: cart/node_modules/greet/package.json
{ "name": "greet", "version": "2.1.0" }

// @file: cart/node_modules/greet/index.js
export const v = 'greet 2.1.0'

// @file: cart/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'cart',
    filename: 'remoteEntry.js',
    exposes: { './Cart': './src/Cart.js' },
    shared: { greet: { singleton: true } },
  })],
}

// @file: cart/src/Cart.js
import { v } from 'greet'
export const mount = () =>
  console.log('cart uses', v)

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
    shared: { greet: { singleton: true } },
  })],
}

// @file: host/src/index.js
import('./bootstrap')

// @file: host/src/bootstrap.js
import { v } from 'greet'
import { mount } from 'cart/Cart'
console.log('host uses', v)
mount()

// @file: run.js
await open('/')`,
    answer:
      'build · host · warn · No required version specified and unable to automatically determine one. Unable to find required version for "greet" in description file/s · build · cart · warn · No required version specified and unable to automatically determine one. Unable to find required version for "greet" in description file/s · browser · host uses greet 2.1.0 · browser · cart uses greet 2.1.0',
  },
]
