import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with scripts/run-react.mjs (React 19.3): the full run logs the nine lines in OUT, in this
// order. The extra "render User / render Posts / fallback posts" before 500 ms is React 19's
// pre-warm pass of the suspended tree. The screen shows "loading page…" until 500 ms,
// "Ada + loading posts…" until 1500 ms, then the full page.
export const code = `import { Suspense, use } from 'react';

const wait = (v, ms) =>
  new Promise((r) => setTimeout(() => r(v), ms));
const userP = wait('Ada', 500);
const postsP = wait(3, 1500);

function App() {
  return (
    <Suspense fallback={<Spinner of="page" />}>
      <User />
      <Suspense fallback={<Spinner of="posts" />}>
        <Posts />
      </Suspense>
    </Suspense>
  );
}

function User() {
  console.log('render User');
  const name = use(userP);
  return <h1>{name}</h1>;
}

function Posts() {
  console.log('render Posts');
  const n = use(postsP);
  return <p>{n} posts</p>;
}

function Spinner({ of }) {
  console.log('fallback', of);
  return <p>loading {of}…</p>;
}

root.render(<App />); // then: wait 2 seconds`

export type NodeId = 'app' | 'outer' | 'user' | 'inner' | 'posts'

/**
 * idle: in the tree, not rendering · render: running now · done: rendered
 * suspended: threw on a pending promise · fallback: boundary is showing its fallback
 */
export type NodeState = 'idle' | 'render' | 'done' | 'suspended' | 'fallback'

export type PromiseId = 'userP' | 'postsP'
export type PromiseState = 'pending' | 'resolved'

export type DomId = 'h1' | 'p'

export interface Step extends BaseStep {
  nodes: Partial<Record<NodeId, NodeState>>
  promises: Record<PromiseId, PromiseState>
  /** What is committed on screen. */
  dom: { id: DomId; text: string; flash?: boolean }[]
}

const OUT = [
  'render User',
  'fallback page',
  'render User',
  'render Posts',
  'fallback posts',
  'render User',
  'render Posts',
  'fallback posts',
  'render Posts',
]
const out = (n: number) => OUT.slice(0, n)

const PENDING = { userP: 'pending', postsP: 'pending' } as const
const USER_DONE = { userP: 'resolved', postsP: 'pending' } as const
const ALL_DONE = { userP: 'resolved', postsP: 'resolved' } as const

const LOADING_PAGE = [{ id: 'p' as const, text: 'loading page…' }]
const PARTIAL = [
  { id: 'h1' as const, text: '<h1>Ada' },
  { id: 'p' as const, text: 'loading posts…' },
]

