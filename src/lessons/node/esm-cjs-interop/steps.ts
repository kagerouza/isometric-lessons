import type { BaseStep } from '../../../components/LessonPlayer'

/**
 * ESM and CommonJS together. The listing shows six files; each column-0 `// path` section was saved
 * as its own file in a fresh temporary folder (no package.json "type" above it) and the first one run
 * with `node esm-cjs-interop.js` (Node 20.11.0). Three runs, same output every time; copied verbatim.
 */
export const code = `// esm-cjs-interop.js
try { require('./app.mjs'); }
catch (e) { console.log('require:', e.code); }

import('./app.mjs').then(async (app) => {
  console.log('import():', app.hello);
  const a = require('dual');
  const b = await import('dual');
  console.log('counts:', a.inc(), b.inc());
});

// app.mjs
import old, * as ns from './old.cjs';
console.log(Object.keys(ns), old);
console.log(typeof __dirname);
console.log(typeof import.meta.dirname);
export const hello = 'from ESM';

// old.cjs
exports.hits = 1;
Object.assign(exports, { late: 2 });

// node_modules/dual/package.json
{ "exports": {
  "import": "./i.mjs", "require": "./r.cjs" } }

// node_modules/dual/r.cjs
let n = 0; exports.inc = () => ++n;

// node_modules/dual/i.mjs
let n = 0; export const inc = () => ++n;`

export type World = 'cjs' | 'esm'
export type ModId = 'main' | 'old' | 'r' | 'app' | 'i'

/** run: executing now · loaded: in the cache / module map · done: finished, handed out · bad: refused or the hazard */
export type ModState = 'run' | 'loaded' | 'done' | 'bad'

export interface Mod {
  id: ModId
  label: string
  state: ModState
}

export interface Step extends BaseStep {
  /** Modules loaded so far, in the loader that owns them. */
  mods: Mod[]
  /** The call crossing between the two loaders this step (null: none). */
  bridge: { label: string; tone: 'stack' | 'micro' | 'webapi' } | null
  arrow?: { from: ModId | 'bridge'; to: ModId | 'bridge' }
  /** Where it failed, or the two copies of the same package. */
  ring?: 'bridge' | 'dual'
}

/** Which loader owns each module: require.cache on the left, the ES module map on the right. */
export const WORLD: Record<ModId, World> = { main: 'cjs', old: 'cjs', r: 'cjs', app: 'esm', i: 'esm' }

const O1 = 'require: ERR_REQUIRE_ESM'
const O2 = "[ 'default', 'hits' ] { hits: 1, late: 2 }"
const O3 = 'undefined'
const O4 = 'string'
const O5 = 'import(): from ESM'
const O6 = 'counts: 1 1'

const m = (id: ModId, label: string, state: ModState): Mod => ({ id, label, state })

