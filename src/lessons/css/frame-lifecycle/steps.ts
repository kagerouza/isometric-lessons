import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run in headless Edge with `node scripts/check-css.mjs frame-lifecycle.html` (800 × 600, default 8 px body
 * margin), ten times: the order of the seven lines was identical on every run. Output copied verbatim.
 * Real timestamps are not stable (the first frames after load came 450–700 ms apart in headless Edge), so instead
 * of printing a performance.now() delta the sample logs whether rAF 1 and rAF 2 got the same timestamp, which is
 * deterministic. The 16.7 ms frame budget in the captions is the 60 Hz figure, not a measurement.
 * Not shown as output: a top-level setTimeout(0) vs requestAnimationFrame. Headless Edge printed the timeout first
 * 10 times out of 10, but in a real tab that order depends on when the next frame is due (see the Trap).
 */
export const code = `<style>
  .box { width: 100px; height: 40px; }
</style>
<div class="box"></div>
<script>
  const box = document.querySelector('.box')
  const log = (s) => console.log(s)
  new ResizeObserver(([e]) => {
    log('resize observer ' + e.contentRect.width)
  }).observe(box)
  let t1
  requestAnimationFrame((t) => {
    t1 = t
    log('rAF 1')
    box.style.width = '200px'
    Promise.resolve().then(() => log('microtask'))
    setTimeout(() => log('timeout'), 0)
    requestAnimationFrame(() => {
      log('next frame')
      done()
    })
  })
  requestAnimationFrame((t2) => {
    log('rAF 2, same time: ' + (t2 === t1))
  })
  log('script')
</script>`

export type StageId = 'raf' | 'style' | 'layout' | 'paint' | 'composite'
/** now: running this step (amber) · done: finished in this frame (green). */
export type StageState = 'idle' | 'now' | 'done'
export type QueueId = 'tasks' | 'micro' | 'raf'

export interface Callback {
  id: string
  label: string
  /** Queued for the frame after this one (drawn slate). */
  later?: boolean
}

export interface Step extends BaseStep {
  /** What is on the call stack right now. */
  running?: Callback
  queues: Record<QueueId, Callback[]>
  stages: Record<StageId, { state: StageState; label: string }>
  box: { px: number; state: 'idle' | 'stale' | 'laid' }
}

const C = {
  script: { id: 'script', label: 'script' },
  raf1: { id: 'raf1', label: 'rAF 1' },
  raf2: { id: 'raf2', label: 'rAF 2' },
  micro: { id: 'micro', label: 'microtask' },
  timeout: { id: 'timeout', label: 'timeout' },
  next: { id: 'next', label: 'next frame', later: true },
  ro: { id: 'ro', label: 'resize observer' },
} satisfies Record<string, Callback>

const IDLE = { state: 'idle', label: '' } as const
const NO_FRAME: Step['stages'] = { raf: IDLE, style: IDLE, layout: IDLE, paint: IDLE, composite: IDLE }
const DONE = (label: string) => ({ state: 'done', label }) as const
const NOW = (label: string) => ({ state: 'now', label }) as const
const RAF_NOW: Step['stages'] = { ...NO_FRAME, raf: NOW('rAF') }
const LAID: Step['stages'] = { raf: DONE('done'), style: DONE('done'), layout: DONE('200px'), paint: IDLE, composite: IDLE }
const PAINTED: Step['stages'] = { ...LAID, paint: DONE('done'), composite: DONE('done') }
const EMPTY: Step['queues'] = { tasks: [], micro: [], raf: [] }

const O = [
  'log · script',
  'log · rAF 1',
  'log · microtask',
  'log · rAF 2, same time: true',
  'log · resize observer 200',
  'log · timeout',
  'log · next frame',
]
const out = (n: number) => O.slice(0, n)

