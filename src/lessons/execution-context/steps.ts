import type { BaseStep } from '../../components/LessonPlayer'

/** Runs the same as a classic script, a strict script or an ES module (verified in Node 20). */
export const code = `console.log(typeof greet);
console.log(count);
try {
  console.log(limit);
} catch (e) {
  console.log(e.message);
}

var count = 1;
const limit = 10;

function greet(name) {
  console.log(tag);
  var tag = '!';
  return 'hi ' + name + tag;
}

console.log(greet('Ada'), count, limit);`

export interface Frame {
  id: string
  label: string
}

/** uninit = exists but in the TDZ; undef = holds undefined; value = holds a real value. */
export type BindState = 'uninit' | 'undef' | 'value'

export interface Binding {
  id: string
  text: string
  state: BindState
}

export interface Step extends BaseStep {
  stack: Frame[]
  /** Phase of the context on top of the stack. */
  phase: 'creation' | 'execution'
  /** Bindings in the global environment record. */
  globals: Binding[]
  /** Bindings in greet's environment record, while its context exists. */
  locals?: Binding[]
  /** Binding that was just created, read or written (pulses). */
  changed?: string
}

const global: Frame = { id: 'global', label: 'global' }
const greetFrame: Frame = { id: 'greet', label: "greet('Ada')" }

const count0: Binding = { id: 'count', text: 'count: undefined', state: 'undef' }
const count1: Binding = { id: 'count', text: 'count: 1', state: 'value' }
const greetFn: Binding = { id: 'greet', text: 'greet: ƒ greet', state: 'value' }
const limit0: Binding = { id: 'limit', text: 'limit: uninitialized', state: 'uninit' }
const limit1: Binding = { id: 'limit', text: 'limit: 10', state: 'value' }

const nameB: Binding = { id: 'name', text: "name: 'Ada'", state: 'value' }
const tag0: Binding = { id: 'tag', text: 'tag: undefined', state: 'undef' }
const tag1: Binding = { id: 'tag', text: "tag: '!'", state: 'value' }

const ERR = "Cannot access 'limit' before initialization"

export const steps: Step[] = [
  {
    title: 'The global context is created',
    caption:
      'Before line 1 runs, the engine creates the global execution context with an empty environment record. It then scans the code for declarations. This is the creation phase.',
    stack: [global],
    phase: 'creation',
    globals: [],
    out: [],
  },
  {
    title: 'var count is set to undefined',
    caption: 'The scan finds var count. The binding is created and set to undefined straight away. The = 1 part is not run yet.',
    line: 9,
    stack: [global],
    phase: 'creation',
    globals: [count0],
    changed: 'count',
    out: [],
  },
  {
    title: 'function greet is hoisted whole',
    caption: 'A function declaration is bound to the finished function object during the creation phase, so it can be called from any line.',
    line: 12,
    stack: [global],
    phase: 'creation',
    globals: [count0, greetFn],
    changed: 'greet',
    out: [],
  },
  {
    title: 'const limit is left uninitialized',
    caption:
      'let, const and class bindings are created too, but without a value. Until their line runs, touching them throws. That stretch is the temporal dead zone (TDZ).',
    line: 10,
    stack: [global],
    phase: 'creation',
    globals: [count0, greetFn, limit0],
    changed: 'limit',
    out: [],
  },
  {
    title: 'Execution starts at line 1',
    caption: "Now the code runs top to bottom. greet already holds a function, so typeof greet is 'function'.",
    line: 1,
    stack: [global],
    phase: 'execution',
    globals: [count0, greetFn, limit0],
    changed: 'greet',
    out: ['function'],
  },
  {
    title: 'count reads as undefined',
    caption: 'The count binding exists and holds undefined. Reading it is allowed, it just has no useful value yet.',
    line: 2,
    stack: [global],
    phase: 'execution',
    globals: [count0, greetFn, limit0],
    changed: 'count',
    out: ['function', 'undefined'],
  },
  {
    title: 'limit is in the TDZ',
    caption: 'limit exists, so the lookup finds it, but it is uninitialized. Reading it throws a ReferenceError instead of returning undefined.',
    line: 4,
    stack: [global],
    phase: 'execution',
    globals: [count0, greetFn, limit0],
    changed: 'limit',
    out: ['function', 'undefined'],
  },
  {
    title: 'The error is caught',
    caption: 'The catch block prints the message. Note the wording: "before initialization", not "is not defined". The name is known; the value is not.',
    line: 6,
    stack: [global],
    phase: 'execution',
    globals: [count0, greetFn, limit0],
    out: ['function', 'undefined', ERR],
  },
  {
    title: 'count = 1 runs',
    caption: 'Only now does the assignment part of var count = 1 run. The binding changes from undefined to 1.',
    line: 9,
    stack: [global],
    phase: 'execution',
    globals: [count1, greetFn, limit0],
    changed: 'count',
    out: ['function', 'undefined', ERR],
  },
  {
    title: 'The TDZ for limit ends',
    caption: 'The const line runs and initializes limit to 10. From here on, reading limit is safe.',
    line: 10,
    stack: [global],
    phase: 'execution',
    globals: [count1, greetFn, limit1],
    changed: 'limit',
    out: ['function', 'undefined', ERR],
  },
  {
    title: "greet('Ada') gets its own context",
    caption:
      "The call pushes a new execution context with a new record, whose outer link is the global record. Its creation phase binds name to 'Ada' and var tag to undefined.",
    line: 12,
    stack: [global, greetFrame],
    phase: 'creation',
    globals: [count1, greetFn, limit1],
    locals: [nameB, tag0],
    changed: 'tag',
    out: ['function', 'undefined', ERR],
  },
  {
    title: 'tag is hoisted inside greet',
    caption: 'Same rule, new context: tag was created as undefined before the body ran, so line 13 prints undefined rather than throwing.',
    line: 13,
    stack: [global, greetFrame],
    phase: 'execution',
    globals: [count1, greetFn, limit1],
    locals: [nameB, tag0],
    changed: 'tag',
    out: ['function', 'undefined', ERR, 'undefined'],
  },
  {
    title: "tag = '!' runs",
    caption: "The assignment runs on line 14 and tag now holds '!'.",
    line: 14,
    stack: [global, greetFrame],
    phase: 'execution',
    globals: [count1, greetFn, limit1],
    locals: [nameB, tag1],
    changed: 'tag',
    out: ['function', 'undefined', ERR, 'undefined'],
  },
  {
    title: 'return pops the context',
    caption: "greet returns 'hi Ada!'. Its context leaves the stack, and since nothing else refers to its record, the record goes too.",
    line: 15,
    stack: [global],
    phase: 'execution',
    globals: [count1, greetFn, limit1],
    out: ['function', 'undefined', ERR, 'undefined'],
  },
  {
    title: 'The last line prints',
    caption: 'Back in the global context, count and limit both hold values now, so the line prints all three.',
    line: 18,
    stack: [global],
    phase: 'execution',
    globals: [count1, greetFn, limit1],
    out: ['function', 'undefined', ERR, 'undefined', 'hi Ada! 1 10'],
  },
  {
    title: 'Done',
    caption:
      'Every context runs in two phases: create the bindings, then run the code. "Hoisting" is just the creation phase. The TDZ is the gap between a let or const being created and initialized.',
    stack: [global],
    phase: 'execution',
    globals: [count1, greetFn, limit1],
    out: ['function', 'undefined', ERR, 'undefined', 'hi Ada! 1 10'],
  },
]
