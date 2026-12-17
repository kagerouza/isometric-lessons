import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Built with real webpack 5 and @module-federation/enhanced 2.9, served on localhost:3000 (host) and :3001 (header),
 * opened in headless Edge (`node scripts/check-mfe-lesson.mjs src/lessons/mfe/what-is-a-microfrontend`). Output copied
 * verbatim; identical over three runs. The browser fetched, in order: host / · main.js · 101.js, then header
 * remoteEntry.js · __federation_expose_Header.js. The listing is two apps and the driver (run.js).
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
export function mount(el) {
  el.innerHTML = '<h1>Shop · header v1</h1>'
  console.log('header team code runs')
}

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
console.log('host team code runs')
mount(document.getElementById('root'))

// @file: run.js
const has = (app, s) => files(app).some((f) =>
  f.includes(s))
console.log('in host build:', has('host', 'Header'))
const page = await open('/')
console.log('page shows:', await page.text('h1'))
const from = requests().map((r) => r.split(' ')[0])
const apps = [...new Set(from)].join(' + ')
console.log('files from:', apps)`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: in play now · held: a file or setting at rest · ok: loaded, ran, shown · cost: crossing
 * between the two apps · idle: built but not used here.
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
  'in host build: false',
  'browser · host team code runs',
  'browser · header team code runs',
  'page shows: Shop · header v1',
  'files from: host + header',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
type S = Plate['state']
const host = (config: S = 'held', boot: S = 'held', main: S = 'held') => [
  p('h-config', 'remotes: header', config),
  p('h-boot', 'bootstrap.js', boot),
  p('h-main', 'main.js', main),
]
const remote = (config: S = 'held', header: S = 'held', entry: S = 'held', index: S = 'idle') => [
  p('r-config', 'exposes Header', config),
  p('r-header', 'Header.js', header),
  p('r-entry', 'remoteEntry.js', entry),
  p('r-index', 'index.js', index),
]

export const steps: Step[] = [
  {
    title: 'Two apps, two teams',
    caption:
      'header/ and host/ are separate apps with their own webpack config, build and server. The header team can ship without the host team, and the other way round.',
    line: at('// @file: header/webpack.config.js'),
    host: host(),
    page: [],
    remote: remote('held', 'held', 'held', 'held'),
    out: [],
  },
  {
    title: 'The header team exposes a module',
    caption:
      'exposes says which of its files other apps may load: here only Header.js, under the name ./Header. filename names the file that lists them, remoteEntry.js.',
    line: at("exposes: { './Header'"),
    host: host(),
    page: [],
    remote: remote('focus', 'held', 'focus'),
    out: [],
  },
  {
    title: 'The contract is a function',
    caption:
      'Header.js exports mount(el): give it an element and it draws the header. The host needs nothing else, so the header team could even switch frameworks.',
    line: at('export function mount(el)'),
    host: host(),
    page: [],
    remote: remote('held', 'focus'),
    out: [],
  },
  {
    title: 'The host names the remote by URL',
    caption:
      'remotes maps the name header to the address of its remoteEntry.js. Nothing of the header team’s code is copied into the host: only this address.',
    line: at('remotes: { header:'),
    host: host('focus'),
    page: [],
    remote: remote('held', 'held', 'cost'),
    out: [],
  },
  {
    title: 'The entry only starts a bootstrap',
    caption:
      'The host’s index.js only imports bootstrap.js, and the app lives there. That async step lets federation fetch the remote before code that needs it runs; the webpack lesson shows what breaks without it.',
    line: at("import('./bootstrap')"),
    host: host('held', 'held', 'focus'),
    page: [],
    remote: remote(),
    out: [],
  },
  {
    title: 'An import from another build',
    caption:
      'header/Header reads like a package import, but webpack leaves it unresolved and loads it at runtime. The host build has no Header file in it at all.',
    line: at("import { mount } from 'header/Header'"),
    host: host('held', 'focus'),
    page: [],
    remote: remote('held', 'held', 'cost'),
    out: upTo(1),
  },
  {
    title: 'The browser fetches from both servers',
    caption:
      'The page loads the host’s main.js from :3000, then remoteEntry.js and the Header chunk from :3001. The header team’s own index.js never loads: the page only asked for ./Header.',
    line: at("await open('/')"),
    host: host('held', 'held', 'ok'),
    page: [p('p-main', 'main.js :3000', 'ok'), p('p-entry', 'entry :3001', 'cost'), p('p-chunk', 'Header :3001', 'cost')],
    remote: remote('held', 'ok', 'ok'),
    out: upTo(1),
  },
  {
    title: 'Both teams’ code runs in one page',
    caption:
      'bootstrap.js runs once the import resolves and calls mount, which draws the h1. Two builds, two servers, one page in one tab, sharing one document.',
    line: at("mount(document.getElementById('root'))"),
    host: host('held', 'focus', 'ok'),
    page: [p('p-main', 'main.js :3000', 'ok'), p('p-entry', 'entry :3001', 'ok'), p('p-chunk', 'Header :3001', 'ok'), p('p-h1', '<h1> header v1', 'focus')],
    remote: remote('held', 'focus', 'ok'),
    out: upTo(3),
  },
  {
    title: 'Joined in the browser, not in a build',
    caption:
      'The page shows the header team’s h1, and its files came from two origins. That is a micro-frontend: one page, joined at runtime from builds that ship on their own.',
    line: at("console.log('files from:', apps)"),
    host: host('held', 'held', 'ok'),
    page: [p('p-main', 'main.js :3000', 'ok'), p('p-entry', 'entry :3001', 'ok'), p('p-chunk', 'Header :3001', 'ok'), p('p-h1', '<h1> header v1', 'ok')],
    remote: remote('held', 'ok', 'ok'),
    out: OUT,
  },
]
