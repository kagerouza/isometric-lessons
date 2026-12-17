import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node 26.15 (`node debugging-session.js`, or
 * `node scripts/check-web-lesson.mjs src/lessons/debug/debugging-session`). Output copied verbatim, identical over
 * three runs and independent of the file name. The trace line prints stack frame [2] (frame [1] is the built-in
 * Array.push) trimmed to "at fn · line N". The TypeError wording is V8's in Node 20.
 */
export const code = `// Bug report: "a new cart already has items in it"
const DEFAULTS = { items: [], currency: 'EUR' }
function newCart(opts) {
  return { ...DEFAULTS, ...opts }
}
function addItem(cart, name, price) {
  cart.items.push({ name, price })
}
const total = (cart) =>
  cart.items.reduce((sum, it) => sum + it.price, 0)
// 1. Reproduce: two carts, always in this order
const ana = newCart({ user: 'ana' })
addItem(ana, 'book', 12)
const ben = newCart({ user: 'ben' })
console.log('repro · ben total:', total(ben))

// 2. Narrow: what do the two carts share?
console.log('same items:', ana.items === ben.items)
console.log('in DEFAULTS:', DEFAULTS.items.length)

// 3. Evidence: freeze it, then read the trace
Object.freeze(DEFAULTS.items)
try {
  addItem(newCart({ user: 'cy' }), 'pen', 2)
} catch (err) {
  console.log(err.message)
  console.log(err.stack.split('\\n')[2].trim()
    .replace(/ \\(.*:(\\d+):\\d+\\)$/, ' · line $1'))
}

// 4. Fix: give every cart its own array
function fixed(opts) {
  return { ...DEFAULTS, items: [], ...opts }
}
// 5. Prove it: the repro, run against the fix
const ana2 = fixed({ user: 'ana' })
addItem(ana2, 'book', 12)
const ben2 = fixed({ user: 'ben' })
console.log('fixed · ben total:', total(ben2))`

export const PHASES = ['repro', 'narrow', 'evidence', 'fix', 'prove'] as const

export type CartId = 'ana' | 'ben' | 'cy' | 'ana2' | 'ben2'

export interface Cart {
  id: CartId
  label: string
  /** focus: created or used this step · ok: in memory · bad: shows the bug · fixed: proved correct */
  state: 'focus' | 'ok' | 'bad' | 'fixed'
  /** The cart's items is DEFAULTS.items (a link to the shared plate) rather than its own array. */
  shared: boolean
  /** Label of the cart's own items array, when it has one. */
  own?: string
  /** Light the cart's link to the shared array: the evidence of this step. */
  path?: boolean
}

export interface Step extends BaseStep {
  /** Index into PHASES of the phase this step belongs to; undefined before the session starts. */
  phase?: number
  /** DEFAULTS.items, the array every cart made by newCart shares. */
  shared: { label: string; state: 'ok' | 'focus' | 'bad' | 'frozen' }
  carts: Cart[]
  /** The push into the frozen array threw. */
  threw?: boolean
}

const c = (id: CartId, label: string, state: Cart['state'], extra: Partial<Cart> = {}): Cart => ({
  id,
  label,
  state,
  shared: true,
  ...extra,
})
const OUT = [
  'repro · ben total: 12',
  'same items: true',
  'in DEFAULTS: 1',
  'Cannot add property 1, object is not extensible',
  'at addItem · line 7',
  'fixed · ben total: 0',
]
const POLLUTED = { label: 'items: [book]', state: 'bad' as const }
const FROZEN = { label: 'items · frozen', state: 'frozen' as const }

