import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with scripts/run-react.mjs (React 19): mount logs 'render 0 0', one click logs 2 lines.
export const code = `import { useState } from 'react';

function App() {
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  console.log('render', a, b);

  function handle() {
    setA(a + 1);
    setA(a + 1);
    setA(a + 1);
    setB(n => n + 1);
    setB(n => n + 1);
    setB(n => n + 1);
    console.log('handler sees', a, b);
  }

  return <button onClick={handle}>{a} {b}</button>;
}

root.render(<App />); // then: one click`

/**
 * idle: nothing happening · render: running now (App rendering or the handler) · done: rendered
 * queued: update waiting in a hook's queue · applied: update just folded into the new state
 */
export type Tone = 'idle' | 'render' | 'done' | 'queued' | 'applied'

export interface Update {
  id: string
  label: string
  tone: Tone
}

export interface Step extends BaseStep {
  app: Tone | null
  /** Current value in each useState slot, or null before mount. */
  slots: { a: string; b: string; focus?: 'a' | 'b' } | null
  queues: { a: Update[]; b: Update[] }
  /** The values the running handler closed over. */
  snapshot: string | null
  /** Button text in the DOM. */
  dom: { text: string; flash: boolean } | null
}

const A = (n: number, tone: Tone = 'queued'): Update[] =>
  [1, 2, 3].slice(0, n).map((i) => ({ id: `a${i}`, label: 'set 1', tone }))
const B = (n: number, tone: Tone = 'queued'): Update[] =>
  [1, 2, 3].slice(0, n).map((i) => ({ id: `b${i}`, label: 'n => n+1', tone }))

const OUT = ['render 0 0', 'handler sees 0 0', 'render 1 3']
const SNAP = 'snapshot a=0 b=0'
const DOM0 = { text: '<button>0 0', flash: false }

export const steps: Step[] = [
  {
    title: 'root.render(<App />)',
    caption: 'App has two useState hooks. Each one gets a slot on App’s fiber, and each slot gets its own update queue.',
    line: 21,
    app: null,
    slots: null,
    queues: { a: [], b: [] },
    snapshot: null,
    dom: null,
    out: [],
  },
  {
    title: 'First render: a = 0, b = 0',
    caption: 'On mount both slots start at 0 and both queues are empty. App logs the values it read.',
    line: 6,
    app: 'render',
    slots: { a: '0', b: '0' },
    queues: { a: [], b: [] },
    snapshot: null,
    dom: null,
    out: OUT.slice(0, 1),
  },
  {
    title: 'Commit',
    caption: 'React writes the button to the DOM. The handle function created during this render is the one the button will call.',
    line: 18,
    app: 'done',
    slots: { a: '0', b: '0' },
    queues: { a: [], b: [] },
    snapshot: null,
    dom: { text: '<button>0 0', flash: true },
    out: OUT.slice(0, 1),
  },
  {
    title: 'Click: setA(a + 1)',
    caption: 'handle runs with the a and b of the render that created it: 0 and 0. a + 1 is 1, so “set to 1” joins a’s queue. Nothing renders yet.',
    line: 9,
    app: 'idle',
    slots: { a: '0', b: '0' },
    queues: { a: A(1), b: [] },
    snapshot: SNAP,
    dom: DOM0,
    out: OUT.slice(0, 1),
  },
  {
    title: 'setA(a + 1) again',
    caption: 'a is still 0 inside this handler; calling setA does not change the variable. So this queues “set to 1” a second time.',
    line: 10,
    app: 'idle',
    slots: { a: '0', b: '0' },
    queues: { a: A(2), b: [] },
    snapshot: SNAP,
    dom: DOM0,
    out: OUT.slice(0, 1),
  },
  {
    title: 'And a third time',
    caption: 'Three calls, three identical updates: “set to 1”, three times over.',
    line: 11,
    app: 'idle',
    slots: { a: '0', b: '0' },
    queues: { a: A(3), b: [] },
    snapshot: SNAP,
    dom: DOM0,
    out: OUT.slice(0, 1),
  },
  {
    title: 'setB(n => n + 1)',
    caption: 'Passing a function queues the function itself, not a value. React will call it later with whatever b is at that point in the queue.',
    line: 12,
    app: 'idle',
    slots: { a: '0', b: '0' },
    queues: { a: A(3), b: B(1) },
    snapshot: SNAP,
    dom: DOM0,
    out: OUT.slice(0, 1),
  },
  {
    title: 'Two more updaters',
    caption: 'b’s queue now holds three updater functions. Each queue belongs to one hook slot; a and b never mix.',
    line: 14,
    app: 'idle',
    slots: { a: '0', b: '0' },
    queues: { a: A(3), b: B(3) },
    snapshot: SNAP,
    dom: DOM0,
    out: OUT.slice(0, 1),
  },
  {
    title: 'The handler still sees 0 0',
    caption: 'Six updates are queued, yet a and b are unchanged. They are constants of the render that made this handler: a snapshot.',
    line: 15,
    app: 'idle',
    slots: { a: '0', b: '0' },
    queues: { a: A(3), b: B(3) },
    snapshot: SNAP,
    dom: DOM0,
    out: OUT.slice(0, 2),
  },
  {
    title: 'Handler ends: one render',
    caption: 'React waited for the whole event handler to finish. That is batching: six setState calls, one scheduled render of App.',
    line: 16,
    app: 'queued',
    slots: { a: '0', b: '0' },
    queues: { a: A(3), b: B(3) },
    snapshot: null,
    dom: DOM0,
    out: OUT.slice(0, 2),
  },
  {
    title: 'useState(0) for a drains its queue',
    caption: 'App renders. The first useState processes a’s queue in order: set 1, set 1, set 1. The result is 1, not 3.',
    line: 4,
    app: 'render',
    slots: { a: '1', b: '0', focus: 'a' },
    queues: { a: A(3, 'applied'), b: B(3) },
    snapshot: null,
    dom: DOM0,
    out: OUT.slice(0, 2),
  },
  {
    title: 'useState(0) for b chains updaters',
    caption: 'Each updater gets the result of the previous one: 0 → 1 → 2 → 3. Functional updates stack up; plain values overwrite.',
    line: 5,
    app: 'render',
    slots: { a: '1', b: '3', focus: 'b' },
    queues: { a: [], b: B(3, 'applied') },
    snapshot: null,
    dom: DOM0,
    out: OUT.slice(0, 2),
  },
  {
    title: 'render 1 3',
    caption: 'The queues are empty again, and this render sees the new snapshot: a = 1, b = 3. It also creates a new handle that will see 1 and 3.',
    line: 6,
    app: 'render',
    slots: { a: '1', b: '3' },
    queues: { a: [], b: [] },
    snapshot: null,
    dom: DOM0,
    out: OUT,
  },
  {
    title: 'Commit: one DOM write',
    caption: 'One render means one commit: the button text goes from “0 0” to “1 3” in a single update. The page never showed an in-between value.',
    line: 18,
    app: 'done',
    slots: { a: '1', b: '3' },
    queues: { a: [], b: [] },
    snapshot: null,
    dom: { text: '<button>1 3', flash: true },
    out: OUT,
  },
]
