import type { BaseStep } from '../../components/LessonPlayer'

/**
 * One AbortController, one signal, two kinds of listener: an 'abort' event handler
 * (fakeFetch) and a polling check (work). Timer gaps are wide so the order is stable.
 * Verified in Node 20, 12 runs out of 12:
 *   tick 1 · tick 2 · fetch: AbortError · work: AbortError
 */

export const code = `const ac = new AbortController();
const { signal } = ac;

function fakeFetch(url) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => resolve(url), 1000);
    signal.addEventListener('abort', () => {
      clearTimeout(t);
      reject(signal.reason);
    }, { once: true });
  });
}

async function work() {
  for (let i = 1; ; i++) {
    await new Promise((r) => setTimeout(r, 100));
    signal.throwIfAborted();
    console.log('tick', i);
  }
}

fakeFetch('/user').catch((e) => console.log('fetch:', e.name));
work().catch((e) => console.log('work:', e.name));
setTimeout(() => ac.abort(), 250);`

export type Zone = 'ctrl' | 'signal' | 'timers' | 'fetch' | 'work'

export interface Timer {
  id: string
  label: string
  /** Fixed row on the timers pad: 0 fetch, 1 work, 2 abort. */
  slot: 0 | 1 | 2
}

export interface Step extends BaseStep {
  aborting: boolean
  aborted: boolean
  listeners: { id: string; label: string }[]
  timers: Timer[]
  fetch?: { label: string; state: 'pending' | 'rejected' }
  work?: { label: string; state: 'waiting' | 'running' | 'rejected' }
  clock: string
  focus?: Zone[]
  arrow?: { from: Zone; to: Zone }
}

const fetchTimer: Timer = { id: 'fetch', label: 'fetch 1000', slot: 0 }
const tick = (n: number): Timer => ({ id: `tick-${n}`, label: 'tick 100', slot: 1 })
const abortTimer: Timer = { id: 'abort', label: 'abort 250', slot: 2 }
const fetchListener = { id: 'fetch-l', label: 'fetch cleanup' }

const pendingFetch = { label: 'pending', state: 'pending' } as const
const waiting = { label: 'awaiting 100', state: 'waiting' } as const
const T = ['tick 1', 'tick 2']

