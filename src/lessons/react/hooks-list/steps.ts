import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with scripts/run-react.mjs (React 19, development build). Long React messages are
// cut with "…"; everything before the "…" is printed verbatim.
export const code = `import { useState, useRef, useEffect } from 'react';

function Profile({ pro }) {
  const [name] = useState('Ada');
  if (pro) {
    const [plan] = useState('gold');
    console.log('plan', plan);
  }
  const box = useRef(0);
  console.log('ref', box);
  const [theme] = useState('dark');
  useEffect(() => {
    document.title = name;
  });
  console.log('render', name, theme);
  return <p>{name}</p>;
}

function App() {
  const [n, setN] = useState(0);
  return (
    <>
      <button onClick={() => setN(n + 1)}>go</button>
      <Profile pro={n < 2} />
    </>
  );
}

root.render(<App />); // then: two clicks`

/**
 * idle: stored, not touched this step · render: being created or called now · done: rendered
 * read: call matched its slot · bad: call landed on a slot of another kind
 */
export type Tone = 'idle' | 'render' | 'done' | 'read' | 'bad'

export interface Slot {
  label: string
  tone: Tone
}

/** One hook call in the current render, drawn next to the slot it reads. */
export interface Call {
  id: string
  label: string
  slot: number
  tone: Tone
}

export interface Step extends BaseStep {
  fiber: Tone | null
  slots: Slot[]
  calls: Call[]
}

const SLOTS = ['0 state Ada', '1 state gold', '2 ref current=0', '3 state dark', '4 effect']
const HOOKS = ['useState', 'useState', 'useRef', 'useState', 'useEffect']

const slots = (n: number, tones: Partial<Record<number, Tone>> = {}): Slot[] =>
  SLOTS.slice(0, n).map((label, i) => ({ label, tone: tones[i] ?? 'idle' }))
/** Calls 0..n-1 of render `r`, reading slots in order; the last one is the one running now. */
const calls = (r: number, n: number, last: Tone, before: Tone): Call[] =>
  HOOKS.slice(0, n).map((label, i) => ({ id: `r${r}-${i}`, label, slot: i, tone: i === n - 1 ? last : before }))

const MOUNT = ['plan gold', 'ref { current: 0 }', 'render Ada dark']
const WARN = 'React has detected a change in the order of Hooks called by Profile. …'
const ERR = 'Error: Should have a queue. You are likely calling Hooks conditionally, which is not allowed. …'
const UNMOUNT = 'An error occurred in the <Profile> component. …'
const BEFORE = [...MOUNT, ...MOUNT]

// Second click: useState reads slot 0, then useRef lands on slot 1, useState on slot 2.
const brokenCalls = (r: number, n: number): Call[] =>
  [
    { id: `r${r}-0`, label: 'useState', slot: 0, tone: 'read' as Tone },
    { id: `r${r}-1`, label: 'useRef', slot: 1, tone: 'bad' as Tone },
    { id: `r${r}-2`, label: 'useState', slot: 2, tone: 'bad' as Tone },
  ].slice(0, n)

