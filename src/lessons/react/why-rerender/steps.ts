import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with scripts/run-react.mjs (React 19): mount logs 4 renders, the click logs 3.
export const code = `import { memo, useState } from 'react';

function App() {
  const [count, setCount] = useState(0);
  console.log('render App');
  const add = () => setCount(count + 1);
  return (
    <>
      <Counter count={count} add={add} />
      <Sidebar />
      <Footer />
    </>
  );
}

function Counter({ count, add }) {
  console.log('render Counter');
  return <button onClick={add}>{count}</button>;
}

function Sidebar() {
  console.log('render Sidebar');
  return <aside>links</aside>;
}

const Footer = memo(function Footer() {
  console.log('render Footer');
  return <footer>©</footer>;
});

root.render(<App />); // then: one click on the button`

export type NodeId = 'app' | 'counter' | 'sidebar' | 'footer'

/**
 * idle: exists, not rendering in this pass · render: running now · done: rendered in this pass
 * skip: memo reused last result · dirty: has a queued state update
 */
export type NodeState = 'idle' | 'render' | 'done' | 'skip' | 'dirty'

export type DomId = 'button' | 'aside' | 'footer'

export interface Step extends BaseStep {
  nodes: Partial<Record<NodeId, NodeState>>
  dom: { id: DomId; text: string; flash?: boolean }[]
}

const MOUNT = ['render App', 'render Counter', 'render Sidebar', 'render Footer']
const domAt = (count: string, flash: DomId[] = []) =>
  (
    [
      { id: 'button', text: `<button>${count}` },
      { id: 'aside', text: '<aside>' },
      { id: 'footer', text: '<footer>' },
    ] as const
  ).map((d) => ({ ...d, flash: flash.includes(d.id) }))

export const steps: Step[] = [
  {
    title: 'root.render(<App />)',
    caption: 'React starts at the root. Nothing exists yet: no component has run and the page is empty.',
    line: 31,
    nodes: {},
    dom: [],
    out: [],
  },
  {
    title: 'App renders',
    caption: 'Rendering a component means calling it. App runs top to bottom, reads count = 0 from useState and logs.',
    line: 5,
    nodes: { app: 'render' },
    dom: [],
    out: MOUNT.slice(0, 1),
  },
  {
    title: 'App returns a description',
    caption:
      'The JSX is just three element objects with their props. React has not called Counter, Sidebar or Footer yet; it will visit them one by one.',
    line: 9,
    nodes: { app: 'done', counter: 'idle', sidebar: 'idle', footer: 'idle' },
    dom: [],
    out: MOUNT.slice(0, 1),
  },
  {
    title: 'Counter renders',
    caption: 'Counter is called with count = 0 and returns a <button> description.',
    line: 17,
    nodes: { app: 'done', counter: 'render', sidebar: 'idle', footer: 'idle' },
    dom: [],
    out: MOUNT.slice(0, 2),
  },
  {
    title: 'Sidebar renders',
    caption: 'Sidebar takes no props. On the first render everything runs once.',
    line: 22,
    nodes: { app: 'done', counter: 'done', sidebar: 'render', footer: 'idle' },
    dom: [],
    out: MOUNT.slice(0, 3),
  },
  {
    title: 'Footer renders',
    caption: 'Footer is wrapped in memo, but on mount there are no old props to compare with, so it renders too.',
    line: 27,
    nodes: { app: 'done', counter: 'done', sidebar: 'done', footer: 'render' },
    dom: [],
    out: MOUNT,
  },
  {
    title: 'Commit',
    caption:
      'The render phase is over and React commits: it creates the three DOM nodes in one go. Only now does the page change.',
    line: 31,
    nodes: { app: 'done', counter: 'done', sidebar: 'done', footer: 'done' },
    dom: domAt('0', ['button', 'aside', 'footer']),
    out: MOUNT,
  },
  {
    title: 'Click: setCount(1)',
    caption:
      'The click calls add, which calls setCount(count + 1). React queues the update on App and schedules a render. Nothing has re-run yet.',
    line: 6,
    nodes: { app: 'dirty', counter: 'idle', sidebar: 'idle', footer: 'idle' },
    dom: domAt('0'),
    out: MOUNT,
  },
  {
    title: 'App re-renders',
    caption: 'App is called again and now reads count = 1. Because App rendered, every child it returns renders by default.',
    line: 5,
    nodes: { app: 'render', counter: 'idle', sidebar: 'idle', footer: 'idle' },
    dom: domAt('0'),
    out: [...MOUNT, 'render App'],
  },
  {
    title: 'Counter re-renders',
    caption: 'Its count prop went from 0 to 1, so this render is needed: the button has to show the new number.',
    line: 17,
    nodes: { app: 'done', counter: 'render', sidebar: 'idle', footer: 'idle' },
    dom: domAt('0'),
    out: [...MOUNT, 'render App', 'render Counter'],
  },
  {
    title: 'Sidebar re-renders anyway',
    caption:
      'Sidebar has no props and nothing about it changed, but its parent rendered, so it runs again. That is the default, not a bug.',
    line: 22,
    nodes: { app: 'done', counter: 'done', sidebar: 'render', footer: 'idle' },
    dom: domAt('0'),
    out: [...MOUNT, 'render App', 'render Counter', 'render Sidebar'],
  },
  {
    title: 'memo skips Footer',
    caption:
      'memo compares the new props with the old ones using Object.is. Both are empty, so React reuses the last result and skips Footer and everything below it.',
    line: 26,
    nodes: { app: 'done', counter: 'done', sidebar: 'done', footer: 'skip' },
    dom: domAt('0'),
    out: [...MOUNT, 'render App', 'render Counter', 'render Sidebar'],
  },
  {
    title: 'Commit: one text change',
    caption:
      'React compares the new output with the old. Only the button text differs, so that is the only DOM write. Sidebar rendered, yet its <aside> was never touched.',
    line: 18,
    nodes: { app: 'done', counter: 'done', sidebar: 'done', footer: 'skip' },
    dom: domAt('1', ['button']),
    out: [...MOUNT, 'render App', 'render Counter', 'render Sidebar'],
  },
]
