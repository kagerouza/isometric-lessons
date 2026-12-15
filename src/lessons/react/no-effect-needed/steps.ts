import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with scripts/run-react.mjs (React 19), three runs, same output. The driver (hidden) renders
// <App items={[1, 2]} user="ana" />, waits for effects, then renders <App items={[1, 2, 3]} user="ben" />.
export const code = `import { useEffect, useState } from 'react';
const n = { Total: 0, Sum: 0, Draft: 0, Fresh: 0 };

function Total({ items }) { // effect copies a value
  const [total, setTotal] = useState(0);
  useEffect(() => {
    setTotal(items.reduce((a, b) => a + b, 0));
  }, [items]);
  console.log(\`Total #\${++n.Total}\`, total);
}
function Sum({ items }) { // render computes it
  const total = items.reduce((a, b) => a + b, 0);
  console.log(\`Sum #\${++n.Sum}\`, total);
}
function Draft({ user }) { // effect resets state
  const [text, setText] = useState('hi ' + user);
  useEffect(() => setText('hi ' + user), [user]);
  console.log(\`Draft #\${++n.Draft}\`, user, text);
}
function Fresh({ user }) { // key resets state
  const [text] = useState('hi ' + user);
  console.log(\`Fresh #\${++n.Fresh}\`, user, text);
}
function App({ items, user }) {
  return (<>
    <Total items={items} /><Sum items={items} />
    <Draft user={user} />
    <Fresh key={user} user={user} />
  </>);
}
// then: <App items={[1, 2]} user="ana" />,
// then <App items={[1, 2, 3]} user="ben" />`

export type NodeId = 'total' | 'sum' | 'draft' | 'fresh'

/** idle: not rendering now · render: running now · done: rendered this pass · dirty: an effect queued a state update */
export type NodeState = 'idle' | 'render' | 'done' | 'dirty'

export interface Node {
  state: NodeState
  /** How many times this component has rendered so far (the #n in the log). */
  count: number
}

export interface Shown {
  text: string
  /** The committed screen shows a value that does not match the props. */
  stale?: boolean
  /** Written to the DOM in this step. */
  flash?: boolean
}

export interface Step extends BaseStep {
  app: NodeState
  nodes: Partial<Record<NodeId, Node>>
  /** Fresh's key: a new key means a new Fresh instance. */
  freshKey: 'ana' | 'ben'
  dom: Partial<Record<NodeId, Shown>>
}

const OUT = [
  'Total #1 0',
  'Sum #1 3',
  'Draft #1 ana hi ana',
  'Fresh #1 ana hi ana',
  'Total #2 3',
  'Total #3 3',
  'Sum #2 6',
  'Draft #2 ben hi ana',
  'Fresh #2 ben hi ben',
  'Total #4 6',
  'Draft #3 ben hi ben',
]

const node = (state: NodeState, count: number): Node => ({ state, count })

