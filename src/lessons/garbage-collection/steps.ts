import type { BaseStep } from '../../components/LessonPlayer'

/**
 * Prints the same as a classic script, a strict script or an ES module (Node 26.15).
 * Which objects get collected was checked separately with node --expose-gc and a
 * FinalizationRegistry: draft, Bob and Bob's { seen } are collected; Ada and her { seen } are not.
 */
export const code = `let current = { name: 'Ada' };
const history = new Map();
const meta = new WeakMap();

function open(user) {
  const draft = { by: user.name };
  history.set(user, 'opened');
  meta.set(user, { seen: 1 });
  return draft.by;
}

console.log(open(current));
let next = { name: 'Bob' };
meta.set(next, { seen: 1 });
current = null;
next = null;
// suppose the garbage collector runs here
console.log(history.size, [...history.keys()][0].name);`

export type RootId = 'current' | 'history' | 'meta' | 'next' | 'frame'
export type ObjId = 'ada' | 'map' | 'wmap' | 'draft' | 'seenA' | 'bob' | 'seenB'

/** A reference drawn as an arrow. Weak ones (WeakMap keys and values) are dashed. */
export type RefId =
  | 'current-ada'
  | 'history-map'
  | 'meta-wmap'
  | 'frame-ada'
  | 'frame-draft'
  | 'map-ada'
  | 'wmap-ada'
  | 'wmap-seenA'
  | 'next-bob'
  | 'wmap-bob'
  | 'wmap-seenB'

export type Mark = 'marked' | 'garbage'

export interface Step extends BaseStep {
  /** Root slots that exist. `null` = the variable exists but no longer points anywhere. */
  roots: { id: RootId; label: string; live: boolean }[]
  /** Heap objects that exist, with their GC mark if a collection is in progress. */
  objs: { id: ObjId; mark?: Mark }[]
  refs: RefId[]
  /** Which GC phase is running, if any. */
  phase?: 'mark' | 'sweep'
  /** Root or object that just changed (pulses). */
  changed?: RootId | ObjId
}

const current = { id: 'current', label: 'current', live: true } as const
const currentNull = { id: 'current', label: 'current = null', live: false } as const
const history = { id: 'history', label: 'history', live: true } as const
const meta = { id: 'meta', label: 'meta', live: true } as const
const next = { id: 'next', label: 'next', live: true } as const
const nextNull = { id: 'next', label: 'next = null', live: false } as const
const frame = { id: 'frame', label: 'open() frame', live: true } as const

const afterNull: Step['roots'] = [currentNull, history, meta, nextNull]
const refsAfterNull: RefId[] = ['history-map', 'meta-wmap', 'map-ada', 'wmap-ada', 'wmap-seenA', 'wmap-bob', 'wmap-seenB']

