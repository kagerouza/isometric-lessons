import type { BaseStep } from '../../components/LessonPlayer'

/**
 * Promise.all and friends, written by hand. wait() settles on real timers with fixed delays (10, 20, 30 ms), so the
 * settle order is fixed; the output below was identical over three runs in Node 26.15.
 */

export const code = `const wait = (ms, v, bad) => new Promise((ok, no) =>
  setTimeout(() => bad ? no(Error(v)) : ok(v), ms));
const make = (list) => list.map((a) => wait(...a));
const abc = [[30, 'a'], [10, 'b'], [20, 'c']];
const bad = [[10, 'a'], [20, 'x', 1], [30, 'y', 1]];

function all(ps) {
  return new Promise((resolve, reject) => {
    const out = [];
    let left = ps.length;
    if (left === 0) return resolve(out);
    ps.forEach((p, i) => {
      Promise.resolve(p).then((v) => {
        out[i] = v;
        console.log('slot', i, '=', v);
        if (--left === 0) resolve(out);
      }, reject);
    });
  });
}
const settle = (p) => Promise.resolve(p).then(
  (value) => ({ status: 'fulfilled', value }),
  (reason) => ({ status: 'rejected', reason }));
const allSettled = (ps) =>
  Promise.all(ps.map(settle));
const race = (ps) => new Promise((ok, no) => {
  for (const p of ps) {
    Promise.resolve(p).then(ok, no);
  }
});
function any(ps) {
  return new Promise((resolve, reject) => {
    const errs = [];
    let left = ps.length;
    const fail = () =>
      reject(new AggregateError(errs, 'none'));
    if (left === 0) fail();
    ps.forEach((p, i) => {
      Promise.resolve(p).then(resolve, (e) => {
        errs[i] = e;
        if (--left === 0) fail();
      });
    });
  });
}

;(async () => {
  console.log(await all(make(abc)));
  console.log(await Promise.all(make(abc)));
  console.log(await all([]), await Promise.all([]));
  await all(make(bad))
    .catch((e) => console.log('err', e.message));
  const s = await allSettled(make(bad));
  console.log(s.map((r) => r.status));
  console.log(await race(make(abc)));
  console.log(await any(make(bad)));
  const err = await any(make(bad.slice(1)))
    .catch((e) => e);
  console.log(err.name, err.errors.map(String));
})();`

export type InState = 'pending' | 'settling' | 'ok' | 'err' | 'ignored'

/** One input promise. `slot` is its index; `placed` moves it from the inputs row into its slot. */
export interface Input {
  id: string
  slot: number
  label: string
  state: InState
  placed: boolean
}

export interface Step extends BaseStep {
  /** Name on the combinator pad. */
  mode: string
  inputs: Input[]
  result: { label: string; tone: 'neutral' | 'micro' | 'webapi' }
  /** Counter plate: left and the clock. */
  counter: string
  /** Slot of the rejection that decided the result (alert ring). */
  alert?: number
}

const inp = (id: string, slot: number, label: string, state: InState, placed = state !== 'pending' && state !== 'ignored'): Input => ({
  id,
  slot,
  label,
  state,
  placed,
})

const pending = { label: 'pending', tone: 'neutral' } as const
const ABC = 'abc'

const O1 = ['slot 1 = b']
const O2 = [...O1, 'slot 2 = c']
const O3 = [...O2, 'slot 0 = a', "[ 'a', 'b', 'c' ]"]
const O4 = [...O3, "[ 'a', 'b', 'c' ]", '[] []']
const O5 = [...O4, 'slot 0 = a', 'err x']
const O6 = [...O5, "[ 'fulfilled', 'rejected', 'rejected' ]"]
const O7 = [...O6, 'b']
const O8 = [...O7, 'a']
const O9 = [...O8, "AggregateError [ 'Error: x', 'Error: y' ]"]

