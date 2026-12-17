import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Built with real webpack 5 and @module-federation/enhanced 2.9 (no minifying, the checker's default), served on
 * localhost:3000 (host), :3001 (header) and :3002 (mono), opened in headless Edge (`node scripts/check-mfe-lesson.mjs
 * src/lessons/mfe/when-not-to-split`). Output copied verbatim; identical over three runs. mono is the same Header.js
 * imported as a folder into one plain webpack build, the way a monorepo or a workspace package would. The driver
 * re-fetches every file each page asked for and adds up its length. With minifying on (checked while drafting, not
 * shown) the federated page was still 183297 bytes over 5 requests.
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
await visit('mono')
stop('header')
await visit('host') // header is down`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: in play now · held: a file or setting at rest · ok: loaded, ran, the cheap way · cost:
 * crossing between apps, extra bytes, failed · idle: not used here.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The two ways to ship the page: host (:3000, federated) and mono (:3002, one build). */
  host: Plate[]
  /** The page in the browser: requests and bytes for each visit, and what it shows. */
  page: Plate[]
  /** The header team's app (localhost:3001). */
  remote: Plate[]
}

const OUT = [
  'host 5 requests 422845 bytes · Shop',
  'mono 2 requests 325 bytes · Shop',
  'browser · error · Error: [ Federation Runtime ]: Failed to load script resources. #RUNTIME-008',
  'host 3 requests 211739 bytes · (empty)',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
type S = Plate['state']
const apps = (host: S = 'held', boot: S = 'held', mono: S = 'held', inner: S = 'held') => [
  p('h-host', 'host · remotes', host),
  p('h-boot', 'bootstrap.js', boot),
  p('h-mono', 'mono · 1 build', mono),
  p('h-inner', 'Header.js (in)', inner),
]
const remote = (config: S = 'held', header: S = 'held', entry: S = 'held', runtime: S = 'held') => [
  p('r-config', 'exposes Header', config),
  p('r-header', 'Header.js', header),
  p('r-entry', 'remoteEntry.js', entry),
  p('r-runtime', 'runtime inside', runtime),
]
const hostVisit = (s: S = 'cost') => [p('p-host-n', 'host · 5 req', s), p('p-host-b', '422845 bytes', s)]
const monoVisit = (s: S = 'ok') => [p('p-mono-n', 'mono · 2 req', s), p('p-mono-b', '325 bytes', s)]

export const steps: Step[] = [
  {
    title: 'The same header, two ways',
    caption:
      'One Header.js. The header app exposes it as a federated remote; the mono app, a plain build with no plugins, imports the very same file from the folder.',
    line: at("exposes: { './Header': './src/Header.js' }"),
    host: apps(),
    page: [],
    remote: remote('focus', 'focus'),
    out: [],
  },
  {
    title: 'Federated: two builds, two deploys',
    caption:
      'The host names the header by URL and loads it at runtime through a bootstrap import. Two configs, two builds, two servers that must both be up.',
    line: at('remotes: { header:'),
    host: apps('focus', 'focus', 'held', 'idle'),
    page: [],
    remote: remote('held', 'held', 'cost'),
    out: [],
  },
  {
    title: 'One build: import a folder',
    caption:
      'mono imports Header.js by path, as a monorepo or a workspace package would. webpack bundles it into mono’s main.js. No URL, no runtime, no bootstrap.',
    line: at("import { mount } from '../../header/src/Header.js'"),
    host: apps('held', 'idle', 'focus', 'focus'),
    page: [],
    remote: remote(),
    out: [],
  },
  {
    title: 'Count what each page costs',
    caption:
      'visit opens a page, lists the requests the servers saw, fetches each file again to add up its bytes, and prints what the page shows.',
    line: at('const visit = async (app) => {'),
    host: apps(),
    page: [],
    remote: remote(),
    out: [],
  },
  {
    title: 'Federated: 5 requests, 422845 bytes',
    caption:
      'HTML, main.js, the bootstrap chunk, remoteEntry.js and the Header chunk. Most of the bytes are the federation runtime, once in main.js and once in remoteEntry.js.',
    line: at("await visit('host')"),
    host: apps('ok', 'ok', 'held', 'idle'),
    page: hostVisit(),
    remote: remote('held', 'ok', 'cost', 'cost'),
    out: upTo(1),
  },
  {
    title: 'One build: 2 requests, 325 bytes',
    caption:
      'HTML and main.js, from one server, and the same h1. Unminified both ways; minified, the federated page was still about 180 KB.',
    line: at("await visit('mono')"),
    host: apps('held', 'held', 'ok', 'ok'),
    page: [...hostVisit('held'), ...monoVisit('focus')],
    remote: remote(),
    out: upTo(2),
  },
  {
    title: 'The header’s server goes down',
    caption:
      'stop(\'header\') takes the remote offline, as a failed deploy or an outage would. mono never talked to :3001, so it doesn’t notice.',
    line: at("stop('header')"),
    host: apps(),
    page: [...hostVisit('held'), ...monoVisit('ok')],
    remote: [p('r-config', 'exposes Header', 'idle'), p('r-header', 'Header.js', 'idle'), p('r-entry', 'remoteEntry.js', 'cost', true), p('r-runtime', 'runtime inside', 'idle')],
    out: upTo(2),
  },
  {
    title: 'The federated page is blank',
    caption:
      'remoteEntry.js can’t load, so the runtime throws RUNTIME-008 and nothing mounts. A failure a single build can’t have now happens in users’ browsers.',
    line: at("await visit('host') // header is down"),
    host: apps('cost', 'cost', 'held', 'held'),
    page: [p('p-host-n', 'host · 3 req', 'cost'), p('p-host-b', '(empty)', 'cost', true), ...monoVisit('ok')],
    remote: [p('r-config', 'exposes Header', 'idle'), p('r-header', 'Header.js', 'idle'), p('r-entry', 'remoteEntry.js', 'cost', true), p('r-runtime', 'runtime inside', 'idle')],
    out: OUT,
  },
  {
    title: 'What the split buys',
    caption:
      'In return the header team ships without the host: quiz 1. If one team owns both, that buys nothing, and the federated page keeps every cost above.',
    line: at('remotes: { header:'),
    host: apps('cost', 'held', 'ok', 'ok'),
    page: [...hostVisit('cost'), ...monoVisit('ok')],
    remote: remote('held', 'held', 'cost', 'cost'),
    out: OUT,
  },
]
