import type { BaseStep } from '../../components/LessonPlayer'

export const code = `function* counter() {
  console.log('start');
  const x = yield 1;
  console.log('got', x);
  yield x * 2;
  return 'done';
}

const it = counter();
console.log(it.next());
console.log(it.next(21));
console.log(it.next());
console.log(it.next());`

export interface Step extends BaseStep {
  /** Where the generator's frame is, and what its block says. */
  gen: { where: 'stack' | 'park'; label: string; closed?: boolean }
  /** The object the latest next() call returned. New id → drops in fresh. */
  result?: { id: string; label: string }
  /** A value passed into next(arg), on its way in. */
  sent?: string
  /** The result was produced by this step (draw the hand-off arrow). */
  fresh?: boolean
}

const r1 = { id: 'r1', label: '1 · done: false' }
const r42 = { id: 'r42', label: '42 · done: false' }
const rDone = { id: 'rdone', label: "'done' · done: true" }
const rEnd = { id: 'rend', label: 'undefined · done: true' }

export const steps: Step[] = [
  {
    title: 'Calling counter() runs nothing',
    caption:
      'A generator function returns a generator object straight away. None of the body has run: the frame is parked before line 2.',
    line: 9,
    gen: { where: 'park', label: 'paused: start' },
    out: [],
  },
  {
    title: 'it.next() resumes it',
    caption: "next() puts the generator's frame back on the stack and runs it until the next yield. 'start' prints.",
    line: 2,
    gen: { where: 'stack', label: 'counter()' },
    out: ['start'],
  },
  {
    title: 'yield 1 pauses',
    caption:
      'yield hands 1 out and lifts the frame off the stack with its locals and position intact. next() returns { value: 1, done: false }.',
    line: 3,
    gen: { where: 'park', label: 'paused @ L3' },
    result: r1,
    fresh: true,
    out: ['start', '{ value: 1, done: false }'],
  },
  {
    title: 'it.next(21) sends a value in',
    caption: 'The argument to next() becomes the result of the yield expression the generator is paused on.',
    line: 11,
    gen: { where: 'park', label: 'paused @ L3' },
    result: r1,
    sent: '21',
    out: ['start', '{ value: 1, done: false }'],
  },
  {
    title: 'Resumed mid-expression',
    caption: "The frame picks up inside const x = yield 1, so x = 21. 'got 21' prints.",
    line: 4,
    gen: { where: 'stack', label: 'counter()' },
    result: r1,
    out: ['start', '{ value: 1, done: false }', 'got 21'],
  },
  {
    title: 'yield x * 2 pauses again',
    caption: 'Another yield, another pause. This time 42 comes out.',
    line: 5,
    gen: { where: 'park', label: 'paused @ L5' },
    result: r42,
    fresh: true,
    out: ['start', '{ value: 1, done: false }', 'got 21', '{ value: 42, done: false }'],
  },
  {
    title: 'return finishes it',
    caption:
      "The third next() resumes at line 5 and reaches return. 'done' comes out with done: true, and the generator is closed for good.",
    line: 6,
    gen: { where: 'park', label: 'closed', closed: true },
    result: rDone,
    fresh: true,
    out: ['start', '{ value: 1, done: false }', 'got 21', '{ value: 42, done: false }', "{ value: 'done', done: true }"],
  },
  {
    title: 'next() on a closed generator',
    caption: 'Nothing runs. A finished generator answers every next() with { value: undefined, done: true }.',
    line: 13,
    gen: { where: 'park', label: 'closed', closed: true },
    result: rEnd,
    out: [
      'start',
      '{ value: 1, done: false }',
      'got 21',
      '{ value: 42, done: false }',
      "{ value: 'done', done: true }",
      '{ value: undefined, done: true }',
    ],
  },
  {
    title: 'Done',
    caption:
      'A generator is a function you can pause and resume. for...of, spread and destructuring drive it by calling next() until done is true.',
    gen: { where: 'park', label: 'closed', closed: true },
    out: [
      'start',
      '{ value: 1, done: false }',
      'got 21',
      '{ value: 42, done: false }',
      "{ value: 'done', done: true }",
      '{ value: undefined, done: true }',
    ],
  },
]
