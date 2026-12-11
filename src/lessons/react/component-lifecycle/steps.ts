import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with scripts/run-react.mjs (React 19): mount 4 lines, first click 4, second click 2.
export const code = `import { useEffect, useState } from 'react';

function Child({ n }) {
  console.log('render Child', n);
  useEffect(() => {
    console.log('Child effect', n);
    return () => console.log('Child cleanup', n);
  }, [n]);
  return <p>{n}</p>;
}

function App() {
  const [n, setN] = useState(0);
  console.log('render App', n);
  useEffect(() => {
    console.log('App effect');
    return () => console.log('App cleanup');
  }, []);
  return (
    <>
      <button onClick={() => setN(n + 1)}>+1</button>
      {n < 2 && <Child n={n} />}
    </>
  );
}

root.render(<App />); // then: two clicks on +1`

export type NodeId = 'app' | 'child'

/** idle: mounted, not rendering · render: running now · done: rendered this pass · dirty: update queued */
export type NodeState = 'idle' | 'render' | 'done' | 'dirty'

/**
 * wait: committed, effect not run yet · run: effect body running · cleanup: cleanup running
 * live: effect set up and still in place (kept across renders)
 */
export type FxState = 'wait' | 'run' | 'cleanup' | 'live'

export type DomId = 'button' | 'p'

export type Phase = 'mount' | 'update' | 'unmount'

export interface Step extends BaseStep {
  phase: Phase
  nodes: Partial<Record<NodeId, NodeState>>
  fx: Partial<Record<NodeId, FxState>>
  dom: { id: DomId; text: string; flash?: boolean }[]
}

const MOUNT = ['render App 0', 'render Child 0', 'Child effect 0', 'App effect']
const C1 = [...MOUNT, 'render App 1', 'render Child 1', 'Child cleanup 0', 'Child effect 1']
const C2 = [...C1, 'render App 2', 'Child cleanup 1']

const domAt = (n: string | null, flash: DomId[] = []) =>
  [
    { id: 'button' as const, text: '<button>+1' },
    ...(n === null ? [] : [{ id: 'p' as const, text: `<p>${n}` }]),
  ].map((d) => ({ ...d, flash: flash.includes(d.id) }))