export const steps: Step[] = [
  {
    title: 'First render: Total starts at 0',
    caption:
      'App renders its four children. Total keeps the sum in state, and state starts at 0. The effect that will fix it has not run yet, so this render returns the wrong number.',
    line: 9,
    app: 'done',
    nodes: { total: node('render', 1), sum: node('idle', 0), draft: node('idle', 0), fresh: node('idle', 0) },
    freshKey: 'ana',
    dom: {},
    out: OUT.slice(0, 1),
  },
  {
    title: 'Sum computes 3 on the spot',
    caption: 'Sum adds the items while rendering. There is nothing to sync: the value is right the first time.',
    line: 12,
    app: 'done',
    nodes: { total: node('done', 1), sum: node('render', 1), draft: node('idle', 0), fresh: node('idle', 0) },
    freshKey: 'ana',
    dom: {},
    out: OUT.slice(0, 2),
  },
  {
    title: 'Draft and Fresh start at "hi ana"',
    caption:
      'Both keep a draft message in state, started from the user prop. On mount they agree. The difference shows up only when user changes.',
    line: 21,
    app: 'done',
    nodes: { total: node('done', 1), sum: node('done', 1), draft: node('done', 1), fresh: node('render', 1) },
    freshKey: 'ana',
    dom: {},
    out: OUT.slice(0, 4),
  },
  {
    title: 'Commit, then effects',
    caption:
      'React writes the DOM: the user can now see "total 0". Then the effects run. Total queues setTotal(3). Draft sets the value it already has, so React bails out.',
    line: 7,
    app: 'idle',
    nodes: { total: node('dirty', 1), sum: node('idle', 1), draft: node('idle', 1), fresh: node('idle', 1) },
    freshKey: 'ana',
    dom: {
      total: { text: 'total 0', stale: true, flash: true },
      sum: { text: 'sum 3', flash: true },
      draft: { text: 'hi ana', flash: true },
      fresh: { text: 'hi ana', flash: true },
    },
    out: OUT.slice(0, 4),
  },
  {
    title: 'Total #2: a render just to catch up',
    caption: 'Total renders a second time to show 3. Sum got there in one render; Total needed two and a wrong frame in between.',
    line: 9,
    app: 'idle',
    nodes: { total: node('render', 2), sum: node('idle', 1), draft: node('idle', 1), fresh: node('idle', 1) },
    freshKey: 'ana',
    dom: { total: { text: 'total 3', flash: true }, sum: { text: 'sum 3' }, draft: { text: 'hi ana' }, fresh: { text: 'hi ana' } },
    out: OUT.slice(0, 5),
  },
  {
    title: 'New props: items [1, 2, 3], user ben',
    caption:
      'App renders with new props. Total #3 still reads its old state, 3. Sum #2 computes 6 straight from the new items.',
    line: 13,
    app: 'done',
    nodes: { total: node('done', 3), sum: node('render', 2), draft: node('idle', 1), fresh: node('idle', 1) },
    freshKey: 'ana',
    dom: { total: { text: 'total 3' }, sum: { text: 'sum 3' }, draft: { text: 'hi ana' }, fresh: { text: 'hi ana' } },
    out: OUT.slice(0, 7),
  },
  {
    title: 'Draft #2: ben, but "hi ana"',
    caption:
      'Same component in the same place, so React keeps its state. The prop says ben, the state still says "hi ana". The effect that resets it has not run.',
    line: 18,
    app: 'done',
    nodes: { total: node('done', 3), sum: node('done', 2), draft: node('render', 2), fresh: node('idle', 1) },
    freshKey: 'ana',
    dom: { total: { text: 'total 3' }, sum: { text: 'sum 3' }, draft: { text: 'hi ana' }, fresh: { text: 'hi ana' } },
    out: OUT.slice(0, 8),
  },
  {
    title: 'Fresh: a new key, a new component',
    caption:
      'Fresh had key "ana" and now has key "ben". To React that is a different component: it unmounts the old one with its state and mounts a new one, which starts at "hi ben".',
    line: 28,
    app: 'done',
    nodes: { total: node('done', 3), sum: node('done', 2), draft: node('done', 2), fresh: node('render', 2) },
    freshKey: 'ben',
    dom: { total: { text: 'total 3' }, sum: { text: 'sum 3' }, draft: { text: 'hi ana' }, fresh: { text: 'hi ana' } },
    out: OUT.slice(0, 9),
  },
  {
    title: 'Commit: two wrong values on screen',
    caption:
      'This frame shows total 3 for [1, 2, 3] and "hi ana" for ben. Then the effects run and queue setTotal(6) and setText("hi ben"). Sum and Fresh are already right.',
    line: 17,
    app: 'idle',
    nodes: { total: node('dirty', 3), sum: node('idle', 2), draft: node('dirty', 2), fresh: node('idle', 2) },
    freshKey: 'ben',
    dom: {
      total: { text: 'total 3', stale: true },
      sum: { text: 'sum 6', flash: true },
      draft: { text: 'hi ana', stale: true },
      fresh: { text: 'hi ben', flash: true },
    },
    out: OUT.slice(0, 9),
  },
  {
    title: 'The extra pass: 4 + 3 renders vs 2 + 2',
    caption:
      'Total #4 and Draft #3 render to catch up. Count the log: the effect versions rendered 4 and 3 times, Sum and Fresh twice each, and they never showed a wrong value.',
    line: 9,
    app: 'idle',
    nodes: { total: node('done', 4), sum: node('idle', 2), draft: node('done', 3), fresh: node('idle', 2) },
    freshKey: 'ben',
    dom: {
      total: { text: 'total 6', flash: true },
      sum: { text: 'sum 6' },
      draft: { text: 'hi ben', flash: true },
      fresh: { text: 'hi ben' },
    },
    out: OUT,
  },
]
