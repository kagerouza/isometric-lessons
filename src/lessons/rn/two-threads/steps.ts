import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with `node scripts/check-rn-lesson.mjs src/lessons/rn/two-threads`. Part 1 is a model (there is no phone, no UI
 * thread and no frame timing under Jest): one loop tick stands for one 16 ms frame. Part 2 is real: a 0 ms timer
 * starved by 30 ms of synchronous work. Output copied verbatim; identical over three runs.
 */
export const code = `// Part 1 is a model: no phone runs under Jest.
// One tick is one 16 ms frame. The UI thread draws
// every tick; JS runs one task at a time.
const busy = [3, 4, 5, 6, 7] // a heavy render
function play(driver) {
  const frames = []
  let tap = null
  for (let t = 0; t < 12; t++) {
    const jsFree = !busy.includes(t)
    if (t === 4) tap = { at: t }
    if (tap && !tap.done && jsFree) {
      tap.done = t
      console.log('tap at', tap.at, 'handled at', t)
    }
    // A JS-driven animation needs JS every frame.
    const moved = driver === 'native' || jsFree
    frames.push(moved ? '#' : '.')
  }
  console.log(driver.padEnd(6), frames.join(''))
}
play('js')
play('native')

// Part 2 is real: one thread, one task at a time.
const order = []
setTimeout(() => order.push('timer (0 ms)'), 0)
const end = Date.now() + 30
while (Date.now() < end) {} // 30 ms of sync work
order.push('sync work done')
await new Promise((r) => setTimeout(r, 5))
console.log(order.join(' → '))`

/** One plate in the scene. */
export interface Plate {
  id: string
  label: string
  /** run: running now, in flight · held: at rest · ok: skipped, reused, done, the fix · lost: blocked, wasted, refused · off: idle */
  state: 'run' | 'held' | 'ok' | 'lost' | 'off'
}

export interface Step extends BaseStep {
  left: Plate[]
  mid: Plate[]
  right: Plate[]
}

const OUT = [
  'tap at 4 handled at 8',
  'js     ###.....####',
  'tap at 4 handled at 8',
  'native ############',
  'sync work done → timer (0 ms)',
]
const upTo = (n: number) => OUT.slice(0, n)
const p = (id: string, label: string, state: Plate['state']): Plate => ({ id, label, state })

const free = p('js', 'JS: free', 'off')
const heavy = (state: Plate['state']) => p('busy', 'render 3..7', state)
const drawing = p('ui', 'drawing', 'held')
const frames = (mid: Plate['state']) => [
  p('f0', 'frames 0-2: #', 'ok'),
  p('f3', mid === 'ok' ? 'frames 3-7: #' : 'frames 3-7: .', mid),
  p('f8', 'frames 8-11: #', 'ok'),
]

export const steps: Step[] = [
  {
    title: 'Two threads',
    caption:
      'Your components run on the JS thread. Drawing and touch run on the UI thread, which wants a frame every 16 ms. The model gives each thread one row of ticks.',
    line: 2,
    left: [free],
    mid: [],
    right: [drawing],
    out: [],
  },
  {
    title: 'A heavy render',
    caption:
      'From tick 3 to tick 7 the JS thread is busy with one long render. JS runs one task at a time: nothing else of yours runs meanwhile.',
    line: 4,
    left: [heavy('lost')],
    mid: [],
    right: [drawing],
    out: [],
  },
  {
    title: 'A tap arrives at 4',
    caption:
      'The UI thread sees the finger at tick 4 straight away. But onPress is JavaScript, so the tap goes into a queue and waits for the JS thread.',
    line: 10,
    left: [heavy('lost')],
    mid: [p('tap', 'tap at 4', 'run')],
    right: [drawing],
    out: [],
  },
  {
    title: 'Handled at 8',
    caption:
      'The render ends after tick 7 and the tap runs at tick 8. Four frames late: the user felt a button that didn’t answer.',
    line: 13,
    left: [p('press', 'onPress', 'run')],
    mid: [p('tap', 'tap at 4', 'held')],
    right: [drawing],
    out: upTo(1),
  },
  {
    title: 'A JS animation stalls',
    caption:
      'An animation driven from JS needs the JS thread every frame to compute the next value. While the render runs, frames 3 to 7 don’t move: a dot is a frame that stood still.',
    line: 16,
    left: [heavy('lost')],
    mid: [p('drv', 'driver: JS', 'lost')],
    right: frames('lost'),
    out: upTo(2),
  },
  {
    title: 'A native animation keeps going',
    caption:
      'With the native driver the animation is handed to the UI thread once, then runs there. The same busy JS thread, and every frame moves.',
    line: 22,
    left: [heavy('lost')],
    mid: [p('drv', 'driver: native', 'ok')],
    right: frames('ok'),
    out: upTo(4),
  },
  {
    title: 'Real: a 0 ms timer',
    caption:
      'Part 2 runs for real. A timer is set for 0 ms, then 30 ms of synchronous work starts. The timer is due, but it can only run when the work gives the thread back.',
    line: 28,
    left: [p('sync', '30 ms sync', 'lost')],
    mid: [p('timer', 'timer: 0 ms', 'held')],
    right: [],
    out: upTo(4),
  },
  {
    title: 'Sync first, timer after',
    caption:
      'The work finishes first, every time. A 0 ms timer means “as soon as you’re free”, and the JS thread wasn’t free.',
    line: 31,
    left: [free],
    mid: [p('timer', 'timer: ran', 'ok')],
    right: [],
    out: upTo(5),
  },
  {
    title: 'Keep the JS thread free',
    caption:
      'Taps, JS animations and timers all queue behind whatever JS is doing. Split long work into pieces, move animations to the native driver, and keep renders short.',
    line: 4,
    left: [free],
    mid: [p('drv', 'driver: native', 'ok')],
    right: frames('ok'),
    out: upTo(5),
  },
]
