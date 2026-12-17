import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node 26.15 (`node stack-traces.js`, or `node scripts/check-web-lesson.mjs src/lessons/debug/stack-traces`).
 * Output copied verbatim. show() prints frames as "at fn · line N" so the output does not depend on the file's path
 * or name, and drops node:internal frames. The JSON.parse message is V8's wording in Node 26.15 (V8 14 added
 * "(line 1 column 2)").
 */
export const code = `// Print each frame as "at fn · line N".
function show(label, err) {
  console.log(\`\${label}: \${err.message}\`)
  const frames = err.stack.split('\\n').slice(1)
    .filter((l) => !l.includes('node:'))
  for (const f of frames) console.log(f.trim()
    .replace(/ \\(.*:(\\d+):\\d+\\)$/, ' · line $1'))
}

function parse(text) {
  return JSON.parse(text)
}
function loadUser(raw) {
  return parse(raw).name
}
try {
  loadUser('{bad')
} catch (err) {
  show('sync', err)
}

const fetchRaw = async () => '{bad'
async function getUser() {
  const raw = await fetchRaw()
  return parse(raw)
}
async function route() {
  return await getUser()
}
route().catch((err) => show('async', err))

function later() {
  setTimeout(function tick() {
    try { parse('{bad') }
    catch (e) { show('timer', e) }
  })
}
later()`

/** One of the three situations the sample throws in. */
export type Col = 'sync' | 'async' | 'timer'

export interface Frame {
  id: string
  label: string
  /**
   * run: executing now · stack: on the stack below it · throw: where the error was thrown · mine: the first frame of
   * your own code (read this first) · async: not on the stack, rebuilt from the await chain · gone: returned long ago,
   * absent from the trace.
   */
  state: 'run' | 'stack' | 'throw' | 'mine' | 'async' | 'gone'
}

export interface Step extends BaseStep {
  /** Each column's call stack, bottom frame first. */
  stacks: Record<Col, Frame[]>
  /** Each column's waiting row: suspended async functions and queued callbacks. */
  waiting: Record<Col, Frame[]>
  /** The column this step is about. */
  col?: Col
}

const E = { sync: [], async: [], timer: [] } as Record<Col, Frame[]>
const SYNC = [
  'sync: Expected property name or \'}\' in JSON at position 1 (line 1 column 2)',
  'at JSON.parse (<anonymous>)',
  'at parse · line 11',
  'at loadUser · line 14',
  'at Object.<anonymous> · line 17',
]
const ASYNC = [
  'async: Expected property name or \'}\' in JSON at position 1 (line 1 column 2)',
  'at JSON.parse (<anonymous>)',
  'at parse · line 11',
  'at getUser · line 25',
  'at async route · line 28',
]
const TIMER = [
  'timer: Expected property name or \'}\' in JSON at position 1 (line 1 column 2)',
  'at JSON.parse (<anonymous>)',
  'at parse · line 11',
  'at Timeout.tick [as _onTimeout] · line 34',
]

const f = (id: string, label: string, state: Frame['state']): Frame => ({ id, label, state })
const top17 = (s: Frame['state']) => f('top', 'top level :17', s)

