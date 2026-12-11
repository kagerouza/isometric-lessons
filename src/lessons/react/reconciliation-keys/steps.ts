import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with scripts/run-react.mjs (React 19): mount logs 4 lines, the two ticks 1 each, add Eggs 6.
export const code = `import { useState } from 'react';

function Row({ list, label }) {
  const [done, setDone] = useState(false);
  console.log(list, label, done ? '✓' : '○');
  return (
    <li onClick={() => setDone(true)}>{label}</li>
  );
}

const start = [
  { id: 'm', label: 'Milk' },
  { id: 'b', label: 'Bread' },
];

function App() {
  const [items, setItems] = useState(start);
  const add = () =>
    setItems([{ id: 'e', label: 'Eggs' }, ...items]);
  return (
    <>
      <button onClick={add}>add Eggs</button>
      <ul>{items.map((it, i) => (
        <Row key={i} list="idx" label={it.label} />
      ))}</ul>
      <ul>{items.map((it) => (
        <Row key={it.id} list="id" label={it.label} />
      ))}</ul>
    </>
  );
}

root.render(<App />);
// then: tick Milk in both lists, then click add`

/**
 * idle: mounted, not rendering · render: running now · done: rendered this pass
 * match: old fiber found by key, its state comes along · dirty: state update queued
 */
export type Tone = 'idle' | 'render' | 'done' | 'match' | 'dirty'

/** One Row fiber. `fiber` is its identity (stays the same across steps), `pos` its place in the list. */
export interface RowView {
  fiber: string
  key: string
  label: string
  done: boolean
  pos: number
  tone: Tone
}

export interface Step extends BaseStep {
  app: Tone | null
  idx: RowView[]
  ids: RowView[]
}

const r = (fiber: string, key: string, label: string, done: boolean, pos: number, tone: Tone): RowView => ({
  fiber,
  key,
  label,
  done,
  pos,
  tone,
})

const MOUNT = ['idx Milk ○', 'idx Bread ○', 'id Milk ○', 'id Bread ○']
const TICKS = [...MOUNT, 'idx Milk ✓', 'id Milk ✓']
const IDX_ADD = ['idx Eggs ✓', 'idx Milk ○', 'idx Bread ○']
const ID_ADD = ['id Eggs ○', 'id Milk ✓', 'id Bread ○']

// The two lists after the ticks, before add.
const idxTicked = (t: Tone = 'idle') => [r('i0', '0', 'Milk', true, 0, t), r('i1', '1', 'Bread', false, 1, t)]
const idsTicked = (t: Tone = 'idle') => [r('dm', 'm', 'Milk', true, 0, t), r('db', 'b', 'Bread', false, 1, t)]

