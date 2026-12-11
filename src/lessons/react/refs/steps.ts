import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Verified with scripts/run-react.mjs (React 19): two renders in total. The two "count" clicks
 * log but do not render; the "show" click renders once, and by then input.current is the node.
 */
export const code = `import { useEffect, useRef, useState } from 'react';

function App() {
  const [shown, setShown] = useState(0);
  const clicks = useRef(0);
  const input = useRef(null);
  console.log('render, shown =', shown,
    '| input:', input.current?.tagName ?? null);

  useEffect(() => {
    console.log('effect:', input.current.tagName);
    input.current.focus();
  }, []);

  function count() {
    clicks.current += 1;
    console.log('clicks.current =', clicks.current);
  }
  const show = () => setShown(clicks.current);

  return (
    <>
      <input ref={input} />
      <button onClick={count}>count</button>
      <button onClick={show}>show</button>
      <p>{shown}</p>
    </>
  );
}

root.render(<App />);
// then: click count, count, show`

export type RefId = 'clicks' | 'input'
export type DomId = 'input' | 'count' | 'show' | 'p'

/** idle: waiting · render: rendering now · done: rendered · dirty: update queued */
export type AppState = 'idle' | 'render' | 'done' | 'dirty'
/** idle: untouched · focus: being read or written · reused: same box handed back on a re-render */
export type RefState = 'idle' | 'focus' | 'reused'

export interface Step extends BaseStep {
  app: { state: AppState; label: string } | null
  /** The useState slot; queued = an update is waiting. */
  state: { label: string; queued?: boolean } | null
  refs: Partial<Record<RefId, { label: string; state: RefState }>>
  dom: { id: DomId; text: string; flash?: boolean }[]
  /** input.current points at the <input> node. */
  attached?: boolean
}

const O = [
  'render, shown = 0 | input: null',
  'effect: INPUT',
  'clicks.current = 1',
  'clicks.current = 2',
  'render, shown = 2 | input: INPUT',
]

const domAt = (p: string, flash: DomId[] = []) =>
  (
    [
      { id: 'input', text: '<input>' },
      { id: 'count', text: '<button>count' },
      { id: 'show', text: '<button>show' },
      { id: 'p', text: `<p>${p}` },
    ] as const
  ).map((d) => ({ ...d, flash: flash.includes(d.id) }))

export const steps: Step[] = [
  {
    title: 'root.render(<App />)',
    caption: 'Two kinds of memory are about to appear: state, which React watches, and refs, which it does not.',
    line: 31,
    app: null,
    state: null,
    refs: {},
    dom: [],
    out: [],
  },
  {
    title: 'Render #1: useState',
    caption: 'App runs. useState creates a slot holding 0. Changing it later through setShown will ask React for a new render.',
    line: 4,
    app: { state: 'render', label: 'App render #1' },
    state: { label: 'shown: 0' },
    refs: {},
    dom: [],
    out: [],
  },
  {
    title: 'useRef makes two boxes',
    caption:
      'Each useRef returns a plain object, { current: … }, created once and kept on the fiber. clicks starts at 0, input at null.',
    line: 6,
    app: { state: 'render', label: 'App render #1' },
    state: { label: 'shown: 0' },
    refs: { clicks: { label: 'clicks: 0', state: 'idle' }, input: { label: 'input: null', state: 'idle' } },
    dom: [],
    out: [],
  },
  {
    title: 'input.current is null in render',
    caption:
      'The JSX below says ref={input}, but render only describes the UI. No <input> node exists yet, so reading input.current here gives null.',
    line: 7,
    app: { state: 'render', label: 'App render #1' },
    state: { label: 'shown: 0' },
    refs: { clicks: { label: 'clicks: 0', state: 'idle' }, input: { label: 'input: null', state: 'focus' } },
    dom: [],
    out: O.slice(0, 1),
  },
  {
    title: 'Commit fills the DOM ref',
    caption: 'React creates the DOM nodes, then sets input.current to the real <input>. Refs are attached during commit, before any effect runs.',
    line: 23,
    app: { state: 'done', label: 'App render #1' },
    state: { label: 'shown: 0' },
    refs: { clicks: { label: 'clicks: 0', state: 'idle' }, input: { label: 'input: <input>', state: 'focus' } },
    dom: domAt('0', ['input', 'count', 'show', 'p']),
    attached: true,
    out: O.slice(0, 1),
  },
  {
    title: 'The effect uses the node',
    caption: 'By the time effects run, the box holds the node: the log says INPUT and focus() works. Effects and event handlers are where DOM refs are safe to read.',
    line: 11,
    app: { state: 'done', label: 'App render #1' },
    state: { label: 'shown: 0' },
    refs: { clicks: { label: 'clicks: 0', state: 'idle' }, input: { label: 'input: <input>', state: 'focus' } },
    dom: domAt('0', ['input']),
    attached: true,
    out: O.slice(0, 2),
  },
  {
    title: 'Click count: write the box',
    caption: 'clicks.current becomes 1. That is an ordinary property write on an object React does not watch. No render is scheduled.',
    line: 17,
    app: { state: 'idle', label: 'App render #1' },
    state: { label: 'shown: 0' },
    refs: { clicks: { label: 'clicks: 1', state: 'focus' }, input: { label: 'input: <input>', state: 'idle' } },
    dom: domAt('0'),
    attached: true,
    out: O.slice(0, 3),
  },
  {
    title: 'Again: 2, still one render',
    caption: 'The box now holds 2, yet App has rendered only once and the page still shows 0. A ref is memory without a screen update.',
    line: 17,
    app: { state: 'idle', label: 'App render #1' },
    state: { label: 'shown: 0' },
    refs: { clicks: { label: 'clicks: 2', state: 'focus' }, input: { label: 'input: <input>', state: 'idle' } },
    dom: domAt('0'),
    attached: true,
    out: O.slice(0, 4),
  },
  {
    title: 'Click show: copy it into state',
    caption: 'show reads clicks.current (2) and calls setShown(2). This is a state change, so React queues an update and schedules a render.',
    line: 19,
    app: { state: 'dirty', label: 'App render #1' },
    state: { label: 'shown: 0→2', queued: true },
    refs: { clicks: { label: 'clicks: 2', state: 'focus' }, input: { label: 'input: <input>', state: 'idle' } },
    dom: domAt('0'),
    attached: true,
    out: O.slice(0, 4),
  },
  {
    title: 'Render #2 gets the same boxes',
    caption:
      'useRef ignores its argument now and returns the very same objects. clicks still holds 2, and input.current already points at the node from the last commit.',
    line: 7,
    app: { state: 'render', label: 'App render #2' },
    state: { label: 'shown: 2' },
    refs: { clicks: { label: 'clicks: 2', state: 'reused' }, input: { label: 'input: <input>', state: 'reused' } },
    dom: domAt('0'),
    attached: true,
    out: O,
  },
  {
    title: 'Commit: <p> shows 2',
    caption: 'Only the paragraph text changes. The effect has [] so it stays quiet, and the ref boxes were never touched by the render.',
    line: 26,
    app: { state: 'done', label: 'App render #2' },
    state: { label: 'shown: 2' },
    refs: { clicks: { label: 'clicks: 2', state: 'reused' }, input: { label: 'input: <input>', state: 'reused' } },
    dom: domAt('2', ['p']),
    attached: true,
    out: O,
  },
]
