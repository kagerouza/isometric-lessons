import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with scripts/run-react.mjs (React 19): mount logs 3 renders then 2 subscribes, the click logs 2.
export const code = `import { useSyncExternalStore } from 'react';

let count = 0;
const listeners = new Set();
const store = {
  subscribe(fn) {
    listeners.add(fn);
    console.log('subscribe', listeners.size);
    return () => listeners.delete(fn);
  },
  getSnapshot: () => count,
  inc() {
    count++;
    listeners.forEach((fn) => fn());
  },
};

function Badge({ name }) {
  const n = useSyncExternalStore(
    store.subscribe, store.getSnapshot);
  console.log('render', name, n);
  return <b>{n}</b>;
}

function App() {
  console.log('render App');
  return (
    <>
      <button onClick={store.inc}>+1</button>
      <Badge name="Cart" />
      <Badge name="Menu" />
    </>
  );
}

root.render(<App />); // then: one click on +1`

export type NodeId = 'app' | 'cart' | 'menu'

/** idle: not rendering in this pass · render: running now · done: rendered in this pass · dirty: re-render scheduled */
export type NodeState = 'idle' | 'render' | 'done' | 'dirty'

export type Arrow =
  | { kind: 'read'; to: 'cart' | 'menu' } // getSnapshot during render
  | { kind: 'subscribe'; from: 'cart' | 'menu' } // listener added after commit
  | { kind: 'notify'; to: 'cart' | 'menu' } // store calls the listener

export interface Step extends BaseStep {
  nodes: Partial<Record<NodeId, NodeState>>
  /** The value each Badge last rendered with. */
  seen: { cart?: number; menu?: number }
  count: number
  /** count was just changed by code outside React. */
  countHot?: boolean
  listeners: ('cart' | 'menu')[]
  arrows: Arrow[]
}

const MOUNT = ['render App', 'render Cart 0', 'render Menu 0', 'subscribe 1', 'subscribe 2']
const MOUNTED = { count: 0, seen: { cart: 0, menu: 0 }, listeners: ['cart', 'menu'] as ('cart' | 'menu')[] }
const IDLE = { app: 'idle', cart: 'idle', menu: 'idle' } as const

