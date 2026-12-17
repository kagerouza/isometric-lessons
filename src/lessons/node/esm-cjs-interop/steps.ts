import type { BaseStep } from '../../../components/LessonPlayer'

/**
 * ESM and CommonJS together. The listing shows seven files; each column-0 `// path` section was saved
 * as its own file in a fresh temporary folder (no package.json "type" above it) and the first one run
 * with `node esm-cjs-interop.js` (Node 26.15.0). Three runs, same output every time; copied verbatim.
 */
export const code = `// esm-cjs-interop.js
const app = require('./app.mjs');
console.log('require:', app.hello);
try { require('./tla.mjs'); }
catch (e) { console.log('tla:', e.code); }

const a = require('dual');
import('dual').then((b) => {
  console.log('counts:', a.inc(), b.inc());
});

// app.mjs
import old, * as ns from './old.cjs';
console.log(Object.keys(ns), old);
console.log(ns['module.exports'] === old);
console.log(typeof __dirname);
console.log(typeof import.meta.dirname);
export const hello = 'from ESM';

// tla.mjs
console.log('tla.mjs runs');
await null;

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
export type ModId = 'main' | 'old' | 'r' | 'app' | 'tla' | 'i'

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
export const WORLD: Record<ModId, World> = { main: 'cjs', old: 'cjs', r: 'cjs', app: 'esm', tla: 'esm', i: 'esm' }

const O1 = "[ 'default', 'hits', 'module.exports' ] { hits: 1, late: 2 }"
const O2 = 'true'
const O3 = 'undefined'
const O4 = 'string'
const O5 = 'require: from ESM'
const O6 = 'tla: ERR_REQUIRE_ASYNC_MODULE'
const O7 = 'counts: 1 1'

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
    title: 'require() of ESM: allowed',
    caption:
      'require is synchronous, and Node 26 can still hand it an ES module: the ES loader parses app.mjs, loads its imports and runs the whole graph before require returns. Nothing in that graph may wait on top-level await.',
    line: 2,
    mods: [m('main', 'main .js', 'run'), m('app', 'app.mjs', 'loaded')],
    bridge: { label: 'require(.mjs)', tone: 'stack' },
    arrow: { from: 'main', to: 'app' },
    out: [],
  },
  {
    title: 'ESM imports a .cjs file',
    caption:
      'old.cjs runs as CommonJS, in require.cache. To offer named exports, Node scans its source text without running it. It finds exports.hits; it cannot see what Object.assign adds.',
    line: 13,
    mods: [m('main', 'main .js', 'run'), m('old', 'old.cjs', 'run'), m('app', 'app.mjs', 'loaded')],
    bridge: { label: 'import cjs', tone: 'stack' },
    arrow: { from: 'app', to: 'old' },
    out: [],
  },
  {
    title: 'default is module.exports',
    caption:
      "The namespace has default, the whole module.exports object; hits, the one name the scan found; and a third name, 'module.exports'. late is real, but only reachable through the default import.",
    line: 14,
    mods: [m('main', 'main .js', 'run'), m('old', 'old.cjs', 'done'), m('app', 'app.mjs', 'run')],
    bridge: { label: 'import cjs', tone: 'micro' },
    arrow: { from: 'old', to: 'app' },
    out: [O1],
  },
  {
    title: "The 'module.exports' name",
    caption:
      "'module.exports' is not an identifier, so you reach it with a string key: ns['module.exports']. It is the same object as default: true. Every CommonJS file imported here gets it, next to default.",
    line: 15,
    mods: [m('main', 'main .js', 'run'), m('old', 'old.cjs', 'done'), m('app', 'app.mjs', 'run')],
    bridge: null,
    out: [O1, O2],
  },
  {
    title: 'No __dirname in ESM',
    caption:
      'An ES module is not wrapped in a function, so require, module, exports, __filename and __dirname are not there. typeof just says undefined instead of throwing.',
    line: 16,
    mods: [m('main', 'main .js', 'run'), m('old', 'old.cjs', 'done'), m('app', 'app.mjs', 'run')],
    bridge: null,
    out: [O1, O2, O3],
  },
  {
    title: 'import.meta.dirname',
    caption:
      'ESM keeps per-module facts on import.meta: url is a file:// URL, dirname and filename are plain paths. If you need require itself, createRequire(import.meta.url) makes one.',
    line: 17,
    mods: [m('main', 'main .js', 'run'), m('old', 'old.cjs', 'done'), m('app', 'app.mjs', 'run')],
    bridge: null,
    out: [O1, O2, O3, O4],
  },
  {
    title: 'require() returns the namespace',
    caption:
      'app.mjs finished, so require returns its namespace object at once, no promise. app.hello is the exported string. Everything app.mjs printed came first, because it ran inside the require call.',
    line: 3,
    mods: [m('main', 'main .js', 'run'), m('old', 'old.cjs', 'done'), m('app', 'app.mjs', 'done')],
    bridge: { label: 'require(.mjs)', tone: 'micro' },
    arrow: { from: 'app', to: 'main' },
    out: [O1, O2, O3, O4, O5],
  },
  {
    title: 'Top-level await: refused',
    caption:
      "tla.mjs waits on await, and require cannot wait. Node refuses before running a line of it, so 'tla.mjs runs' never prints: ERR_REQUIRE_ASYNC_MODULE. import() would load it fine.",
    line: 4,
    mods: [m('main', 'main .js', 'run'), m('old', 'old.cjs', 'done'), m('app', 'app.mjs', 'done'), m('tla', 'tla.mjs', 'bad')],
    bridge: { label: 'require(.mjs)', tone: 'webapi' },
    arrow: { from: 'main', to: 'bridge' },
    ring: 'bridge',
    out: [O1, O2, O3, O4, O5, O6],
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
    out: [O1, O2, O3, O4, O5, O6],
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
    out: [O1, O2, O3, O4, O5, O6, O7],
  },
]