export const steps: Step[] = [
  {
    title: 'all() starts with three pending promises',
    caption:
      'all returns one new promise and subscribes to every input with .then. out is an empty array and left counts the inputs still to settle: 3. Nothing has happened yet.',
    line: 48,
    mode: 'all',
    inputs: [
      inp(`${ABC}-a`, 0, 'a · 30ms', 'pending'),
      inp(`${ABC}-b`, 1, 'b · 10ms', 'pending'),
      inp(`${ABC}-c`, 2, 'c · 20ms', 'pending'),
    ],
    result: pending,
    counter: 'left 3 · t=0',
    out: [],
  },
  {
    title: 't=10: b settles first',
    caption:
      'b is the fastest. Its callback writes out[1], not out.push: the index i was captured when .then was attached, so the slot is fixed no matter who finishes first.',
    line: 14,
    mode: 'all',
    inputs: [
      inp(`${ABC}-a`, 0, 'a · 30ms', 'pending'),
      inp(`${ABC}-b`, 1, 'b', 'settling'),
      inp(`${ABC}-c`, 2, 'c · 20ms', 'pending'),
    ],
    result: pending,
    counter: 'left 2 · t=10',
    out: O1,
  },
  {
    title: 't=20: c fills slot 2',
    caption: 'c lands in slot 2. Slot 0 is still a hole in the array, and left is 1, so all keeps waiting.',
    line: 14,
    mode: 'all',
    inputs: [
      inp(`${ABC}-a`, 0, 'a · 30ms', 'pending'),
      inp(`${ABC}-b`, 1, 'b', 'ok'),
      inp(`${ABC}-c`, 2, 'c', 'settling'),
    ],
    result: pending,
    counter: 'left 1 · t=20',
    out: O2,
  },
  {
    title: 't=30: the last one resolves all',
    caption:
      'a fills slot 0 and left reaches 0, so resolve(out) runs. The array is in input order, a b c, although they settled b c a. Counting, not checking out.length, is what tells you it is full.',
    line: 16,
    mode: 'all',
    inputs: [
      inp(`${ABC}-a`, 0, 'a', 'settling'),
      inp(`${ABC}-b`, 1, 'b', 'ok'),
      inp(`${ABC}-c`, 2, 'c', 'ok'),
    ],
    result: { label: "resolved ['a','b','c']", tone: 'micro' },
    counter: 'left 0 · t=30',
    out: O3,
  },
  {
    title: 'Same as the built-in, even when empty',
    caption:
      "Promise.all prints the same array (it just doesn't log slots). With no inputs, no callback would ever count left down, so all() must resolve [] at once; the built-in does too.",
    line: 50,
    mode: 'all([])',
    inputs: [],
    result: { label: 'resolved []', tone: 'micro' },
    counter: 'left 0 · t=0',
    out: O4,
  },
  {
    title: 'First rejection wins',
    caption:
      'a fills slot 0, then x rejects at 20 and calls reject: the result is rejected with x right away. y is still running and rejects at 30, but a promise settles only once, so that call does nothing.',
    line: 52,
    mode: 'all',
    alert: 1,
    inputs: [
      inp('bad-a', 0, 'a', 'ok'),
      inp('bad-x', 1, 'x', 'err'),
      inp('bad-y', 2, 'y · 30ms', 'ignored'),
    ],
    result: { label: 'rejected: x', tone: 'webapi' },
    counter: 'left 2 · t=20',
    out: O5,
  },
  {
    title: 'allSettled never rejects',
    caption:
      'settle turns each input into a promise that always fulfils, with { status, value } or { status, reason }. all over those waits for every one: all three slots fill, failures included.',
    line: 54,
    mode: 'allSettled',
    inputs: [
      inp('set-a', 0, 'fulfilled a', 'ok'),
      inp('set-x', 1, 'rejected x', 'err'),
      inp('set-y', 2, 'rejected y', 'err'),
    ],
    result: { label: 'resolved 3 results', tone: 'micro' },
    counter: 'left 0 · t=30',
    out: O6,
  },
  {
    title: 'race: whoever settles first',
    caption:
      'race attaches the same resolve and reject to every input. b settles first, at 10 ms, and wins. a and c still finish later; nobody listens. A rejection that came first would win the same way.',
    line: 55,
    mode: 'race',
    inputs: [
      inp('race-a', 0, 'a · 30ms', 'ignored'),
      inp('race-b', 1, 'b', 'ok'),
      inp('race-c', 2, 'c · 20ms', 'ignored'),
    ],
    result: { label: 'resolved b', tone: 'micro' },
    counter: 't=10',
    out: O7,
  },
  {
    title: 'any: the first success',
    caption:
      'any is all turned inside out: the first fulfilment resolves it, and rejections are only counted. a fulfils at 10 ms; x and y reject afterwards and are ignored.',
    line: 56,
    mode: 'any',
    inputs: [
      inp('any-a', 0, 'a', 'ok'),
      inp('any-x', 1, 'x · 20ms', 'ignored'),
      inp('any-y', 2, 'y · 30ms', 'ignored'),
    ],
    result: { label: 'resolved a', tone: 'micro' },
    counter: 't=10',
    out: O8,
  },
  {
    title: 'any: every input failed',
    caption:
      'With only x and y, each rejection fills its slot in errs. When left hits 0, any rejects with an AggregateError whose errors array keeps input order, the same shape the built-in uses.',
    line: 59,
    mode: 'any',
    alert: 1,
    inputs: [inp('any2-x', 0, 'x', 'err'), inp('any2-y', 1, 'y', 'err')],
    result: { label: 'AggregateError', tone: 'webapi' },
    counter: 'left 0 · t=30',
    out: O9,
  },
]