export const steps: Step[] = [
  {
    title: 'A store outside React',
    caption:
      'count and listeners are plain module variables. React cannot see them change, so the store offers two things: subscribe, to be told about changes, and getSnapshot, to read the current value.',
    line: 3,
    nodes: {},
    seen: {},
    count: 0,
    listeners: [],
    arrows: [],
    out: [],
  },
  {
    title: 'App renders',
    caption: 'App does not read the store. It renders a button wired straight to store.inc and two Badge components.',
    line: 26,
    nodes: { app: 'render' },
    seen: {},
    count: 0,
    listeners: [],
    arrows: [],
    out: MOUNT.slice(0, 1),
  },
  {
    title: 'Cart reads a snapshot',
    caption: 'useSyncExternalStore calls getSnapshot during render and gets 0. React remembers this value to compare with later.',
    line: 19,
    nodes: { app: 'done', cart: 'render', menu: 'idle' },
    seen: { cart: 0 },
    count: 0,
    listeners: [],
    arrows: [{ kind: 'read', to: 'cart' }],
    out: MOUNT.slice(0, 2),
  },
  {
    title: 'Menu reads a snapshot',
    caption: 'The second Badge does the same and also reads 0. Both renders saw the same store value.',
    line: 21,
    nodes: { app: 'done', cart: 'done', menu: 'render' },
    seen: { cart: 0, menu: 0 },
    count: 0,
    listeners: [],
    arrows: [{ kind: 'read', to: 'menu' }],
    out: MOUNT.slice(0, 3),
  },
  {
    title: 'Commit, still not subscribed',
    caption: 'React writes the DOM. Nobody has subscribed yet: rendering must stay free of side effects, so subscribing waits until after the commit.',
    line: 36,
    nodes: { app: 'done', cart: 'done', menu: 'done' },
    seen: { cart: 0, menu: 0 },
    count: 0,
    listeners: [],
    arrows: [],
    out: MOUNT.slice(0, 3),
  },
  {
    title: 'Cart subscribes',
    caption:
      'In an effect after commit, React calls store.subscribe with a listener for Cart. It also checks getSnapshot once more, in case the store changed in between.',
    line: 8,
    nodes: IDLE,
    seen: { cart: 0, menu: 0 },
    count: 0,
    listeners: ['cart'],
    arrows: [{ kind: 'subscribe', from: 'cart' }],
    out: MOUNT.slice(0, 4),
  },
  {
    title: 'Menu subscribes',
    caption: 'Each component that calls the hook gets its own listener. The Set now holds two functions. App has none: it never read the store.',
    line: 8,
    nodes: IDLE,
    ...MOUNTED,
    arrows: [{ kind: 'subscribe', from: 'menu' }],
    out: MOUNT,
  },
  {
    title: 'Click: count++',
    caption: 'The click runs store.inc. count becomes 1. This is plain JavaScript: no setState, so React knows nothing yet.',
    line: 13,
    nodes: IDLE,
    ...MOUNTED,
    count: 1,
    countHot: true,
    arrows: [],
    out: MOUNT,
  },
  {
    title: 'The store notifies',
    caption:
      'inc calls every listener. Each one asks getSnapshot for the new value, compares it with Object.is to the one it rendered with (0 vs 1) and schedules a re-render of its own component.',
    line: 14,
    nodes: { app: 'idle', cart: 'dirty', menu: 'dirty' },
    ...MOUNTED,
    count: 1,
    countHot: true,
    arrows: [
      { kind: 'notify', to: 'cart' },
      { kind: 'notify', to: 'menu' },
    ],
    out: MOUNT,
  },
  {
    title: 'Cart re-renders',
    caption: 'Only the subscribed components run; React bails out of everything above them. Cart calls getSnapshot again and reads 1.',
    line: 21,
    nodes: { app: 'idle', cart: 'render', menu: 'dirty' },
    ...MOUNTED,
    count: 1,
    seen: { cart: 1, menu: 0 },
    arrows: [{ kind: 'read', to: 'cart' }],
    out: [...MOUNT, 'render Cart 1'],
  },
  {
    title: 'Menu re-renders',
    caption: 'Menu reads 1 too. Both updates were scheduled in the same synchronous lane, so they render in one pass.',
    line: 21,
    nodes: { app: 'idle', cart: 'done', menu: 'render' },
    ...MOUNTED,
    count: 1,
    seen: { cart: 1, menu: 1 },
    arrows: [{ kind: 'read', to: 'menu' }],
    out: [...MOUNT, 'render Cart 1', 'render Menu 1'],
  },
  {
    title: 'Commit: only subscribers rendered',
    caption: 'Both <b> elements show 1. App never re-rendered: a store change reaches the components that subscribed, and their children, nothing above.',
    line: 22,
    nodes: { app: 'idle', cart: 'done', menu: 'done' },
    ...MOUNTED,
    count: 1,
    seen: { cart: 1, menu: 1 },
    arrows: [],
    out: [...MOUNT, 'render Cart 1', 'render Menu 1'],
  },
  {
    title: 'No tearing',
    caption:
      'A concurrent render can pause between Cart and Menu. If the store changed in that gap, Cart would show 0 and Menu 1: tearing. This hook detects the change and redoes the render synchronously.',
    line: 20,
    nodes: { app: 'idle', cart: 'done', menu: 'done' },
    ...MOUNTED,
    count: 1,
    seen: { cart: 1, menu: 1 },
    arrows: [],
    out: [...MOUNT, 'render Cart 1', 'render Menu 1'],
  },
]
