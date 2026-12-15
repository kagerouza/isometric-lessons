import type { BaseStep } from '../../components/LessonPlayer'

/**
 * Debounce and throttle on a fake clock: setTimeout is replaced by a queue that advance() drains in time order,
 * so the output is the same on every run (checked three times in Node 20). Time runs along +x in the scene.
 */

export const code = `// A fake clock: timers fire only in advance().
let now = 0, q = [];
const setTimeout = (fn, ms) => {
  const t = { at: now + ms, fn };
  q.push(t);
  return t;
};
const clearTimeout = (t) => {
  q = q.filter((x) => x !== t);
};
function advance(to) {
  for (let t; (t = q.filter((x) => x.at <= to)
    .sort((a, b) => a.at - b.at)[0]); ) {
    clearTimeout(t); now = t.at; t.fn();
  }
  now = to;
}

function debounce(fn, ms) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    const run = () => fn.apply(this, args);
    timer = setTimeout(run, ms);
  };
}
function throttle(fn, ms) {
  let last = -Infinity;
  return function (...args) {
    if (now - last < ms) return; // dropped
    last = now;
    fn.apply(this, args);
  };
}

const log = (who, x) =>
  console.log(\`t=\${now}\`, who, x);
const d = debounce((x) => log('debounce', x), 100);
const t = throttle((x) => log('throttle', x), 100);
const burst = [[0, 'a'], [30, 'b'], [60, 'c'],
  [90, 'd'], [200, 'e']];
for (const [at, x] of burst) {
  advance(at); d(x); t(x);
}
advance(1000);`

/** A call as one lane saw it: waiting on a timer, run, or dropped. */
export interface Mark {
  id: string
  /** ms on the fake clock where the block sits. */
  t: number
  label: string
  kind: 'pending' | 'fired' | 'dropped'
}

export interface Window {
  from: number
  to: number
  label: string
}

export interface Step extends BaseStep {
  now: number
  /** Events that have arrived; `fresh` is the one arriving this step. */
  events: { id: string; t: number; fresh?: boolean }[]
  deb: Mark[]
  thr: Mark[]
  /** Debounce: the timer waiting to run the last call. */
  debWin?: Window
  /** Throttle: the window in which calls are dropped. */
  thrWin?: Window
  focus?: 'deb' | 'thr'
}

const ev = (...ids: string[]) => {
  const at: Record<string, number> = { a: 0, b: 30, c: 60, d: 90, e: 200 }
  return ids.map((id) => ({ id, t: at[id] }))
}
const drop = (id: string, t: number): Mark => ({ id, t, label: id, kind: 'dropped' })
const wait = (id: string, t: number): Mark => ({ id, t, label: id, kind: 'pending' })
const fire = (id: string, t: number): Mark => ({ id, t, label: id, kind: 'fired' })
const fresh = (list: { id: string; t: number }[]) => list.map((e, i) => (i === list.length - 1 ? { ...e, fresh: true } : e))

const O1 = ['t=0 throttle a']
const O2 = [...O1, 't=190 debounce d']
const O3 = [...O2, 't=200 throttle e']
const O4 = [...O3, 't=300 debounce e']

