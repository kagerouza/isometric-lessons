import type { BaseStep } from '../../../components/LessonPlayer'

// check-css: --trace
/*
 * Run in headless Edge with `node scripts/check-css.mjs layout-thrashing.html --trace` (800 × 600, default 8 px
 * body margin). Output copied verbatim. Everything between the marks is synchronous (no frame inside the range),
 * so the whole trace line was identical on every run (6 runs). An earlier draft that waited two frames before
 * mark('end') gave Layout ×4, ×5 or ×6 from run to run, so the sample ends with one read instead.
 * The warm-up read on line 9 lays the page out before mark('start'), so the page's first layout is not counted.
 */
export const code = `<style>
  .bar { height: 20px; background: tomato; }
</style>
<div class="bar"></div>
<div class="bar"></div>
<div class="bar"></div>
<script>
  const bars = document.querySelectorAll('.bar')
  document.body.offsetWidth // first layout
  performance.mark('start')
  // interleaved: write, read, write, read…
  for (const bar of bars) {
    bar.style.width = '100px'
    console.log('read', bar.offsetWidth)
  }
  // batched: every read first, then every write
  const ws = [...bars].map((b) => b.offsetWidth)
  bars.forEach((b, i) => {
    b.style.width = ws[i] * 2 + 'px'
  })
  // one read after all the writes
  console.log('batched', bars[2].offsetWidth)
  performance.mark('end')
</script>`
export type StageId = 'style' | 'layout' | 'paint' | 'composite'

/** idle: nothing to do · dirty: marked stale, not run yet · forced: run now by a read · frame: run in the frame. */
export type StageState = 'idle' | 'dirty' | 'forced' | 'frame'

/** idle · write: width just set (layout now stale) · read: served from a clean layout · forced: the read forced layout. */
export type BarState = 'idle' | 'write' | 'read' | 'forced'

export interface Bar {
  /** CSS width in px (784 is the full content width). */
  px: number
  state: BarState
}

export interface Step extends BaseStep {
  bars: [Bar, Bar, Bar]
  stages: Record<StageId, { state: StageState; label: string }>
  /** Forced layouts so far, one label per read that forced one. */
  forced: string[]
}

const IDLE = { state: 'idle', label: '' } as const
const PIPE_IDLE: Step['stages'] = { style: IDLE, layout: IDLE, paint: IDLE, composite: IDLE }
const DIRTY: Step['stages'] = { ...PIPE_IDLE, style: { state: 'dirty', label: 'stale' }, layout: { state: 'dirty', label: 'stale' } }
const forcedPipe = (n: number): Step['stages'] => ({
  ...PIPE_IDLE,
  style: { state: 'forced', label: `style ×${n}` },
  layout: { state: 'forced', label: `forced ×${n}` },
})

const b = (px: number, state: BarState = 'idle'): Bar => ({ px, state })
const FULL = b(784)

const R = 'log · read 100'
const BATCHED = 'log · batched 200'
const TRACE = [
  'trace · RecalcStyle ×4 · Layout ×4',
  'trace · forced Layout at line 14 (top level)',
  'trace · forced Layout at line 14 (top level)',
  'trace · forced Layout at line 14 (top level)',
  'trace · forced Layout at line 22 (top level)',
]
const F3 = ['read 1', 'read 2', 'read 3']

export const steps: Step[] = [
  {
    title: 'Three bars, laid out once',
    caption:
      "Three full-width bars. Reading document.body.offsetWidth before the measurement starts makes the browser lay the page out once, so layout is clean when mark('start') runs.",
    line: 9,
    bars: [FULL, FULL, FULL],
    stages: PIPE_IDLE,
    forced: [],
    out: [],
  },
  {
    title: 'A write only marks layout stale',
    caption:
      'Setting style.width lays nothing out. The browser flags style and layout as stale and carries on, planning to update them once, just before the next paint.',
    line: 13,
    bars: [b(100, 'write'), FULL, FULL],
    stages: DIRTY,
    forced: [],
    out: [],
  },
  {
    title: 'The read cannot wait',
    caption:
      'offsetWidth must return the real width now, and the layout it has is stale. So the browser recalculates style and runs layout synchronously, in the middle of your script. That is a forced layout.',
    line: 14,
    bars: [b(100, 'forced'), FULL, FULL],
    stages: forcedPipe(1),
    forced: F3.slice(0, 1),
    out: [R],
  },
  {
    title: 'Write, read, again',
    caption:
      'The second bar: the write makes layout stale again, and the read right after it forces a second full layout. The work from the first one is already out of date.',
    line: 14,
    bars: [b(100, 'idle'), b(100, 'forced'), FULL],
    stages: forcedPipe(2),
    forced: F3.slice(0, 2),
    out: [R, R],
  },
  {
    title: 'Three reads, three layouts',
    caption:
      'Same again for the third bar. Each write–read pair costs one layout, so the loop is O(n) layouts. With 300 rows it would be 300 layouts in one task: that is layout thrashing.',
    line: 14,
    bars: [b(100), b(100), b(100, 'forced')],
    stages: forcedPipe(3),
    forced: F3,
    out: [R, R, R],
  },
  {
    title: 'Reads first: layout is clean',
    caption:
      'The batched version reads all three widths first. Nothing was written since the last forced layout, so every answer comes straight from the layout that already exists. No new work.',
    line: 17,
    bars: [b(100, 'read'), b(100, 'read'), b(100, 'read')],
    stages: { ...PIPE_IDLE, layout: { state: 'idle', label: 'clean' } },
    forced: F3,
    out: [R, R, R],
  },
  {
    title: 'Then every write',
    caption:
      'Three writes in a row. Each one marks layout stale, but stale is a flag, not a counter: three writes cost no more than one, as long as nothing reads in between.',
    line: 19,
    bars: [b(200, 'write'), b(200, 'write'), b(200, 'write')],
    stages: DIRTY,
    forced: F3,
    out: [R, R, R],
  },
  {
    title: 'One read after all the writes',
    caption:
      'Now a read on purpose. Layout is stale, so this read forces one layout, and that single layout covers all three batched writes at once. bars[2] is 200 px wide.',
    line: 22,
    bars: [b(200, 'forced'), b(200, 'forced'), b(200, 'forced')],
    stages: forcedPipe(4),
    forced: [...F3, 'batch'],
    out: [R, R, R, BATCHED],
  },
  {
    title: 'The trace counts it',
    caption:
      'Layout ×4: three forced by the reads inside the loop, one forced by the read after the batch. The batched reads at the top forced nothing.',
    line: 23,
    bars: [b(200), b(200), b(200)],
    stages: forcedPipe(4),
    forced: [...F3, 'batch'],
    out: [R, R, R, BATCHED, ...TRACE],
  },
  {
    title: 'Read everything, then write',
    caption:
      'Without that last read nobody waits: the next frame runs style, layout, paint and composite once for every batched write. Put reads before writes; across components, put writes in requestAnimationFrame.',
    bars: [b(200), b(200), b(200)],
    stages: {
      style: { state: 'frame', label: 'style' },
      layout: { state: 'frame', label: 'layout' },
      paint: { state: 'frame', label: 'paint' },
      composite: { state: 'frame', label: 'composite' },
    },
    forced: [...F3, 'batch'],
    out: [R, R, R, BATCHED, ...TRACE],
  },
]
