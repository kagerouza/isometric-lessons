import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with scripts/check-ts.mjs (TypeScript 6.0, strict) as two files: vendor.d.ts and main.ts
// (`// @filename:` sections). tsc numbers lines per file: "main.ts line 2" is the import below.
// Step 1 was checked with main.ts alone, without vendor.d.ts.
export const code = `// vendor.d.ts
declare module 'tiny-slug' {
  export interface Opts {
    lower: boolean;
  }
  export function slug(s: string, o?: Opts): string;
}

// main.ts
import { slug, type Opts } from 'tiny-slug';

interface Box { w: number }
interface Box { h: number }
const box: Box = { w: 1 };

declare module 'tiny-slug' {
  interface Opts { maxLength: number }
}
const opts: Opts = { lower: true };

const a = slug('Hi There', opts);
const b = slug(42);`

/** js: the library's JavaScript · dts: its declaration file · main: our code */
export type FileId = 'js' | 'dts' | 'main'
/** What the checker knows: one symbol per name, each merged from every declaration. */
export type SymId = 'slug' | 'opts' | 'box'

/**
 * hidden: not there · idle: exists but tsc never reads it · type: known to the checker
 * focus: this line · ok: a check passes · error: a check fails
 */
export type State = 'hidden' | 'idle' | 'type' | 'focus' | 'ok' | 'error'

export interface Layer {
  /** Stable id across steps. */
  id: string
  label: string
  state: State
}

export interface Step extends BaseStep {
  files: Record<FileId, State>
  syms: Record<SymId, { state: State; layers: Layer[] }>
  /** Declarations feeding a symbol on this line: file → symbol. */
  links: [FileId, SymId][]
}

const E_MOD = "main.ts line 2 · error TS2307: Cannot find module 'tiny-slug' or its corresponding type declarations."
const SLUG = 'main.ts line 2 · slug: (s: string, o?: Opts | undefined) => string'
const E_BOX = "main.ts line 6 · error TS2741: Property 'h' is missing in type '{ w: number; }' but required in type 'Box'."
const E_OPTS =
  "main.ts line 11 · error TS2741: Property 'maxLength' is missing in type '{ lower: true; }' but required in type 'Opts'."
const A = 'main.ts line 13 · a: string'
const E_B = "main.ts line 14 · error TS2345: Argument of type 'number' is not assignable to parameter of type 'string'."

const none = { state: 'hidden' as State, layers: [] }
const lay = (id: string, state: State): Layer => ({ id, label: id, state })

