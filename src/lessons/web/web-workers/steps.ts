import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run in headless Edge with `node scripts/check-web.mjs web-workers.html` (served over http://localhost; the worker
 * script is the data-file block, served at /worker.js). Output copied verbatim; identical over repeated runs.
 */
export const code = `<script type="text/plain" data-file="worker.js">
  onmessage = ({ data }) => postMessage([
    data.when instanceof Date,
    data.tags.get('a'),
    data.point.constructor.name,
    data.buf.byteLength,
  ].join(' '))
</script>
<script>
  class Point { x = 1 }
  const worker = new Worker('/worker.js')
  const buf = new ArrayBuffer(8)
  const msg = {
    when: new Date(0),
    tags: new Map([['a', 1]]),
    point: new Point(),
    buf,
  }
  try {
    worker.postMessage({ fn: () => 1 })
  } catch (e) {
    console.log(e.name)
  }
  worker.postMessage(msg)
  console.log('after clone:', buf.byteLength)
  worker.postMessage(msg, [buf])
  console.log('after transfer:', buf.byteLength)

  let replies = 0
  worker.onmessage = (e) => {
    console.log('worker:', e.data)
    if (++replies === 2) done()
  }
</script>`

/** main: the page's own values; a: the worker's copy from the first message; b: from the second. */
export type Col = 'main' | 'a' | 'b'
/** idle, focus (amber), ok (green: arrived intact), lost (coral: refused or changed), ghost (an emptied buffer). */
export type State = 'idle' | 'focus' | 'ok' | 'lost' | 'ghost'

export interface Item {
  /** Stable id: a copy gets a new id, a transferred value keeps its own. */
  id: string
  col: Col
  /** 0 when, 1 tags, 2 point, 3 buf, 4 fn. */
  row: number
  label: string
  state: State
}

export interface Step extends BaseStep {
  /** The worker thread exists. */
  worker: boolean
  items: Item[]
  /** A value bounced off the thread boundary (DataCloneError). */
  blocked?: boolean
  /** The column whose values just arrived, lit on its pad. */
  arrived?: Col
}

const L = [
  'log · DataCloneError',
  'log · after clone: 8',
  'log · after transfer: 0',
  'log · worker: true 1 Object 8',
  'log · worker: true 1 Object 8',
]
const upto = (n: number) => L.slice(0, n)

const it = (id: string, col: Col, row: number, label: string, state: State = 'idle'): Item => ({ id, col, row, label, state })
const MAIN = [it('when', 'main', 0, 'Date'), it('tags', 'main', 1, 'Map a→1'), it('point', 'main', 2, 'Point'), it('buf', 'main', 3, 'buf 8 B')]
const A = [it('a-when', 'a', 0, 'Date'), it('a-tags', 'a', 1, 'Map a→1'), it('a-point', 'a', 2, 'Object'), it('a-buf', 'a', 3, 'buf 8 B')]
const B = [it('b-when', 'b', 0, 'Date'), it('b-tags', 'b', 1, 'Map a→1'), it('b-point', 'b', 2, 'Object'), it('buf', 'b', 3, 'buf 8 B')]
const GHOST = it('ghost', 'main', 3, 'buf 0 B', 'ghost')
const MAIN_AFTER = [...MAIN.slice(0, 3), GHOST]
const with_ = (items: Item[], ids: string[], state: State) => items.map((i) => (ids.includes(i.id) ? { ...i, state } : i))