export const steps: Step[] = [
  {
    title: 'One controller, one signal',
    caption:
      'The controller is the side that cancels; its signal is the side you hand out. Code that receives the signal can watch it but cannot abort it.',
    line: 2,
    aborting: false,
    aborted: false,
    listeners: [],
    timers: [],
    clock: 't = 0ms',
    out: [],
    focus: ['ctrl', 'signal'],
    arrow: { from: 'ctrl', to: 'signal' },
  },
  {
    title: 'fakeFetch subscribes',
    caption:
      "fakeFetch starts a 1000 ms timer as its fake network request, then adds an 'abort' listener to the signal that knows how to undo it.",
    line: 7,
    aborting: false,
    aborted: false,
    listeners: [fetchListener],
    timers: [fetchTimer],
    fetch: pendingFetch,
    clock: 't = 0ms',
    out: [],
    focus: ['fetch', 'signal'],
    arrow: { from: 'fetch', to: 'signal' },
  },
  {
    title: 'work() checks instead of listening',
    caption: 'work() registers nothing. It runs to its first await and sleeps 100 ms; it will look at the signal each time it wakes.',
    line: 16,
    aborting: false,
    aborted: false,
    listeners: [fetchListener],
    timers: [fetchTimer, tick(1)],
    fetch: pendingFetch,
    work: waiting,
    clock: 't = 0ms',
    out: [],
    focus: ['work', 'timers'],
    arrow: { from: 'work', to: 'timers' },
  },
  {
    title: 'The abort is scheduled',
    caption: 'The last line asks the host to call ac.abort() after 250 ms. Three timers are pending and the script ends.',
    line: 24,
    aborting: false,
    aborted: false,
    listeners: [fetchListener],
    timers: [fetchTimer, tick(1), abortTimer],
    fetch: pendingFetch,
    work: waiting,
    clock: 't = 0ms',
    out: [],
    focus: ['timers'],
  },
  {
    title: 't = 100: tick 1',
    caption: 'work() wakes. signal.throwIfAborted() does nothing while aborted is false, so it prints tick 1 and sleeps again.',
    line: 18,
    aborting: false,
    aborted: false,
    listeners: [fetchListener],
    timers: [fetchTimer, tick(2), abortTimer],
    fetch: pendingFetch,
    work: { label: 'tick 1', state: 'running' },
    clock: 't = 100ms',
    out: T.slice(0, 1),
    focus: ['work'],
  },
  {
    title: 't = 200: tick 2',
    caption: 'Same again. Polling is cheap, but work() only notices an abort at these check points, never in between.',
    line: 18,
    aborting: false,
    aborted: false,
    listeners: [fetchListener],
    timers: [fetchTimer, tick(3), abortTimer],
    fetch: pendingFetch,
    work: { label: 'tick 2', state: 'running' },
    clock: 't = 200ms',
    out: T,
    focus: ['work'],
  },
  {
    title: 't = 250: ac.abort()',
    caption:
      "abort() flips signal.aborted to true and sets signal.reason to a DOMException named 'AbortError'. Then it dispatches the 'abort' event.",
    line: 24,
    aborting: true,
    aborted: true,
    listeners: [fetchListener],
    timers: [fetchTimer, tick(3)],
    fetch: pendingFetch,
    work: waiting,
    clock: 't = 250ms',
    out: T,
    focus: ['ctrl', 'signal'],
    arrow: { from: 'ctrl', to: 'signal' },
  },
  {
    title: 'The listener runs inside abort()',
    caption:
      "Listeners run synchronously, during the abort() call. fakeFetch's listener clears its timer and rejects with signal.reason. { once: true } removes it afterwards.",
    line: 9,
    aborting: true,
    aborted: true,
    listeners: [],
    timers: [tick(3)],
    fetch: { label: 'AbortError', state: 'rejected' },
    work: waiting,
    clock: 't = 250ms',
    out: T,
    focus: ['signal', 'fetch'],
    arrow: { from: 'signal', to: 'fetch' },
  },
  {
    title: 'fetch: AbortError',
    caption: "The rejection reaches .catch in a microtask. e.name is 'AbortError', which is how callers tell a cancel apart from a real failure.",
    line: 22,
    aborting: false,
    aborted: true,
    listeners: [],
    timers: [tick(3)],
    fetch: { label: 'AbortError', state: 'rejected' },
    work: waiting,
    clock: 't = 250ms',
    out: [...T, 'fetch: AbortError'],
    focus: ['fetch'],
  },
  {
    title: 't = 300: work() finds out',
    caption:
      'work() was asleep during the abort. When its timer fires it reaches throwIfAborted(), which now throws signal.reason, and the loop ends.',
    line: 17,
    aborting: false,
    aborted: true,
    listeners: [],
    timers: [],
    fetch: { label: 'AbortError', state: 'rejected' },
    work: { label: 'AbortError', state: 'rejected' },
    clock: 't = 300ms',
    out: [...T, 'fetch: AbortError'],
    focus: ['work', 'signal'],
    arrow: { from: 'signal', to: 'work' },
  },
  {
    title: 'work: AbortError',
    caption: "The throw rejects work()'s promise and its .catch prints the same error name. Polling reacted 50 ms later than the listener did.",
    line: 23,
    aborting: false,
    aborted: true,
    listeners: [],
    timers: [],
    fetch: { label: 'AbortError', state: 'rejected' },
    work: { label: 'AbortError', state: 'rejected' },
    clock: 't = 300ms',
    out: [...T, 'fetch: AbortError', 'work: AbortError'],
    focus: ['work'],
  },
  {
    title: 'Done',
    caption:
      'No timers, no listeners, nothing pending: the process can exit. One abort() stopped two different kinds of work, and each one cleaned up after itself.',
    aborting: false,
    aborted: true,
    listeners: [],
    timers: [],
    fetch: { label: 'AbortError', state: 'rejected' },
    work: { label: 'AbortError', state: 'rejected' },
    clock: 't = 300ms',
    out: [...T, 'fetch: AbortError', 'work: AbortError'],
  },
]
