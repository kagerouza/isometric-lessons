/**
 * Quiz code and answers: language-neutral. Each was built and run with scripts/check-mfe-lesson.mjs (real webpack 5 +
 * @module-federation/enhanced 2.9, headless Edge), three times with identical output. Answers are the printed lines
 * joined with " · ".
 */
export const quizzes = [
  {
    code: `// @file: header/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'header',
    filename: 'remoteEntry.js',
    exposes: {
      './Header': './src/Header.js',
      './Footer': './src/Footer.js',
    },
  })],
}

// @file: header/src/Header.js
export const mount = (el) =>
  (el.textContent = 'header v1')

// @file: header/src/Footer.js
export const mount = (el) =>
  (el.textContent = 'footer v1')

// @file: header/src/index.js
console.log('header on its own page')

// @file: host/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
const url = 'http://localhost:3001/remoteEntry.js'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'host',
    remotes: { header: \`header@\${url}\` },
  })],
}

// @file: host/src/index.js
import('./bootstrap')

// @file: host/src/bootstrap.js
import { mount } from 'header/Header'
import { mount as footer } from 'header/Footer'
mount(document.getElementById('root'))
const p = document.createElement('p')
document.body.append(p)
footer(p)

// @file: run.js
await open('/')
const got = requests().filter((r) =>
  r.startsWith('header'))
console.log(got.length, 'files from header')`,
    answer: '3 files from header',
  },
  {
    code: `// @file: header/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'header',
    filename: 'header-entry.js',
    exposes: {
      './Header': './src/Header.js',
      './Footer': './src/Footer.js',
    },
  })],
}

// @file: header/src/Header.js
export const mount = (el) =>
  (el.textContent = 'header v1')

// @file: header/src/Footer.js
export const mount = (el) =>
  (el.textContent = 'footer v1')

// @file: header/src/index.js
console.log('header on its own page')

// @file: host/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
const url = 'http://localhost:3001/remoteEntry.js'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'host',
    remotes: { header: \`header@\${url}\` },
  })],
}

// @file: host/src/index.js
import('./bootstrap')

// @file: host/src/bootstrap.js
import { mount } from 'header/Header'
mount(document.getElementById('root'))

// @file: run.js
await open('/')
for (const r of requests())
  if (r.startsWith('header')) console.log(r)`,
    answer: 'browser · error · Error: [ Federation Runtime ]: Failed to load script resources. #RUNTIME-008 · header GET /remoteEntry.js 404',
  },
  {
    code: `// PR: "Rename the container to siteHeader."
// @file: header/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'siteHeader',
    filename: 'remoteEntry.js',
    exposes: {
      './Header': './src/Header.js',
      './Footer': './src/Footer.js',
    },
  })],
}

// @file: header/src/Header.js
export const mount = (el) =>
  (el.textContent = 'header v1')

// @file: header/src/Footer.js
export const mount = (el) =>
  (el.textContent = 'footer v1')

// @file: header/src/index.js
console.log('header on its own page')

// @file: host/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
const url = 'http://localhost:3001/remoteEntry.js'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'host',
    remotes: { header: \`header@\${url}\` },
  })],
}

// @file: host/src/index.js
import('./bootstrap')

// @file: host/src/bootstrap.js
import { mount } from 'header/Header'
mount(document.getElementById('root'))

// @file: run.js
await open('/')
for (const r of requests())
  if (r.startsWith('header')) console.log(r)`,
    answer: 'browser · error · Error: [ Federation Runtime ]: Failed to get remoteEntry exports. #RUNTIME-001 · header GET /remoteEntry.js 200',
  },
]