export const steps: Step[] = [
  {
    title: 'Roots',
    caption:
      'The collector starts from roots: global variables and every variable on the call stack. current is a root, and it points at the Ada object on the heap.',
    line: 1,
    roots: [current],
    objs: [{ id: 'ada' }],
    refs: ['current-ada'],
    changed: 'ada',
    out: [],
  },
  {
    title: 'A Map and a WeakMap',
    caption: 'Two more roots, each pointing at a collection on the heap. history is a Map, meta is a WeakMap.',
    line: 3,
    roots: [current, history, meta],
    objs: [{ id: 'ada' }, { id: 'map' }, { id: 'wmap' }],
    refs: ['current-ada', 'history-map', 'meta-wmap'],
    out: [],
  },
  {
    title: 'A call adds a frame',
    caption: "open(current) pushes a frame. Its variables are roots too: user points at Ada, and draft at a new object that nothing else knows about.",
    line: 6,
    roots: [current, history, meta, frame],
    objs: [{ id: 'ada' }, { id: 'map' }, { id: 'wmap' }, { id: 'draft' }],
    refs: ['current-ada', 'history-map', 'meta-wmap', 'frame-ada', 'frame-draft'],
    changed: 'draft',
    out: [],
  },
  {
    title: 'A Map holds its keys strongly',
    caption: 'history.set(user, ...) stores a strong reference from the Map to Ada. As long as the Map is reachable, so is Ada.',
    line: 7,
    roots: [current, history, meta, frame],
    objs: [{ id: 'ada' }, { id: 'map' }, { id: 'wmap' }, { id: 'draft' }],
    refs: ['current-ada', 'history-map', 'meta-wmap', 'frame-ada', 'frame-draft', 'map-ada'],
    changed: 'map',
    out: [],
  },
  {
    title: 'A WeakMap holds its keys weakly',
    caption:
      'meta.set(user, { seen: 1 }) adds an entry, drawn dashed. The WeakMap does not keep Ada alive, and it keeps the value only while Ada is alive.',
    line: 8,
    roots: [current, history, meta, frame],
    objs: [{ id: 'ada' }, { id: 'map' }, { id: 'wmap' }, { id: 'draft' }, { id: 'seenA' }],
    refs: ['current-ada', 'history-map', 'meta-wmap', 'frame-ada', 'frame-draft', 'map-ada', 'wmap-ada', 'wmap-seenA'],
    changed: 'seenA',
    out: [],
  },
  {
    title: 'The frame is popped',
    caption:
      "open returns 'Ada' and its frame leaves the stack. draft is now unreachable, but it stays in memory until the collector actually runs.",
    line: 12,
    roots: [current, history, meta],
    objs: [{ id: 'ada' }, { id: 'map' }, { id: 'wmap' }, { id: 'draft' }, { id: 'seenA' }],
    refs: ['current-ada', 'history-map', 'meta-wmap', 'map-ada', 'wmap-ada', 'wmap-seenA'],
    out: ['Ada'],
  },
  {
    title: 'Bob goes into the WeakMap only',
    caption: 'next points at a new Bob object, and meta gets a second weak entry for him. No Map holds Bob.',
    line: 14,
    roots: [current, history, meta, next],
    objs: [{ id: 'ada' }, { id: 'map' }, { id: 'wmap' }, { id: 'draft' }, { id: 'seenA' }, { id: 'bob' }, { id: 'seenB' }],
    refs: ['current-ada', 'history-map', 'meta-wmap', 'map-ada', 'wmap-ada', 'wmap-seenA', 'next-bob', 'wmap-bob', 'wmap-seenB'],
    changed: 'bob',
    out: ['Ada'],
  },
  {
    title: 'Both variables are cleared',
    caption:
      'current and next now hold null. Setting a variable to null removes one reference; it does not free the object. Whether anything is freed depends on what else points at it.',
    line: 16,
    roots: afterNull,
    objs: [{ id: 'ada' }, { id: 'map' }, { id: 'wmap' }, { id: 'draft' }, { id: 'seenA' }, { id: 'bob' }, { id: 'seenB' }],
    refs: refsAfterNull,
    out: ['Ada'],
  },
  {
    title: 'Mark: start at the roots',
    caption: 'A collection begins. The marker visits every live root and marks what it points at: the Map and the WeakMap.',
    line: 17,
    phase: 'mark',
    roots: afterNull,
    objs: [
      { id: 'ada' },
      { id: 'map', mark: 'marked' },
      { id: 'wmap', mark: 'marked' },
      { id: 'draft' },
      { id: 'seenA' },
      { id: 'bob' },
      { id: 'seenB' },
    ],
    refs: refsAfterNull,
    out: ['Ada'],
  },
  {
    title: 'Mark: follow strong references',
    caption:
      "From the Map it reaches Ada and marks her. Ada's key is now marked, so her WeakMap value is marked too. Weak links alone never mark anything: Bob stays unmarked.",
    line: 17,
    phase: 'mark',
    roots: afterNull,
    objs: [
      { id: 'ada', mark: 'marked' },
      { id: 'map', mark: 'marked' },
      { id: 'wmap', mark: 'marked' },
      { id: 'draft' },
      { id: 'seenA', mark: 'marked' },
      { id: 'bob' },
      { id: 'seenB' },
    ],
    refs: refsAfterNull,
    out: ['Ada'],
  },
  {
    title: 'Sweep: unmarked means garbage',
    caption: 'Nothing left to follow. Every object without a mark is unreachable: draft, Bob and his { seen } value. Cycles between them would not save them either.',
    line: 17,
    phase: 'sweep',
    roots: afterNull,
    objs: [
      { id: 'ada', mark: 'marked' },
      { id: 'map', mark: 'marked' },
      { id: 'wmap', mark: 'marked' },
      { id: 'draft', mark: 'garbage' },
      { id: 'seenA', mark: 'marked' },
      { id: 'bob', mark: 'garbage' },
      { id: 'seenB', mark: 'garbage' },
    ],
    refs: refsAfterNull,
    out: ['Ada'],
  },
  {
    title: 'Swept',
    caption: "The garbage is freed and the WeakMap's entry for Bob disappears with him. Marks are cleared for the next cycle.",
    line: 17,
    roots: afterNull,
    objs: [{ id: 'ada' }, { id: 'map' }, { id: 'wmap' }, { id: 'seenA' }],
    refs: ['history-map', 'meta-wmap', 'map-ada', 'wmap-ada', 'wmap-seenA'],
    out: ['Ada'],
  },
  {
    title: 'The leak',
    caption:
      'history still holds Ada, so line 18 can read her back. Nobody needs her, but a long-lived Map that is only ever added to keeps every key alive. That is a leak.',
    line: 18,
    roots: afterNull,
    objs: [{ id: 'ada' }, { id: 'map' }, { id: 'wmap' }, { id: 'seenA' }],
    refs: ['history-map', 'meta-wmap', 'map-ada', 'wmap-ada', 'wmap-seenA'],
    changed: 'ada',
    out: ['Ada', '1 Ada'],
  },
  {
    title: 'Done',
    caption:
      'Memory is freed when nothing reachable points at it. If history were a WeakMap, Ada would have been swept with Bob. The price: a WeakMap cannot be iterated or counted.',
    roots: afterNull,
    objs: [{ id: 'ada' }, { id: 'map' }, { id: 'wmap' }, { id: 'seenA' }],
    refs: ['history-map', 'meta-wmap', 'map-ada', 'wmap-ada', 'wmap-seenA'],
    out: ['Ada', '1 Ada'],
  },
]