export const steps: Step[] = [
  {
    title: 'The script is one task',
    caption:
      'The whole script runs as a single task. requestAnimationFrame runs nothing yet: it puts rAF 1 and rAF 2 on the list the browser calls at the start of the next frame.',
    line: 23,
    running: C.script,
    queues: { ...EMPTY, raf: [C.raf1, C.raf2] },
    stages: NO_FRAME,
    box: { px: 100, state: 'idle' },
    out: [],
  },
  {
    title: 'script logs first',
    caption: 'Nothing interrupts a running task, so script prints before any callback. Then the task ends and the stack is empty.',
    line: 26,
    running: C.script,
    queues: { ...EMPTY, raf: [C.raf1, C.raf2] },
    stages: NO_FRAME,
    box: { px: 100, state: 'idle' },
    out: out(1),
  },
  {
    title: 'A frame begins with rAF',
    caption:
      'When the browser decides to render a frame, its first rendering step is to run the requestAnimationFrame callbacks, in the order they were requested. rAF 1 goes first.',
    line: 14,
    running: C.raf1,
    queues: { ...EMPTY, raf: [C.raf2] },
    stages: RAF_NOW,
    box: { px: 100, state: 'idle' },
    out: out(2),
  },
  {
    title: 'A write, before layout',
    caption:
      'rAF runs before style and layout, so this width change lands in this very frame’s layout. Nothing reads it back, so nothing is forced: it waits for the frame’s own layout.',
    line: 15,
    running: C.raf1,
    queues: { ...EMPTY, raf: [C.raf2] },
    stages: RAF_NOW,
    box: { px: 200, state: 'stale' },
    out: out(2),
  },
  {
    title: 'Three more callbacks, three places',
    caption:
      'The promise reaction goes to the microtask queue, setTimeout to the task queue. A rAF requested inside rAF goes to the next frame’s list: this frame’s list is already fixed.',
    line: 18,
    running: C.raf1,
    queues: { tasks: [C.timeout], micro: [C.micro], raf: [C.raf2, C.next] },
    stages: RAF_NOW,
    box: { px: 200, state: 'stale' },
    out: out(2),
  },
  {
    title: 'Microtasks run after each callback',
    caption:
      'rAF 1 returns and the stack is empty, so the microtask queue drains right away, before rAF 2. Every callback, rAF or not, is followed by a microtask checkpoint.',
    line: 16,
    running: C.micro,
    queues: { tasks: [C.timeout], micro: [], raf: [C.raf2, C.next] },
    stages: RAF_NOW,
    box: { px: 200, state: 'stale' },
    out: out(3),
  },
  {
    title: 'rAF 2: same frame, same time',
    caption:
      'Every callback in one frame receives the same timestamp: the frame’s start time, not the moment it was called. So rAF 2 sees exactly t1, even though rAF 1 has already run.',
    line: 24,
    running: C.raf2,
    queues: { tasks: [C.timeout], micro: [], raf: [C.next] },
    stages: RAF_NOW,
    box: { px: 200, state: 'stale' },
    out: out(4),
  },
  {
    title: 'Style, then layout',
    caption:
      'With the rAF list done, the browser recalculates style and runs layout once, for every change made since the last frame. The box is laid out at 200 px.',
    queues: { tasks: [C.timeout], micro: [], raf: [C.next] },
    stages: { ...LAID, layout: NOW('200px') },
    box: { px: 200, state: 'laid' },
    out: out(4),
  },
  {
    title: 'Observers see the new layout',
    caption:
      'ResizeObserver callbacks run after layout and before paint. That is why it reports 200: the width written in rAF 1, already laid out, and not yet on screen.',
    line: 9,
    running: C.ro,
    queues: { tasks: [C.timeout], micro: [], raf: [C.next] },
    stages: LAID,
    box: { px: 200, state: 'laid' },
    out: out(5),
  },
  {
    title: 'Paint and composite',
    caption:
      'Then paint records the pixels and the compositor puts the layers on screen. At 60 Hz all of this, your callbacks included, has to fit in about 16.7 ms.',
    queues: { tasks: [C.timeout], micro: [], raf: [C.next] },
    stages: { ...PAINTED, composite: NOW('now') },
    box: { px: 200, state: 'laid' },
    out: out(5),
  },
  {
    title: 'The timer waited for the frame',
    caption:
      'setTimeout(0) was queued during rAF 1, but a timer is a task, and a task never runs in the middle of rendering. It runs after this frame, long before the next one.',
    line: 17,
    running: C.timeout,
    queues: { tasks: [], micro: [], raf: [C.next] },
    stages: PAINTED,
    box: { px: 200, state: 'laid' },
    out: out(6),
  },
  {
    title: 'The next frame',
    caption:
      'The rAF requested inside rAF 1 runs only now, at the start of the following frame. A rAF that keeps requesting itself runs exactly once per frame: the basis of every JS animation loop.',
    line: 19,
    running: { ...C.next, later: false },
    queues: EMPTY,
    stages: { ...NO_FRAME, raf: NOW('rAF') },
    box: { px: 200, state: 'laid' },
    out: out(7),
  },
  {
    title: 'Where your code belongs',
    caption:
      'Visual writes go in requestAnimationFrame, before style and layout. Layout reads are free in ResizeObserver or the next rAF. Long work in any callback delays the whole frame.',
    queues: EMPTY,
    stages: PAINTED,
    box: { px: 200, state: 'laid' },
    out: out(7),
  },
]