export const steps: Step[] = [
  {
    title: 'A second thread',
    caption:
      'new Worker starts worker.js on its own thread, with its own global scope and event loop. It cannot see the page’s variables. The only way across is a message.',
    line: 11,
    worker: true,
    items: [],
    out: [],
  },
  {
    title: 'Build a message',
    caption:
      'The page builds an object holding a Date, a Map, an instance of its own class Point, and an 8-byte ArrayBuffer. All four live in the main thread’s memory.',
    line: 13,
    worker: true,
    items: with_(MAIN, ['when', 'tags', 'point', 'buf'], 'focus'),
    out: [],
  },
  {
    title: 'A function cannot cross',
    caption:
      'postMessage serialises its argument with structured clone before anything is sent. A function has no clonable form, so the call throws DataCloneError at once and nothing reaches the worker.',
    line: 22,
    worker: true,
    items: [...MAIN, it('fn', 'main', 4, '() => 1', 'lost')],
    blocked: true,
    out: upto(1),
  },
  {
    title: 'postMessage(msg) copies it',
    caption:
      'This time every value is clonable. Structured clone walks the object and builds a deep copy for the worker: a new Date, a new Map, a new buffer. Nothing is shared.',
    line: 24,
    worker: true,
    items: [...MAIN, ...with_(A, ['a-when', 'a-tags', 'a-point', 'a-buf'], 'focus')],
    arrived: 'a',
    out: upto(1),
  },
  {
    title: 'The sender keeps its buffer',
    caption:
      'After a copy, the page still has its own 8 bytes. Copying is safe but costs time and memory in proportion to the data: cloning a 100 MB buffer copies 100 MB.',
    line: 25,
    worker: true,
    items: [...with_(MAIN, ['buf'], 'focus'), ...A],
    out: upto(2),
  },
  {
    title: 'Transfer moves the buffer',
    caption:
      'The second argument lists transferables. The other values are cloned again, but buf itself is handed over: the worker gets the same memory, without copying a byte.',
    line: 26,
    worker: true,
    items: [...MAIN.slice(0, 3), GHOST, ...A, ...with_(B, ['buf'], 'focus')],
    arrived: 'b',
    out: upto(2),
  },
  {
    title: 'The page’s buffer is now empty',
    caption:
      'A transferred buffer is detached on the sending side: byteLength is 0 and making a view on it throws. One thread owns the memory at a time, so there is nothing to race on.',
    line: 27,
    worker: true,
    items: [...MAIN.slice(0, 3), { ...GHOST, state: 'focus' }, ...A, ...B],
    out: upto(3),
  },
  {
    title: 'Replies arrive later',
    caption:
      'The page’s script finishes first. Only then does its event loop deliver the worker’s replies, as message events. The first reply describes the cloned copy.',
    line: 31,
    worker: true,
    items: [...MAIN_AFTER, ...with_(A, ['a-when', 'a-tags', 'a-buf'], 'ok'), ...B],
    arrived: 'a',
    out: upto(4),
  },
  {
    title: 'Date and Map survive',
    caption:
      'instanceof Date is true and the Map still maps a to 1. Structured clone knows the built-in types: Date, Map, Set, RegExp, typed arrays, Blob, even cyclic references.',
    line: 3,
    worker: true,
    items: [...MAIN_AFTER, ...with_(A, ['a-when', 'a-tags'], 'ok'), ...B],
    arrived: 'a',
    out: upto(4),
  },
  {
    title: 'Point arrives as a plain Object',
    caption:
      'Class instances are cloned as plain objects: own fields only, no prototype. The worker gets { x: 1 }, and its constructor is Object. Methods would be gone too.',
    line: 5,
    worker: true,
    items: [...MAIN_AFTER, ...with_(A, ['a-point'], 'lost'), ...B],
    arrived: 'a',
    out: upto(4),
  },
  {
    title: 'The second reply: the moved buffer',
    caption:
      'The second message carried the transferred buffer, and the worker sees all 8 bytes. The page sees 0. Same memory, new owner.',
    line: 31,
    worker: true,
    items: [...MAIN_AFTER, ...A, ...with_(B, ['buf', 'b-when', 'b-tags'], 'ok').map((i) => (i.id === 'b-point' ? { ...i, state: 'lost' as State } : i))],
    arrived: 'b',
    out: upto(5),
  },
  {
    title: 'Copy by default, move on request',
    caption:
      'postMessage copies with structured clone, refuses functions, and drops prototypes. List big buffers as transferables to move them instead. To truly share memory, use SharedArrayBuffer.',
    worker: true,
    items: [...MAIN_AFTER, ...A, ...B],
    out: upto(5),
  },
]
