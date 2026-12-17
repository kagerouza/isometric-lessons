import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Built with real webpack 5 and @module-federation/enhanced 2.9, served on localhost:3000 (host) and :3001 (header),
 * opened in headless Edge (`node scripts/check-mfe-lesson.mjs src/lessons/mfe/webpack-federation`). Output copied
 * verbatim; identical over three runs. With the bootstrap, the page made 5 requests: host / · main.js · the bootstrap
 * chunk (a numbered file, so only counted), then header remoteEntry.js · __federation_expose_Header.js. The driver then
 * rewrites the host's index.js to import the remote directly and rebuilds the host alone.
 */
export const code = `// @file: header/webpack.config.js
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
import { mount } from 'header/Header'
mount(document.getElementById('root'))

// @file: run.js
const page = await open('/')
console.log('page:', await page.text() || 'empty')
console.log(requests().length, 'requests')
write('host/src/index.js',
  \`import { mount } from 'header/Header'
mount(document.getElementById('root'))\`)
await build('host')
await page.reload()
console.log('page:', await page.text() || 'empty')
console.log(requests().join('\\n'))`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1
/** The first line containing `text` after the line containing `from`. */
const after = (from: string, text: string) => code.split('\n').findIndex((l, i) => i >= at(from) && l.includes(text)) + 1

/**
 * A plate in the scene. focus: in play now · held: a file or setting at rest · ok: loaded, ran, shown · cost: crossing
 * between the two apps, failed · idle: built but not loaded.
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
  /** The page in the browser: what it fetched, in order, and what it shows. */
  page: Plate[]
  /** The header team's app (localhost:3001). */
  remote: Plate[]
}

const OUT = [
  'page: header v1',
  '5 requests',
  "browser · error · TypeError: Cannot read properties of undefined (reading 'call')",
  'page: empty',
  'host GET / 200',
  'host GET /main.js 200',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
type S = Plate['state']
const host = (config: S = 'held', index: S = 'held', boot: S = 'held', indexLabel = 'index: import()', alert = false) => [
  p('h-config', 'remotes: header', config),
  p('h-index', indexLabel, index, alert),
  p('h-boot', 'bootstrap.js', boot),
]
const remote = (name: S = 'held', exposes: S = 'held', entry: S = 'held', index: S = 'idle') => [
  p('r-name', "name: 'header'", name),
  p('r-exposes', 'exposes Header', exposes),
  p('r-entry', 'remoteEntry.js', entry),
  p('r-index', 'index.js', index),
]
const loaded = (remote: S = 'ok') => [
  p('p-main', 'main.js :3000', 'ok'),
  p('p-boot', 'bootstrap chunk', 'ok'),
  p('p-entry', 'entry :3001', remote),
  p('p-header', 'Header :3001', remote),
]

export const steps: Step[] = [
  {
    title: 'One plugin on both sides',
    caption:
      'Host and remote use the same plugin, from @module-federation/enhanced. What an app shares or loads depends only on the options it passes.',
    line: at('import { ModuleFederationPlugin } from'),
    host: host(),
    page: [],
    remote: remote('focus', 'focus'),
    out: [],
  },
  {
    title: 'name is the container’s global',
    caption:
      'name: \'header\' is what remoteEntry.js will define on window. Hosts must use exactly this name; renaming it is a breaking change.',
    line: at("name: 'header'"),
    host: host(),
    page: [],
    remote: remote('focus'),
    out: [],
  },
  {
    title: 'filename and exposes',
    caption:
      'filename names the entry file; exposes maps public names to files. Each key starts with ./ and is what hosts write after the slash: header/Header.',
    line: at("exposes: { './Header'"),
    host: host(),
    page: [],
    remote: remote('held', 'focus', 'focus'),
    out: [],
  },
  {
    title: 'remotes: key, name, URL',
    caption:
      'The key, header, is the import prefix in the host’s code. The value is the container’s name, an @, and the URL of its remoteEntry.js.',
    line: at('remotes: { header:'),
    host: host('focus'),
    page: [],
    remote: remote('cost', 'held', 'cost'),
    out: [],
  },
  {
    title: 'The entry is one dynamic import',
    caption:
      'import(\'./bootstrap\') puts the app in its own chunk. Before webpack runs a chunk, federation loads what that chunk needs from other apps: here remoteEntry.js and the Header module.',
    line: at("import('./bootstrap')"),
    host: host('held', 'focus'),
    page: [],
    remote: remote(),
    out: [],
  },
  {
    title: 'By then, the remote is there',
    caption:
      'bootstrap.js imports header/Header like a local module and calls mount straight away. It can, because its chunk only runs once the Header module has arrived.',
    line: at("import { mount } from 'header/Header'"),
    host: host('held', 'ok', 'focus'),
    page: loaded('cost'),
    remote: remote('held', 'ok', 'ok'),
    out: [],
  },
  {
    title: 'Five requests, header shown',
    caption:
      'host /, main.js and the bootstrap chunk from :3000, then remoteEntry.js and the Header chunk from :3001. The page shows the header.',
    line: at("console.log(requests().length, 'requests')"),
    host: host('held', 'ok', 'ok'),
    page: loaded(),
    remote: remote('held', 'ok', 'ok'),
    out: upTo(2),
  },
  {
    title: 'Skip the bootstrap',
    caption:
      'A tempting cleanup: move the two lines of bootstrap.js into index.js and delete the indirection. It still builds without a warning. Only the host rebuilds.',
    line: at("write('host/src/index.js',"),
    host: host('held', 'focus', 'idle', 'imports Header'),
    page: [],
    remote: remote(),
    out: upTo(2),
  },
  {
    title: 'The module isn’t there yet',
    caption:
      'Now main.js itself needs header/Header, synchronously, as it starts. Nothing has fetched it, so webpack finds no factory for that module and calling it fails: reading \'call\' of undefined.',
    line: after("await build('host')", "console.log('page:'"),
    host: host('held', 'cost', 'idle', 'imports Header', true),
    page: [p('p-main', 'main.js :3000', 'cost', true)],
    remote: remote('held', 'held', 'idle'),
    out: upTo(4),
  },
  {
    title: 'The remote was never asked',
    caption:
      'Only two requests: the page and main.js. remoteEntry.js was never fetched, because the error came first. The async boundary is what gives federation its moment to load.',
    line: at("console.log(requests().join('\\n'))"),
    host: host('held', 'cost', 'idle', 'imports Header', true),
    page: [p('p-main', 'main.js :3000', 'cost', true), p('p-entry', 'entry: never', 'idle')],
    remote: remote('held', 'held', 'idle'),
    out: OUT,
  },
]
