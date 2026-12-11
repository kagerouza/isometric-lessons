import type { BaseStep } from '../../components/LessonPlayer'

/** Strict mode ('use strict' on line 1, or any ES module). Verified in Node 20. */
export const code = `'use strict';
function who() { return this?.name; }
function Pet(name) { this.name = name; }
function run(fn) { return fn(); }

const cat = { name: 'cat', who };
const dog = { name: 'dog' };
const owl = { name: 'owl', later() { return () => this?.name; } };

console.log(who());
console.log(cat.who());
console.log(who.call(dog));
console.log(who.bind(dog).call(cat));
console.log(new Pet('fox').name);
console.log(owl.later()());
console.log(run(cat.who));`

export type RuleId = 'default' | 'implicit' | 'explicit' | 'new' | 'arrow'
export type TargetId = 'cat' | 'dog' | 'owl' | 'fox' | 'none'

export interface Step extends BaseStep {
  /** The call expression being resolved, as written at the call site. */
  call?: string
  /** Which rule decides this for that call. */
  rule?: RuleId
  /** What this ends up pointing at. 'none' = undefined. */
  target?: TargetId
  /** Objects that exist so far. */
  objects: TargetId[]
}

const base: TargetId[] = ['cat', 'dog', 'owl', 'none']
const withFox: TargetId[] = ['cat', 'dog', 'owl', 'fox', 'none']

const o1 = ['undefined']
const o2 = [...o1, 'cat']
const o3 = [...o2, 'dog']
const o4 = [...o3, 'dog']
const o5 = [...o4, 'fox']
const o6 = [...o5, 'owl']
const o7 = [...o6, 'undefined']

export const steps: Step[] = [
  {
    title: 'this is decided per call',
    caption:
      'who reads this.name, but which object is this? Not where who is written: the call site decides, every time. ?. lets the undefined case print instead of throwing.',
    line: 2,
    objects: base,
    out: [],
  },
  {
    title: 'Default: a plain call',
    caption: 'who() has nothing before the dot and no call/bind/new. In strict mode and modules, this is undefined. (In sloppy scripts it would be globalThis.)',
    line: 10,
    call: 'who()',
    rule: 'default',
    target: 'none',
    objects: base,
    out: o1,
  },
  {
    title: 'Implicit: the object before the dot',
    caption: 'cat.who() calls the function through cat, so this is cat. The function is the same one as before; only the call site changed.',
    line: 11,
    call: 'cat.who()',
    rule: 'implicit',
    target: 'cat',
    objects: base,
    out: o2,
  },
  {
    title: 'Explicit: call names this',
    caption: 'call and apply run the function once with the first argument as this. dog has no who method, and does not need one.',
    line: 12,
    call: 'who.call(dog)',
    rule: 'explicit',
    target: 'dog',
    objects: base,
    out: o3,
  },
  {
    title: 'bind makes a new function',
    caption: 'who.bind(dog) does not call anything. It returns a new function whose this is fixed to dog for good.',
    line: 13,
    call: 'who.bind(dog)',
    rule: 'explicit',
    target: 'dog',
    objects: base,
    out: o3,
  },
  {
    title: 'A bound this cannot be overridden',
    caption: '.call(cat) on the bound function is ignored for this. The bound function always calls who with dog, so it prints dog again.',
    line: 13,
    call: 'bound.call(cat)',
    rule: 'explicit',
    target: 'dog',
    objects: base,
    out: o4,
  },
  {
    title: 'new: a fresh object',
    caption: 'new creates an empty object, runs Pet with this pointing at it, and returns it. this.name = name writes onto the new object.',
    line: 14,
    call: "new Pet('fox')",
    rule: 'new',
    target: 'fox',
    objects: withFox,
    out: o5,
  },
  {
    title: 'owl.later() is an implicit call',
    caption: 'Inside later, this is owl. later creates an arrow function and returns it.',
    line: 15,
    call: 'owl.later()',
    rule: 'implicit',
    target: 'owl',
    objects: withFox,
    out: o5,
  },
  {
    title: 'Arrows have no this of their own',
    caption: 'The arrow is called plainly, but that does not matter. An arrow uses the this of the scope it was written in: later, where this was owl.',
    line: 8,
    call: '() => this?.name',
    rule: 'arrow',
    target: 'owl',
    objects: withFox,
    out: o6,
  },
  {
    title: 'cat.who is just a value',
    caption: 'Reading cat.who without calling it gives the bare function. Nothing about cat travels with it into run.',
    line: 16,
    call: 'run(cat.who)',
    objects: withFox,
    out: o6,
  },
  {
    title: 'The lost this',
    caption: 'run calls fn() with nothing before the dot: the default rule, so this is undefined. This is the bug behind passing methods as callbacks.',
    line: 4,
    call: 'fn()',
    rule: 'default',
    target: 'none',
    objects: withFox,
    out: o7,
  },
  {
    title: 'Done',
    caption:
      'To find this, look at the call site: new? call, apply or bind? an object before the dot? Otherwise undefined. Arrows skip the question and use the outer this.',
    objects: withFox,
    out: o7,
  },
]
