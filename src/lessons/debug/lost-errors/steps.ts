import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node 26.15 (`node lost-errors.js`, or `node scripts/check-web-lesson.mjs src/lessons/debug/lost-errors`).
 * Output copied verbatim. The unhandledRejection line always prints last: Node checks for unhandled rejections after
 * the synchronous code and its microtasks have run. The JSON.parse message is V8's wording in Node 26.15 (V8 14
 * added "(line 1 column 2)").
 */
export const code = `// Where did it come from? First frame, or why not.
const where = (e) => e instanceof Error
  ? e.stack.split('\\n')[1].trim().split(' (')[0]
  : \`no stack (a \${typeof e})\`

function readConfig() {
  throw 'config missing'
}
try { readConfig() }
catch (e) { console.log('1', where(e)) }

function load(text) {
  try {
    return JSON.parse(text)
  } catch {
    throw new Error('load failed')
  }
}
try { load('{bad') }
catch (e) { console.log('2', e.message, e.cause) }

function loadWithCause(text) {
  try {
    return JSON.parse(text)
  } catch (err) {
    throw new Error('load failed', { cause: err })
  }
}
try { loadWithCause('{bad') }
catch (e) { console.log('3', e.cause.message) }

async function save() {
  throw new Error('disk full')
}
process.on('unhandledRejection', (e) =>
  console.log('5 unhandled:', e.message))
save().catch(() => {})
save()
console.log('4 sync code done')`

/** The four ways the sample loses (or keeps) an error. */
export type Col = 'string' | 'rethrow' | 'cause' | 'promise'

export interface Item {
  id: string
  label: string
  /**
   * focus: thrown or handled this step · held: an Error object with its information intact · kept: information that
   * reaches the handler · lost: what arrives with its useful part missing · gone: dropped, garbage, never reported.
   */
  state: 'focus' | 'held' | 'kept' | 'lost' | 'gone'
}

export interface Step extends BaseStep {
  /** What was thrown in each column, bottom first: an error stacked on its cause. */
  thrown: Record<Col, Item[]>
  /** What reached each column's handler. */
  caught: Record<Col, Item[]>
  col?: Col
  /** Columns whose handler got an error with the useful part missing. */
  rings?: Col[]
}

const E = { string: [], rethrow: [], cause: [], promise: [] } as Record<Col, Item[]>
const i = (id: string, label: string, state: Item['state']): Item => ({ id, label, state })

const O1 = '1 no stack (a string)'
const O2 = '2 load failed undefined'
const O3 = "3 Expected property name or '}' in JSON at position 1 (line 1 column 2)"
const O4 = '4 sync code done'
const O5 = '5 unhandled: disk full'

const STR = { caught: { ...E, string: [i('str', 'string', 'lost')] } }
const RE = {
  thrown: [i('syn', 'SyntaxError', 'gone'), i('stk', 'stack :14', 'gone')],
  caught: [i('lf', 'load failed', 'lost')],
}
const CA = {
  caught: [i('lf', 'load failed', 'kept'), i('syn', 'cause', 'kept')],
}

