import type { BaseStep } from '../../../components/LessonPlayer'

/**
 * The libuv threadpool as pure data. Verified with Node 20.11 on Windows (`node threadpool.js`),
 * run several times. The order of #1–#4 changes from run to run (e.g. 2,1,4,3 or 3,1,2,4); the
 * console shows one real run's order. Real timings (timer 102–116 ms, first four 352–432 ms,
 * #5 664–732 ms) are replaced with stable approximations: ~100, ~380 and ~680 ms.
 */
export const code = `const crypto = require('node:crypto');

const start = Date.now();
const t = () => Date.now() - start;

for (let i = 1; i <= 5; i++) {
  crypto.pbkdf2('secret', 'salt', 500000, 64,
    'sha512', () => {
      console.log(\`pbkdf2 #\${i} done  \${t()} ms\`);
    });
}

setTimeout(() => {
  console.log(\`timer fired  \${t()} ms\`);
}, 100);

console.log('main thread is free');`

export type Zone = 'main' | 'timers' | 'queue' | 'pool' | 'done'

/** wait: in libuv's work queue · run: hashing on a pool thread · done: finished, callback not run yet. */
export type JobState = 'wait' | 'run' | 'done'

export interface Job {
  /** The i of pbkdf2 #i. Stable across steps, so a job glides queue → lane → done row. */
  n: number
  where: 'queue' | 'lane' | 'done'
  /** Queue slot, lane index (0–3) or done-row slot. */
  slot: number
  state: JobState
}

export interface Step extends BaseStep {
  /** What the main thread is running; undefined = idle, waiting in the loop. */
  main?: string
  /** The 100 ms timer is armed. */
  timer: boolean
  jobs: Job[]
  /** The event loop is turning: the main thread waits for timers and completions. */
  loop: boolean
  focus?: Zone[]
}

const q = (n: number, slot: number): Job => ({ n, where: 'queue', slot, state: 'wait' })
const run = (n: number, lane: number): Job => ({ n, where: 'lane', slot: lane, state: 'run' })
const fin = (n: number, lane: number): Job => ({ n, where: 'lane', slot: lane, state: 'done' })
const ready = (n: number, slot: number): Job => ({ n, where: 'done', slot, state: 'done' })

const O = [
  'main thread is free',
  'timer fired  ~100 ms',
  'pbkdf2 #1 done  ~380 ms',
  'pbkdf2 #4 done  ~380 ms',
  'pbkdf2 #2 done  ~380 ms',
  'pbkdf2 #3 done  ~380 ms',
  'pbkdf2 #5 done  ~680 ms',
]

const four = [run(1, 0), run(2, 1), run(3, 2), run(4, 3)]

