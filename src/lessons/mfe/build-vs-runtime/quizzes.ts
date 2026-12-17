/**
 * Quiz code and answers: language-neutral. Each was built and run with scripts/check-mfe-lesson.mjs (real webpack 5 +
 * @module-federation/enhanced 2.9, headless Edge), three times with identical output. Answers are the printed lines
 * joined with " · ".
 */
export const quizzes = [
  {
    code: `// @file: pkg/footer.js
export const footer = 'footer v1'

// @file: header/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'header',
    filename: 'remoteEntry.js',
    exposes: { './Header': './src/Header.js' },
  })],
}

// @file: header/src/Header.js
import { footer } from '../../pkg/footer.js'
export const mount = (el) =>
  (el.textContent = \`header · \${footer}\`)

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
import { footer } from '../../pkg/footer.js'
import { mount } from 'header/Header'
const root = document.getElementById('root')
mount(root)
root.append(\` + \${footer}\`)

// @file: run.js
const page = await open('/')
write('pkg/footer.js',
  "export const footer = 'footer v2'")
await build('header')
await page.reload()
console.log(await page.text())`,
    answer: 'header · footer v2 + footer v1',
  },
  {
    code: `// @file: pkg/footer.js
export const footer = 'footer v1'

// @file: header/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'header',
    filename: 'remoteEntry.js',
    exposes: { './Header': './src/Header.js' },
  })],
}

// @file: header/src/Header.js
export const mount = (el) =>
  (el.textContent = 'header v1')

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
import { footer } from '../../pkg/footer.js'
import { mount } from 'header/Header'
const root = document.getElementById('root')
mount(root)
root.append(\` + \${footer}\`)

// @file: run.js
const page = await open('/')
write('pkg/footer.js',
  "export const footer = 'footer v2'")
write('header/src/Header.js', \`export const mount =
  (el) => (el.textContent = 'header v2')\`)
await build('host')
await page.reload()
console.log(await page.text())`,
    answer: 'header v1 + footer v2',
  },
  {
    code: `// PR: "Import the header from source: no remote."
// @file: pkg/footer.js
export const footer = 'footer v1'

// @file: header/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'header',
    filename: 'remoteEntry.js',
    exposes: { './Header': './src/Header.js' },
  })],
}

// @file: header/src/Header.js
export const mount = (el) =>
  (el.textContent = 'header v1')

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
import { footer } from '../../pkg/footer.js'
import { mount } from '../../header/src/Header.js'
const root = document.getElementById('root')
mount(root)
root.append(\` + \${footer}\`)

// @file: run.js
const page = await open('/')
console.log('day 1:', await page.text())
write('pkg/footer.js',
  "export const footer = 'footer v2'")
write('header/src/Header.js', \`export const mount =
  (el) => (el.textContent = 'header v2')\`)
await build('header')
await page.reload()
console.log('header deploys:', await page.text())
await build('host')
await page.reload()
console.log('host rebuilds:', await page.text())`,
    answer: 'day 1: header v1 + footer v1 · header deploys: header v1 + footer v1 · host rebuilds: header v2 + footer v2',
  },
]