export const steps: Step[] = [
  {
    title: 'The entry file is CommonJS',
    caption:
      'A .js file follows the "type" field of the nearest package.json. There is none here, so .js means CommonJS. .cjs is always CommonJS and .mjs always ESM, whatever "type" says.',
    line: 1,
    mods: [m('main', 'main .js', 'run')],
    bridge: null,
    out: [],
  },
  {
    title: 'require() of ESM: refused',
    caption:
      'require is synchronous, and an ES module may wait on top-level await. So Node 20 refuses before running a line of app.mjs: ERR_REQUIRE_ESM. Node 22.12 and later can require an ES module that has no top-level await.',
    line: 2,
    mods: [m('main', 'main .js', 'run')],
    bridge: { label: 'require(.mjs)', tone: 'webapi' },
    arrow: { from: 'main', to: 'bridge' },
    ring: 'bridge',
    out: [O1],
  },
  {
    title: 'import() works from CommonJS',
    caption:
      'Dynamic import() is allowed in any CommonJS file. It returns a promise, so the ES loader can take its time: parse app.mjs, find its imports, load them, then run it.',
    line: 5,
    mods: [m('main', 'main .js', 'done'), m('app', 'app.mjs', 'loaded')],
    bridge: { label: 'import()', tone: 'stack' },
    arrow: { from: 'main', to: 'app' },
    out: [O1],
  },
  {
    title: 'ESM imports a .cjs file',
    caption:
      "old.cjs runs as CommonJS, in require.cache. To offer named exports, Node scans its source text without running it. It finds exports.hits; it cannot see what Object.assign adds.",
    line: 13,
    mods: [m('main', 'main .js', 'done'), m('old', 'old.cjs', 'run'), m('app', 'app.mjs', 'loaded')],
    bridge: { label: 'import cjs', tone: 'stack' },
    arrow: { from: 'app', to: 'old' },
    out: [O1],
  },
  {
    title: 'default is module.exports',
    caption:
      "The namespace has default, which is the whole module.exports object, and hits, the one name the scan found. late is real, but only reachable through the default import.",
    line: 14,
    mods: [m('main', 'main .js', 'done'), m('old', 'old.cjs', 'done'), m('app', 'app.mjs', 'run')],
    bridge: { label: 'import cjs', tone: 'micro' },
    arrow: { from: 'old', to: 'app' },
    out: [O1, O2],
  },
  {
    title: 'No __dirname in ESM',
    caption:
      'An ES module is not wrapped in a function, so require, module, exports, __filename and __dirname are not there. typeof just says undefined instead of throwing.',
    line: 15,
    mods: [m('main', 'main .js', 'done'), m('old', 'old.cjs', 'done'), m('app', 'app.mjs', 'run')],
    bridge: null,
    out: [O1, O2, O3],
  },
  {
    title: 'import.meta.dirname',
    caption:
      'ESM keeps per-module facts on import.meta. import.meta.url always exists; import.meta.dirname and .filename arrived in Node 20.11 and 21.2. Older code uses fileURLToPath(import.meta.url).',
    line: 16,
    mods: [m('main', 'main .js', 'done'), m('old', 'old.cjs', 'done'), m('app', 'app.mjs', 'run')],
    bridge: null,
    out: [O1, O2, O3, O4],
  },
  {
    title: 'The promise resolves',
    caption:
      "app.mjs finished, so import() resolves with its namespace object. Back in the CommonJS callback, app.hello is the exported string.",
    line: 6,
    mods: [m('main', 'main .js', 'run'), m('old', 'old.cjs', 'done'), m('app', 'app.mjs', 'done')],
    bridge: { label: 'import()', tone: 'micro' },
    arrow: { from: 'app', to: 'main' },
    out: [O1, O2, O3, O4, O5],
  },
  {
    title: 'One package, two entry points',
    caption:
      'dual\'s "exports" map has conditions: require gets r.cjs, import gets i.mjs. Each loader keeps its own cache, so the package now exists twice, each copy with its own n.',
    line: 8,
    mods: [
      m('main', 'main .js', 'run'),
      m('old', 'old.cjs', 'done'),
      m('r', 'dual r.cjs n=0', 'loaded'),
      m('app', 'app.mjs', 'done'),
      m('i', 'dual i.mjs n=0', 'loaded'),
    ],
    bridge: { label: 'exports map', tone: 'stack' },
    arrow: { from: 'main', to: 'i' },
    out: [O1, O2, O3, O4, O5],
  },
  {
    title: 'The dual-package hazard',
    caption:
      'Each inc() bumps its own copy: 1 and 1, where one shared counter would give 1 and 2. Any state, cache, singleton or instanceof check splits the same way.',
    line: 9,
    mods: [
      m('main', 'main .js', 'run'),
      m('old', 'old.cjs', 'done'),
      m('r', 'dual r.cjs n=1', 'bad'),
      m('app', 'app.mjs', 'done'),
      m('i', 'dual i.mjs n=1', 'bad'),
    ],
    bridge: null,
    ring: 'dual',
    out: [O1, O2, O3, O4, O5, O6],
  },
]