export const steps: Step[] = [
  {
    title: 'A clock you move by hand',
    caption:
      'setTimeout is replaced by a list of { at, fn }. Nothing fires until advance(to) runs every timer due by then, in time order. The same code on real timers behaves the same, only not on demand.',
    line: 3,
    now: 0,
    events: [],
    deb: [],
    thr: [],
    out: [],
  },
  {
    title: 'debounce: wait for a quiet gap',
    caption:
      'Every call cancels the pending timer and starts a new one. fn runs only when ms pass with no new call, with the last call\'s this and arguments. Calls before it are dropped.',
    line: 22,
    now: 0,
    events: [],
    deb: [],
    thr: [],
    focus: 'deb',
    out: [],
  },
  {
    title: 'throttle: at most once per window',
    caption:
      'The first call runs at once and opens a window of ms. Calls inside the window are dropped. This one is leading-edge only: nothing runs when the window closes.',
    line: 30,
    now: 0,
    events: [],
    deb: [],
    thr: [],
    focus: 'thr',
    out: [],
  },
  {
    title: 't=0: event a',
    caption:
      'throttle has no open window, so a runs right away and the window closes until 100. debounce runs nothing yet: it sets a timer for t=100 and waits.',
    line: 43,
    now: 0,
    events: fresh(ev('a')),
    deb: [wait('a', 0)],
    thr: [fire('a', 0)],
    debWin: { from: 0, to: 100, label: 'runs at 100' },
    thrWin: { from: 0, to: 100, label: 'closed to 100' },
    out: O1,
  },
  {
    title: 't=30: event b',
    caption:
      "debounce clears a's timer, so a will never run, and starts a new one for 130. throttle's window is still closed: b is dropped.",
    line: 43,
    now: 30,
    events: fresh(ev('a', 'b')),
    deb: [drop('a', 0), wait('b', 30)],
    thr: [fire('a', 0), drop('b', 30)],
    debWin: { from: 30, to: 130, label: 'runs at 130' },
    thrWin: { from: 0, to: 100, label: 'closed to 100' },
    out: O1,
  },
  {
    title: 't=60 and t=90: c and d',
    caption:
      'The same again, twice. debounce keeps pushing its timer back, now to 190. throttle drops c and d. Four events so far, one call.',
    line: 43,
    now: 90,
    events: fresh(ev('a', 'b', 'c', 'd')),
    deb: [drop('a', 0), drop('b', 30), drop('c', 60), wait('d', 90)],
    thr: [fire('a', 0), drop('b', 30), drop('c', 60), drop('d', 90)],
    debWin: { from: 90, to: 190, label: 'runs at 190' },
    thrWin: { from: 0, to: 100, label: 'closed to 100' },
    out: O1,
  },
  {
    title: 't=190: the quiet gap is over',
    caption:
      "advance(200) finds d's timer due at 190, sets now to 190 and runs it. debounce finally calls fn, with d: the last event of the burst, 100 ms after it.",
    line: 14,
    now: 190,
    events: ev('a', 'b', 'c', 'd'),
    deb: [drop('a', 0), drop('b', 30), drop('c', 60), fire('d', 190)],
    thr: [fire('a', 0), drop('b', 30), drop('c', 60), drop('d', 90)],
    focus: 'deb',
    out: O2,
  },
  {
    title: 't=200: event e',
    caption:
      "throttle's window closed at 100, so e runs at once and a new window opens. debounce starts a fresh timer for 300.",
    line: 43,
    now: 200,
    events: fresh(ev('a', 'b', 'c', 'd', 'e')),
    deb: [drop('a', 0), drop('b', 30), drop('c', 60), fire('d', 190), wait('e', 200)],
    thr: [fire('a', 0), drop('b', 30), drop('c', 60), drop('d', 90), fire('e', 200)],
    debWin: { from: 200, to: 300, label: 'runs at 300' },
    thrWin: { from: 200, to: 300, label: 'closed to 300' },
    out: O3,
  },
  {
    title: 't=300: the last timer',
    caption:
      'advance(1000) runs the one timer left. A debounced call always lands ms after the last event, so it is late by design. Without that final advance, e would never run.',
    line: 45,
    now: 300,
    events: ev('a', 'b', 'c', 'd', 'e'),
    deb: [drop('a', 0), drop('b', 30), drop('c', 60), fire('d', 190), fire('e', 300)],
    thr: [fire('a', 0), drop('b', 30), drop('c', 60), drop('d', 90), fire('e', 200)],
    focus: 'deb',
    out: O4,
  },
  {
    title: 'Same burst, different calls',
    caption:
      'Five events, two calls each. debounce ran the last of each burst (trailing edge), late. throttle ran the first (leading edge), at once, and lost the last: d never reached it.',
    now: 300,
    events: ev('a', 'b', 'c', 'd', 'e'),
    deb: [drop('a', 0), drop('b', 30), drop('c', 60), fire('d', 190), fire('e', 300)],
    thr: [fire('a', 0), drop('b', 30), drop('c', 60), drop('d', 90), fire('e', 200)],
    out: O4,
  },
]
