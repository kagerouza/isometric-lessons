import type { BaseStep } from '../../components/LessonPlayer'

export const code = `function makeCounter() {
  let count = 0;
  return function increment() {
    count++;
    return count;
  };
}

const a = makeCounter();
const b = makeCounter();

console.log(a());
console.log(a());
console.log(b());`

export interface Frame {
  id: string
  label: string
}

export type EnvId = 'e1' | 'e2'
export type FnId = 'f1' | 'f2'

/** A reference drawn as an arrow. Endpoints are anchor ids resolved by the scene. */
export type RefId = 'a-f1' | 'b-f2' | 'f1-e1' | 'f2-e2' | 'mk-e1' | 'mk-e2' | 'run-e1' | 'run-e2'

export interface Step extends BaseStep {
  stack: Frame[]
  globals: { make: string; a: string; b: string }
  envs: { id: EnvId; count: string }[]
  fns: FnId[]
  refs: RefId[]
  /** Block that just changed value (pulses). */
  changed?: EnvId | 'a' | 'b'
}

const global: Frame = { id: 'global', label: 'global' }

export const steps: Step[] = [
  {
    title: 'Before line one',
    caption:
      'The global environment record is set up first. makeCounter is hoisted as a whole function; a and b exist but sit in the temporal dead zone until their line runs.',
    line: 1,
    stack: [global],
    globals: { make: 'make: ƒ', a: 'a: tdz', b: 'b: tdz' },
    envs: [],
    fns: [],
    refs: [],
    out: [],
  },
  {
    title: 'makeCounter() is called',
    caption:
      'Every call creates a fresh environment record. count lives in that record on the heap, not inside the stack frame.',
    line: 2,
    stack: [global, { id: 'mk-1', label: 'makeCounter' }],
    globals: { make: 'make: ƒ', a: 'a: tdz', b: 'b: tdz' },
    envs: [{ id: 'e1', count: 'count: 0' }],
    fns: [],
    refs: ['mk-e1'],
    out: [],
  },
  {
    title: 'increment is created',
    caption:
      'A new function object stores the environment it was created in, in an internal slot called [[Environment]]. That link is the closure.',
    line: 3,
    stack: [global, { id: 'mk-1', label: 'makeCounter' }],
    globals: { make: 'make: ƒ', a: 'a: tdz', b: 'b: tdz' },
    envs: [{ id: 'e1', count: 'count: 0' }],
    fns: ['f1'],
    refs: ['mk-e1', 'f1-e1'],
    out: [],
  },
  {
    title: 'The call returns, the record stays',
    caption:
      "makeCounter's frame is gone, but env #1 is still reachable: a → increment → env #1. The garbage collector only frees what nothing can reach.",
    line: 9,
    stack: [global],
    globals: { make: 'make: ƒ', a: 'a: ƒ #1', b: 'b: tdz' },
    envs: [{ id: 'e1', count: 'count: 0' }],
    fns: ['f1'],
    refs: ['f1-e1', 'a-f1'],
    changed: 'a',
    out: [],
  },
  {
    title: 'A second call, a second record',
    caption:
      'The same code runs again and builds a separate environment record with its own count, and a new increment that closes over it.',
    line: 10,
    stack: [global],
    globals: { make: 'make: ƒ', a: 'a: ƒ #1', b: 'b: ƒ #2' },
    envs: [
      { id: 'e1', count: 'count: 0' },
      { id: 'e2', count: 'count: 0' },
    ],
    fns: ['f1', 'f2'],
    refs: ['f1-e1', 'a-f1', 'f2-e2', 'b-f2'],
    changed: 'b',
    out: [],
  },
  {
    title: 'a() runs',
    caption:
      "The new frame's outer scope is env #1. count is not local to increment, so the lookup walks out one level and finds it there. It becomes 1.",
    line: 12,
    stack: [global, { id: 'run-a1', label: 'increment' }],
    globals: { make: 'make: ƒ', a: 'a: ƒ #1', b: 'b: ƒ #2' },
    envs: [
      { id: 'e1', count: 'count: 1' },
      { id: 'e2', count: 'count: 0' },
    ],
    fns: ['f1', 'f2'],
    refs: ['f1-e1', 'a-f1', 'f2-e2', 'b-f2', 'run-e1'],
    changed: 'e1',
    out: ['1'],
  },
  {
    title: 'a() runs again',
    caption: 'Same function, same record. The value written last time is still there, so count goes to 2.',
    line: 13,
    stack: [global, { id: 'run-a2', label: 'increment' }],
    globals: { make: 'make: ƒ', a: 'a: ƒ #1', b: 'b: ƒ #2' },
    envs: [
      { id: 'e1', count: 'count: 2' },
      { id: 'e2', count: 'count: 0' },
    ],
    fns: ['f1', 'f2'],
    refs: ['f1-e1', 'a-f1', 'f2-e2', 'b-f2', 'run-e1'],
    changed: 'e1',
    out: ['1', '2'],
  },
  {
    title: 'b() runs',
    caption: "b's increment looks count up through env #2. It cannot see env #1 at all, so it prints 1, not 3.",
    line: 14,
    stack: [global, { id: 'run-b1', label: 'increment' }],
    globals: { make: 'make: ƒ', a: 'a: ƒ #1', b: 'b: ƒ #2' },
    envs: [
      { id: 'e1', count: 'count: 2' },
      { id: 'e2', count: 'count: 1' },
    ],
    fns: ['f1', 'f2'],
    refs: ['f1-e1', 'a-f1', 'f2-e2', 'b-f2', 'run-e2'],
    changed: 'e2',
    out: ['1', '2', '1'],
  },
  {
    title: 'Done',
    caption:
      'Two calls, two environments, two independent counts. A closure is a function plus a live reference to the environment it was created in.',
    stack: [global],
    globals: { make: 'make: ƒ', a: 'a: ƒ #1', b: 'b: ƒ #2' },
    envs: [
      { id: 'e1', count: 'count: 2' },
      { id: 'e2', count: 'count: 1' },
    ],
    fns: ['f1', 'f2'],
    refs: ['f1-e1', 'a-f1', 'f2-e2', 'b-f2'],
    out: ['1', '2', '1'],
  },
]
