import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with scripts/run-react.mjs (React 19.3): renderToString with window undefined, the HTML
// put into the jsdom root, one click before hydrateRoot (ignored), hydrateRoot, one click.
// The server HTML is <main><button>clicked <!-- -->0</button><!--$--><p>server</p><!--/$--></main>.
// After hydration the <button> is the same DOM node; the <p> is a new one.
export const code = `import { Suspense, useState } from 'react';

function App() {
  const [n, setN] = useState(0);
  console.log('render App', n);
  return (
    <main>
      <button onClick={() => setN(n + 1)}>
        clicked {n}
      </button>
      <Suspense>
        <Where />
      </Suspense>
    </main>
  );
}

function Where() {
  const env = typeof window === 'undefined'
    ? 'server' : 'client';
  console.log('render Where', env);
  return <p>{env}</p>;
}

// on the server:
const html = renderToString(<App />);
// browser: html is shown, a click does nothing
hydrateRoot(root, <App />, {
  onRecoverableError: (e) =>
    console.log('error:', e.message.split('.')[0]),
});
// then: one click on the button`

export type NodeId = 'app' | 'suspense' | 'where'
/** idle · render: running now · done: rendered · failed: gave up hydrating this boundary */
export type NodeState = 'idle' | 'render' | 'done' | 'failed'

export type DomId = 'button' | 'p'
/** html: server HTML, not hydrated · claimed: reused by hydration · mismatch · fresh: created on the client */
export type DomState = 'html' | 'claimed' | 'mismatch' | 'fresh'

export type Phase = 'server render' | 'HTML only' | 'hydrating' | 'hydrated'

export interface Step extends BaseStep {
  phase: Phase
  nodes: Partial<Record<NodeId, NodeState>>
  dom: Partial<Record<DomId, { text: string; state: DomState; flash?: boolean }>>
  /** onClick is wired to the button. */
  listener: boolean
}

const OUT = [
  'render App 0',
  'render Where server',
  'render App 0',
  'render Where client',
  'render Where client',
  "error: Hydration failed because the server rendered text didn't match the client",
  'render App 1',
  'render Where client',
]
const out = (n: number) => OUT.slice(0, n)

const HTML = {
  button: { text: '<button> 0', state: 'html' },
  p: { text: '<p>server', state: 'html' },
} as const
const ALL_DONE = { app: 'done', suspense: 'done', where: 'done' } as const

