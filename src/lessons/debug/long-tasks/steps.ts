import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run in headless Edge, served over http://localhost (`node scripts/check-web.mjs long-tasks.html`, or
 * `node scripts/check-web-lesson.mjs src/lessons/debug/long-tasks`), three times with identical output. fmt() buckets
 * durations to 100 ms (or "under 50 ms"), so the console is stable. done() is defined by the checker; it ends the run.
 * Each measure() first waits 100 ms so its work runs in a timer task, not in the page-load task.
 */
export const code = `<script>
  // Busy-wait: holds the main thread for ms.
  function work(ms) {
    const end = performance.now() + ms
    while (performance.now() < end) {}
  }
  const pause = (ms = 0) =>
    new Promise((ok) => setTimeout(ok, ms))
  const fmt = (t) => (t < 50 ? 'under 50' :
    '~' + Math.round(t / 100) * 100) + ' ms'

  const long = []
  new PerformanceObserver((list) => {
    long.push(...list.getEntries())
  }).observe({ type: 'longtask' })

  async function measure(name, job) {
    await pause(100)
    long.length = 0
    const t = performance.now()
    let waited // a click that arrives right now
    setTimeout(() => {
      waited = performance.now() - t
    })
    await job()
    await pause(200)
    console.log(name)
    console.log(\`  long tasks: \${long.length}\`)
    for (const e of long)
      console.log(\`  task of \${fmt(e.duration)}\`)
    console.log(\`  the click waited \${fmt(waited)}\`)
  }

  async function main() {
    await measure('one block', () => work(300))
    await measure('chunks', async () => {
      for (let i = 0; i < 10; i++) {
        work(30)
        await pause()
      }
    })
    done()
  }
  main()
</script>`

export type Lane = 'block' | 'chunks'

export interface Task {
  id: string
  lane: Lane
  /** Start and end in ms on the scene's time axis (drawn to scale, small gaps between tasks). */
  from: number
  to: number
  /**
   * long: a task over 50 ms · chunk: a short task, done · run: running now · click: the click handler, handled ·
   * queued: the click, waiting for the main thread · wait: how long the click has waited.
   */
  kind: 'long' | 'chunk' | 'run' | 'click' | 'queued' | 'wait'
  label?: string
}

export interface Step extends BaseStep {
  tasks: Task[]
  focus?: Lane
  /** The click is stuck behind a long task: ring it. */
  blocked?: boolean
}

const t = (id: string, lane: Lane, from: number, to: number, kind: Task['kind'], label?: string): Task => ({
  id,
  lane,
  from,
  to,
  kind,
  label,
})

const BLOCK = [
  'log · one block',
  'log ·   long tasks: 1',
  'log ·   task of ~300 ms',
  'log ·   the click waited ~300 ms',
]
const CHUNKS = ['log · chunks', 'log ·   long tasks: 0', 'log ·   the click waited under 50 ms']

/** Chunk k of 10 on the chunks lane: 30 ms each with 2 ms gaps; the click runs between chunk 0 and chunk 1. */
const chunk = (k: number, kind: Task['kind'] = 'chunk') => {
  const from = k === 0 ? 0 : 54 + (k - 1) * 32
  return t(`c${k}`, 'chunks', from, from + 30, kind, '30')
}
const allChunks = Array.from({ length: 10 }, (_, k) => chunk(k))
const blockDone = [
  t('work', 'block', 0, 300, 'long', 'work(300) · long task'),
  t('wait', 'block', 0, 300, 'wait', 'the click waits ~300 ms'),
  t('click', 'block', 302, 322, 'click'),
]
const clickInGap = t('click2', 'chunks', 32, 52, 'click')

export const steps: Step[] = [
  {
    title: 'Ask the browser to report long tasks',
    caption:
      'A PerformanceObserver for "longtask" gets an entry for every task that keeps the main thread busy for more than 50 ms. The sample collects them in long.',
    line: 13,
    tasks: [],
    out: [],
  },
  {
    title: 'A click arrives',
    caption:
      'measure schedules a zero-delay timer that stands in for a user\u2019s click. Its handler needs the main thread, like every click, key press and frame.',
    line: 22,
    focus: 'block',
    tasks: [t('click', 'block', 0, 42, 'queued', 'click')],
    out: [],
  },
  {
    title: 'work(300) holds the main thread',
    caption:
      'The job is one function call that loops for 300 ms. It is a single task, and nothing else can run until it returns: not the click, not rendering.',
    line: 35,
    focus: 'block',
    blocked: true,
    tasks: [
      t('work', 'block', 0, 300, 'run', 'work(300)'),
      t('wait', 'block', 0, 258, 'wait', 'the click waits'),
      t('click', 'block', 258, 300, 'queued', 'click'),
    ],
    out: [],
  },
  {
    title: 'The browser reports one long task',
    caption:
      'When the task ends, the observer gets one entry of ~300 ms: the whole task, not just the part over 50 ms. The entry names the task, not the function that was slow.',
    line: 30,
    focus: 'block',
    blocked: true,
    tasks: [
      t('work', 'block', 0, 300, 'long', 'work(300) · long task'),
      t('wait', 'block', 0, 258, 'wait', 'the click waits'),
      t('click', 'block', 258, 300, 'queued', 'click'),
    ],
    out: BLOCK.slice(0, 3),
  },
  {
    title: 'The click runs 300 ms late',
    caption:
      'Only now does the click handler run. To a user the page froze for a third of a second. Interaction to Next Paint (INP) measures exactly this kind of delay.',
    line: 31,
    focus: 'block',
    tasks: blockDone,
    out: BLOCK,
  },
  {
    title: 'Same work, in 30 ms pieces',
    caption:
      'The second job does the same 300 ms of work as ten calls of 30 ms. Another click arrives at the start. The first piece runs: 30 ms is not a long task.',
    line: 38,
    focus: 'chunks',
    tasks: [...blockDone, chunk(0, 'run'), t('click2', 'chunks', 0, 42, 'queued', 'click')],
    out: BLOCK,
  },
  {
    title: 'await pause() lets the click in',
    caption:
      'await pause() ends the task and queues the next piece as a new timer. The click was queued first, so it runs in the gap, about 30 ms after it arrived.',
    line: 39,
    focus: 'chunks',
    tasks: [...blockDone, chunk(0), clickInGap, chunk(1, 'run')],
    out: BLOCK,
  },
  {
    title: 'No long tasks at all',
    caption:
      'The other pieces run one per task. The observer saw nothing over 50 ms, and the click waited under 50 ms. The main thread was never held for long.',
    line: 31,
    focus: 'chunks',
    tasks: [...blockDone, ...allChunks.slice(0, 1), clickInGap, ...allChunks.slice(1)],
    out: [...BLOCK, ...CHUNKS],
  },
  {
    title: 'Responsive, not faster',
    caption:
      'Splitting finishes the work a little later, because each yield costs a few ms. What changes is how long anything else has to wait: at most one piece.',
    tasks: [...blockDone, ...allChunks.slice(0, 1), clickInGap, ...allChunks.slice(1)],
    out: [...BLOCK, ...CHUNKS],
  },
]
