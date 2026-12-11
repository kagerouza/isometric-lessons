import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with scripts/run-react.mjs (React 19). A MutationObserver on the click recorded exactly
// one DOM mutation: characterData on the h1's text node.
export const code = `import { useLayoutEffect, useState } from 'react';

const dom = () =>
  document.querySelector('h1')?.textContent;

function Title({ text }) {
  console.log('render Title, DOM:', dom());
  return <h1>{text}</h1>;
}

function App() {
  const [n, setN] = useState(0);
  console.log('render App');
  useLayoutEffect(() => {
    console.log('committed, DOM:', dom());
  });
  return (
    <div>
      <Title text={\`Count \${n}\`} />
      <p>static</p>
      <button onClick={() => setN(n + 1)}>+1</button>
    </div>
  );
}

root.render(<App />); // then: one click on +1`

export type FiberId = 'app' | 'div' | 'title' | 'h1' | 'p' | 'button'

/**
 * idle: fiber exists, not visited yet · render: being rendered or compared now · done: rendered
 * this pass · same: compared, nothing to write · change: compared, has a DOM change to commit
 * dirty: has a queued state update
 */
export type FiberState = 'idle' | 'render' | 'done' | 'same' | 'change' | 'dirty'

export type DomId = 'div' | 'h1' | 'p' | 'button'

export type Phase = 'idle' | 'render' | 'commit'

export interface Step extends BaseStep {
  phase: Phase
  fibers: Partial<Record<FiberId, FiberState>>
  dom: { id: DomId; text: string; flash?: boolean }[]
}

const OUT = [
  'render App',
  'render Title, DOM: undefined',
  'committed, DOM: Count 0',
  'render App',
  'render Title, DOM: Count 0',
  'committed, DOM: Count 1',
]
const out = (n: number) => OUT.slice(0, n)

const domAt = (n: number, flash: DomId[] = []) =>
  (
    [
      { id: 'div', text: '<div>' },
      { id: 'h1', text: `<h1>Count ${n}` },
      { id: 'p', text: '<p>static' },
      { id: 'button', text: '<button>+1' },
    ] as const
  ).map((d) => ({ ...d, flash: flash.includes(d.id) }))
const ALL_DOM: DomId[] = ['div', 'h1', 'p', 'button']

const mounted = (s: FiberState): Step['fibers'] => ({ app: s, div: s, title: s, h1: s, p: s, button: s })

export const steps: Step[] = [
  {
    title: 'root.render(<App />)',
    caption:
      'React keeps a fiber tree: one long-lived object per component and per host tag. It holds props, state and a pointer to the DOM node. Right now it is empty.',
    line: 26,
    phase: 'idle',
    fibers: {},
    dom: [],
    out: [],
  },
  {
    title: 'Render phase: App',
    caption: 'React creates a fiber for <App /> and calls App. The render phase only calls components and builds fibers. It does not touch the page.',
    line: 13,
    phase: 'render',
    fibers: { app: 'render' },
    dom: [],
    out: out(1),
  },
  {
    title: 'Elements become fibers',
    caption:
      'App returned elements: a <div> with three children. React turns each element into a fiber with its type and props. The element objects can be dropped now; the fibers stay.',
    line: 18,
    phase: 'render',
    fibers: { app: 'done', div: 'done', title: 'idle', p: 'idle', button: 'idle' },
    dom: [],
    out: out(1),
  },
  {
    title: 'Title renders',
    caption: 'React walks down to Title and calls it. It reads the document and finds no <h1>: nothing has been committed yet.',
    line: 7,
    phase: 'render',
    fibers: { app: 'done', div: 'done', title: 'render', p: 'idle', button: 'idle' },
    dom: [],
    out: out(2),
  },
  {
    title: 'Render phase complete',
    caption:
      'Title\'s <h1> gets a fiber, then p and button are visited. React prepares their DOM nodes off to the side, but the document is still untouched.',
    line: 8,
    phase: 'render',
    fibers: mounted('done'),
    dom: [],
    out: out(2),
  },
  {
    title: 'Commit phase',
    caption: 'Now React applies the result in one synchronous pass: the finished <div> with all its children is inserted into the page at once.',
    line: 26,
    phase: 'commit',
    fibers: mounted('done'),
    dom: domAt(0, ALL_DOM),
    out: out(2),
  },
  {
    title: 'Layout effect sees the DOM',
    caption: 'useLayoutEffect runs right after the commit, before the browser paints. The <h1> is in the document now and reads "Count 0".',
    line: 15,
    phase: 'commit',
    fibers: mounted('idle'),
    dom: domAt(0),
    out: out(3),
  },
  {
    title: 'Click: setN(1)',
    caption: 'The click queues an update on App\'s fiber. The fiber tree and the DOM still describe n = 0.',
    line: 21,
    phase: 'idle',
    fibers: { ...mounted('idle'), app: 'dirty' },
    dom: domAt(0),
    out: out(3),
  },
  {
    title: 'App renders again',
    caption: 'React calls App with n = 1. It returns brand-new elements. This time there are fibers already, so React compares instead of creating.',
    line: 13,
    phase: 'render',
    fibers: { ...mounted('idle'), app: 'render' },
    dom: domAt(0),
    out: out(4),
  },
  {
    title: 'Same type, same fiber',
    caption:
      'The new <div> element sits where the old div fiber was, with the same type. React updates that fiber\'s props and keeps it, along with its DOM node. Nothing to write.',
    line: 18,
    phase: 'render',
    fibers: { ...mounted('idle'), app: 'done', div: 'same' },
    dom: domAt(0),
    out: out(4),
  },
  {
    title: 'Title renders, DOM is old',
    caption: 'Title gets text "Count 1" and runs. The document still says "Count 0": the render phase never changes the DOM, even mid-update.',
    line: 7,
    phase: 'render',
    fibers: { ...mounted('idle'), app: 'done', div: 'same', title: 'render' },
    dom: domAt(0),
    out: out(5),
  },
  {
    title: 'Diff the <h1>',
    caption: 'The h1 fiber is reused too. Comparing old and new props shows one difference: children went from "Count 0" to "Count 1". React marks the fiber for an update.',
    line: 8,
    phase: 'render',
    fibers: { ...mounted('idle'), app: 'done', div: 'same', title: 'done', h1: 'change' },
    dom: domAt(0),
    out: out(5),
  },
  {
    title: 'p and button: no change',
    caption:
      '<p>static</p> compares equal. The button got a new onClick function, but React keeps handlers on the fiber, not in DOM attributes, so it has nothing to write either.',
    line: 20,
    phase: 'render',
    fibers: { app: 'done', div: 'same', title: 'done', h1: 'change', p: 'same', button: 'same' },
    dom: domAt(0),
    out: out(5),
  },
  {
    title: 'Commit: one text write',
    caption: 'The commit walks only the marked fibers. One DOM operation happens: the h1\'s text becomes "Count 1". The div, p and button nodes are the same objects as before.',
    line: 26,
    phase: 'commit',
    fibers: { app: 'done', div: 'same', title: 'done', h1: 'change', p: 'same', button: 'same' },
    dom: domAt(1, ['h1']),
    out: out(5),
  },
  {
    title: 'Layout effect: "Count 1"',
    caption: 'The effect runs after the commit and sees the new text. Render computed what should change; commit changed it.',
    line: 15,
    phase: 'commit',
    fibers: mounted('idle'),
    dom: domAt(1),
    out: out(6),
  },
]