export const steps: Step[] = [
  {
    title: 'Two promises start',
    caption:
      'The module runs first: userP will resolve in 500 ms, postsP in 1500 ms. They live outside any component, so every render reads the same two promises.',
    line: 5,
    nodes: {},
    promises: PENDING,
    dom: [],
    out: [],
  },
  {
    title: 'App renders',
    caption:
      'App returns two nested Suspense boundaries. A boundary renders nothing of its own: it is a catch point for children that are not ready.',
    line: 10,
    nodes: { app: 'render', outer: 'idle' },
    promises: PENDING,
    dom: [],
    out: [],
  },
  {
    title: 'User renders',
    caption: 'React walks into the outer boundary and calls User. It logs, then reaches use(userP).',
    line: 20,
    nodes: { app: 'done', outer: 'done', user: 'render' },
    promises: PENDING,
    dom: [],
    out: out(1),
  },
  {
    title: 'use(userP) suspends',
    caption:
      'The promise is still pending, so use() cannot return a value. It throws instead, and User stops halfway. Nothing after line 21 runs.',
    line: 21,
    nodes: { app: 'done', outer: 'done', user: 'suspended' },
    promises: PENDING,
    dom: [],
    out: out(1),
  },
  {
    title: 'The nearest boundary catches it',
    caption:
      'React walks up from User to the closest Suspense, the outer one, and renders its fallback instead of its children. The inner boundary and Posts are not even visited yet.',
    line: 32,
    nodes: { app: 'done', outer: 'fallback', user: 'suspended' },
    promises: PENDING,
    dom: [],
    out: out(2),
  },
  {
    title: 'Commit the fallback',
    caption: 'React commits right away: the screen shows "loading page…". The user sees something immediately instead of a blank page.',
    line: 10,
    nodes: { app: 'done', outer: 'fallback', user: 'suspended' },
    promises: PENDING,
    dom: LOADING_PAGE.map((d) => ({ ...d, flash: true })),
    out: out(2),
  },
  {
    title: 'Pre-warm: User again',
    caption:
      'React 19 then renders the suspended subtree once more in the background, only to find more work to start. User runs and suspends on the same promise.',
    line: 20,
    nodes: { app: 'done', outer: 'fallback', user: 'render', inner: 'idle' },
    promises: PENDING,
    dom: LOADING_PAGE,
    out: out(3),
  },
  {
    title: 'Pre-warm: Posts',
    caption:
      'This time React keeps going into the inner boundary. Posts suspends on postsP and the inner fallback renders. None of it is committed: the screen stays on "loading page…".',
    line: 27,
    nodes: { app: 'done', outer: 'fallback', user: 'suspended', inner: 'fallback', posts: 'suspended' },
    promises: PENDING,
    dom: LOADING_PAGE,
    out: out(5),
  },
  {
    title: 'userP resolves (500 ms)',
    caption:
      'use() attached a .then to userP. Now it fires and React schedules a retry of the boundary that was waiting. App is above it and does not run again.',
    line: 5,
    nodes: { app: 'done', outer: 'fallback', user: 'suspended', inner: 'fallback', posts: 'suspended' },
    promises: USER_DONE,
    dom: LOADING_PAGE,
    out: out(5),
  },
  {
    title: 'Retry: User gets "Ada"',
    caption: 'User runs from the top again. This time use(userP) finds a resolved promise and returns "Ada" straight away.',
    line: 21,
    nodes: { app: 'done', outer: 'done', user: 'render', inner: 'idle', posts: 'idle' },
    promises: USER_DONE,
    dom: LOADING_PAGE,
    out: out(6),
  },
  {
    title: 'Posts still waits',
    caption:
      'Posts suspends again, but now the inner boundary is the nearest one. It catches Posts, so the outer boundary can show its real content.',
    line: 32,
    nodes: { app: 'done', outer: 'done', user: 'done', inner: 'fallback', posts: 'suspended' },
    promises: USER_DONE,
    dom: LOADING_PAGE,
    out: out(8),
  },
  {
    title: 'Commit: part of the page',
    caption: 'The heading appears, with "loading posts…" in the slot the inner boundary owns. Nested boundaries let the page fill in piece by piece.',
    line: 22,
    nodes: { app: 'done', outer: 'done', user: 'done', inner: 'fallback', posts: 'suspended' },
    promises: USER_DONE,
    dom: PARTIAL.map((d) => ({ ...d, flash: true })),
    out: out(8),
  },
  {
    title: 'postsP resolves (1500 ms)',
    caption: 'The second promise settles. React retries only the inner boundary: App, the outer boundary and User stay as they are.',
    line: 6,
    nodes: { app: 'done', outer: 'done', user: 'done', inner: 'fallback', posts: 'suspended' },
    promises: ALL_DONE,
    dom: PARTIAL,
    out: out(8),
  },
  {
    title: 'Retry: Posts renders',
    caption: 'Posts runs again and use(postsP) returns 3. Same component, same line, a different outcome because the promise has settled.',
    line: 27,
    nodes: { app: 'done', outer: 'done', user: 'done', inner: 'done', posts: 'render' },
    promises: ALL_DONE,
    dom: PARTIAL,
    out: out(9),
  },
  {
    title: 'Commit: full page',
    caption: 'The inner fallback is swapped for "3 posts". Every promise has resolved and every boundary shows its children.',
    line: 28,
    nodes: { app: 'done', outer: 'done', user: 'done', inner: 'done', posts: 'done' },
    promises: ALL_DONE,
    dom: [
      { id: 'h1', text: '<h1>Ada' },
      { id: 'p', text: '<p>3 posts', flash: true },
    ],
    out: out(9),
  },
]
