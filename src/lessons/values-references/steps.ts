import type { BaseStep } from '../../components/LessonPlayer'

export const code = `let a = 1;
let b = a;
b = 2;
console.log(a, b);

const user = { name: 'Ada' };
const admin = user;
admin.name = 'Grace';
console.log(user.name);
console.log(user === admin);
console.log(user === { name: 'Grace' });

function rename(obj) {
  obj.name = 'Linus';
  obj = { name: 'Ken' };
}
rename(user);
console.log(user.name);`

export type BindId = 'a' | 'b' | 'user' | 'admin' | 'obj'
export type ObjId = 'o1' | 'lit' | 'ken'

export interface Binding {
  id: BindId
  label: string
  /** macro = holds a primitive, neutral = holds a reference, stack = parameter of the running call. */
  tone: 'macro' | 'neutral' | 'stack'
}

export interface HeapObj {
  id: ObjId
  label: string
  /** micro = an object someone keeps, webapi = an object nothing keeps. */
  tone: 'micro' | 'webapi'
}

export interface Ref {
  from: BindId
  to: ObjId
}

export interface Step extends BaseStep {
  bindings: Binding[]
  objects: HeapObj[]
  refs: Ref[]
  /** Blocks that pulse this step. */
  focus?: (BindId | ObjId)[]
}

const a1: Binding = { id: 'a', label: 'a: 1', tone: 'macro' }
const b1: Binding = { id: 'b', label: 'b: 1', tone: 'macro' }
const b2: Binding = { id: 'b', label: 'b: 2', tone: 'macro' }
const user: Binding = { id: 'user', label: 'user: ref', tone: 'neutral' }
const admin: Binding = { id: 'admin', label: 'admin: ref', tone: 'neutral' }
const obj: Binding = { id: 'obj', label: 'obj: ref', tone: 'stack' }

const ada: HeapObj = { id: 'o1', label: "{ name: 'Ada' }", tone: 'micro' }
const grace: HeapObj = { id: 'o1', label: "{ name: 'Grace' }", tone: 'micro' }
const linus: HeapObj = { id: 'o1', label: "{ name: 'Linus' }", tone: 'micro' }
const lit: HeapObj = { id: 'lit', label: "{ name: 'Grace' }", tone: 'webapi' }
const ken: HeapObj = { id: 'ken', label: "{ name: 'Ken' }", tone: 'webapi' }

const prims = [a1, b2]
const both: Ref[] = [
  { from: 'user', to: 'o1' },
  { from: 'admin', to: 'o1' },
]

const out1 = ['1 2']
const out2 = [...out1, 'Grace']
const out3 = [...out2, 'true']
const out4 = [...out3, 'false']

export const steps: Step[] = [
  {
    title: 'a holds the number 1',
    caption: 'A binding holding a primitive holds the value itself. There is nothing on the heap side to point at.',
    line: 1,
    bindings: [a1],
    objects: [],
    refs: [],
    focus: ['a'],
    out: [],
  },
  {
    title: 'let b = a copies the value',
    caption: 'Assignment copies what a holds. Since that is the number 1, b gets its own 1. The two bindings are now unrelated.',
    line: 2,
    bindings: [a1, b1],
    objects: [],
    refs: [],
    focus: ['b'],
    out: [],
  },
  {
    title: 'b = 2 changes only b',
    caption: 'Writing to b replaces the value in b. a never hears about it.',
    line: 3,
    bindings: prims,
    objects: [],
    refs: [],
    focus: ['b'],
    out: [],
  },
  {
    title: 'Logged: 1 2',
    caption: 'Primitives (numbers, strings, booleans, null, undefined, bigint, symbol) always behave like this: copy on assignment, no sharing.',
    line: 4,
    bindings: prims,
    objects: [],
    refs: [],
    out: out1,
  },
  {
    title: 'An object goes on the heap',
    caption: 'The object literal creates an object on the heap. user does not hold the object; it holds a reference to it, drawn as an arrow.',
    line: 6,
    bindings: [...prims, user],
    objects: [ada],
    refs: [{ from: 'user', to: 'o1' }],
    focus: ['o1'],
    out: out1,
  },
  {
    title: 'const admin = user copies the arrow',
    caption: 'Assignment still copies what the binding holds. Here that is a reference, so admin gets a second arrow to the same object. No new object is made.',
    line: 7,
    bindings: [...prims, user, admin],
    objects: [ada],
    refs: both,
    focus: ['admin'],
    out: out1,
  },
  {
    title: 'admin.name = ... mutates the object',
    caption: 'admin is const, but const only stops admin from being pointed elsewhere. Changing a property of the object it points at is allowed.',
    line: 8,
    bindings: [...prims, user, admin],
    objects: [grace],
    refs: both,
    focus: ['o1'],
    out: out1,
  },
  {
    title: 'user sees the change',
    caption: "user follows its arrow to the same object and reads 'Grace'. There was only ever one object.",
    line: 9,
    bindings: [...prims, user, admin],
    objects: [grace],
    refs: both,
    focus: ['user', 'o1'],
    out: out2,
  },
  {
    title: '=== on objects compares identity',
    caption: 'Both arrows end at the same object, so user === admin is true. === never looks inside an object.',
    line: 10,
    bindings: [...prims, user, admin],
    objects: [grace],
    refs: both,
    focus: ['user', 'admin'],
    out: out3,
  },
  {
    title: 'Same contents, different object',
    caption: 'The literal builds a brand new object. It has the same contents, but it is a different object, so === is false.',
    line: 11,
    bindings: [...prims, user, admin],
    objects: [grace, lit],
    refs: both,
    focus: ['lit'],
    out: out4,
  },
  {
    title: 'rename(user) passes the reference',
    caption: 'The parameter obj is a new binding that receives a copy of what user holds: the reference. Now three arrows reach one object.',
    line: 17,
    bindings: [...prims, user, admin, obj],
    objects: [grace],
    refs: [...both, { from: 'obj', to: 'o1' }],
    focus: ['obj'],
    out: out4,
  },
  {
    title: 'obj.name = ... reaches the shared object',
    caption: "Following obj's arrow lands on the caller's object, so this write is visible through user and admin too.",
    line: 14,
    bindings: [...prims, user, admin, obj],
    objects: [linus],
    refs: [...both, { from: 'obj', to: 'o1' }],
    focus: ['o1'],
    out: out4,
  },
  {
    title: 'obj = {...} only moves obj',
    caption: "Reassigning a parameter points that local binding at a new object. user's arrow is untouched; the caller cannot see this.",
    line: 15,
    bindings: [...prims, user, admin, obj],
    objects: [linus, ken],
    refs: [...both, { from: 'obj', to: 'ken' }],
    focus: ['obj', 'ken'],
    out: out4,
  },
  {
    title: 'The call returns',
    caption: "obj disappears with the call. Nothing points at { name: 'Ken' } any more, so the garbage collector can free it.",
    line: 16,
    bindings: [...prims, user, admin],
    objects: [linus],
    refs: both,
    out: out4,
  },
  {
    title: 'Logged: Linus',
    caption: 'The mutation survived the call; the reassignment did not. That is the whole rule for passing objects into functions.',
    line: 18,
    bindings: [...prims, user, admin],
    objects: [linus],
    refs: both,
    focus: ['user', 'o1'],
    out: [...out4, 'Linus'],
  },
  {
    title: 'Done',
    caption: 'Every assignment copies what a binding holds. For primitives that is the value; for objects it is a reference, so the object is shared.',
    bindings: [...prims, user, admin],
    objects: [linus],
    refs: both,
    out: [...out4, 'Linus'],
  },
]
