import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with Node 26.15 (`node scripts/check-pg-lesson.mjs src/lessons/conc/read-modify-write`). Output copied verbatim;
 * identical over repeated runs. The "store in another process" is simulated: a Map whose calls each await one
 * setImmediate, standing in for a round trip to Redis or a database. The interleaving is deterministic: all five
 * get() calls are sent before the first answer comes back, the way five requests behave under load.
 */
export const code = `// A store in another process: each call is a trip.
const trip = () =>
  new Promise((r) => setImmediate(r))
const data = new Map()
const store = {
  async get(k) {
    await trip()
    return data.get(k) ?? 0
  },
  async set(k, v) {
    await trip()
    data.set(k, v)
  },
  // One command: read and write in one step.
  async incr(k) {
    await trip()
    data.set(k, (data.get(k) ?? 0) + 1)
    return data.get(k)
  },
}

const reads = []
async function viewSlow(page) {
  const n = await store.get(page)
  reads.push(n)
  await store.set(page, n + 1)
}
const replies = []
async function viewAtomic(page) {
  replies.push(await store.incr(page))
}
const five = (fn, page) =>
  Promise.all([1, 2, 3, 4, 5].map(() => fn(page)))

async function main() {
  await five(viewSlow, 'home')
  console.log('get + set: read', reads.join(' '))
  console.log('  stored:', await store.get('home'))
  await five(viewAtomic, 'about')
  console.log('incr: replied', replies.join(' '))
  console.log('  stored:', await store.get('about'))
}
main()`

/** A request on one of the side pads: what it is doing or what it got back. */
export interface Plate {
  id: string
  label: string
  /** idle · wait: an await is pending · read: holds a value it read · done · lost: its write was overwritten. */
  tone: 'idle' | 'wait' | 'read' | 'done' | 'lost'
}

export interface Key {
  value: number
  /** rest · write: written this step · lost: writes landed on top of each other. */
  tone: 'rest' | 'write' | 'lost'
}

export interface Step extends BaseStep {
  /** Requests using get, then set (left pad). */
  left: Plate[]
  /** Requests using incr (right pad). */
  right: Plate[]
  home: Key
  about?: Key
  /** The commands arriving at the store this step. */
  stmt?: { by: 'left' | 'right'; label: string; id: string }
}

const R = [1, 2, 3, 4, 5]
const all = (label: (i: number) => string, tone: Plate['tone']): Plate[] =>
  R.map((i) => ({ id: `r${i}`, label: label(i), tone }))
const OUT1 = ['get + set: read 0 0 0 0 0', '  stored: 1']
const OUT2 = [...OUT1, 'incr: replied 1 2 3 4 5', '  stored: 5']

export const steps: Step[] = [
  {
    title: 'Five views of one page',
    caption:
      'Five requests for the home page arrive together. Each runs viewSlow: read the counter, add one, write it back. The store is another process, so every call is an await.',
    line: 36,
    left: all((i) => `r${i}: start`, 'idle'),
    right: [],
    home: { value: 0, tone: 'rest' },
    out: [],
  },
  {
    title: 'Five reads in flight',
    caption:
      'Each request sends get and waits. All five are sent before the first answer comes back: the event loop runs the next request while the previous one waits.',
    line: 24,
    left: all((i) => `r${i}: get…`, 'wait'),
    right: [],
    home: { value: 0, tone: 'rest' },
    stmt: { by: 'left', label: 'get × 5', id: 'get' },
    out: [],
  },
  {
    title: 'Every request reads 0',
    caption:
      'The store answers each get with the value it holds now, which is 0 every time, because no set has arrived yet. Each request now plans to write 1.',
    line: 25,
    left: all((i) => `r${i}: read 0`, 'read'),
    right: [],
    home: { value: 0, tone: 'rest' },
    out: [],
  },
  {
    title: 'r1 writes 1',
    caption: 'r1 sends set(home, 0 + 1). The counter is 1, which is right for one view.',
    line: 26,
    left: [{ id: 'r1', label: 'r1: set 1', tone: 'done' }, ...all((i) => `r${i}: read 0`, 'read').slice(1)],
    right: [],
    home: { value: 1, tone: 'write' },
    stmt: { by: 'left', label: 'r1: set 1', id: 'set1' },
    out: [],
  },
  {
    title: 'Four more writes of 1',
    caption:
      'r2 to r5 also computed 0 + 1, so each writes 1 over a 1. Five views, and the counter says 1. No call failed; four increments simply vanished.',
    line: 26,
    left: [{ id: 'r1', label: 'r1: set 1', tone: 'done' }, ...all((i) => `r${i}: set 1`, 'lost').slice(1)],
    right: [],
    home: { value: 1, tone: 'lost' },
    stmt: { by: 'left', label: 'set 1 × 4', id: 'set4' },
    out: [],
  },
  {
    title: 'The value was stale on arrival',
    caption:
      'Read, compute in your code, write back: the value is old by the time the write lands. It is the check-then-act gap again, with arithmetic instead of an if.',
    line: 38,
    left: all((i) => `r${i}: set 1`, 'idle'),
    right: [],
    home: { value: 1, tone: 'lost' },
    out: OUT1,
  },
  {
    title: 'Five incr commands',
    caption:
      'viewAtomic sends one command, incr, and does no arithmetic itself. Five requests send five commands, all in flight at once, just like the gets were.',
    line: 30,
    left: all((i) => `r${i}: set 1`, 'idle'),
    right: all((i) => `r${i}: incr…`, 'wait'),
    home: { value: 1, tone: 'rest' },
    about: { value: 0, tone: 'rest' },
    stmt: { by: 'right', label: 'incr × 5', id: 'incr' },
    out: OUT1,
  },
  {
    title: 'The store adds, one command at a time',
    caption:
      'The store runs each incr whole: read, add, write, with nothing in between, because no await splits it. Each request gets back the value its own increment produced.',
    line: 17,
    left: all((i) => `r${i}: set 1`, 'idle'),
    right: all((i) => `r${i}: got ${i}`, 'done'),
    home: { value: 1, tone: 'rest' },
    about: { value: 5, tone: 'write' },
    out: OUT1,
  },
  {
    title: 'Five views, five counts',
    caption:
      'Nothing was lost, and nothing waited on a lock. The arithmetic moved to the place that holds the data, so there is no gap between reading it and writing it.',
    line: 41,
    left: all((i) => `r${i}: set 1`, 'idle'),
    right: all((i) => `r${i}: got ${i}`, 'done'),
    home: { value: 1, tone: 'rest' },
    about: { value: 5, tone: 'rest' },
    out: OUT2,
  },
  {
    title: 'Send the change, not the result',
    caption:
      'Redis INCR, SQL set n = n + 1, MongoDB $inc, Atomics.add: each is one step at the data. If your code reads a value to compute the next one, someone else can write in between.',
    left: all((i) => `r${i}: set 1`, 'idle'),
    right: all((i) => `r${i}: got ${i}`, 'done'),
    home: { value: 1, tone: 'lost' },
    about: { value: 5, tone: 'rest' },
    out: OUT2,
  },
]
