import type { BaseStep } from '../../../components/LessonPlayer'

/**
 * CommonJS from the inside. The listing shows four files; each `// name.js` section was saved as
 * its own file in one folder and run with `node commonjs.js` (Node 26.15). Output copied verbatim.
 */
export const code = `// commonjs.js
console.log('wrapper args:', arguments.length);
const a = require('./a');
console.log('main: a is', a);
const a2 = require('./a');
console.log('same object:', a2 === a);
console.log(require('./c'));

// a.js
console.log('a: start');
exports.loaded = false;
const b = require('./b');
console.log('a: b.ready is', b.ready);
exports.loaded = true;

// b.js
const a = require('./a');
console.log('b: a.loaded is', a.loaded);
module.exports = { ready: true };

// c.js
exports.kept = 1;
exports = { lost: 2 };`

export type ModId = 'main' | 'a' | 'b' | 'c'

/** loading: in the cache, body still running (exports may be partial) · loaded: finished · hit: being handed out now */
export type EntryState = 'loading' | 'loaded' | 'hit'

export interface Entry {
  id: ModId
  file: string
  /** What module.exports holds, printed on its plate. */
  exports: string
  /** Changes when module.exports is replaced by a new object, so the plate drops in fresh. */
  obj: string
  state: EntryState
}

export interface Frame {
  id: string
  label: string
}

export interface Step extends BaseStep {
  /** Module wrapper functions on the call stack (bottom first). */
  stack: Frame[]
  /** require.cache, in insertion order. */
  cache: Entry[]
  /** The wrapper's five parameters are in focus. */
  wrapper?: boolean
  /** The local `exports` variable was pointed at another object. */
  exportsRebound?: string
  arrow?: { from: 'stack' | ModId; to: 'stack' | ModId }
}

const fMain: Frame = { id: 'main', label: 'commonjs.js' }
const fA: Frame = { id: 'a', label: 'a.js' }
const fB: Frame = { id: 'b', label: 'b.js' }
const fC: Frame = { id: 'c', label: 'c.js' }

const e = (id: ModId, exports: string, state: EntryState, obj: string = id): Entry => ({
  id,
  file: id === 'main' ? 'commonjs.js' : `${id}.js`,
  exports,
  obj,
  state,
})

const O1 = 'wrapper args: 5'
const O2 = 'a: start'
const O3 = 'b: a.loaded is false'
const O4 = 'a: b.ready is true'
const O5 = 'main: a is { loaded: true }'
const O6 = 'same object: true'
const O7 = '{ kept: 1 }'

const mainL = e('main', '{}', 'loading')
const aDone = e('a', '{ loaded: true }', 'loaded')
const bDone = e('b', '{ ready: true }', 'loaded', 'b2')