export const steps: Step[] = [
  {
    title: 'The bug report',
    caption:
      '“A new cart already has items in it.” Before touching the code, read the suspects: newCart spreads a shared DEFAULTS object, and addItem pushes into cart.items.',
    line: 4,
    shared: { label: 'items: []', state: 'ok' },
    carts: [],
    out: [],
  },
  {
    title: 'Spread copies one level',
    caption:
      'ana = newCart(…) copies DEFAULTS’ properties into a new object. items is an array, so what gets copied is the reference: ana.items is DEFAULTS.items.',
    line: 12,
    phase: 0,
    shared: { label: 'items: []', state: 'ok' },
    carts: [c('ana', 'ana', 'focus')],
    out: [],
  },
  {
    title: 'Reproduce: ana adds a book',
    caption:
      'A reproduction is a fixed sequence that fails every time. First step: ana adds a 12 euro book. The push lands in the one shared array.',
    line: 13,
    phase: 0,
    shared: { label: 'items: [book]', state: 'focus' },
    carts: [c('ana', 'ana', 'ok')],
    out: [],
  },
  {
    title: 'Reproduce: ben starts at 12',
    caption:
      'ben’s brand-new cart totals 12. The bug happens on demand now, which is the whole point: every later step can be checked against this line.',
    line: 15,
    phase: 0,
    shared: POLLUTED,
    carts: [c('ana', 'ana', 'ok'), c('ben', 'ben · 12', 'bad')],
    out: OUT.slice(0, 1),
  },
  {
    title: 'Narrow: the carts share one array',
    caption:
      'Ask one yes/no question at a time. Are the two items arrays the same object? Yes: two carts, one array.',
    line: 18,
    phase: 1,
    shared: POLLUTED,
    carts: [c('ana', 'ana', 'bad', { path: true }), c('ben', 'ben · 12', 'bad', { path: true })],
    out: OUT.slice(0, 2),
  },
  {
    title: 'Narrow: DEFAULTS itself changed',
    caption:
      'DEFAULTS.items now holds the book. The template every future cart starts from was changed, so the bug is not about ana or ben: it is about whoever writes into that array.',
    line: 19,
    phase: 1,
    shared: POLLUTED,
    carts: [c('ana', 'ana', 'ok'), c('ben', 'ben · 12', 'bad')],
    out: OUT.slice(0, 3),
  },
  {
    title: 'Evidence: make the bad write loud',
    caption:
      'Object.freeze turns the shared array read-only. Any code that writes into it will now throw instead of corrupting data quietly, and the throw comes with a stack trace.',
    line: 22,
    phase: 2,
    shared: FROZEN,
    carts: [c('ana', 'ana', 'ok'), c('ben', 'ben · 12', 'bad')],
    out: OUT.slice(0, 3),
  },
  {
    title: 'The trace names the writer',
    caption:
      'cy’s cart tries to add a pen and the push throws. Frame [2] says addItem, line 7: that is the write. The array it hit came from newCart, line 4, so the fix belongs there.',
    line: 24,
    phase: 2,
    threw: true,
    shared: FROZEN,
    carts: [c('ana', 'ana', 'ok'), c('ben', 'ben · 12', 'bad'), c('cy', 'cy', 'focus', { path: true })],
    out: OUT.slice(0, 5),
  },
  {
    title: 'Fix where the sharing starts',
    caption:
      'fixed() still spreads DEFAULTS, then sets items: [] so each cart gets a new array. addItem was right all along: pushing into your own cart is fine.',
    line: 33,
    phase: 3,
    shared: FROZEN,
    carts: [],
    out: OUT.slice(0, 5),
  },
  {
    title: 'Prove it: the same repro',
    caption:
      'Run the exact reproduction against the fix. ana adds the book again, and it goes into ana’s own array. The frozen DEFAULTS array would have thrown if anything still wrote to it.',
    line: 37,
    phase: 4,
    shared: FROZEN,
    carts: [c('ana2', 'ana', 'fixed', { shared: false, own: '[book]' })],
    out: OUT.slice(0, 5),
  },
  {
    title: 'ben starts at 0',
    caption:
      'ben’s new cart totals 0, so the line that failed in step 4 now passes. Same check, opposite answer: that is the proof, not a reading of the diff.',
    line: 39,
    phase: 4,
    shared: FROZEN,
    carts: [
      c('ana2', 'ana', 'fixed', { shared: false, own: '[book]' }),
      c('ben2', 'ben · 0', 'fixed', { shared: false, own: '[]' }),
    ],
    out: OUT,
  },
  {
    title: 'Five moves, every time',
    caption:
      'Reproduce until it fails on demand, narrow with yes/no questions, make the bad write throw to get a trace, fix where the bad state starts, then rerun the reproduction.',
    phase: 5,
    shared: FROZEN,
    carts: [
      c('ana2', 'ana', 'fixed', { shared: false, own: '[book]' }),
      c('ben2', 'ben · 0', 'fixed', { shared: false, own: '[]' }),
    ],
    out: OUT,
  },
]
