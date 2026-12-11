import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Verified with scripts/run-react.mjs (React 19): three renders (count 0, 1, 2), then one second
 * after mount the [] interval logs 0 and the [count] interval logs 2.
 */
export const code = `import { useState, useEffect } from 'react';

function App() {
  const [count, setCount] = useState(0);
  console.log('render, count =', count);

  useEffect(() => {
    const id = setInterval(() => {
      console.log('[] tick reads', count);
    }, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      console.log('[count] tick reads', count);
    }, 1000);
    return () => clearInterval(id);
  }, [count]);

  return (
    <button onClick={() => setCount(count + 1)}>
      {count}
    </button>
  );
}

root.render(<App />);
// then: click twice, wait one second`

export type SnapId = 's1' | 's2' | 's3'

/** render: being rendered · focus: its handler or closure is in use · latest: the committed render · old: superseded */
export type SnapState = 'render' | 'focus' | 'latest' | 'old'

/** new: created this pass · kept: effect skipped, same interval · fire: callback running · idle: waiting */
export type TimerState = 'new' | 'kept' | 'fire' | 'idle'

export interface Timer {
  id: 'a' | 'b1' | 'b2' | 'b3'
  kind: 'a' | 'b'
  state: TimerState
  /** The render snapshot this interval's callback closes over. */
  of: SnapId
}

export interface Step extends BaseStep {
  /** What React holds on the fiber; queued = an update is waiting. */
  fiber: { label: string; queued?: boolean } | null
  snaps: Partial<Record<SnapId, SnapState>>
  timers: Timer[]
}

const R = ['render, count = 0', 'render, count = 1', 'render, count = 2']
const T = ['[] tick reads 0', '[count] tick reads 2']

