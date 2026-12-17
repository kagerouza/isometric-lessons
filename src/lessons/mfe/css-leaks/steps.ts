import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Built with real webpack 5 (experiments.css) and @module-federation/enhanced 2.9, served on localhost:3000 (host) and
 * :3001 (promo), opened in headless Edge (`node scripts/check-mfe-lesson.mjs src/lessons/mfe/css-leaks`). Output copied
 * verbatim; identical over three runs. The page fetched main.js, then promo's remoteEntry.js, the Promo chunk and its
 * own stylesheet, __federation_expose_Promo.css. The redeploy is write() + build('promo'); the host never rebuilds.
 */
export const code = `// @file: promo/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
export default {
  experiments: { css: true },
  plugins: [new ModuleFederationPlugin({
    name: 'promo',
    filename: 'remoteEntry.js',
    exposes: { './Promo': './src/Promo.js' },
  })],
}

// @file: promo/src/promo.css
button { color: red; }

// @file: promo/src/Promo.js
import './promo.css'
export function mount(el) {
  el.className = 'promo'
  el.innerHTML = '<button>Get 10% off</button>'
}

// @file: promo/src/index.js
console.log('promo page')

// @file: host/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
const url = 'http://localhost:3001/remoteEntry.js'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'host',
    remotes: { promo: \`promo@\${url}\` },
  })],
}

// @file: host/src/index.js
import('./bootstrap')

// @file: host/src/bootstrap.js
import { mount } from 'promo/Promo'
document.body.insertAdjacentHTML('afterbegin',
  '<button id="buy">Buy</button>')
mount(document.getElementById('root'))

// @file: run.js
const page = await open('/')
const color = (sel) => page.eval(\`getComputedStyle(
  document.querySelector('\${sel}')).color\`)
console.log('Buy:', await color('#buy'))
const css = '.promo button { color: red; }'
write('promo/src/promo.css', css)
await build('promo')
await page.reload()
console.log('Buy:', await color('#buy'))
console.log('promo:', await color('.promo button'))`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: in play now · held: a file or setting at rest · ok: loaded, ran, the fix · cost:
 * crossing between apps, leaking · idle: built but not used here.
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
  /** The promo team's app (localhost:3001). */
  remote: Plate[]
}

const OUT = ['Buy: rgb(255, 0, 0)', 'Buy: rgb(0, 0, 0)', 'promo: rgb(255, 0, 0)']
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
type S = Plate['state']
const host = (config: S = 'held', boot: S = 'held', buy: S = 'held') => [
  p('h-config', 'remotes: promo', config),
  p('h-boot', 'bootstrap.js', boot),
  p('h-buy', '<button> Buy', buy),
]
const remote = (config: S = 'held', css: S = 'held', promo: S = 'held', entry: S = 'held', cssLabel = 'button {…}') => [
  p('r-config', 'css: true', config),
  p('r-css', cssLabel, css),
  p('r-promo', 'Promo.js', promo),
  p('r-entry', 'remoteEntry.js', entry),
]
const loaded = (css: S = 'ok') => [p('p-main', 'main.js :3000', 'ok'), p('p-entry', 'entry :3001', 'ok'), p('p-css', 'Promo.css :3001', css)]

export const steps: Step[] = [
  {
    title: 'A remote that ships CSS',
    caption:
      'experiments.css lets webpack 5 build .css files on its own, no loaders. The promo team styles its widget the usual way: a stylesheet next to the code.',
    line: at('experiments: { css: true }'),
    host: host(),
    page: [],
    remote: remote('focus'),
    out: [],
  },
  {
    title: 'One rule with no scope',
    caption:
      'button { color: red; } is fine inside the promo’s own page, where every button is the promo’s. It says nothing about which document it will end up in.',
    line: at('button { color: red; }'),
    host: host(),
    page: [],
    remote: remote('held', 'focus'),
    out: [],
  },
  {
    title: 'The CSS travels with the module',
    caption:
      'Promo.js imports the stylesheet, so webpack splits it into a CSS chunk that loads with the exposed module. Whoever mounts the promo gets its CSS too.',
    line: at("import './promo.css'"),
    host: host(),
    page: [],
    remote: remote('held', 'cost', 'focus'),
    out: [],
  },
  {
    title: 'The host has a button too',
    caption: 'The host team draws its own Buy button and has no stylesheet that colours it. It expects the browser’s default black text.',
    line: at('<button id="buy">Buy</button>'),
    host: host('held', 'focus', 'focus'),
    page: [],
    remote: remote(),
    out: [],
  },
  {
    title: 'The stylesheet joins the page',
    caption:
      'The page loads main.js, the promo’s remoteEntry.js and Promo chunk, then __federation_expose_Promo.css. A stylesheet in the document applies to the whole document.',
    line: at("const page = await open('/')"),
    host: host('held', 'held', 'held'),
    page: loaded('cost'),
    remote: remote('held', 'cost', 'ok', 'ok'),
    out: [],
  },
  {
    title: 'The host’s button turns red',
    caption:
      'getComputedStyle reads the Buy button as rgb(255, 0, 0). No host code changed: another team’s deploy restyled it, and neither build could have warned.',
    line: at("console.log('Buy:', await color('#buy'))"),
    host: host('held', 'held', 'cost'),
    page: [...loaded('cost'), p('p-buy', 'Buy · red', 'cost', true)],
    remote: remote('held', 'cost', 'ok', 'ok'),
    out: upTo(1),
  },
  {
    title: 'Scope the rule to the promo',
    caption:
      'mount already puts class="promo" on its own element. The fix prefixes the rule with it: .promo button only matches buttons inside the promo.',
    line: at("const css = '.promo button { color: red; }'"),
    host: host(),
    page: [...loaded('cost'), p('p-buy', 'Buy · red', 'cost', true)],
    remote: remote('held', 'focus', 'held', 'held', '.promo button'),
    out: upTo(1),
  },
  {
    title: 'Only the promo redeploys',
    caption:
      'build(\'promo\') rebuilds the promo app in place, and the page reloads. The host is not rebuilt: the fix ships the way the leak did, from the promo team alone.',
    line: at("await build('promo')"),
    host: host(),
    page: loaded('ok'),
    remote: remote('held', 'ok', 'ok', 'focus', '.promo button'),
    out: upTo(1),
  },
  {
    title: 'Each button keeps its colour',
    caption:
      'Buy is rgb(0, 0, 0) again and the promo’s button is still red. A prefix is a convention, though: the quizzes show CSS modules and Shadow DOM, which enforce it.',
    line: at("console.log('promo:', await color('.promo button'))"),
    host: host('held', 'held', 'ok'),
    page: [...loaded('ok'), p('p-buy', 'Buy · black', 'ok')],
    remote: remote('held', 'ok', 'ok', 'ok', '.promo button'),
    out: OUT,
  },
]
