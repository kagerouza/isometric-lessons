import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with scripts/run-react.mjs (React 19): mount logs 3 lines, the click logs 3 more.
export const code = `import { useState } from 'react';

function Greeting({ name }) {
  console.log('Greeting runs:', name);
  return <h1>Hello, {name}</h1>;
}

function App() {
  const [name, setName] = useState('Ada');
  console.log('App runs');
  const el = <Greeting name={name} />;
  console.log('element:', el.type.name, el.props);
  return (
    <main onClick={() => setName('Lin')}>
      {el}
    </main>
  );
}

root.render(<App />); // then: one click on <main>`

export type ElId = 'app' | 'main' | 'greeting' | 'h1'

/**
 * idle: an element object, just a description · render: React is calling this component now
 * done: called in this pass · dirty: has a queued state update
 */
export type ElState = 'idle' | 'render' | 'done' | 'dirty'

export interface El {
  id: ElId
  /** Which render created this object. A new generation is a brand-new object. */
  gen: number
  label: string
  state: ElState
}

export type DomId = 'main' | 'h1'

export interface Step extends BaseStep {
  els: El[]
  dom: { id: DomId; text: string; flash?: boolean }[]
}

const MOUNT = ['App runs', "element: Greeting { name: 'Ada' }", 'Greeting runs: Ada']
const CLICK = ['App runs', "element: Greeting { name: 'Lin' }", 'Greeting runs: Lin']

const app = (state: ElState): El => ({ id: 'app', gen: 0, label: state === 'idle' ? '<App />' : 'App()', state })
const mainEl = (gen: number): El => ({ id: 'main', gen, label: '<main>', state: 'idle' })
const greet = (gen: number, name: string, state: ElState): El => ({
  id: 'greeting',
  gen,
  label: state === 'idle' ? `<Greeting>` : `Greeting(${name})`,
  state,
})
const h1 = (gen: number): El => ({ id: 'h1', gen, label: '<h1>', state: 'idle' })

const domAt = (name: string, flash: DomId[] = []) =>
  (
    [
      { id: 'main', text: '<main>' },
      { id: 'h1', text: `h1: Hello, ${name}` },
    ] as const
  ).map((d) => ({ ...d, flash: flash.includes(d.id) }))

export const steps: Step[] = [
  {
    title: 'root.render(<App />)',
    caption:
      '<App /> does not call App. It builds a small object, { type: App, props: {} }, and hands it to React. Nothing has run yet.',
    line: 20,
    els: [app('idle')],
    dom: [],
    out: [],
  },
  {
    title: 'React calls App',
    caption: 'A render is React calling your function. App runs top to bottom: useState gives name = "Ada", then it logs.',
    line: 10,
    els: [app('render')],
    dom: [],
    out: MOUNT.slice(0, 1),
  },
  {
    title: 'JSX makes an object',
    caption:
      '<Greeting name={name} /> compiles to a function call that returns { type: Greeting, props: { name: "Ada" } }. Greeting itself has not run.',
    line: 11,
    els: [app('render'), greet(0, 'Ada', 'idle')],
    dom: [],
    out: MOUNT.slice(0, 1),
  },
  {
    title: 'Look inside the element',
    caption:
      'el.type is the Greeting function itself and el.props is a plain object. An element is data: you can log it, store it or pass it around.',
    line: 12,
    els: [app('render'), greet(0, 'Ada', 'idle')],
    dom: [],
    out: MOUNT.slice(0, 2),
  },
  {
    title: 'App returns a tree',
    caption:
      'The <main> element wraps el as its child. App is done: what it returned is a description of the UI, not the UI itself.',
    line: 14,
    els: [app('done'), mainEl(0), greet(0, 'Ada', 'idle')],
    dom: [],
    out: MOUNT.slice(0, 2),
  },
  {
    title: 'React calls Greeting',
    caption:
      'React walks the tree. <main> has a string type, so there is nothing to call. Greeting is a function, so React calls it with its props.',
    line: 4,
    els: [app('done'), mainEl(0), greet(0, 'Ada', 'render')],
    dom: [],
    out: MOUNT,
  },
  {
    title: 'Greeting returns <h1>',
    caption: 'Another element: { type: "h1", props: { children: ["Hello, ", "Ada"] } }. Only host tags like h1 are left, so the render is complete.',
    line: 5,
    els: [app('done'), mainEl(0), greet(0, 'Ada', 'done'), h1(0)],
    dom: [],
    out: MOUNT,
  },
  {
    title: 'Commit',
    caption: 'Now React turns the host elements into real DOM nodes: one <main>, one <h1>. Components never reach the DOM; only their output does.',
    line: 20,
    els: [app('done'), mainEl(0), greet(0, 'Ada', 'done'), h1(0)],
    dom: domAt('Ada', ['main', 'h1']),
    out: MOUNT,
  },
  {
    title: "Click: setName('Lin')",
    caption: 'The click handler asks React to update App\'s state. React queues it and schedules a render. Nothing re-runs yet.',
    line: 14,
    els: [app('dirty'), mainEl(0), greet(0, 'Ada', 'idle'), h1(0)],
    dom: domAt('Ada'),
    out: MOUNT,
  },
  {
    title: 'React calls App again',
    caption:
      'A re-render is the same thing as the first render: a fresh call of App. This time useState returns "Lin". The old elements are thrown away.',
    line: 10,
    els: [app('render')],
    dom: domAt('Ada'),
    out: [...MOUNT, ...CLICK.slice(0, 1)],
  },
  {
    title: 'Brand-new element objects',
    caption: 'Line 11 runs again and builds a new object with name: "Lin". Every render produces a whole new description; nothing is patched in place.',
    line: 12,
    els: [app('render'), greet(1, 'Lin', 'idle')],
    dom: domAt('Ada'),
    out: [...MOUNT, ...CLICK.slice(0, 2)],
  },
  {
    title: 'Greeting runs again',
    caption: 'App returned a new <main> holding the new element, and React calls Greeting with the new props. It returns a fresh <h1> element.',
    line: 4,
    els: [app('done'), mainEl(1), greet(1, 'Lin', 'done'), h1(1)],
    dom: domAt('Ada'),
    out: [...MOUNT, ...CLICK],
  },
  {
    title: 'Commit: one text change',
    caption:
      'React compares the new description with the old one. Same tags, same places, so it keeps both DOM nodes and only rewrites the text "Ada" to "Lin".',
    line: 5,
    els: [app('done'), mainEl(1), greet(1, 'Lin', 'done'), h1(1)],
    dom: domAt('Lin', ['h1']),
    out: [...MOUNT, ...CLICK],
  },
]