export const steps: Step[] = [
  {
    title: 'A slow hash, on purpose',
    caption:
      'pbkdf2 with 500,000 rounds of SHA-512 takes a few hundred milliseconds of pure CPU. The async version never runs that on the main thread.',
    line: 1,
    main: 'script',
    timer: false,
    jobs: [],
    loop: false,
    out: [],
    focus: ['main'],
  },
  {
    title: '#1 goes to the pool',
    caption:
      'Node packs the arguments into a work request and hands it to libuv. An idle pool thread takes it at once. The main thread does not wait; it moves to the next loop turn.',
    line: 7,
    main: 'script',
    timer: false,
    jobs: [run(1, 0)],
    loop: false,
    out: [],
    focus: ['pool'],
  },
  {
    title: '#2, #3, #4 fill the pool',
    caption:
      'Three more calls, three more idle threads. The pool has four threads by default (UV_THREADPOOL_SIZE=4), so now every one of them is hashing.',
    line: 7,
    main: 'script',
    timer: false,
    jobs: four,
    loop: false,
    out: [],
    focus: ['pool'],
  },
  {
    title: '#5 has no thread',
    caption:
      'The fifth request goes into libuv’s work queue. Nothing is wrong and nothing is thrown: it simply waits until one of the four threads is free.',
    line: 7,
    main: 'script',
    timer: false,
    jobs: [...four, q(5, 0)],
    loop: false,
    out: [],
    focus: ['queue'],
  },
  {
    title: 'A timer on the main loop',
    caption: 'Timers never touch the pool. libuv keeps them on the loop itself, ready to fire on the main thread after 100 ms.',
    line: 13,
    main: 'script',
    timer: true,
    jobs: [...four, q(5, 0)],
    loop: false,
    out: [],
    focus: ['timers'],
  },
  {
    title: 'The script ends',
    caption: 'Five hashes started, and the first log still prints right away. The whole loop took well under a millisecond.',
    line: 17,
    main: 'script',
    timer: true,
    jobs: [...four, q(5, 0)],
    loop: false,
    out: [O[0]],
    focus: ['main'],
  },
  {
    title: 'Main waits, four cores work',
    caption:
      'The main thread has no JavaScript left, so it sits in the loop waiting for events. Meanwhile four pool threads keep four CPU cores busy.',
    timer: true,
    jobs: [...four, q(5, 0)],
    loop: true,
    out: [O[0]],
    focus: ['pool'],
  },
  {
    title: 'The timer fires on time',
    caption:
      'At ~100 ms the timer callback runs on the main thread. A busy pool does not block the loop: timers, sockets and other callbacks keep flowing.',
    line: 14,
    main: 'timer cb',
    timer: false,
    jobs: [...four, q(5, 0)],
    loop: false,
    out: O.slice(0, 2),
    focus: ['main', 'timers'],
  },
  {
    title: 'Four hashes finish together',
    caption:
      'Around ~380 ms all four threads finish within a few ms of each other. Which one is first changes on every run.',
    line: 8,
    timer: false,
    jobs: [fin(1, 0), fin(2, 1), fin(3, 2), fin(4, 3), q(5, 0)],
    loop: true,
    out: O.slice(0, 2),
    focus: ['pool'],
  },
  {
    title: '#5 finally gets a thread',
    caption:
      'Each finished request is handed back to the loop as a completion. The first thread to free up pulls #5 from the queue and starts hashing.',
    timer: false,
    jobs: [ready(1, 0), ready(4, 1), ready(2, 2), ready(3, 3), run(5, 0)],
    loop: true,
    out: O.slice(0, 2),
    focus: ['queue', 'pool', 'done'],
  },
  {
    title: 'Callbacks run on main',
    caption:
      'The loop runs the four callbacks on the main thread, one after another. In this run the order was 1, 4, 2, 3; run it again and it will differ.',
    line: 9,
    main: 'callbacks',
    timer: false,
    jobs: [run(5, 0)],
    loop: false,
    out: O.slice(0, 6),
    focus: ['main'],
  },
  {
    title: '#5 hashes alone',
    caption:
      '#5 only started when a thread freed up, at ~380 ms. Three threads now sit idle while it runs. Its result arrives about one job-length after the others.',
    line: 10,
    timer: false,
    jobs: [run(5, 0)],
    loop: true,
    out: O.slice(0, 6),
    focus: ['pool'],
  },
  {
    title: '#5 finishes',
    caption:
      'At ~680 ms, close to twice the time of the first four. A lone hash runs a little faster than four at once, so it is not exactly 2×.',
    line: 8,
    timer: false,
    jobs: [ready(5, 0)],
    loop: true,
    out: O.slice(0, 6),
    focus: ['done'],
  },
  {
    title: 'The last callback',
    caption: 'Its callback runs on the main thread like the others, with the same closure-captured i.',
    line: 9,
    main: 'callback',
    timer: false,
    jobs: [],
    loop: false,
    out: O,
    focus: ['main'],
  },
  {
    title: 'Nothing left: exit',
    caption:
      'No timers, no pending work, no open handles. The loop has nothing to wait for, so the process exits. Timings here are rounded; yours depend on the CPU.',
    timer: false,
    jobs: [],
    loop: false,
    out: O,
  },
]