export const steps: Step[] = [
  {
    title: 'Throwing a string',
    caption:
      'readConfig throws the string "config missing". throw accepts any value, but only Error objects record a stack when they are created. A string is just text.',
    line: 7,
    col: 'string',
    thrown: { ...E, string: [i('str', 'string', 'focus')] },
    caught: E,
    out: [],
  },
  {
    title: 'The catch gets only text',
    caption:
      'The handler receives the string and nothing else: no type, no stack, no line. In a large app, "config missing" could come from anywhere.',
    line: 10,
    col: 'string',
    thrown: E,
    ...STR,
    rings: ['string'],
    out: [O1],
  },
  {
    title: 'JSON.parse throws a real error',
    caption:
      'Inside load, JSON.parse throws a SyntaxError. It is an Error object, so it carries a stack pointing at line 14 and a message saying exactly what was wrong.',
    line: 14,
    col: 'rethrow',
    thrown: { ...E, rethrow: [i('syn', 'SyntaxError', 'focus'), i('stk', 'stack :14', 'held')] },
    caught: STR.caught,
    out: [O1],
  },
  {
    title: 'catch throws a new error',
    caption:
      'The catch block ignores the error it caught and throws a new one. The new stack points at line 16, the catch itself. The SyntaxError is dropped, and its reason with it.',
    line: 16,
    col: 'rethrow',
    thrown: { ...E, rethrow: [...RE.thrown, i('lf', 'load failed', 'focus')] },
    caught: STR.caught,
    out: [O1],
  },
  {
    title: 'The handler knows what, not why',
    caption:
      'The handler sees "load failed" and cause undefined. It knows loading failed, not that the input was bad at position 1. AI-written catch blocks lose bugs this way all the time.',
    line: 20,
    col: 'rethrow',
    thrown: { ...E, rethrow: RE.thrown },
    caught: { ...STR.caught, rethrow: RE.caught },
    rings: ['string', 'rethrow'],
    out: [O1, O2],
  },
  {
    title: 'cause keeps the original',
    caption:
      'Same rethrow, but { cause: err } puts the SyntaxError inside the new error. The new error says what failed; the one underneath says why.',
    line: 26,
    col: 'cause',
    thrown: { ...E, rethrow: RE.thrown, cause: [i('syn', 'SyntaxError', 'held'), i('lf', 'load failed', 'focus')] },
    caught: { ...STR.caught, rethrow: RE.caught },
    rings: ['string', 'rethrow'],
    out: [O1, O2],
  },
  {
    title: 'The handler gets the chain',
    caption:
      'e.message says what failed and e.cause.message says why. e.cause.stack still points at line 26. console.log(e) prints the cause chain too.',
    line: 30,
    col: 'cause',
    thrown: { ...E, rethrow: RE.thrown },
    caught: { ...STR.caught, rethrow: RE.caught, cause: CA.caught },
    rings: ['string', 'rethrow'],
    out: [O1, O2, O3],
  },
  {
    title: 'An empty catch swallows it',
    caption:
      'The first save() rejects, and .catch(() => {}) handles it by doing nothing. No log, no trace: the caller carries on as if the save worked.',
    line: 37,
    col: 'promise',
    thrown: { ...E, rethrow: RE.thrown },
    caught: { ...STR.caught, rethrow: RE.caught, cause: CA.caught, promise: [i('p1', 'swallowed', 'gone')] },
    rings: ['string', 'rethrow'],
    out: [O1, O2, O3],
  },
  {
    title: 'Nobody listens to the second',
    caption:
      'The second save() rejects with no handler attached. Node does not report it yet: code could still attach a .catch later in this tick.',
    line: 38,
    col: 'promise',
    thrown: { ...E, rethrow: RE.thrown, promise: [i('p2', 'disk full', 'focus')] },
    caught: { ...STR.caught, rethrow: RE.caught, cause: CA.caught, promise: [i('p1', 'swallowed', 'gone')] },
    rings: ['string', 'rethrow'],
    out: [O1, O2, O3],
  },
  {
    title: 'Synchronous code finishes first',
    caption:
      'The last line prints 4 while the rejection still waits. Only after the synchronous code and the microtasks have run does Node check for rejections nobody handled.',
    line: 39,
    col: 'promise',
    thrown: { ...E, rethrow: RE.thrown, promise: [i('p2', 'disk full', 'lost')] },
    caught: { ...STR.caught, rethrow: RE.caught, cause: CA.caught, promise: [i('p1', 'swallowed', 'gone')] },
    rings: ['string', 'rethrow'],
    out: [O1, O2, O3, O4],
  },
  {
    title: 'unhandledRejection reports it',
    caption:
      'Node fires unhandledRejection for the second one. Without a listener, Node would crash the process, which is the safer default. The first rejection never shows up anywhere.',
    line: 36,
    col: 'promise',
    thrown: { ...E, rethrow: RE.thrown },
    caught: {
      ...STR.caught,
      rethrow: RE.caught,
      cause: CA.caught,
      promise: [i('p1', 'swallowed', 'gone'), i('p2', 'disk full', 'kept')],
    },
    rings: ['string', 'rethrow'],
    out: [O1, O2, O3, O4, O5],
  },
  {
    title: 'Keep the evidence',
    caption:
      'Throw Error objects, pass { cause } whenever you wrap, and never catch a promise just to silence it. An empty catch is a bug report thrown away.',
    thrown: { ...E, rethrow: RE.thrown },
    caught: {
      ...STR.caught,
      rethrow: RE.caught,
      cause: CA.caught,
      promise: [i('p1', 'swallowed', 'gone'), i('p2', 'disk full', 'kept')],
    },
    rings: ['string', 'rethrow'],
    out: [O1, O2, O3, O4, O5],
  },
]