export const steps: Step[] = [
  {
    title: 'root.render(<App />)',
    caption: 'Each render is a separate call of App. Watch each call keep its own count, and each closure keep the call it came from.',
    line: 28,
    fiber: null,
    snaps: {},
    timers: [],
    out: [],
  },
  {
    title: 'Render #1: count is 0',
    caption:
      'React keeps the state on the fiber and hands this call the current value. Inside render #1, count is a constant 0. Nothing can change it.',
    line: 5,
    fiber: { label: 'state: 0' },
    snaps: { s1: 'render' },
    timers: [],
    out: R.slice(0, 1),
  },
  {
    title: '[] effect starts an interval',
    caption: 'After the commit the effect runs. The arrow function passed to setInterval is a closure over render #1’s scope, so it sees count = 0.',
    line: 8,
    fiber: { label: 'state: 0' },
    snaps: { s1: 'latest' },
    timers: [{ id: 'a', kind: 'a', state: 'new', of: 's1' }],
    out: R.slice(0, 1),
  },
  {
    title: '[count] effect starts one too',
    caption: 'Same code, same closure over render #1. The only difference so far is the dependency array.',
    line: 15,
    fiber: { label: 'state: 0' },
    snaps: { s1: 'latest' },
    timers: [
      { id: 'a', kind: 'a', state: 'idle', of: 's1' },
      { id: 'b1', kind: 'b', state: 'new', of: 's1' },
    ],
    out: R.slice(0, 1),
  },
  {
    title: 'Click: setCount(0 + 1)',
    caption: 'The button’s handler also belongs to render #1, so count + 1 is 0 + 1. React queues 1 on the fiber. Render #1’s count stays 0.',
    line: 22,
    fiber: { label: 'state: 0→1', queued: true },
    snaps: { s1: 'focus' },
    timers: [
      { id: 'a', kind: 'a', state: 'idle', of: 's1' },
      { id: 'b1', kind: 'b', state: 'idle', of: 's1' },
    ],
    out: R.slice(0, 1),
  },
  {
    title: 'Render #2: count is 1',
    caption: 'A new call, a new scope, a new count. Render #1 is not updated; it is simply no longer the latest.',
    line: 5,
    fiber: { label: 'state: 1' },
    snaps: { s1: 'old', s2: 'render' },
    timers: [
      { id: 'a', kind: 'a', state: 'idle', of: 's1' },
      { id: 'b1', kind: 'b', state: 'idle', of: 's1' },
    ],
    out: R.slice(0, 2),
  },
  {
    title: '[] effect is skipped',
    caption: 'Its array is still [], so React does not run it again. The interval from render #1 keeps running, still pointing at count = 0.',
    line: 12,
    fiber: { label: 'state: 1' },
    snaps: { s1: 'old', s2: 'latest' },
    timers: [
      { id: 'a', kind: 'a', state: 'kept', of: 's1' },
      { id: 'b1', kind: 'b', state: 'idle', of: 's1' },
    ],
    out: R.slice(0, 2),
  },
  {
    title: '[count] effect re-subscribes',
    caption: '[0] became [1]. React runs the old cleanup, which clears render #1’s interval, then the effect from render #2 starts a fresh one over count = 1.',
    line: 19,
    fiber: { label: 'state: 1' },
    snaps: { s1: 'old', s2: 'latest' },
    timers: [
      { id: 'a', kind: 'a', state: 'kept', of: 's1' },
      { id: 'b2', kind: 'b', state: 'new', of: 's2' },
    ],
    out: R.slice(0, 2),
  },
  {
    title: 'Click: setCount(1 + 1)',
    caption: 'This click hits the handler render #2 attached, so it reads 1 and queues 2. Event handlers are fresh on every render, so they are rarely stale.',
    line: 22,
    fiber: { label: 'state: 1→2', queued: true },
    snaps: { s1: 'old', s2: 'focus' },
    timers: [
      { id: 'a', kind: 'a', state: 'idle', of: 's1' },
      { id: 'b2', kind: 'b', state: 'idle', of: 's2' },
    ],
    out: R.slice(0, 2),
  },
  {
    title: 'Render #3: count is 2',
    caption: 'Three renders now, holding 0, 1 and 2. Only render #3 matches the fiber.',
    line: 5,
    fiber: { label: 'state: 2' },
    snaps: { s1: 'old', s2: 'old', s3: 'render' },
    timers: [
      { id: 'a', kind: 'a', state: 'idle', of: 's1' },
      { id: 'b2', kind: 'b', state: 'idle', of: 's2' },
    ],
    out: R,
  },
  {
    title: 'Effects after render #3',
    caption: '[] is skipped again. [count] cleans up render #2’s interval and starts one over render #3. Nothing points at render #2 any more.',
    line: 19,
    fiber: { label: 'state: 2' },
    snaps: { s1: 'old', s3: 'latest' },
    timers: [
      { id: 'a', kind: 'a', state: 'kept', of: 's1' },
      { id: 'b3', kind: 'b', state: 'new', of: 's3' },
    ],
    out: R,
  },
  {
    title: 'One second: the [] tick',
    caption: 'The first interval fires. Its callback reads count from render #1, the only scope it ever had: 0. The screen says 2. This is a stale closure.',
    line: 9,
    fiber: { label: 'state: 2' },
    snaps: { s1: 'focus', s3: 'latest' },
    timers: [
      { id: 'a', kind: 'a', state: 'fire', of: 's1' },
      { id: 'b3', kind: 'b', state: 'idle', of: 's3' },
    ],
    out: [...R, ...T.slice(0, 1)],
  },
  {
    title: 'The [count] tick',
    caption:
      'This interval was created by the latest render, so it reads 2. Listing count in the array is fix one. Fix two: setCount(c => c + 1) needs no count at all. Fix three: read a ref.',
    line: 16,
    fiber: { label: 'state: 2' },
    snaps: { s1: 'old', s3: 'focus' },
    timers: [
      { id: 'a', kind: 'a', state: 'idle', of: 's1' },
      { id: 'b3', kind: 'b', state: 'fire', of: 's3' },
    ],
    out: [...R, ...T],
  },
]