export const steps: Step[] = [
  {
    title: 'Node wraps the file',
    caption:
      'Before running commonjs.js, Node creates a Module, stores it in require.cache, and wraps the source in function (exports, require, module, __filename, __dirname). Your top-level code is that function body.',
    stack: [fMain],
    cache: [mainL],
    wrapper: true,
    out: [],
  },
  {
    title: 'Proof: arguments exists',
    caption: 'Top-level code can read arguments because it is inside a function. The wrapper was called with five.',
    line: 2,
    stack: [fMain],
    cache: [mainL],
    wrapper: true,
    out: [O1],
  },
  {
    title: "require('./a') misses the cache",
    caption:
      "require resolves './a' to an absolute path. It isn't cached, so Node creates a.js's Module and puts it in require.cache with an empty exports, before running a single line of a.js.",
    line: 3,
    stack: [fMain],
    cache: [mainL, e('a', '{}', 'loading')],
    out: [O1],
    arrow: { from: 'stack', to: 'a' },
  },
  {
    title: 'a.js runs in its own wrapper',
    caption: 'a.js gets its own wrapper call, with its own exports, module and require. It runs on top of commonjs.js.',
    line: 10,
    stack: [fMain, fA],
    cache: [mainL, e('a', '{}', 'loading')],
    wrapper: true,
    out: [O1, O2],
  },
  {
    title: 'exports.loaded = false',
    caption: 'exports and module.exports start as the same object. Adding a property fills in the object already sitting in the cache.',
    line: 11,
    stack: [fMain, fA],
    cache: [mainL, e('a', '{ loaded: false }', 'loading')],
    out: [O1, O2],
  },
  {
    title: 'a requires b',
    caption: 'Another miss: b.js gets a cache entry with an empty exports, and its body starts running on top of a.js. a.js is paused halfway.',
    line: 12,
    stack: [fMain, fA, fB],
    cache: [mainL, e('a', '{ loaded: false }', 'loading'), e('b', '{}', 'loading', 'b1')],
    wrapper: true,
    out: [O1, O2],
    arrow: { from: 'stack', to: 'b' },
  },
  {
    title: 'b requires a: a cycle',
    caption:
      "a.js is already in require.cache, so require returns its exports as they are right now, half-built. No error, and a.js's body doesn't run again.",
    line: 17,
    stack: [fMain, fA, fB],
    cache: [mainL, e('a', '{ loaded: false }', 'hit'), e('b', '{}', 'loading', 'b1')],
    out: [O1, O2],
    arrow: { from: 'a', to: 'stack' },
  },
  {
    title: 'b sees the partial object',
    caption: 'b reads a.loaded and gets false: only the lines of a.js above its require have run.',
    line: 18,
    stack: [fMain, fA, fB],
    cache: [mainL, e('a', '{ loaded: false }', 'loading'), e('b', '{}', 'loading', 'b1')],
    out: [O1, O2, O3],
  },
  {
    title: 'module.exports is replaced',
    caption:
      "b assigns a new object to module.exports. require returns module.exports when the body ends, so the new object is b's export. b.js is done.",
    line: 19,
    stack: [fMain, fA, fB],
    cache: [mainL, e('a', '{ loaded: false }', 'loading'), bDone],
    out: [O1, O2, O3],
  },
  {
    title: 'Back in a.js',
    caption: "b's wrapper returns and require hands a the finished object. a.js resumes where it paused and sees ready: true.",
    line: 13,
    stack: [fMain, fA],
    cache: [mainL, e('a', '{ loaded: false }', 'loading'), bDone],
    out: [O1, O2, O3, O4],
    arrow: { from: 'b', to: 'stack' },
  },
  {
    title: 'a.js finishes',
    caption:
      "exports.loaded = true changes the same object b is holding, so b's a now reads true too. A value copied out earlier, like const { loaded } = a, would stay false.",
    line: 14,
    stack: [fMain, fA],
    cache: [mainL, aDone, bDone],
    out: [O1, O2, O3, O4],
  },
  {
    title: 'main gets a',
    caption: 'The first require finally returns. commonjs.js has the fully built object.',
    line: 4,
    stack: [fMain],
    cache: [mainL, aDone, bDone],
    out: [O1, O2, O3, O4, O5],
    arrow: { from: 'a', to: 'stack' },
  },
  {
    title: 'A second require is a lookup',
    caption: "require('./a') again: a cache hit. a.js's body doesn't run, so no second 'a: start'. You get the very same object.",
    line: 5,
    stack: [fMain],
    cache: [mainL, e('a', '{ loaded: true }', 'hit'), bDone],
    out: [O1, O2, O3, O4, O5],
    arrow: { from: 'a', to: 'stack' },
  },
  {
    title: 'Same object',
    caption: 'Every module that requires a.js shares one exports object. Mutate it in one place and every holder sees the change.',
    line: 6,
    stack: [fMain],
    cache: [mainL, aDone, bDone],
    out: [O1, O2, O3, O4, O5, O6],
  },
  {
    title: 'c.js adds to exports',
    caption: "require('./c') runs c.js. exports.kept = 1 adds a property to the object module.exports also points at.",
    line: 22,
    stack: [fMain, fC],
    cache: [mainL, aDone, bDone, e('c', '{ kept: 1 }', 'loading')],
    wrapper: true,
    out: [O1, O2, O3, O4, O5, O6],
    arrow: { from: 'stack', to: 'c' },
  },
  {
    title: 'exports = { … } is lost',
    caption:
      'exports is only a parameter of the wrapper. Assigning to it points the local variable elsewhere; module.exports, the thing require returns, is untouched.',
    line: 23,
    stack: [fMain, fC],
    cache: [mainL, aDone, bDone, e('c', '{ kept: 1 }', 'loading')],
    wrapper: true,
    exportsRebound: 'exports→{lost}',
    out: [O1, O2, O3, O4, O5, O6],
  },
  {
    title: 'require returns module.exports',
    caption: 'c.js prints as { kept: 1 }. The script ends and commonjs.js is marked loaded, like every module in the cache.',
    line: 7,
    stack: [fMain],
    cache: [e('main', '{}', 'loaded'), aDone, bDone, e('c', '{ kept: 1 }', 'loaded')],
    out: [O1, O2, O3, O4, O5, O6, O7],
    arrow: { from: 'c', to: 'stack' },
  },
]