export const steps: Step[] = [
  {
    title: 'root.render(<App />)',
    caption: 'Nothing is mounted yet. Mounting means: render the component for the first time, put its DOM on the page, then run its effects.',
    line: 27,
    phase: 'mount',
    nodes: {},
    fx: {},
    dom: [],
    out: [],
  },
  {
    title: 'App renders',
    caption: 'React calls App. useState creates n = 0. useEffect does not run the effect; it only records it for later.',
    line: 14,
    phase: 'mount',
    nodes: { app: 'render' },
    fx: {},
    dom: [],
    out: MOUNT.slice(0, 1),
  },
  {
    title: 'Child renders',
    caption: 'n < 2 is true, so App returned a <Child n={0} /> element and React calls Child. Its effect is recorded too, still not run.',
    line: 4,
    phase: 'mount',
    nodes: { app: 'done', child: 'render' },
    fx: {},
    dom: [],
    out: MOUNT.slice(0, 2),
  },
  {
    title: 'Commit: DOM goes in',
    caption: 'Both renders are done. React inserts <button> and <p>0 into the page. The two effects are now queued and run after the browser paints.',
    line: 9,
    phase: 'mount',
    nodes: { app: 'done', child: 'done' },
    fx: { app: 'wait', child: 'wait' },
    dom: domAt('0', ['button', 'p']),
    out: MOUNT.slice(0, 2),
  },
  {
    title: 'Child effect runs first',
    caption: 'Effects run bottom-up: children before parents. When the parent effect runs, it can rely on every child being fully set up.',
    line: 6,
    phase: 'mount',
    nodes: { app: 'done', child: 'done' },
    fx: { app: 'wait', child: 'run' },
    dom: domAt('0'),
    out: MOUNT.slice(0, 3),
  },
  {
    title: 'Then App effect',
    caption: 'The parent effect runs last. Both components are now mounted: rendered, in the DOM, with live effects.',
    line: 16,
    phase: 'mount',
    nodes: { app: 'idle', child: 'idle' },
    fx: { app: 'run', child: 'live' },
    dom: domAt('0'),
    out: MOUNT,
  },
  {
    title: 'Click: setN(1)',
    caption: 'An update begins. The click queues new state on App. Mounted components keep their state and effects between renders.',
    line: 21,
    phase: 'update',
    nodes: { app: 'dirty', child: 'idle' },
    fx: { app: 'live', child: 'live' },
    dom: domAt('0'),
    out: MOUNT,
  },
  {
    title: 'App re-renders',
    caption: 'App runs with n = 1. Its effect has [] as dependencies: nothing to compare, so React keeps the old effect and will not re-run it.',
    line: 14,
    phase: 'update',
    nodes: { app: 'render', child: 'idle' },
    fx: { app: 'live', child: 'live' },
    dom: domAt('0'),
    out: C1.slice(0, 5),
  },
  {
    title: 'Child re-renders',
    caption: 'Same Child, same position, so this is an update, not a new mount. Its dependency n changed from 0 to 1, so its effect must re-sync.',
    line: 4,
    phase: 'update',
    nodes: { app: 'done', child: 'render' },
    fx: { app: 'live', child: 'live' },
    dom: domAt('0'),
    out: C1.slice(0, 6),
  },
  {
    title: 'Commit: <p> text',
    caption: 'React writes the new text into the existing <p>. Child\'s effect is queued again; App\'s is not.',
    line: 9,
    phase: 'update',
    nodes: { app: 'done', child: 'done' },
    fx: { app: 'live', child: 'wait' },
    dom: domAt('1', ['p']),
    out: C1.slice(0, 6),
  },
  {
    title: 'Old cleanup first',
    caption: 'Before the new effect runs, React calls the cleanup from the previous one. It still sees n = 0: each effect closes over its own render.',
    line: 7,
    phase: 'update',
    nodes: { app: 'idle', child: 'idle' },
    fx: { app: 'live', child: 'cleanup' },
    dom: domAt('1'),
    out: C1.slice(0, 7),
  },
  {
    title: 'Then the new effect',
    caption: 'Now the effect from this render runs with n = 1. Cleanup, then effect: always in that order, once per dependency change.',
    line: 6,
    phase: 'update',
    nodes: { app: 'idle', child: 'idle' },
    fx: { app: 'live', child: 'run' },
    dom: domAt('1'),
    out: C1,
  },
  {
    title: 'Click: setN(2)',
    caption: 'Second click. App gets n = 2 queued.',
    line: 21,
    phase: 'update',
    nodes: { app: 'dirty', child: 'idle' },
    fx: { app: 'live', child: 'live' },
    dom: domAt('1'),
    out: C1,
  },
  {
    title: 'App renders, no Child',
    caption: 'n < 2 is now false, so App returns false in Child\'s slot. Child is not called at all: it is about to be unmounted.',
    line: 22,
    phase: 'unmount',
    nodes: { app: 'render', child: 'idle' },
    fx: { app: 'live', child: 'live' },
    dom: domAt('1'),
    out: C2.slice(0, 9),
  },
  {
    title: 'Unmount: <p> removed',
    caption: 'In the commit React removes the <p> from the page and runs Child\'s last cleanup. There is no new effect after it.',
    line: 7,
    phase: 'unmount',
    nodes: { app: 'done', child: 'idle' },
    fx: { app: 'live', child: 'cleanup' },
    dom: domAt(null),
    out: C2,
  },
  {
    title: 'Child is gone',
    caption: 'Its state and effects are discarded. App stays mounted with its effect live; "App cleanup" would only print when App itself unmounts.',
    line: 17,
    phase: 'unmount',
    nodes: { app: 'idle' },
    fx: { app: 'live' },
    dom: domAt(null),
    out: C2,
  },
]