export const steps: Step[] = [
  {
    title: 'JavaScript has no types',
    caption:
      'tiny-slug ships plain JavaScript. Without a declaration for it, the import fails: tsc has no idea what the module exports.',
    line: 10,
    files: { js: 'idle', dts: 'hidden', main: 'error' },
    syms: { slug: none, opts: none, box: none },
    links: [],
    out: [E_MOD],
  },
  {
    title: 'A declaration file',
    caption:
      'vendor.d.ts describes the module from outside. declare means "this exists at runtime, trust me": no code, only types. tsc reads this file and never looks inside the JavaScript.',
    line: 2,
    files: { js: 'idle', dts: 'focus', main: 'type' },
    syms: { slug: none, opts: none, box: none },
    links: [],
    out: [],
  },
  {
    title: 'Opts: first declaration',
    caption: 'The binder creates a symbol named Opts inside the module. Its first declaration brings one member: lower.',
    line: 3,
    files: { js: 'idle', dts: 'focus', main: 'type' },
    syms: { slug: none, opts: { state: 'focus', layers: [lay('lower', 'focus')] }, box: none },
    links: [['dts', 'opts']],
    out: [],
  },
  {
    title: 'slug: a signature only',
    caption: 'A function in a .d.ts has no body. It is a promise about what the JavaScript does: takes a string, returns a string.',
    line: 6,
    files: { js: 'idle', dts: 'focus', main: 'type' },
    syms: { slug: { state: 'focus', layers: [] }, opts: { state: 'type', layers: [lay('lower', 'type')] }, box: none },
    links: [['dts', 'slug']],
    out: [],
  },
  {
    title: 'The import resolves',
    caption: 'Now the import finds module tiny-slug. Hover slug: its type comes straight from the .d.ts.',
    line: 10,
    files: { js: 'idle', dts: 'type', main: 'focus' },
    syms: { slug: { state: 'ok', layers: [] }, opts: { state: 'ok', layers: [lay('lower', 'type')] }, box: none },
    links: [
      ['dts', 'slug'],
      ['dts', 'opts'],
    ],
    out: [SLUG],
  },
  {
    title: 'Box, first part',
    caption: 'An interface named Box with one property, w.',
    line: 12,
    files: { js: 'idle', dts: 'type', main: 'focus' },
    syms: {
      slug: { state: 'type', layers: [] },
      opts: { state: 'type', layers: [lay('lower', 'type')] },
      box: { state: 'focus', layers: [lay('w', 'focus')] },
    },
    links: [['main', 'box']],
    out: [SLUG],
  },
  {
    title: 'Box again: merged',
    caption:
      'A second interface Box is not a duplicate. Both declarations go into the same symbol, and the checker sees one Box with w and h.',
    line: 13,
    files: { js: 'idle', dts: 'type', main: 'focus' },
    syms: {
      slug: { state: 'type', layers: [] },
      opts: { state: 'type', layers: [lay('lower', 'type')] },
      box: { state: 'focus', layers: [lay('w', 'type'), lay('h', 'focus')] },
    },
    links: [['main', 'box']],
    out: [SLUG],
  },
  {
    title: 'Proof: h is required',
    caption: 'An object with only w is rejected. The error names h, which came from the second declaration.',
    line: 14,
    files: { js: 'idle', dts: 'type', main: 'focus' },
    syms: {
      slug: { state: 'type', layers: [] },
      opts: { state: 'type', layers: [lay('lower', 'type')] },
      box: { state: 'error', layers: [lay('w', 'type'), lay('h', 'error')] },
    },
    links: [],
    out: [SLUG, E_BOX],
  },
  {
    title: 'Module augmentation',
    caption:
      'declare module \'tiny-slug\' inside a module file reopens the library\'s module. The interface Opts here merges with the one from vendor.d.ts.',
    line: 17,
    files: { js: 'idle', dts: 'type', main: 'focus' },
    syms: {
      slug: { state: 'type', layers: [] },
      opts: { state: 'focus', layers: [lay('lower', 'type'), lay('maxLength', 'focus')] },
      box: { state: 'type', layers: [lay('w', 'type'), lay('h', 'type')] },
    },
    links: [
      ['dts', 'opts'],
      ['main', 'opts'],
    ],
    out: [SLUG, E_BOX],
  },
  {
    title: 'Opts now has two members',
    caption: 'Everyone who uses Opts sees the augmented shape. { lower: true } alone is now missing maxLength.',
    line: 19,
    files: { js: 'idle', dts: 'type', main: 'focus' },
    syms: {
      slug: { state: 'type', layers: [] },
      opts: { state: 'error', layers: [lay('lower', 'type'), lay('maxLength', 'error')] },
      box: { state: 'type', layers: [lay('w', 'type'), lay('h', 'type')] },
    },
    links: [],
    out: [SLUG, E_BOX, E_OPTS],
  },
  {
    title: 'Calls use the .d.ts',
    caption: 'slug returns string because the .d.ts says so. tsc can\'t check that the JavaScript really does.',
    line: 21,
    files: { js: 'idle', dts: 'type', main: 'focus' },
    syms: {
      slug: { state: 'ok', layers: [] },
      opts: { state: 'type', layers: [lay('lower', 'type'), lay('maxLength', 'type')] },
      box: { state: 'type', layers: [lay('w', 'type'), lay('h', 'type')] },
    },
    links: [['dts', 'slug']],
    out: [SLUG, E_BOX, E_OPTS, A],
  },
  {
    title: 'And reject bad arguments',
    caption: 'The declared parameter is s: string, so 42 is an error, even though the JavaScript never sees a type.',
    line: 22,
    files: { js: 'idle', dts: 'type', main: 'focus' },
    syms: {
      slug: { state: 'error', layers: [] },
      opts: { state: 'type', layers: [lay('lower', 'type'), lay('maxLength', 'type')] },
      box: { state: 'type', layers: [lay('w', 'type'), lay('h', 'type')] },
    },
    links: [['dts', 'slug']],
    out: [SLUG, E_BOX, E_OPTS, A, E_B],
  },
]
