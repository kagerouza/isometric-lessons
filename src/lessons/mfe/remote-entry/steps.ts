import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Built with real webpack 5 and @module-federation/enhanced 2.9, served on localhost:3000 (host) and :3001 (header),
 * opened in headless Edge (`node scripts/check-mfe-lesson.mjs src/lessons/mfe/remote-entry`). Output copied verbatim;
 * identical over three runs. The header exposes two modules; the host imports one. The driver lists the header's
 * built .js files, prints the requests the header's server got, reads the global container through page.eval and
 * asks it for the second module. The host's own requests (/, main.js, a numbered chunk) are left out: chunk numbers
 * change with the code.
 */
export const code = `// @file: header/webpack.config.js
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
mount(document.getElementById('root'))

// @file: run.js
for (const f of files('header'))
  if (f.endsWith('.js')) console.log('built:', f)
const page = await open('/')
for (const r of requests())
  if (r.startsWith('header')) console.log(r)
const keys = await page.eval('Object.keys(header)')
console.log('window.header:', keys.join(', '))
const get = \`header.get('./Footer')
  .then((factory) => Object.keys(factory()))\`
console.log('Footer exports:', await page.eval(get))
console.log(requests().join('\\n'))`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: in play now · held: a file or setting at rest · ok: loaded, ran, shown · cost: crossing
 * between the two apps · idle: built but not loaded.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The host team's app (localhost:3000). */
  host: Plate[]
  /** The page in the browser: what it fetched, in order. */
  page: Plate[]
  /** The header team's built files (localhost:3001). */
  remote: Plate[]
}

const OUT = [
  'built: __federation_expose_Footer.js',
  'built: __federation_expose_Header.js',
  'built: main.js',
  'built: remoteEntry.js',
  'header GET /remoteEntry.js 200',
  'header GET /__federation_expose_Header.js 200',
  'window.header: get, init',
  "Footer exports: [ 'mount' ]",
  'header GET /__federation_expose_Footer.js 200',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
type S = Plate['state']
const host = (config: S = 'held', boot: S = 'held', main: S = 'held') => [
  p('h-config', 'remotes: header', config),
  p('h-boot', 'bootstrap.js', boot),
  p('h-main', 'main.js', main),
]
const remote = (entry: S = 'held', header: S = 'held', footer: S = 'held', main: S = 'idle') => [
  p('r-entry', 'remoteEntry.js', entry),
  p('r-header', 'Header chunk', header),
  p('r-footer', 'Footer chunk', footer),
  p('r-main', 'main.js', main),
]

export const steps: Step[] = [
  {
    title: 'One remote, two modules',
    caption:
      'The header team exposes two modules, ./Header and ./Footer. Each key is a public name other apps import by; each value is the file behind it, which stays private.',
    line: at('exposes: {'),
    host: host(),
    page: [],
    remote: remote('held', 'focus', 'focus', 'held'),
    out: [],
  },
  {
    title: 'filename names the entry',
    caption:
      'filename tells the plugin to write one extra file, remoteEntry.js. It is the only address other apps need: everything else is found through it.',
    line: at("filename: 'remoteEntry.js'"),
    host: host(),
    page: [],
    remote: remote('focus', 'held', 'held', 'held'),
    out: [],
  },
  {
    title: 'What the build writes',
    caption:
      'One chunk per exposed module, the entry, and main.js, the header’s own page. The chunk names are fixed (__federation_expose_ + the name), so they are safe to print.',
    line: at("for (const f of files('header'))"),
    host: host(),
    page: [],
    remote: remote('ok', 'ok', 'ok', 'ok'),
    out: upTo(4),
  },
  {
    title: 'The host knows one URL',
    caption:
      'The host’s config holds the address of remoteEntry.js and nothing else from the header: no file names, no list of modules. Those are read in the browser.',
    line: at('remotes: { header:'),
    host: host('focus'),
    page: [],
    remote: remote('cost', 'held', 'held', 'idle'),
    out: upTo(4),
  },
  {
    title: 'The entry comes first',
    caption:
      'Once the host’s main.js runs, the header’s server gets two requests, in this order: remoteEntry.js, then the Header chunk it points to. Footer and main.js are not fetched.',
    line: at("const page = await open('/')"),
    host: host('held', 'held', 'ok'),
    page: [p('p-main', 'main.js :3000', 'ok'), p('p-entry', 'remoteEntry.js', 'cost'), p('p-header', 'Header chunk', 'cost')],
    remote: remote('ok', 'ok', 'idle', 'idle'),
    out: upTo(6),
  },
  {
    title: 'A global named after the remote',
    caption:
      'remoteEntry.js is a script that sets window.header, the container. It has two methods: init, which the host calls first to hand over its shared libraries, and get, which loads one module.',
    line: at("page.eval('Object.keys(header)')"),
    host: host('held', 'held', 'ok'),
    page: [p('p-main', 'main.js :3000', 'ok'), p('p-entry', 'remoteEntry.js', 'ok'), p('p-header', 'Header chunk', 'ok'), p('p-box', 'window.header', 'focus')],
    remote: remote('focus', 'ok', 'idle', 'idle'),
    out: upTo(7),
  },
  {
    title: 'get returns a factory',
    caption:
      'get(\'./Footer\') is what an import of header/Footer becomes. It resolves to a factory function; calling it gives the module’s exports, here mount.',
    line: at("header.get('./Footer')"),
    host: host('held', 'held', 'ok'),
    page: [p('p-main', 'main.js :3000', 'ok'), p('p-entry', 'remoteEntry.js', 'ok'), p('p-header', 'Header chunk', 'ok'), p('p-box', 'window.header', 'focus')],
    remote: remote('ok', 'ok', 'focus', 'idle'),
    out: upTo(8),
  },
  {
    title: 'Chunks load on demand',
    caption:
      'Only now did the Footer chunk leave the server. The entry lists every exposed module, but a chunk is fetched the first time get asks for it, and the header’s main.js never is.',
    line: at("console.log(requests().join('\\n'))"),
    host: host('held', 'held', 'ok'),
    page: [p('p-entry', 'remoteEntry.js', 'ok'), p('p-header', 'Header chunk', 'ok'), p('p-box', 'window.header', 'ok'), p('p-footer', 'Footer chunk', 'cost')],
    remote: remote('ok', 'ok', 'ok', 'idle'),
    out: OUT,
  },
]
