import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Verified with scripts/run-react.mjs (React 19, no compiler): mount logs 4 lines; the Stable click
 * logs 2 (Stable is skipped); the total click logs 3 (useMemo recomputes, Stable skipped again).
 */
export const code = `import { memo, useCallback, useMemo, useState }
  from 'react';
const inc = (v) => v + 1;

const Child = memo(function Child({ name, onPick }) {
  console.log('render', name);
  return <button onClick={onPick}>{name}</button>;
});

function App() {
  const [n, setN] = useState(0);
  const [max, setMax] = useState(3);
  console.log('render App, n =', n);

  const total = useMemo(() => {
    console.log('compute total to', max);
    return (max * (max + 1)) / 2;
  }, [max]);

  const bump = useCallback(() => setN(inc), []);
  const bumpInline = () => setN(inc);

  return (
    <>
      <Child name="Stable" onPick={bump} />
      <Child name="Inline" onPick={bumpInline} />
      <button onClick={() => setMax(max + 1)}>
        total {total}
      </button>
    </>
  );
}

root.render(<App />);
// then: click Stable, then click "total"`

export type NodeId = 'app' | 'stable' | 'inline'
/** idle · render: running now · done: rendered this pass · skip: memo reused · dirty: update queued */
export type NodeState = 'idle' | 'render' | 'done' | 'skip' | 'dirty'

export type SlotId = 'memo' | 'cb'
/** compute: callback runs and result is stored · reused: deps equal, cached value returned · idle */
export type SlotState = 'compute' | 'reused' | 'idle'

/** The onPick prop each child receives: same reference as last render, a new one, or not compared. */
export type PropState = 'same' | 'new' | 'idle'

export interface Step extends BaseStep {
  nodes: Partial<Record<NodeId, NodeState>>
  slots: Partial<Record<SlotId, { label: string; state: SlotState }>>
  props: Partial<Record<'stable' | 'inline', { label: string; state: PropState }>>
}

const M = ['render App, n = 0', 'compute total to 3', 'render Stable', 'render Inline']
const C1 = ['render App, n = 1', 'render Inline']
const C2 = ['render App, n = 1', 'compute total to 4', 'render Inline']

const memo6 = (state: SlotState) => ({ label: 'total=6 [3]', state })
const memo10 = (state: SlotState) => ({ label: 'total=10 [4]', state })
const cb = (state: SlotState) => ({ label: 'bump=fn1 []', state })
const p = (label: string, state: PropState) => ({ label: `onPick ${label}`, state })

