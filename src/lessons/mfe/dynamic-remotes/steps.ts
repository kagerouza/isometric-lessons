import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Built with real webpack 5 and @module-federation/enhanced 2.9: host on :3000, the cart's prod build on :3001 and its
 * beta build on :3002 (same config, re-exported), opened in headless Edge
 * (`node scripts/check-mfe-lesson.mjs src/lessons/mfe/dynamic-remotes`). Output copied verbatim; identical over three
 * runs. The driver's write('host/dist/remotes.json', …) stands for a deploy step writing the environment's manifest
 * next to the host's built files; the host is not rebuilt. registerRemotes and loadRemote come from
 * @module-federation/enhanced/runtime (runtime-core 2.9): a second registerRemotes for the same name without
 * { force: true } is ignored silently (quiz 1).
 */
export const code = `// @file: cart/webpack.config.js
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
const deploy = (port) => write(
  'host/dist/remotes.json',
  \`[{ "name": "cart", "entry":
  "http://localhost:\${port}/remoteEntry.js" }]\`)
deploy(3002)
const page = await open('/')
console.log('beta:', await page.text('#root'))
deploy(3001)
await page.reload()
console.log('prod:', await page.text('#root'))
const main = await page.eval(
  "fetch('/main.js').then((r) => r.text())")
console.log('URL in main.js:', /:300\\d/.test(main))`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: in play now · held: a file or setting at rest · ok: loaded, ran, shown · cost: crossing
 * between the apps · idle: built but not used here.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The host team's app (localhost:3000), with the manifest its deploy wrote. */
  host: Plate[]
  /** The page in the browser: what it fetched, in order, and what it shows. */
  page: Plate[]
  /** The cart team's two deploys: prod (localhost:3001) and beta (localhost:3002). */
  remote: Plate[]
}

const OUT = ['beta: beta build', 'prod: prod build', 'URL in main.js: false']
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
type S = Plate['state']
const host = (config: S = 'held', boot: S = 'held', json: S = 'held', main: S = 'held', env = '') => [
  p('h-config', 'no remotes', config),
  p('h-boot', 'bootstrap.js', boot),
  p('h-json', env ? `remotes → ${env}` : 'remotes.json', json),
  p('h-main', 'main.js', main),
]
const remote = (config: S = 'held', prod: S = 'held', beta: S = 'held') => [
  p('r-config', 'one config', config),
  p('r-prod', 'prod :3001', prod),
  p('r-beta', 'beta :3002', beta),
]
const loaded = (port: string, env: string, s: S = 'cost', shown: S = 'focus') => [
  p('p-json', 'remotes.json', 'ok'),
  p(`p-entry-${env}`, `entry :${port}`, s),
  p(`p-cart-${env}`, `Cart :${port}`, s),
  p(`p-shown-${env}`, `${env} build`, shown),
]

export const steps: Step[] = [
  {
    title: 'One config, two deploys',
    caption:
      'cart/ and beta/ share one webpack config, so both are a container called cart exposing ./Cart. Only the code differs: prod on :3001, the next version on :3002.',
    line: at("export { default } from '../cart/webpack.config.js'"),
    host: host(),
    page: [],
    remote: remote('focus'),
    out: [],
  },
  {
    title: 'The host names no remotes',
    caption:
      'The host config has a name and nothing else: no remotes, no URL. The plugin still puts the federation runtime into the build, so the code can load remotes it learns about later.',
    line: at("name: 'host',"),
    host: host('focus'),
    page: [],
    remote: remote(),
    out: [],
  },
  {
    title: 'Read the manifest when the page starts',
    caption:
      'bootstrap.js fetches /remotes.json from its own server: a list of { name, entry }. Which file sits there is decided at deploy time, not when the host was built.',
    line: at("const res = await fetch('/remotes.json')"),
    host: host('held', 'focus', 'focus'),
    page: [],
    remote: remote(),
    out: [],
  },
  {
    title: 'Register what it lists',
    caption:
      'registerRemotes hands the list to the runtime, the same table a static remotes config fills at build time. Nothing is fetched yet: it only records names and addresses.',
    line: at('registerRemotes(await res.json())'),
    host: host('held', 'focus'),
    page: [],
    remote: remote(),
    out: [],
  },
  {
    title: 'Load by name, not by URL',
    caption:
      'loadRemote(\'cart/Cart\') looks the name cart up, fetches that entry, then the Cart chunk, and resolves to the module. The code says which module; the manifest says where.',
    line: at("const { mount } = await loadRemote('cart/Cart')"),
    host: host('held', 'focus'),
    page: [],
    remote: remote('held', 'held', 'held'),
    out: [],
  },
  {
    title: 'Each environment’s deploy writes a manifest',
    caption:
      'The driver plays the deploy pipeline: it writes remotes.json into the host’s dist, pointing cart at one port or the other. The host’s JavaScript is not rebuilt or touched.',
    line: at('const deploy = (port) => write('),
    host: host('held', 'held', 'focus', 'held', 'beta'),
    page: [],
    remote: remote(),
    out: [],
  },
  {
    title: 'The beta page loads the beta cart',
    caption:
      'With the beta manifest in place, the page fetches remotes.json, then remoteEntry.js and the Cart chunk from :3002, and shows the beta build.',
    line: at("console.log('beta:'"),
    host: host('held', 'held', 'ok', 'ok', 'beta'),
    page: loaded('3002', 'beta'),
    remote: remote('held', 'held', 'ok'),
    out: upTo(1),
  },
  {
    title: 'Same build, prod manifest',
    caption:
      'The prod deploy writes another manifest and the page reloads. The same main.js now loads the cart from :3001. Promoting beta to prod is a manifest change, not a rebuild.',
    line: at("console.log('prod:'"),
    host: host('held', 'held', 'ok', 'ok', 'prod'),
    page: loaded('3001', 'prod'),
    remote: remote('held', 'ok', 'held'),
    out: upTo(2),
  },
  {
    title: 'No address in the build',
    caption:
      'The driver fetches the host’s main.js and finds no :300x address in it. One artifact runs in every environment; only remotes.json differs between them.',
    line: at("console.log('URL in main.js:'"),
    host: host('held', 'held', 'ok', 'focus', 'prod'),
    page: loaded('3001', 'prod', 'ok', 'ok'),
    remote: remote('held', 'ok', 'held'),
    out: OUT,
  },
]
