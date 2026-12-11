import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Verified with scripts/run-react.mjs (React 19). The driver types "a", then "b" 2 ms later; the
 * second keystroke lands while the transition render for "a" is between Items. In most runs React
 * had rendered Item 0 and Item 1 when it yielded (occasionally only Item 0): where the cut falls
 * depends on timing, the restart with the latest query does not.
 */
export const code = `import { memo, useState, useTransition }
  from 'react';

function App() {
  const [text, setText] = useState('');
  const [query, setQuery] = useState('');
  const [isPending, startTransition] =
    useTransition();
  console.log('App', { text, isPending });

  function onChange(e) {
    setText(e.target.value); // urgent
    startTransition(() => {
      setQuery(e.target.value); // transition
    });
  }
  return (
    <>
      <input value={text} onChange={onChange} />
      <List query={query} />
    </>
  );
}

const List = memo(function List({ query }) {
  console.log('List', { query });
  return [0, 1, 2].map((i) => <Item key={i} i={i} />);
});

function Item({ i }) {
  const end = performance.now() + 4;
  while (performance.now() < end) {} // slow
  console.log('Item', i);
  return <li>{i}</li>;
}

root.render(<App />);
// then: type "a", and "b" while the list renders`

export type NodeId = 'app' | 'list' | 'item0' | 'item1' | 'item2'

/**
 * idle: not rendering in this pass · render: running now · done: rendered in this pass
 * skip: memo reused last result · dirty: has a queued update
 */
export type NodeState = 'idle' | 'render' | 'done' | 'skip' | 'dirty'

export type LaneId = 'urgent' | 'transition'

/** A queued setState call. `work`: being processed by the render in progress. */
export interface Update {
  id: string
  label: string
  work?: boolean
}

export interface Step extends BaseStep {
  nodes: Partial<Record<NodeId, NodeState>>
  /** The query List is rendering with (or last rendered with). */
  listQuery?: string
  lanes: Record<LaneId, Update[]>
  /** The lane whose updates the current render is processing. */
  rendering?: LaneId
  /** What is on screen: the last committed values. */
  screen?: { input: string; list: string; pending: boolean; flash?: ('input' | 'list' | 'pending')[] }
}

const MOUNT = ["App { text: '', isPending: false }", "List { query: '' }", 'Item 0', 'Item 1', 'Item 2']
const A_URGENT = ["App { text: 'a', isPending: true }"]
const A_TRANSITION = ["App { text: 'a', isPending: false }", "List { query: 'a' }", 'Item 0', 'Item 1']
const B_URGENT = ["App { text: 'ab', isPending: true }"]
const B_TRANSITION = ["App { text: 'ab', isPending: false }", "List { query: 'ab' }", 'Item 0', 'Item 1', 'Item 2']

const EMPTY = { urgent: [], transition: [] }
const TEXT_A = { id: 'text-a', label: "text='a'" }
const QUERY_A = { id: 'query-a', label: "query='a'" }
const TEXT_AB = { id: 'text-ab', label: "text='ab'" }
const QUERY_AB = { id: 'query-ab', label: "query='ab'" }
const IDLE_LIST = { list: 'idle', item0: 'idle', item1: 'idle', item2: 'idle' } as const
const DONE_LIST = { list: 'done', item0: 'done', item1: 'done', item2: 'done' } as const
const MOUNTED = { input: '', list: '', pending: false }

