import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with Node 26.15 (`node scripts/check-pg-lesson.mjs src/lessons/sec/prototype-pollution`). Output copied verbatim;
 * identical over repeated runs. The sample deletes Object.prototype.isAdmin after part 1 so part 2 starts clean.
 */
export const code = `// PATCH /settings: merge the body into saved
// settings, nested objects included.
function merge(target, src) {
  for (const key in src) {
    const v = src[key]
    if (v && typeof v === 'object') {
      if (!target[key]) target[key] = {}
      merge(target[key], v)
    } else target[key] = v
  }
  return target
}

const body = JSON.parse(
  '{"theme":"dark","__proto__":{"isAdmin":true}}')
const user = { name: 'ana' }

console.log('saved:', merge({}, body))
console.log('ana isAdmin:', user.isAdmin)
console.log('any {} isAdmin:', ({}).isAdmin)
delete Object.prototype.isAdmin // undo for part 2

// Fix: skip keys that lead to a prototype.
const BAD = new Set(['__proto__', 'constructor',
  'prototype'])
function mergeSafe(target, src) {
  for (const key of Object.keys(src)) {
    if (BAD.has(key)) continue
    const v = src[key]
    if (v && typeof v === 'object') {
      if (!Object.hasOwn(target, key))
        target[key] = {}
      mergeSafe(target[key], v)
    } else target[key] = v
  }
  return target
}

console.log('saved:', mergeSafe({}, body))
console.log('ana isAdmin:', user.isAdmin)`

/**
 * One key of the body as the merge walks it. data: copied as a value · inject: a key that reached a prototype ·
 * dead: skipped.
 */
export interface Token {
  kind: 'data' | 'inject' | 'dead'
  label: string
}

/** An object in the process: untouched, holding what was meant, or reading the polluted property. */
export interface Obj {
  id: 'proto' | 'settings' | 'ana' | 'any'
  label: string
  state: 'rest' | 'ok' | 'leak'
}

export interface Step extends BaseStep {
  mode: 'merge' | 'mergeSafe'
  /** The body has arrived. */
  body: boolean
  keys: Token[]
  /** isAdmin: true now sits on Object.prototype. */
  polluted: boolean
  objs: Obj[]
}

type S = Obj['state']
const objs = (proto: S = 'rest', settings: S = 'rest', ana: S = 'rest', any: S = 'rest'): Obj[] => [
  { id: 'proto', label: 'Object.prototype', state: proto },
  { id: 'settings', label: settings === 'rest' ? 'settings {}' : 'settings.theme', state: settings },
  { id: 'ana', label: 'ana', state: ana },
  { id: 'any', label: 'any {}', state: any },
]
const parsed: Token[] = [
  { kind: 'data', label: 'theme: dark' },
  { kind: 'data', label: '__proto__: {…}' },
]
const walked: Token[] = [
  { kind: 'data', label: 'theme: dark' },
  { kind: 'inject', label: '__proto__' },
  { kind: 'inject', label: 'isAdmin: true' },
]
const skipped: Token[] = [
  { kind: 'data', label: 'theme: dark' },
  { kind: 'dead', label: '__proto__ skip' },
]
const O1 = ["saved: { theme: 'dark' }", 'ana isAdmin: true', 'any {} isAdmin: true']
const O2 = ["saved: { theme: 'dark' }", 'ana isAdmin: undefined']

export const steps: Step[] = [
  {
    title: 'A settings endpoint',
    caption:
      'PATCH /settings merges the request body into the saved settings, nested objects included. A recursive merge like this one appears in countless codebases.',
    line: 3,
    mode: 'merge',
    body: false,
    keys: [],
    polluted: false,
    objs: objs(),
    out: [],
  },
  {
    title: 'A key named __proto__',
    caption:
      'JSON.parse() turns "__proto__" into an ordinary own key, like theme. On its own that is harmless: the parsed object is just data.',
    line: 15,
    mode: 'merge',
    body: true,
    keys: parsed,
    polluted: false,
    objs: objs(),
    out: [],
  },
  {
    title: 'theme is copied',
    caption: 'The merge walks the keys. theme is a string, so it is written onto the settings object. Fine so far.',
    line: 9,
    mode: 'merge',
    body: true,
    keys: parsed,
    polluted: false,
    objs: objs('rest', 'ok'),
    out: [],
  },
  {
    title: 'target["__proto__"]',
    caption:
      'Next key: __proto__. Reading target["__proto__"] on a normal object does not find an own key; it returns the object\u2019s prototype, Object.prototype. It exists, so the merge recurses into it.',
    line: 7,
    mode: 'merge',
    body: true,
    keys: walked,
    polluted: false,
    objs: objs('leak', 'ok'),
    out: [],
  },
  {
    title: 'isAdmin lands on the prototype',
    caption:
      'Inside, the merge writes isAdmin = true onto Object.prototype, the object almost every other object inherits from. The saved settings still look clean.',
    line: 18,
    mode: 'merge',
    body: true,
    keys: walked,
    polluted: true,
    objs: objs('leak', 'ok'),
    out: [O1[0]],
  },
  {
    title: 'Every object is an admin',
    caption:
      'ana never had isAdmin, so reading it falls through to the prototype: true. So does any new {}. Every if (user.isAdmin) in the process now passes, until it restarts.',
    line: 20,
    mode: 'merge',
    body: true,
    keys: walked,
    polluted: true,
    objs: objs('leak', 'ok', 'leak', 'leak'),
    out: O1,
  },
  {
    title: 'Undo, for the demo',
    caption:
      'The sample deletes the property so part 2 starts clean. A real server has no such line: the pollution lasts as long as the process, across every request and user.',
    line: 21,
    mode: 'merge',
    body: true,
    keys: [],
    polluted: false,
    objs: objs(),
    out: O1,
  },
  {
    title: 'Skip the dangerous keys',
    caption:
      'mergeSafe() walks Object.keys() and skips __proto__, constructor and prototype: the keys that lead from a plain object to a prototype. It also checks own keys with Object.hasOwn().',
    line: 28,
    mode: 'mergeSafe',
    body: true,
    keys: skipped,
    polluted: false,
    objs: objs('rest', 'ok'),
    out: O1,
  },
  {
    title: 'Nothing leaks',
    caption:
      'The same body saves theme and drops the rest. Object.prototype is untouched, so ana.isAdmin is undefined again.',
    line: 40,
    mode: 'mergeSafe',
    body: true,
    keys: skipped,
    polluted: false,
    objs: objs('rest', 'ok', 'ok'),
    out: [...O1, ...O2],
  },
  {
    title: 'Data, not objects with powers',
    caption:
      'Better still: validate the body against a schema that lists the keys you accept, and keep lookups in a Map or Object.create(null), which have no prototype to reach.',
    line: 24,
    mode: 'mergeSafe',
    body: false,
    keys: [],
    polluted: false,
    objs: objs(),
    out: [...O1, ...O2],
  },
]
