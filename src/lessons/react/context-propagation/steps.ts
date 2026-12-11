import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with scripts/run-react.mjs (React 19): mount logs 4 renders, the click logs 2.
export const code = `import { createContext, memo, useContext,
  useState } from 'react';

const Theme = createContext('light');
const User = createContext('guest');

function App() {
  const [theme, setTheme] = useState('light');
  console.log('render App');
  return (
    <Theme value={theme}>
      <User value="Ada">
        <button onClick={() => setTheme('dark')} />
        <Page />
      </User>
    </Theme>
  );
}

const Page = memo(function Page() {
  console.log('render Page');
  return <><Label /><Avatar /></>;
});

function Label() {
  const theme = useContext(Theme);
  console.log('render Label', theme);
  return <p>{theme}</p>;
}

function Avatar() {
  const name = useContext(User);
  console.log('render Avatar', name);
  return <b>{name}</b>;
}

root.render(<App />); // then: one click`

export type NodeId = 'app' | 'page' | 'label' | 'avatar'

/**
 * idle: exists, not rendering in this pass · render: running now · done: rendered in this pass
 * skip: bailed out, last result reused · dirty: marked for an update (state or context)
 */
export type NodeState = 'idle' | 'render' | 'done' | 'skip' | 'dirty'

export interface Step extends BaseStep {
  nodes: Partial<Record<NodeId, NodeState>>
  /** Provider values, once App has rendered them. */
  theme?: string
  user?: string
  /** Which provider the step is about: 'set' while first rendering, 'changed' when its value differs. */
  themePad?: 'set' | 'changed'
  userPad?: 'set'
  /** Values each consumer last read, shown on its block. */
  read: { label?: string; avatar?: string }
  /** The context change travelling from the provider to Label, over Page. */
  wire?: boolean
}

const MOUNT = ['render App', 'render Page', 'render Label light', 'render Avatar Ada']
const ALL_DONE = { app: 'done', page: 'done', label: 'done', avatar: 'done' } as const
const MOUNTED = { theme: 'light', user: 'Ada', read: { label: 'light', avatar: 'Ada' } }

export const steps: Step[] = [
  {
    title: 'Two context objects',
    caption:
      'createContext makes a context object with a default value. The default is only used by a component that has no matching provider above it.',
    line: 4,
    nodes: {},
    read: {},
    out: [],
  },
  {
    title: 'App renders',
    caption: 'root.render(<App />) calls App. It reads theme = "light" from useState and logs.',
    line: 9,
    nodes: { app: 'render' },
    read: {},
    out: MOUNT.slice(0, 1),
  },
  {
    title: 'App returns two providers',
    caption:
      'Theme gets value "light" and User gets value "Ada". Every component below them, however deep, reads the nearest provider of the context it asks for.',
    line: 11,
    nodes: { app: 'done', page: 'idle' },
    theme: 'light',
    user: 'Ada',
    themePad: 'set',
    userPad: 'set',
    read: {},
    out: MOUNT.slice(0, 1),
  },
  {
    title: 'Page renders',
    caption: 'Page is wrapped in memo, but on mount there are no old props to compare, so it renders and returns Label and Avatar.',
    line: 21,
    nodes: { app: 'done', page: 'render', label: 'idle', avatar: 'idle' },
    theme: 'light',
    user: 'Ada',
    read: {},
    out: MOUNT.slice(0, 2),
  },
  {
    title: 'Label reads Theme',
    caption:
      'useContext(Theme) walks up to the nearest Theme provider and returns "light". It also subscribes Label to that provider.',
    line: 26,
    nodes: { app: 'done', page: 'done', label: 'render', avatar: 'idle' },
    theme: 'light',
    user: 'Ada',
    read: { label: 'light' },
    out: MOUNT.slice(0, 3),
  },
  {
    title: 'Avatar reads User',
    caption: 'Avatar asks for a different context, User, so it gets "Ada" and depends only on the User provider.',
    line: 32,
    nodes: { app: 'done', page: 'done', label: 'done', avatar: 'render' },
    ...MOUNTED,
    out: MOUNT,
  },
  {
    title: 'Commit',
    caption: 'The render pass is done and React writes the DOM: an empty button, <p>light</p> and <b>Ada</b>.',
    line: 37,
    nodes: ALL_DONE,
    ...MOUNTED,
    out: MOUNT,
  },
  {
    title: "Click: setTheme('dark')",
    caption: 'The click queues a state update on App. The render starts at App, the owner of that state, and nowhere else.',
    line: 13,
    nodes: { app: 'dirty', page: 'idle', label: 'idle', avatar: 'idle' },
    ...MOUNTED,
    out: MOUNT,
  },
  {
    title: 'App re-renders',
    caption: 'App runs again and reads theme = "dark". It returns the same tree, with a new value for the Theme provider.',
    line: 9,
    nodes: { app: 'render', page: 'idle', label: 'idle', avatar: 'idle' },
    ...MOUNTED,
    out: [...MOUNT, 'render App'],
  },
  {
    title: 'The Theme value changed',
    caption:
      'React compares the provider value with Object.is: "light" vs "dark" differ. It searches the subtree for components that read Theme and marks Label. User still holds "Ada", so nothing changes there.',
    line: 11,
    nodes: { app: 'done', page: 'idle', label: 'dirty', avatar: 'idle' },
    ...MOUNTED,
    theme: 'dark',
    themePad: 'changed',
    wire: true,
    out: [...MOUNT, 'render App'],
  },
  {
    title: 'memo skips Page',
    caption:
      'Page has no props, so memo matches and Page does not run. But React does not stop here: a component below it is marked, so it keeps walking down.',
    line: 20,
    nodes: { app: 'done', page: 'skip', label: 'dirty', avatar: 'idle' },
    ...MOUNTED,
    theme: 'dark',
    themePad: 'changed',
    wire: true,
    out: [...MOUNT, 'render App'],
  },
  {
    title: 'Label re-renders',
    caption:
      'Label renders and useContext now returns "dark". The context change went straight through the memo wall: memo only compares props, and context is not a prop.',
    line: 27,
    nodes: { app: 'done', page: 'skip', label: 'render', avatar: 'idle' },
    ...MOUNTED,
    theme: 'dark',
    themePad: 'changed',
    wire: true,
    read: { label: 'dark', avatar: 'Ada' },
    out: [...MOUNT, 'render App', 'render Label dark'],
  },
  {
    title: 'Avatar is left alone',
    caption:
      'Avatar reads only User, whose value did not change, and its parent Page was skipped. Nothing marks it, so it keeps its last result. Separate contexts gave it separate updates.',
    line: 32,
    nodes: { app: 'done', page: 'skip', label: 'done', avatar: 'skip' },
    ...MOUNTED,
    theme: 'dark',
    read: { label: 'dark', avatar: 'Ada' },
    out: [...MOUNT, 'render App', 'render Label dark'],
  },
  {
    title: 'Commit: one text change',
    caption: 'Only <p> changes, from "light" to "dark". Two components rendered out of four, and only one of them was a consumer.',
    line: 28,
    nodes: { app: 'done', page: 'skip', label: 'done', avatar: 'skip' },
    ...MOUNTED,
    theme: 'dark',
    read: { label: 'dark', avatar: 'Ada' },
    out: [...MOUNT, 'render App', 'render Label dark'],
  },
]