export const steps: Step[] = [
  {
    title: 'root.render(<App />)',
    caption: 'Profile calls five hooks when pro is true, four when it is false. Watch where each call’s data is kept.',
    line: 29,
    fiber: null,
    slots: [],
    calls: [],
    out: [],
  },
  {
    title: 'Mount: useState adds slot 0',
    caption: 'Profile renders for the first time and its fiber has no hooks yet. useState(\'Ada\') appends a new slot to the fiber’s hook list and returns its value.',
    line: 4,
    fiber: 'render',
    slots: slots(1, { 0: 'render' }),
    calls: calls(0, 1, 'render', 'done'),
    out: [],
  },
  {
    title: 'pro is true: slot 1',
    caption: 'The conditional useState runs this time, so it appends slot 1 holding \'gold\'. Hooks have no names; a slot is known only by its position.',
    line: 7,
    fiber: 'render',
    slots: slots(2, { 1: 'render' }),
    calls: calls(0, 2, 'render', 'done'),
    out: MOUNT.slice(0, 1),
  },
  {
    title: 'useRef adds slot 2',
    caption: 'A ref is just another slot: it stores the { current } box and hands back the same object every render.',
    line: 10,
    fiber: 'render',
    slots: slots(3, { 2: 'render' }),
    calls: calls(0, 3, 'render', 'done'),
    out: MOUNT.slice(0, 2),
  },
  {
    title: 'useState(\'dark\') adds slot 3',
    caption: 'Slot 3 gets its own state value and its own update queue.',
    line: 11,
    fiber: 'render',
    slots: slots(4, { 3: 'render' }),
    calls: calls(0, 4, 'render', 'done'),
    out: MOUNT.slice(0, 2),
  },
  {
    title: 'useEffect adds slot 4',
    caption: 'The effect is stored in slot 4 too, to run after commit. Then Profile logs. The list now has five slots, linked one after another.',
    line: 15,
    fiber: 'render',
    slots: slots(5, { 4: 'render' }),
    calls: calls(0, 5, 'render', 'done'),
    out: MOUNT,
  },
  {
    title: 'Commit: the list stays',
    caption: 'The calls are over but the list is kept on Profile’s fiber. Next render, React reads it back from the start.',
    line: 16,
    fiber: 'done',
    slots: slots(5),
    calls: [],
    out: MOUNT,
  },
  {
    title: 'Click 1: n = 1, pro still true',
    caption: 'App renders and Profile renders again. This time useState(\'Ada\') creates nothing: it reads slot 0, and the \'Ada\' argument is ignored.',
    line: 4,
    fiber: 'render',
    slots: slots(5, { 0: 'read' }),
    calls: calls(1, 1, 'read', 'read'),
    out: MOUNT,
  },
  {
    title: 'Same calls, same order',
    caption: 'Each call takes the next slot: useState → slot 1, useRef → slot 2, useState → slot 3, useEffect → slot 4. Every call meets a slot of its own kind.',
    line: 15,
    fiber: 'render',
    slots: slots(5, { 0: 'read', 1: 'read', 2: 'read', 3: 'read', 4: 'read' }),
    calls: calls(1, 5, 'read', 'read'),
    out: BEFORE,
  },
  {
    title: 'Click 2: n = 2, pro is false',
    caption: 'Profile renders with pro = false. The first call still reads slot 0, which is fine.',
    line: 4,
    fiber: 'render',
    slots: slots(5, { 0: 'read' }),
    calls: brokenCalls(2, 1),
    out: BEFORE,
  },
  {
    title: 'useRef lands on a state slot',
    caption: 'The if is skipped, so the second call is useRef, but slot 1 is the \'gold\' state. React’s development build spots the different hook and warns.',
    line: 9,
    fiber: 'render',
    slots: slots(5, { 0: 'read', 1: 'bad' }),
    calls: brokenCalls(2, 2),
    out: [...BEFORE, WARN],
  },
  {
    title: 'box is now \'gold\'',
    caption: 'useRef returns whatever slot 1 holds: the string \'gold\'. Your ref is silently a different hook’s state.',
    line: 10,
    fiber: 'render',
    slots: slots(5, { 0: 'read', 1: 'bad' }),
    calls: brokenCalls(2, 2),
    out: [...BEFORE, WARN, 'ref gold'],
  },
  {
    title: 'useState lands on the ref slot',
    caption: 'useState(\'dark\') reads slot 2, the ref. A ref slot has no update queue, so React throws in the middle of rendering Profile.',
    line: 11,
    fiber: 'render',
    slots: slots(5, { 0: 'read', 1: 'bad', 2: 'bad' }),
    calls: brokenCalls(2, 3),
    out: [...BEFORE, WARN, 'ref gold'],
  },
  {
    title: 'React retries once',
    caption: 'Before giving up, React renders the tree again synchronously. The same slots meet the same calls, so it logs ref gold again and throws again.',
    line: 11,
    fiber: 'render',
    slots: slots(5, { 0: 'read', 1: 'bad', 2: 'bad' }),
    calls: brokenCalls(3, 3),
    out: [...BEFORE, WARN, 'ref gold', 'ref gold', ERR],
  },
  {
    title: 'No error boundary: unmount',
    caption: 'Nothing catches the error, so React removes the whole root. The page goes blank, and the fiber and its hook list are gone.',
    line: 29,
    fiber: null,
    slots: [],
    calls: [],
    out: [...BEFORE, WARN, 'ref gold', 'ref gold', ERR, UNMOUNT],
  },
]
