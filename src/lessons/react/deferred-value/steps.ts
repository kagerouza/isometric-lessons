import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with scripts/run-react.mjs (React 19.3), three runs, identical output (OUT below).
// Driver: type "a", then "ab" from a 30 ms timer. The "a" background pass is interrupted after
// Row 2; "Row 3 \"a\"" never logs and the "a" list is never committed.
export const code = `import {
  memo, useDeferredValue, useState,
} from 'react';

function App() {
  const [text, setText] = useState('');
  const query = useDeferredValue(text);
  console.log(\`App text="\${text}" query="\${query}"\`);
  return (
    <>
      <input value={text}
        onChange={(e) => setText(e.target.value)} />
      <List query={query} />
    </>
  );
}

const List = memo(function List({ query }) {
  console.log(\`List "\${query}"\`);
  return [1, 2, 3].map((i) => (
    <Row key={i} query={query} i={i} />
  ));
});

function Row({ query, i }) {
  console.log(\`Row \${i} "\${query}"\`);
  const end = performance.now() + 20;
  while (performance.now() < end) {} // slow
  return <p>{query} #{i}</p>;
}

root.render(<App />);
// then: type "a", then "ab" 30 ms later`

export type NodeId = 'app' | 'input' | 'list' | 'row1' | 'row2' | 'row3'

/** idle · render: running now · done: rendered this pass · skip: memo reused · dirty: update queued */
export type NodeState = 'idle' | 'render' | 'done' | 'skip' | 'dirty'

export type Lane = 'none' | 'urgent' | 'background'

export interface Step extends BaseStep {
  nodes: Partial<Record<NodeId, NodeState>>
  /** The state value and the deferred value the current render sees. */
  text: string
  query: string
  lane: Lane
  /** Committed screen. */
  screen: { input: string; list: string; flash?: 'input' | 'list' | 'both' } | null
}

const OUT = [
  'App text="" query=""',
  'List ""',
  'Row 1 ""',
  'Row 2 ""',
  'Row 3 ""',
  'App text="a" query=""',
  'App text="a" query="a"',
  'List "a"',
  'Row 1 "a"',
  'Row 2 "a"',
  'App text="ab" query=""',
  'App text="ab" query="ab"',
  'List "ab"',
  'Row 1 "ab"',
  'Row 2 "ab"',
  'Row 3 "ab"',
]
const out = (n: number) => OUT.slice(0, n)

const IDLE = { app: 'idle', input: 'idle', list: 'idle', row1: 'idle', row2: 'idle', row3: 'idle' } as const
const SKIPPED = { app: 'done', input: 'done', list: 'skip', row1: 'skip', row2: 'skip', row3: 'skip' } as const