export const steps: Step[] = [
  {
    title: 'Mount: App renders',
    caption: 'Two pieces of state hold the same text: text drives the input, query drives the list. useTransition adds isPending and startTransition.',
    line: 9,
    nodes: { app: 'render' },
    lanes: EMPTY,
    out: MOUNT.slice(0, 1),
  },
  {
    title: 'A slow list',
    caption: 'List renders three Items, and each Item burns 4 ms in a busy loop. A real app would have hundreds of rows doing real work.',
    line: 33,
    nodes: { app: 'done', list: 'done', item0: 'done', item1: 'done', item2: 'render' },
    listQuery: '',
    lanes: EMPTY,
    out: MOUNT,
  },
  {
    title: 'Commit',
    caption: 'The first render is done and the page shows an empty input and the list. Nothing is pending.',
    line: 37,
    nodes: { app: 'done', ...DONE_LIST },
    listQuery: '',
    lanes: EMPTY,
    screen: { ...MOUNTED, flash: ['input', 'list', 'pending'] },
    out: MOUNT,
  },
  {
    title: 'Type "a": an urgent update',
    caption: 'onChange runs. setText is a normal update from a user event, so it goes into the urgent lane: React will render it right away, without yielding.',
    line: 12,
    nodes: { app: 'dirty', ...IDLE_LIST },
    listQuery: '',
    lanes: { urgent: [TEXT_A], transition: [] },
    screen: MOUNTED,
    out: MOUNT,
  },
  {
    title: 'startTransition',
    caption:
      'setQuery inside startTransition goes into a transition lane instead. React also queues isPending = true as urgent and isPending = false with the transition.',
    line: 14,
    nodes: { app: 'dirty', ...IDLE_LIST },
    listQuery: '',
    lanes: { urgent: [TEXT_A], transition: [QUERY_A] },
    screen: MOUNTED,
    out: MOUNT,
  },
  {
    title: 'The urgent render',
    caption:
      'React renders only the urgent lane. App sees text = "a" and isPending = true, but query is still "", so memo skips List. It commits at once: the input shows "a".',
    line: 9,
    nodes: { app: 'render', list: 'skip', item0: 'idle', item1: 'idle', item2: 'idle' },
    listQuery: '',
    lanes: { urgent: [{ ...TEXT_A, work: true }], transition: [QUERY_A] },
    rendering: 'urgent',
    screen: { input: 'a', list: '', pending: true, flash: ['input', 'pending'] },
    out: [...MOUNT, ...A_URGENT],
  },
  {
    title: 'The transition render starts',
    caption: 'Now React works on the transition lane. App renders again with query = "a" and isPending = false, and List renders with the new query.',
    line: 26,
    nodes: { app: 'done', list: 'render', item0: 'idle', item1: 'idle', item2: 'idle' },
    listQuery: 'a',
    lanes: { urgent: [], transition: [{ ...QUERY_A, work: true }] },
    rendering: 'transition',
    screen: { input: 'a', list: '', pending: true },
    out: [...MOUNT, ...A_URGENT, ...A_TRANSITION.slice(0, 2)],
  },
  {
    title: 'Rendering in slices',
    caption:
      'A transition render is interruptible. Between components React checks the clock and yields to the browser about every 5 ms. In this run it yields after Item 1.',
    line: 33,
    nodes: { app: 'done', list: 'done', item0: 'done', item1: 'render', item2: 'idle' },
    listQuery: 'a',
    lanes: { urgent: [], transition: [{ ...QUERY_A, work: true }] },
    rendering: 'transition',
    screen: { input: 'a', list: '', pending: true },
    out: [...MOUNT, ...A_URGENT, ...A_TRANSITION],
  },
  {
    title: 'Type "b" mid-render',
    caption:
      'During the yield the next keystroke arrives: text = "ab" urgent, query = "ab" transition. Urgent work outranks the transition, so React throws away the half-built render. Item 2 never ran for "a".',
    line: 12,
    nodes: { app: 'dirty', ...IDLE_LIST },
    listQuery: '',
    lanes: { urgent: [TEXT_AB], transition: [QUERY_A, QUERY_AB] },
    screen: { input: 'a', list: '', pending: true },
    out: [...MOUNT, ...A_URGENT, ...A_TRANSITION],
  },
  {
    title: 'Urgent first, again',
    caption: 'The urgent render runs on its own and commits: the input shows "ab" immediately. The list still shows the old results, and isPending stays true.',
    line: 9,
    nodes: { app: 'render', list: 'skip', item0: 'idle', item1: 'idle', item2: 'idle' },
    listQuery: '',
    lanes: { urgent: [{ ...TEXT_AB, work: true }], transition: [QUERY_A, QUERY_AB] },
    rendering: 'urgent',
    screen: { input: 'ab', list: '', pending: true, flash: ['input'] },
    out: [...MOUNT, ...A_URGENT, ...A_TRANSITION, ...B_URGENT],
  },
  {
    title: 'The transition restarts',
    caption:
      'React starts the transition over from the top. Both pending transition updates are processed together, so List renders straight with "ab". The "a" list is never committed.',
    line: 26,
    nodes: { app: 'done', list: 'render', item0: 'idle', item1: 'idle', item2: 'idle' },
    listQuery: 'ab',
    lanes: { urgent: [], transition: [{ ...QUERY_A, work: true }, { ...QUERY_AB, work: true }] },
    rendering: 'transition',
    screen: { input: 'ab', list: '', pending: true },
    out: [...MOUNT, ...A_URGENT, ...A_TRANSITION, ...B_URGENT, ...B_TRANSITION.slice(0, 2)],
  },
  {
    title: 'No more interruptions',
    caption: 'Nothing urgent arrives this time, so the render runs through all three Items, still yielding between slices.',
    line: 33,
    nodes: { app: 'done', list: 'done', item0: 'done', item1: 'done', item2: 'render' },
    listQuery: 'ab',
    lanes: { urgent: [], transition: [{ ...QUERY_A, work: true }, { ...QUERY_AB, work: true }] },
    rendering: 'transition',
    screen: { input: 'ab', list: '', pending: true },
    out: [...MOUNT, ...A_URGENT, ...A_TRANSITION, ...B_URGENT, ...B_TRANSITION],
  },
  {
    title: 'Commit the transition',
    caption: 'The finished render commits in one go: the list shows the "ab" results and isPending flips back to false. Typing never waited for the list.',
    line: 20,
    nodes: { app: 'done', ...DONE_LIST },
    listQuery: 'ab',
    lanes: EMPTY,
    screen: { input: 'ab', list: 'ab', pending: false, flash: ['list', 'pending'] },
    out: [...MOUNT, ...A_URGENT, ...A_TRANSITION, ...B_URGENT, ...B_TRANSITION],
  },
]
