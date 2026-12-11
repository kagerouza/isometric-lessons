import type { BaseStep } from '../../components/LessonPlayer'

export const code = `// CommonJS file, no 'use strict': sloppy mode
const user = { name: 'Ada' };
Object.defineProperty(user, 'id', { value: 7 });

console.log(Object.getOwnPropertyDescriptor(user, 'name'));
console.log(Object.getOwnPropertyDescriptor(user, 'id'));

user.id = 8;
console.log(user.id, Object.keys(user));

Object.defineProperty(user, 'upper', {
  get() { return this.name.toUpperCase(); },
  enumerable: true,
});
console.log(user.upper, Object.keys(user));

Object.freeze(user);
user.name = 'Bob';
console.log(user.name, Object.isFrozen(user));

function strictRename() {
  'use strict';
  user.name = 'Bob';
}
try { strictRename(); } catch (e) { console.log(e.message); }`

export type Flag = 'w' | 'e' | 'c'

export interface PropRow {
  id: string
  label: string
  /** Data properties have writable; accessors have a getter instead. */
  kind: 'data' | 'accessor'
  w: boolean
  e: boolean
  c: boolean
}

export interface Step extends BaseStep {
  props: PropRow[]
  extensible: boolean
  /** The operation being tried. New id → drops in fresh. */
  op?: { id: string; label: string; refused?: boolean }
  /** Property row the operation touches. */
  focus?: string
  /** Flag column that decides the outcome (highlighted on every row). */
  flag?: Flag | 'x'
}

const name: PropRow = { id: 'name', label: "name: 'Ada'", kind: 'data', w: true, e: true, c: true }
const id: PropRow = { id: 'id', label: 'id: 7', kind: 'data', w: false, e: false, c: false }
const upper: PropRow = { id: 'upper', label: 'upper', kind: 'accessor', w: false, e: true, c: false }

const frozen: PropRow[] = [
  { ...name, w: false, c: false },
  id,
  upper,
]

const d1 = "{ value: 'Ada', writable: true, enumerable: true, configurable: true }"
const d2 = '{ value: 7, writable: false, enumerable: false, configurable: false }'
const o1 = [d1, d2]
const o2 = [...o1, "7 [ 'name' ]"]
const o3 = [...o2, "ADA [ 'name', 'upper' ]"]
const o4 = [...o3, 'Ada true']
const o5 = [...o4, "Cannot assign to read only property 'name' of object '#<Object>'"]

export const steps: Step[] = [
  {
    title: 'Assignment creates a data property',
    caption:
      'Every property carries a descriptor: its value plus three flags. A property created by a literal or by assignment gets writable, enumerable and configurable all set to true.',
    line: 2,
    props: [name],
    extensible: true,
    op: { id: 'lit', label: "name: 'Ada'" },
    focus: 'name',
    out: [],
  },
  {
    title: 'defineProperty defaults to false',
    caption:
      'Object.defineProperty fills in anything you leave out with false. { value: 7 } makes id read-only, hidden from listings, and impossible to delete or redefine.',
    line: 3,
    props: [name, id],
    extensible: true,
    op: { id: 'def-id', label: 'defineProperty' },
    focus: 'id',
    out: [],
  },
  {
    title: "Reading name's descriptor",
    caption: 'getOwnPropertyDescriptor returns the descriptor as a plain object. For name, every flag is true.',
    line: 5,
    props: [name, id],
    extensible: true,
    op: { id: 'desc-name', label: 'describe name' },
    focus: 'name',
    out: [d1],
  },
  {
    title: "Reading id's descriptor",
    caption: 'Same property shape, opposite flags. Nothing about user.id looks different until you try to change it.',
    line: 6,
    props: [name, id],
    extensible: true,
    op: { id: 'desc-id', label: 'describe id' },
    focus: 'id',
    out: o1,
  },
  {
    title: 'user.id = 8 fails silently',
    caption:
      'writable is false, so the assignment is refused. This file runs in sloppy mode, where a refused write is simply dropped: no error, and id stays 7.',
    line: 8,
    props: [name, id],
    extensible: true,
    op: { id: 'set-id', label: 'user.id = 8', refused: true },
    focus: 'id',
    flag: 'w',
    out: o1,
  },
  {
    title: 'Object.keys skips id',
    caption:
      'enumerable is false, so Object.keys, for…in, JSON.stringify and object spread all skip id. It still exists: user.id reads 7.',
    line: 9,
    props: [name, id],
    extensible: true,
    op: { id: 'keys-1', label: 'Object.keys' },
    flag: 'e',
    out: o2,
  },
  {
    title: 'An accessor property',
    caption:
      'A descriptor with get or set is an accessor: it has no value and no writable. enumerable was passed as true; configurable was left out, so it is false.',
    line: 11,
    props: [name, id, upper],
    extensible: true,
    op: { id: 'def-upper', label: 'defineProperty' },
    focus: 'upper',
    out: o2,
  },
  {
    title: 'Reading upper runs the getter',
    caption:
      "user.upper calls get with this = user and returns its result. Because upper is enumerable, Object.keys now lists it.",
    line: 15,
    props: [name, id, upper],
    extensible: true,
    op: { id: 'get-upper', label: 'user.upper' },
    focus: 'upper',
    out: o3,
  },
  {
    title: 'Object.freeze locks everything',
    caption:
      'freeze = no new properties, every property non-configurable, and every data property non-writable. The getter still runs; only its definition is locked.',
    line: 17,
    props: frozen,
    extensible: false,
    op: { id: 'freeze', label: 'Object.freeze' },
    flag: 'x',
    out: o3,
  },
  {
    title: "user.name = 'Bob' is dropped",
    caption: 'name is no longer writable. Still sloppy mode, so this write is ignored without a sound.',
    line: 18,
    props: frozen,
    extensible: false,
    op: { id: 'set-name', label: "name = 'Bob'", refused: true },
    focus: 'name',
    flag: 'w',
    out: o3,
  },
  {
    title: 'Nothing changed',
    caption: "name is still 'Ada' and Object.isFrozen says true. Silent failures like this are why sloppy-mode bugs are hard to find.",
    line: 19,
    props: frozen,
    extensible: false,
    op: { id: 'read-name', label: 'user.name' },
    focus: 'name',
    out: o4,
  },
  {
    title: 'Strict mode throws',
    caption:
      "The same write inside a 'use strict' function throws a TypeError. ES modules and class bodies are always strict, so there it throws too.",
    line: 23,
    props: frozen,
    extensible: false,
    op: { id: 'strict', label: 'strict write', refused: true },
    focus: 'name',
    flag: 'w',
    out: o4,
  },
  {
    title: 'The error names the rule',
    caption: 'The catch block logs the message: the property is read-only. Same refusal as before, but now you hear about it.',
    line: 25,
    props: frozen,
    extensible: false,
    op: { id: 'strict', label: 'TypeError', refused: true },
    out: o5,
  },
  {
    title: 'Done',
    caption:
      'Assignment gives you true flags, defineProperty gives you false ones. writable guards the value, enumerable guards listings, configurable guards the descriptor itself.',
    props: frozen,
    extensible: false,
    out: o5,
  },
]
