import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Built with real webpack 5 and @module-federation/enhanced 2.9, served on localhost:3000 (host) and :3001 (header),
 * opened in headless Edge (`node scripts/check-mfe-lesson.mjs src/lessons/mfe/build-vs-runtime`). Output copied
 * verbatim; identical over three runs. pkg/ is a plain folder (no config, not an app) that the host imports by
 * relative path, standing in for an npm package. The driver changes both pkg/ and the header's source, rebuilds the
 * header alone, then the host.
 */
export const code = `// @file: pkg/footer.js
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
console.log('host rebuilds:', await page.text())`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: in play now · held: a file or setting at rest · ok: loaded, ran, shown · cost: crossing
 * between the apps, or stale · idle: built but not used here.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The host team's app (localhost:3000), with the package folder it imports. */
  host: Plate[]
  /** The page in the browser: what it fetched, in order, and what it shows. */
  page: Plate[]
  /** The header team's app (localhost:3001). */
  remote: Plate[]
}

const OUT = ['day 1: header v1 + footer v1', 'header deploys: header v2 + footer v1', 'host rebuilds: header v2 + footer v2']
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
type S = Plate['state']
/** pkg: the package's source version · dist: the footer version frozen into the host's built main.js */
const host = (pkg = 'v1', pkgS: S = 'held', boot: S = 'held', dist = 'v1', distS: S = 'held', alert = false) => [
  p('h-pkg', `pkg: footer ${pkg}`, pkgS),
  p('h-boot', 'bootstrap.js', boot),
  p('h-dist', `dist: footer ${dist}`, distS, alert),
]
/** src: Header.js version · dist: what remoteEntry.js and its chunk serve */
const remote = (src = 'v1', srcS: S = 'held', dist = 'v1', distS: S = 'held', config: S = 'held') => [
  p('r-config', 'exposes Header', config),
  p('r-src', `Header.js ${src}`, srcS),
  p('r-dist', `dist: header ${dist}`, distS),
]
const page = (h: string, f: string, shown: S = 'ok', stale = false) => [
  p('p-main', 'main.js :3000', 'ok'),
  p('p-chunk', 'Header :3001', 'cost'),
  p('p-header', `shows header ${h}`, shown),
  p('p-footer', `shows footer ${f}`, stale ? 'cost' : shown, stale),
]

export const steps: Step[] = [
  {
    title: 'A package is a folder of code',
    caption:
      'pkg/ is not an app: no config, no server. It stands in for an npm package another team publishes. Whoever imports it gets a copy of its code at build time.',
    line: at('// @file: pkg/footer.js'),
    host: host('v1', 'focus'),
    page: [],
    remote: remote(),
    out: [],
  },
  {
    title: 'The header is a remote',
    caption:
      'The header team builds its own app and exposes Header.js through remoteEntry.js. Its code stays on its own server, :3001, and is only fetched when a page asks.',
    line: at("exposes: { './Header'"),
    host: host(),
    page: [],
    remote: remote('v1', 'held', 'v1', 'held', 'focus'),
    out: [],
  },
  {
    title: 'Joined at build time',
    caption:
      'A relative import is resolved by webpack while it builds the host. The footer text is copied into the host’s own output, so the host’s dist now holds footer v1.',
    line: at("import { footer } from '../../pkg/footer.js'"),
    host: host('v1', 'held', 'focus', 'v1', 'focus'),
    page: [],
    remote: remote(),
    out: [],
  },
  {
    title: 'Joined at runtime',
    caption:
      'header/Header is left unresolved. The host’s build holds only the address of remoteEntry.js; what Header.js says is decided by whatever :3001 serves when the page loads.',
    line: at("import { mount } from 'header/Header'"),
    host: host('v1', 'held', 'focus'),
    page: [],
    remote: remote('v1', 'held', 'v1', 'cost'),
    out: [],
  },
  {
    title: 'Day 1: both say v1',
    caption:
      'The page loads main.js from the host and the Header chunk from the header’s server. Both parts are at v1, so nothing tells the two ways of joining apart yet.',
    line: at("console.log('day 1:'"),
    host: host('v1', 'held', 'held', 'v1', 'ok'),
    page: page('v1', 'v1'),
    remote: remote('v1', 'held', 'v1', 'ok'),
    out: upTo(1),
  },
  {
    title: 'Both teams change their code',
    caption:
      'write() edits the sources: the package now says footer v2, Header.js says header v2. Nothing is rebuilt yet, so both dist folders still serve v1.',
    line: at("write('pkg/footer.js'"),
    host: host('v2', 'focus', 'held', 'v1'),
    page: page('v1', 'v1', 'held'),
    remote: remote('v2', 'focus', 'v1'),
    out: upTo(1),
  },
  {
    title: 'Only the header redeploys',
    caption:
      'build(\'header\') rebuilds the header app alone, the way its team would ship. Its remoteEntry.js and chunk now serve v2. The host is not touched.',
    line: at("await build('header')"),
    host: host('v2', 'held', 'held', 'v1'),
    page: page('v1', 'v1', 'held'),
    remote: remote('v2', 'held', 'v2', 'focus'),
    out: upTo(1),
  },
  {
    title: 'The remote changed, the package did not',
    caption:
      'After a reload the header says v2: the page fetched the new chunk. The footer still says v1, because the old copy is inside the host’s main.js, and only a host build replaces it.',
    line: at("console.log('header deploys:'"),
    host: host('v2', 'held', 'held', 'v1', 'cost', true),
    page: page('v2', 'v1', 'ok', true),
    remote: remote('v2', 'held', 'v2', 'ok'),
    out: upTo(2),
  },
  {
    title: 'A host build picks up the package',
    caption:
      'Rebuilding the host copies footer v2 into its output, and the page shows both at v2. A package needs every app that uses it to rebuild; a remote needs only its own deploy.',
    line: at("console.log('host rebuilds:'"),
    host: host('v2', 'held', 'held', 'v2', 'ok'),
    page: page('v2', 'v2'),
    remote: remote('v2', 'held', 'v2', 'ok'),
    out: OUT,
  },
]
