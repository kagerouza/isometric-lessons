import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Built with real webpack 5 and @module-federation/enhanced 2.9 (no minifying, the checker's default), served on
 * localhost:3000 (host) and :3001 (reviews), opened in headless Edge (`node scripts/check-mfe-lesson.mjs
 * src/lessons/mfe/performance-cost`). Output copied verbatim; identical over three runs. The driver re-fetches every
 * file the page asked for to count its size and whether it holds React's production build. Resource timings read in
 * the page (performance.getEntriesByType('resource')) while drafting: 903.js and remoteEntry.js started within ~2 ms of
 * each other, and the Reviews chunk only after both finished, so the page takes four round trips one after another.
 */
export const code = `// @file: reviews/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'reviews',
    filename: 'remoteEntry.js',
    exposes: { './Reviews': './src/Reviews.jsx' },
  })],
}

// @file: reviews/src/Reviews.jsx
import { createRoot } from 'react-dom/client'
export function mount(el) {
  createRoot(el).render(<p>4.8 stars</p>)
}

// @file: reviews/src/index.js
console.log('reviews page')

// @file: host/webpack.config.js
import { ModuleFederationPlugin } from
  '@module-federation/enhanced/webpack'
const url = 'http://localhost:3001/remoteEntry.js'
export default {
  plugins: [new ModuleFederationPlugin({
    name: 'host',
    remotes: { reviews: \`reviews@\${url}\` },
  })],
}

// @file: host/src/index.js
import('./bootstrap')

// @file: host/src/bootstrap.jsx
import { createRoot } from 'react-dom/client'
import { mount } from 'reviews/Reviews'
const root = document.getElementById('root')
createRoot(root).render(<h1>Shop</h1>)
mount(document.body.appendChild(
  document.createElement('section')))

// @file: run.js
await open('/')
const port = { host: 3000, reviews: 3001 }
let kb = 0, reacts = 0
for (const r of requests()) {
  const [app, , path] = r.split(' ')
  console.log(app, path)
  const url = \`http://localhost:\${port[app]}\${path}\`
  const js = await (await fetch(url)).text()
  kb += js.length / 1024
  if (js.includes('react.production')) reacts++
}
console.log('copies of React:', reacts)
console.log('KB:', Math.round(kb))`

/** The line that contains `text` (1-based), so steps can't drift from the code. */
const at = (text: string) => code.split('\n').findIndex((l) => l.includes(text)) + 1

/**
 * A plate in the scene. focus: in play now · held: a file or setting at rest · ok: loaded, shared once · cost:
 * duplicated, a round trip that waits · idle: built but not used here.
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
  /** The reviews team's app (localhost:3001). */
  remote: Plate[]
}