export const steps: Step[] = [
  {
    title: 'root.render(<App />)',
    caption: 'Two lists will show the same items. The only difference is the key: the first uses the array index, the second uses the item’s id.',
    line: 33,
    app: null,
    idx: [],
    ids: [],
    out: [],
  },
  {
    title: 'App renders',
    caption: 'App reads items = [Milk, Bread] and returns two <ul>s, each with one <Row> element per item.',
    line: 17,
    app: 'render',
    idx: [],
    ids: [],
    out: [],
  },
  {
    title: 'Index-keyed rows mount',
    caption: 'Each Row gets a fiber, and the fiber is where its done state lives. Here the fibers are filed under keys 0 and 1.',
    line: 24,
    app: 'done',
    idx: [r('i0', '0', 'Milk', false, 0, 'done'), r('i1', '1', 'Bread', false, 1, 'done')],
    ids: [],
    out: MOUNT.slice(0, 2),
  },
  {
    title: 'Id-keyed rows mount',
    caption: 'The second list files its fibers under the ids m and b. So far both lists look and behave the same.',
    line: 27,
    app: 'done',
    idx: [r('i0', '0', 'Milk', false, 0, 'done'), r('i1', '1', 'Bread', false, 1, 'done')],
    ids: [r('dm', 'm', 'Milk', false, 0, 'done'), r('db', 'b', 'Bread', false, 1, 'done')],
    out: MOUNT,
  },
  {
    title: 'Tick Milk in the first list',
    caption: 'The click calls setDone(true) on the fiber under key 0. The update is queued on that one Row, not on App.',
    line: 7,
    app: 'idle',
    idx: [r('i0', '0', 'Milk', false, 0, 'dirty'), r('i1', '1', 'Bread', false, 1, 'idle')],
    ids: [r('dm', 'm', 'Milk', false, 0, 'idle'), r('db', 'b', 'Bread', false, 1, 'idle')],
    out: MOUNT,
  },
  {
    title: 'Only that Row renders',
    caption: 'React renders just the Row that owns the update. Its fiber now holds done = true.',
    line: 5,
    app: 'idle',
    idx: [r('i0', '0', 'Milk', true, 0, 'render'), r('i1', '1', 'Bread', false, 1, 'idle')],
    ids: [r('dm', 'm', 'Milk', false, 0, 'idle'), r('db', 'b', 'Bread', false, 1, 'idle')],
    out: TICKS.slice(0, 5),
  },
  {
    title: 'Tick Milk in the second list',
    caption: 'Same click, same result: the fiber under key m now holds done = true. Both lists show Milk ticked.',
    line: 5,
    app: 'idle',
    idx: idxTicked(),
    ids: [r('dm', 'm', 'Milk', true, 0, 'render'), r('db', 'b', 'Bread', false, 1, 'idle')],
    out: TICKS,
  },
  {
    title: 'Click add: setItems',
    caption: 'add puts Eggs at the front of a new array and queues it on App. Every row will shift down by one place.',
    line: 19,
    app: 'dirty',
    idx: idxTicked(),
    ids: idsTicked(),
    out: TICKS,
  },
  {
    title: 'App re-renders',
    caption: 'App now returns three <Row> elements per list: Eggs, Milk, Bread. React must decide which old fiber each one belongs to.',
    line: 17,
    app: 'render',
    idx: idxTicked(),
    ids: idsTicked(),
    out: TICKS,
  },
  {
    title: 'Index keys: match by position',
    caption:
      'React looks up each new element’s key among the old fibers. Key 0 is now Eggs, and fiber 0 still holds done = true. Key 2 is new, so Bread gets a fresh fiber.',
    line: 24,
    app: 'done',
    idx: [r('i0', '0', 'Eggs', true, 0, 'match'), r('i1', '1', 'Milk', false, 1, 'match'), r('i2', '2', 'Bread', false, 2, 'render')],
    ids: idsTicked(),
    out: TICKS,
  },
  {
    title: 'The tick moved to Eggs',
    caption: 'The rows render with their new labels but their old state. Eggs is ticked, Milk is not. Nobody clicked Eggs.',
    line: 5,
    app: 'done',
    idx: [r('i0', '0', 'Eggs', true, 0, 'done'), r('i1', '1', 'Milk', false, 1, 'done'), r('i2', '2', 'Bread', false, 2, 'done')],
    ids: idsTicked(),
    out: [...TICKS, ...IDX_ADD],
  },
  {
    title: 'Id keys: match by identity',
    caption:
      'In the second list, keys m and b find their old fibers, which simply move down one place. Key e has no fiber yet, so Eggs mounts a new one at the top.',
    line: 27,
    app: 'done',
    idx: [r('i0', '0', 'Eggs', true, 0, 'done'), r('i1', '1', 'Milk', false, 1, 'done'), r('i2', '2', 'Bread', false, 2, 'done')],
    ids: [r('de', 'e', 'Eggs', false, 0, 'render'), r('dm', 'm', 'Milk', true, 1, 'match'), r('db', 'b', 'Bread', false, 2, 'match')],
    out: [...TICKS, ...IDX_ADD],
  },
  {
    title: 'State followed its item',
    caption: 'Milk keeps its tick and the new Eggs starts unticked. The state stayed with the item because the key did.',
    line: 5,
    app: 'done',
    idx: [r('i0', '0', 'Eggs', true, 0, 'done'), r('i1', '1', 'Milk', false, 1, 'done'), r('i2', '2', 'Bread', false, 2, 'done')],
    ids: [r('de', 'e', 'Eggs', false, 0, 'done'), r('dm', 'm', 'Milk', true, 1, 'done'), r('db', 'b', 'Bread', false, 2, 'done')],
    out: [...TICKS, ...IDX_ADD, ...ID_ADD],
  },
  {
    title: 'Commit: different DOM work',
    caption:
      'Index keys: React rewrote the text of two <li>s and appended one. Id keys: it inserted one <li> at the top and left the others alone. Same screen text, different state.',
    line: 27,
    app: 'idle',
    idx: [r('i0', '0', 'Eggs', true, 0, 'idle'), r('i1', '1', 'Milk', false, 1, 'idle'), r('i2', '2', 'Bread', false, 2, 'idle')],
    ids: [r('de', 'e', 'Eggs', false, 0, 'idle'), r('dm', 'm', 'Milk', true, 1, 'idle'), r('db', 'b', 'Bread', false, 2, 'idle')],
    out: [...TICKS, ...IDX_ADD, ...ID_ADD],
  },
]