export const steps: Step[] = [
  {
    title: 'root.render(<App />)',
    caption: 'Three caches are in play: useMemo stores a value, useCallback stores a function, memo stores a component’s last render. Each is keyed by what it compares.',
    line: 34,
    nodes: {},
    slots: {},
    props: {},
    out: [],
  },
  {
    title: 'App renders',
    caption: 'App runs with n = 0 and max = 3.',
    line: 13,
    nodes: { app: 'render' },
    slots: {},
    props: {},
    out: M.slice(0, 1),
  },
  {
    title: 'useMemo: first call computes',
    caption: 'No cache yet, so React calls the function, gets 6, and stores the pair: value 6, deps [3].',
    line: 16,
    nodes: { app: 'render' },
    slots: { memo: memo6('compute') },
    props: {},
    out: M.slice(0, 2),
  },
  {
    title: 'useCallback stores a function',
    caption:
      'useCallback does not call anything. It stores the function itself with its deps []. bumpInline is just a new arrow function, created fresh by this render.',
    line: 20,
    nodes: { app: 'render' },
    slots: { memo: memo6('idle'), cb: cb('compute') },
    props: {},
    out: M.slice(0, 2),
  },
  {
    title: 'Stable renders',
    caption: 'memo has no previous props to compare on mount, so both children render. Stable gets fn1 from the cache.',
    line: 6,
    nodes: { app: 'done', stable: 'render', inline: 'idle' },
    slots: { memo: memo6('idle'), cb: cb('idle') },
    props: { stable: p('fn1', 'idle') },
    out: M.slice(0, 3),
  },
  {
    title: 'Inline renders',
    caption: 'Inline gets this render’s arrow function. Call it fn2.',
    line: 6,
    nodes: { app: 'done', stable: 'done', inline: 'render' },
    slots: { memo: memo6('idle'), cb: cb('idle') },
    props: { stable: p('fn1', 'idle'), inline: p('fn2', 'idle') },
    out: M,
  },
  {
    title: 'Click Stable: setN(inc)',
    caption: 'fn1 runs and queues an update on App. The render starts at App, as always.',
    line: 20,
    nodes: { app: 'dirty', stable: 'idle', inline: 'idle' },
    slots: { memo: memo6('idle'), cb: cb('idle') },
    props: { stable: p('fn1', 'idle'), inline: p('fn2', 'idle') },
    out: M,
  },
  {
    title: 'App re-renders',
    caption: 'App runs top to bottom again with n = 1. Every line executes, including the arrow functions passed to useMemo and useCallback.',
    line: 13,
    nodes: { app: 'render', stable: 'idle', inline: 'idle' },
    slots: { memo: memo6('idle'), cb: cb('idle') },
    props: { stable: p('fn1', 'idle'), inline: p('fn2', 'idle') },
    out: [...M, ...C1.slice(0, 1)],
  },
  {
    title: 'useMemo: [3] equals [3]',
    caption: 'React compares each dependency with Object.is. max is still 3, so it returns the stored 6 and never calls the function. No log.',
    line: 18,
    nodes: { app: 'render', stable: 'idle', inline: 'idle' },
    slots: { memo: memo6('reused'), cb: cb('idle') },
    props: { stable: p('fn1', 'idle'), inline: p('fn2', 'idle') },
    out: [...M, ...C1.slice(0, 1)],
  },
  {
    title: 'useCallback: same fn1',
    caption:
      'A new arrow was created on this line, but [] matches [], so React hands back the stored fn1 and drops the new one. bumpInline, uncached, is a brand-new fn3.',
    line: 20,
    nodes: { app: 'render', stable: 'idle', inline: 'idle' },
    slots: { memo: memo6('idle'), cb: cb('reused') },
    props: { stable: p('fn1', 'same'), inline: p('fn3', 'new') },
    out: [...M, ...C1.slice(0, 1)],
  },
  {
    title: 'memo skips Stable',
    caption: 'memo compares name and onPick with Object.is. Both are identical to last time, so React reuses Stable’s previous result.',
    line: 5,
    nodes: { app: 'done', stable: 'skip', inline: 'idle' },
    slots: { memo: memo6('idle'), cb: cb('idle') },
    props: { stable: p('fn1', 'same'), inline: p('fn3', 'new') },
    out: [...M, ...C1.slice(0, 1)],
  },
  {
    title: 'memo cannot skip Inline',
    caption: 'fn3 is not fn2. The functions do the same thing, but Object.is compares references, so Inline renders. memo bought nothing here.',
    line: 6,
    nodes: { app: 'done', stable: 'skip', inline: 'render' },
    slots: { memo: memo6('idle'), cb: cb('idle') },
    props: { stable: p('fn1', 'same'), inline: p('fn3', 'new') },
    out: [...M, ...C1],
  },
  {
    title: 'Click total: setMax(4)',
    caption: 'This time the update changes a dependency.',
    line: 27,
    nodes: { app: 'dirty', stable: 'idle', inline: 'idle' },
    slots: { memo: memo6('idle'), cb: cb('idle') },
    props: { stable: p('fn1', 'idle'), inline: p('fn3', 'idle') },
    out: [...M, ...C1],
  },
  {
    title: 'useMemo: [3] became [4]',
    caption: 'App renders with max = 4. The dependency changed, so React calls the function again and replaces the cache entry: 10 for [4].',
    line: 16,
    nodes: { app: 'render', stable: 'idle', inline: 'idle' },
    slots: { memo: memo10('compute'), cb: cb('reused') },
    props: { stable: p('fn1', 'same'), inline: p('fn4', 'new') },
    out: [...M, ...C1, ...C2.slice(0, 2)],
  },
  {
    title: 'Stable skipped, Inline renders',
    caption:
      'Same story as before: fn1 is stable, so Stable is skipped; Inline gets fn4 and renders. Only the <button> text changes in the DOM.',
    line: 6,
    nodes: { app: 'done', stable: 'skip', inline: 'render' },
    slots: { memo: memo10('idle'), cb: cb('idle') },
    props: { stable: p('fn1', 'same'), inline: p('fn4', 'new') },
    out: [...M, ...C1, ...C2],
  },
  {
    title: 'What the React Compiler changes',
    caption:
      'Built with the React Compiler, App would be rewritten at build time to cache bumpInline and the JSX too, so Inline would be skipped as well. This sample ran without it.',
    line: 21,
    nodes: { app: 'done', stable: 'skip', inline: 'done' },
    slots: { memo: memo10('idle'), cb: cb('idle') },
    props: { stable: p('fn1', 'same'), inline: p('fn4', 'new') },
    out: [...M, ...C1, ...C2],
  },
]