const OUT = [
  'host /',
  'host /main.js',
  'host /903.js',
  'reviews /remoteEntry.js',
  'reviews /__federation_expose_Reviews.js',
  'copies of React: 2',
  'KB: 1714',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'] = 'held', alert = false): Plate => ({ id, label, state, alert })
type S = Plate['state']
const host = (config: S = 'held', boot: S = 'held', react: S = 'held') => [
  p('h-config', 'no shared', config),
  p('h-boot', 'bootstrap.jsx', boot),
  p('h-react', 'React (host)', react),
]
const remote = (config: S = 'held', reviews: S = 'held', react: S = 'held', entry: S = 'held') => [
  p('r-config', 'no shared', config),
  p('r-reviews', 'Reviews.jsx', reviews),
  p('r-react', 'React (reviews)', react),
  p('r-entry', 'remoteEntry.js', entry),
]
const fetched = (react: S = 'ok', alert = false) => [
  p('p-main', '1 main.js', 'ok'),
  p('p-boot', '2 903.js+React', react, alert),
  p('p-entry', '2 remoteEntry', 'ok'),
  p('p-chunk', '3 Reviews+React', react, alert),
]

export const steps: Step[] = [
  {
    title: 'The remote uses React inside',
    caption:
      'Reviews.jsx renders with React, but its contract is still mount(el): the host doesn’t need to know. webpack bundles react and react-dom into the reviews build.',
    line: at("import { createRoot } from 'react-dom/client'"),
    host: host(),
    page: [],
    remote: remote('held', 'focus', 'focus'),
    out: [],
  },
  {
    title: 'Nothing is shared',
    caption:
      'Neither config has a shared key. Each build is complete on its own, so the host bundles its own React as well. Two builds, two copies, both working.',
    line: at('remotes: { reviews:'),
    host: host('focus', 'held', 'focus'),
    page: [],
    remote: remote('focus', 'held', 'focus'),
    out: [],
  },
  {
    title: 'The host renders with its React',
    caption:
      'The host draws its h1 with its own createRoot, then hands the reviews a section to mount into. The page works: separate roots, so the two Reacts never meet.',
    line: at("createRoot(root).render(<h1>Shop</h1>)"),
    host: host('held', 'focus', 'focus'),
    page: [],
    remote: remote(),
    out: [],
  },
  {
    title: 'The page loads',
    caption:
      'open() loads the page and waits for it to settle. requests() then lists every file the two servers sent, in the order they were asked for.',
    line: at("await open('/')"),
    host: host('held', 'ok', 'ok'),
    page: fetched(),
    remote: remote('held', 'ok', 'ok', 'ok'),
    out: [],
  },
  {
    title: 'A waterfall of round trips',
    caption:
      'The HTML names main.js; main.js asks for 903.js and remoteEntry.js together; only the entry can say where the Reviews chunk is. Four round trips, each waiting for the last.',
    line: at('console.log(app, path)'),
    host: host('held', 'ok', 'ok'),
    page: [p('p-main', '1 main.js', 'cost'), p('p-boot', '2 903.js', 'cost'), p('p-entry', '2 remoteEntry', 'cost'), p('p-chunk', '3 Reviews', 'cost')],
    remote: remote('held', 'ok', 'held', 'ok'),
    out: upTo(5),
  },
  {
    title: 'Measure what arrived',
    caption:
      'The driver fetches each file again from Node and adds up its length, and checks whether it contains React’s production build, react.production.js.',
    line: at('kb += js.length / 1024'),
    host: host(),
    page: fetched('focus'),
    remote: remote(),
    out: upTo(5),
  },
  {
    title: 'Two copies of React',
    caption:
      'The host’s 903.js and the reviews’ chunk each hold a whole React and ReactDOM. Here it only costs bytes; with hooks shared across the two, it breaks them.',
    line: at("console.log('copies of React:', reacts)"),
    host: host('held', 'held', 'cost'),
    page: fetched('cost', true),
    remote: remote('held', 'held', 'cost'),
    out: upTo(6),
  },
  {
    title: '1714 KB for an h1 and a line',
    caption:
      'Unminified, so the number is large, but the shape holds: two chunks of about 650 KB, each a whole React and ReactDOM, and the federation runtime twice, in main.js and remoteEntry.js.',
    line: at("console.log('KB:', Math.round(kb))"),
    host: host('held', 'held', 'cost'),
    page: fetched('cost', true),
    remote: remote('held', 'held', 'cost', 'cost'),
    out: OUT,
  },
  {
    title: 'Share it, by the import’s name',
    caption:
      'Add shared: [\'react\', \'react-dom/client\'] to both configs and the page loads one copy: 1074 KB (quiz 1). The key must match the import exactly; quiz 3 shows why.',
    line: at("name: 'host'"),
    host: [p('h-config', 'shared: react', 'focus'), p('h-boot', 'bootstrap.jsx'), p('h-react', 'React (host)', 'idle')],
    page: [p('p-main', '1 main.js', 'ok'), p('p-boot', '2 bootstrap', 'ok'), p('p-entry', '2 remoteEntry', 'ok'), p('p-chunk', '3 React once', 'ok')],
    remote: [p('r-config', 'shared: react', 'focus'), p('r-reviews', 'Reviews.jsx'), p('r-react', 'React (reviews)', 'ok'), p('r-entry', 'remoteEntry.js', 'ok')],
    out: OUT,
  },
]