export const steps: Step[] = [
  {
    title: 'A call stack is a tower',
    caption:
      'Line 17 calls loadUser. Each call puts a frame on top of the stack: the top level first, then loadUser. The frame on top is the one running.',
    line: 17,
    col: 'sync',
    stacks: { ...E, sync: [top17('stack'), f('loadUser', 'loadUser :14', 'run')] },
    waiting: E,
    out: [],
  },
  {
    title: 'JSON.parse throws',
    caption:
      'loadUser calls parse, parse calls JSON.parse, and JSON.parse throws on "{bad". The error records the whole tower at that moment. That record is the stack trace.',
    line: 11,
    col: 'sync',
    stacks: {
      ...E,
      sync: [
        top17('stack'),
        f('loadUser', 'loadUser :14', 'stack'),
        f('parse', 'parse :11', 'stack'),
        f('json', 'JSON.parse', 'throw'),
      ],
    },
    waiting: E,
    out: [],
  },
  {
    title: 'Read it from the top',
    caption:
      'The trace lists the tower top down. JSON.parse is built in, so the first useful line is the first one in your code: parse, line 11. Lines below it say who called it.',
    line: 19,
    col: 'sync',
    stacks: {
      ...E,
      sync: [
        top17('stack'),
        f('loadUser', 'loadUser :14', 'stack'),
        f('parse', 'parse :11', 'mine'),
        f('json', 'JSON.parse', 'throw'),
      ],
    },
    waiting: E,
    out: SYNC,
  },
  {
    title: 'route calls getUser',
    caption:
      'Next the top level calls route() on line 30, and route calls getUser. Two frames on a fresh tower. getUser is about to await fetchRaw().',
    line: 28,
    col: 'async',
    stacks: { ...E, async: [f('route', 'route :28', 'stack'), f('getUser', 'getUser :24', 'run')] },
    waiting: E,
    out: SYNC,
  },
  {
    title: 'await takes the frames off the stack',
    caption:
      'At await, getUser pauses and its frame leaves the stack. route awaits getUser and leaves too. Both now wait as suspended promises. The stack is empty again.',
    line: 24,
    col: 'async',
    stacks: E,
    waiting: { ...E, async: [f('route', 'route (await)', 'stack'), f('getUser', 'getUser (await)', 'stack')] },
    out: SYNC,
  },
  {
    title: 'later() schedules a timer',
    caption:
      'The top level keeps going: later() calls setTimeout with tick and returns at once. tick waits in the timer queue. The later frame is gone.',
    line: 38,
    col: 'timer',
    stacks: E,
    waiting: {
      ...E,
      async: [f('route', 'route (await)', 'stack'), f('getUser', 'getUser (await)', 'stack')],
      timer: [f('tick', 'tick (queued)', 'stack')],
    },
    out: SYNC,
  },
  {
    title: 'getUser resumes on an empty stack',
    caption:
      'fetchRaw has resolved, so getUser resumes as a microtask. Its frame goes back on the stack alone: route is still suspended, waiting for getUser to finish.',
    line: 25,
    col: 'async',
    stacks: { ...E, async: [f('getUser', 'getUser :25', 'run')] },
    waiting: { ...E, async: [f('route', 'route (await)', 'stack')], timer: [f('tick', 'tick (queued)', 'stack')] },
    out: SYNC,
  },
  {
    title: 'parse throws again',
    caption:
      'getUser calls parse and JSON.parse throws. This time the real stack is only three frames tall: nothing on it says who called getUser.',
    line: 11,
    col: 'async',
    stacks: {
      ...E,
      async: [f('getUser', 'getUser :25', 'stack'), f('parse', 'parse :11', 'stack'), f('json', 'JSON.parse', 'throw')],
    },
    waiting: { ...E, async: [f('route', 'route (await)', 'stack')], timer: [f('tick', 'tick (queued)', 'stack')] },
    out: SYNC,
  },
  {
    title: '"at async" is rebuilt',
    caption:
      'V8 follows the await chain from getUser to the function awaiting it and adds "at async route". It is not a stack frame: it is where the result was going.',
    line: 30,
    col: 'async',
    stacks: {
      ...E,
      async: [
        f('route', 'async route :28', 'async'),
        f('getUser', 'getUser :25', 'stack'),
        f('parse', 'parse :11', 'mine'),
        f('json', 'JSON.parse', 'throw'),
      ],
    },
    waiting: { ...E, timer: [f('tick', 'tick (queued)', 'stack')] },
    out: [...SYNC, ...ASYNC],
  },
  {
    title: 'tick runs from the event loop',
    caption:
      'The timer fires, and the event loop calls tick on an empty stack. tick calls parse, and JSON.parse throws a third time.',
    line: 34,
    col: 'timer',
    stacks: {
      ...E,
      timer: [f('tick', 'tick :34', 'stack'), f('parse', 'parse :11', 'stack'), f('json', 'JSON.parse', 'throw')],
    },
    waiting: E,
    out: [...SYNC, ...ASYNC],
  },
  {
    title: 'later is not in the trace',
    caption:
      'The trace ends at tick. later scheduled it, but later returned long before the timer fired, and setTimeout keeps no await chain to rebuild. The caller is simply lost.',
    line: 35,
    col: 'timer',
    stacks: {
      ...E,
      timer: [
        f('later', 'later :33', 'gone'),
        f('tick', 'tick :34', 'stack'),
        f('parse', 'parse :11', 'mine'),
        f('json', 'JSON.parse', 'throw'),
      ],
    },
    waiting: E,
    out: [...SYNC, ...ASYNC, ...TIMER],
  },
  {
    title: 'Three traces, one bug',
    caption:
      'Read every trace the same way: skip built-ins, start at the first frame of your code, then walk down. Above an "at async" line, you have the real stack; below it, the await chain.',
    stacks: {
      sync: [
        top17('stack'),
        f('loadUser', 'loadUser :14', 'stack'),
        f('parse', 'parse :11', 'mine'),
        f('json', 'JSON.parse', 'throw'),
      ],
      async: [
        f('route', 'async route :28', 'async'),
        f('getUser', 'getUser :25', 'stack'),
        f('parse', 'parse :11', 'mine'),
        f('json', 'JSON.parse', 'throw'),
      ],
      timer: [
        f('later', 'later :33', 'gone'),
        f('tick', 'tick :34', 'stack'),
        f('parse', 'parse :11', 'mine'),
        f('json', 'JSON.parse', 'throw'),
      ],
    },
    waiting: E,
    out: [...SYNC, ...ASYNC, ...TIMER],
  },
]