export const steps: Step[] = [
  {
    title: 'Server: App renders',
    caption: 'On the server, renderToString calls App once. useState gives 0. There are no effects and no events here: the goal is a string.',
    line: 5,
    phase: 'server render',
    nodes: { app: 'render' },
    dom: {},
    listener: false,
    out: out(1),
  },
  {
    title: 'Server: Where says "server"',
    caption: 'There is no window on the server, so env is "server". This branch is the bug of the lesson: the browser will compute something else.',
    line: 21,
    phase: 'server render',
    nodes: { app: 'done', suspense: 'done', where: 'render' },
    dom: {},
    listener: false,
    out: out(2),
  },
  {
    title: 'The HTML string',
    caption:
      'The output is plain HTML. React adds small comments: <!-- --> splits "clicked " from 0, and <!--$-->…<!--/$--> marks where the Suspense boundary starts and ends.',
    line: 26,
    phase: 'server render',
    nodes: ALL_DONE,
    dom: { button: { ...HTML.button, flash: true }, p: { ...HTML.p, flash: true } },
    listener: false,
    out: out(2),
  },
  {
    title: 'Browser: HTML first',
    caption:
      'The browser paints the HTML before any JavaScript runs. The page looks finished, but no component exists here yet: these are just DOM nodes.',
    line: 27,
    phase: 'HTML only',
    nodes: {},
    dom: HTML,
    listener: false,
    out: out(2),
  },
  {
    title: 'A click goes nowhere',
    caption:
      'The user clicks the button. onClick lives in JavaScript that has not run, so nothing is listening. The click is simply lost, not queued for later.',
    line: 8,
    phase: 'HTML only',
    nodes: {},
    dom: { ...HTML, button: { ...HTML.button, flash: true } },
    listener: false,
    out: out(2),
  },
  {
    title: 'hydrateRoot',
    caption:
      'React attaches its event listeners to the root and starts a render. Instead of creating DOM nodes, it will try to adopt the ones already on the page.',
    line: 28,
    phase: 'hydrating',
    nodes: { app: 'idle' },
    dom: HTML,
    listener: false,
    out: out(2),
  },
  {
    title: 'App renders in the browser',
    caption: 'App runs again, now in the browser, with the same starting state: n = 0. Its output has to describe exactly what the server sent.',
    line: 5,
    phase: 'hydrating',
    nodes: { app: 'render' },
    dom: HTML,
    listener: false,
    out: out(3),
  },
  {
    title: 'The button is adopted',
    caption:
      'React walks the existing DOM next to its output: <main>, then <button> with "clicked 0". Tag and text match, so the node is reused and its onClick is wired up.',
    line: 8,
    phase: 'hydrating',
    nodes: { app: 'done', suspense: 'idle' },
    dom: { ...HTML, button: { text: '<button> 0', state: 'claimed', flash: true } },
    listener: true,
    out: out(3),
  },
  {
    title: 'Where renders "client"',
    caption: 'React enters the Suspense boundary and calls Where. In the browser window exists, so env is "client".',
    line: 21,
    phase: 'hydrating',
    nodes: { app: 'done', suspense: 'done', where: 'render' },
    dom: { ...HTML, button: { text: '<button> 0', state: 'claimed' } },
    listener: true,
    out: out(4),
  },
  {
    title: 'Text mismatch',
    caption:
      'The <p> on the page says "server", the render says "client". React does not patch text during hydration. It gives up on this boundary and will render it from scratch.',
    line: 22,
    phase: 'hydrating',
    nodes: { app: 'done', suspense: 'failed', where: 'done' },
    dom: { button: { text: '<button> 0', state: 'claimed' }, p: { text: '<p>server', state: 'mismatch', flash: true } },
    listener: true,
    out: out(4),
  },
  {
    title: 'Only the boundary re-renders',
    caption:
      'Where renders again as a normal client render. The damage stops at the nearest Suspense: the button above it stays hydrated. Without the boundary, the whole root would be rebuilt.',
    line: 21,
    phase: 'hydrating',
    nodes: { app: 'done', suspense: 'failed', where: 'render' },
    dom: { button: { text: '<button> 0', state: 'claimed' }, p: { text: '<p>server', state: 'mismatch' } },
    listener: true,
    out: out(5),
  },
  {
    title: 'Commit and report',
    caption:
      'The server <p> is replaced by a new <p>client. Then React calls onRecoverableError: the page recovered, but you shipped HTML that was wrong.',
    line: 30,
    phase: 'hydrated',
    nodes: ALL_DONE,
    dom: { button: { text: '<button> 0', state: 'claimed' }, p: { text: '<p>client', state: 'fresh', flash: true } },
    listener: true,
    out: out(6),
  },
  {
    title: 'Click: now it works',
    caption: 'The same physical button, clicked again. This time the root listener finds onClick on the hydrated node, setN(1) runs and App renders.',
    line: 8,
    phase: 'hydrated',
    nodes: { app: 'render', suspense: 'idle', where: 'idle' },
    dom: { button: { text: '<button> 0', state: 'claimed' }, p: { text: '<p>client', state: 'fresh' } },
    listener: true,
    out: out(7),
  },
  {
    title: 'Where re-renders, commit',
    caption: 'Where renders as App\'s child, still "client". Only the button text changes in the DOM: "clicked 1".',
    line: 9,
    phase: 'hydrated',
    nodes: ALL_DONE,
    dom: { button: { text: '<button> 1', state: 'claimed', flash: true }, p: { text: '<p>client', state: 'fresh' } },
    listener: true,
    out: out(8),
  },
]