export const steps: Step[] = [
  {
    title: 'Mount: no lag yet',
    caption:
      'On the first render there is no older value to show, so useDeferredValue simply returns text. Both are "".',
    line: 8,
    nodes: { app: 'render' },
    text: '',
    query: '',
    lane: 'urgent',
    screen: null,
    out: out(1),
  },
  {
    title: 'The slow list renders',
    caption: 'List renders three rows. Each Row burns 20 ms on purpose: this is the expensive part we want off the typing path.',
    line: 26,
    nodes: { app: 'done', input: 'done', list: 'done', row1: 'done', row2: 'done', row3: 'render' },
    text: '',
    query: '',
    lane: 'urgent',
    screen: null,
    out: out(5),
  },
  {
    title: 'Commit',
    caption: 'The empty input and the three rows reach the screen. The page is idle, waiting for a keystroke.',
    line: 32,
    nodes: IDLE,
    text: '',
    query: '',
    lane: 'none',
    screen: { input: '', list: '', flash: 'both' },
    out: out(5),
  },
  {
    title: 'Type "a"',
    caption: 'The input event calls setText("a"). A keystroke is an urgent update: React will render it right away, at the highest priority.',
    line: 12,
    nodes: { ...IDLE, app: 'dirty' },
    text: '',
    query: '',
    lane: 'none',
    screen: { input: '', list: '' },
    out: out(5),
  },
  {
    title: 'Urgent render: query lags',
    caption:
      'App runs with text = "a". During an urgent render useDeferredValue hands back the old value, so query is still "". That is the lag.',
    line: 8,
    nodes: { ...IDLE, app: 'render' },
    text: 'a',
    query: '',
    lane: 'urgent',
    screen: { input: '', list: '' },
    out: out(6),
  },
  {
    title: 'memo skips the list',
    caption:
      'List gets query = "", the same as last time. memo compares the props, finds them equal and skips List and all three slow rows. This is why the list must be memoized.',
    line: 18,
    nodes: SKIPPED,
    text: 'a',
    query: '',
    lane: 'urgent',
    screen: { input: '', list: '' },
    out: out(6),
  },
  {
    title: 'Commit: the input updates now',
    caption: 'The urgent render took almost no time. The screen shows "a" in the input immediately, next to the old list.',
    line: 11,
    nodes: SKIPPED,
    text: 'a',
    query: '',
    lane: 'none',
    screen: { input: 'a', list: '', flash: 'input' },
    out: out(6),
  },
  {
    title: 'Background render starts',
    caption:
      'Right after the commit React starts a second, low-priority render. Now useDeferredValue returns the new value: query = "a".',
    line: 7,
    nodes: { ...IDLE, app: 'render' },
    text: 'a',
    query: 'a',
    lane: 'background',
    screen: { input: 'a', list: '' },
    out: out(7),
  },
  {
    title: 'Rows render, with pauses',
    caption:
      'List and Row 1, Row 2 render for "a". Between components React checks whether something more urgent is waiting. So far, nothing is.',
    line: 26,
    nodes: { app: 'done', input: 'done', list: 'done', row1: 'done', row2: 'render', row3: 'idle' },
    text: 'a',
    query: 'a',
    lane: 'background',
    screen: { input: 'a', list: '' },
    out: out(10),
  },
  {
    title: '"ab" interrupts',
    caption:
      'At 30 ms the next keystroke arrives. React abandons the background pass before Row 3: the half-built "a" list is thrown away and never reaches the screen.',
    line: 12,
    nodes: { ...IDLE, app: 'dirty' },
    text: 'a',
    query: '',
    lane: 'none',
    screen: { input: 'a', list: '' },
    out: out(10),
  },
  {
    title: 'Urgent render for "ab"',
    caption:
      'text = "ab", and query is "" again, not "a": the deferred value only moves forward when a background render commits, and the "a" one never did.',
    line: 8,
    nodes: { ...IDLE, app: 'render' },
    text: 'ab',
    query: '',
    lane: 'urgent',
    screen: { input: 'a', list: '' },
    out: out(11),
  },
  {
    title: 'Commit: input shows "ab"',
    caption: 'memo skips the list again, so the commit is instant. Typing never waited for a slow row.',
    line: 11,
    nodes: SKIPPED,
    text: 'ab',
    query: '',
    lane: 'none',
    screen: { input: 'ab', list: '', flash: 'input' },
    out: out(11),
  },
  {
    title: 'Background render, again',
    caption: 'A fresh low-priority render starts with query = "ab". It skips straight past "a": there is no point drawing a list for text the user already changed.',
    line: 7,
    nodes: { ...IDLE, app: 'render' },
    text: 'ab',
    query: 'ab',
    lane: 'background',
    screen: { input: 'ab', list: '' },
    out: out(12),
  },
  {
    title: 'All three rows render',
    caption: 'Nothing interrupts this time. List and the three slow rows finish for "ab".',
    line: 26,
    nodes: { app: 'done', input: 'done', list: 'done', row1: 'done', row2: 'done', row3: 'render' },
    text: 'ab',
    query: 'ab',
    lane: 'background',
    screen: { input: 'ab', list: '' },
    out: out(16),
  },
  {
    title: 'Commit: the list catches up',
    caption: 'The rows now read "ab #1", "ab #2", "ab #3". The deferred value has caught up with text, and the lag is over.',
    line: 29,
    nodes: { app: 'done', input: 'done', list: 'done', row1: 'done', row2: 'done', row3: 'done' },
    text: 'ab',
    query: 'ab',
    lane: 'none',
    screen: { input: 'ab', list: 'ab', flash: 'list' },
    out: out(16),
  },
]
