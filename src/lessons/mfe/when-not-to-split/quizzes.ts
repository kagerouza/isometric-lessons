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
    exposes: { './Header': './src/Header.js' },
  })],
}

// @file: header/src/Header.js
export const mount =
  (el) => { el.innerHTML = '<h1>Shop</h1>' }

// @file: header/src/index.js
console.log('header page')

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

// @file: mono/webpack.config.js
export default {}

// @file: mono/src/index.js
import { mount } from '../../header/src/Header.js'
mount(document.getElementById('root'))

// @file: run.js
write('header/src/Header.js', \`export const mount =
  (el) => { el.innerHTML = '<h1>Shop v2</h1>' }\`)
await build('header')
const host = await open('/')
console.log('host:', await host.text())
const mono = await open('/', 'mono')
console.log('mono:', await mono.text())`,
    answer: 'host: Shop v2 · mono: Shop',
  },
  {
    code: `// @file: header/webpack.config.js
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
export const mount =
  (el) => { el.innerHTML = '<h1>Shop</h1>' }

// @file: header/src/index.js
console.log('header page')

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

// @file: mono/webpack.config.js
export default {}

// @file: mono/src/index.js
import { mount } from '../../header/src/Header.js'
mount(document.getElementById('root'))

// @file: run.js
// the header team renames mount to render
write('header/src/Header.js', \`export const render =
  (el) => { el.innerHTML = '<h1>Shop</h1>' }\`)
await build('header')
await build('mono')
const host = await open('/')
console.log('host:', await host.text() || '(empty)')
const mono = await open('/', 'mono')
console.log('mono:', await mono.text() || '(empty)')`,
    answer:
      "build · mono · error · export 'mount' (imported as 'mount') was not found in '../../header/src/Header.js' (possible exports: render) · build · mono · failed · browser · error · TypeError: (0 , header_Header__WEBPACK_IMPORTED_MODULE_0__.mount) is not a function · host: (empty) · mono: Shop",
  },
  {
    code: `// PR: "Load the header from a remote, so our
//      pages load faster."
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
export const mount =
  (el) => { el.innerHTML = '<h1>Shop</h1>' }

// @file: header/src/index.js
console.log('header page')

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

// @file: mono/webpack.config.js
export default {}

// @file: mono/src/index.js
import { mount } from '../../header/src/Header.js'
mount(document.getElementById('root'))

// @file: run.js
const port = { host: 3000, header: 3001, mono: 3002 }
const size = async (r) => {
  const [app, , path] = r.split(' ')
  const url = \`http://localhost:\${port[app]}\${path}\`
  return (await (await fetch(url)).text()).length
}
const visit = async (app) => {
  const page = await open('/', app)
  const got = requests()
  let bytes = 0
  for (const r of got) bytes += await size(r)
  requests()
  console.log(app, got.length, 'requests', bytes,
    'bytes ·', (await page.text()) || '(empty)')
}
await visit('host')
await visit('mono')`,
    answer: 'host 5 requests 422845 bytes · Shop · mono 2 requests 325 bytes · Shop',
  },
]
