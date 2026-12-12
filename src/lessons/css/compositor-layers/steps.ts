import type { BaseStep } from '../../../components/LessonPlayer'

// check-css: --trace
/*
 * Run in headless Edge with `node scripts/check-css.mjs compositor-layers.html --trace` (800 × 600, default 8 px
 * body margin). Output copied verbatim. Everything between the marks is synchronous (no frame in the range), so
 * the whole trace line was identical on every run (3+ runs). The trace cannot force a paint or a composite:
 * drafts that animated left vs transform over real frames gave different Paint / Layout counts on every run, so
 * paint and layers stay in the captions as explanation, with no numbers in the console.
 */
export const code = `<style>
  .box {
    position: relative; left: 0;
    width: 80px; height: 80px; background: teal;
  }
  .fast { will-change: transform; }
</style>
<div class="box fast"></div>
<div class="box slow"></div>
<script>
  const fast = document.querySelector('.fast')
  const slow = document.querySelector('.slow')
  document.body.offsetWidth // first layout
  performance.mark('start')
  for (let x = 10; x <= 30; x += 10) {
    fast.style.transform = \`translateX(\${x}px)\`
    console.log('fast', fast.offsetLeft)
    slow.style.left = x + 'px'
    console.log('slow', slow.offsetLeft)
  }
  performance.mark('end')
</script>`

export type StageId = 'style' | 'layout' | 'paint' | 'composite'
/** run: this step's stage (amber) · forced: forced work (coral) · skip: skipped (green) · frame: runs in a frame (sky). */
export type StageState = 'idle' | 'run' | 'forced' | 'skip' | 'frame'

export type BoxId = 'fast' | 'slow'

export interface Box {
  /** How far the box is drawn from its start, in px (transform for fast, left for slow). */
  dx: number
  /** offsetLeft, the layout position the browser reports. */
  offsetLeft: number
  focus: boolean
}

export interface Step extends BaseStep {
  fast: Box
  slow: Box
  stages: Record<StageId, { state: StageState; label: string }>
  /** Show the memory note on fast's layer. */
  memory?: boolean
}

const IDLE = { state: 'idle', label: '' } as const
const PIPE_IDLE: Step['stages'] = { style: IDLE, layout: IDLE, paint: IDLE, composite: IDLE }
const TRANSFORM: Step['stages'] = {
  style: { state: 'run', label: 'style' },
  layout: { state: 'skip', label: 'skip' },
  paint: { state: 'skip', label: 'skip' },
  composite: { state: 'frame', label: 'move' },
}
const LEFT_STALE: Step['stages'] = {
  ...PIPE_IDLE,
  style: { state: 'run', label: 'stale' },
  layout: { state: 'run', label: 'stale' },
}
const forced = (n: number): Step['stages'] => ({
  ...PIPE_IDLE,
  style: { state: 'forced', label: `style` },
  layout: { state: 'forced', label: `forced ×${n}` },
})

const box = (dx: number, offsetLeft: number, focus = false): Box => ({ dx, offsetLeft, focus })
const F0 = box(0, 8)
const S0 = box(0, 8)

const L = {
  f: 'log · fast 8',
  s1: 'log · slow 18',
  s2: 'log · slow 28',
  s3: 'log · slow 38',
}
const ALL = [L.f, L.s1, L.f, L.s2, L.f, L.s3]
const TRACE = [
  'trace · RecalcStyle ×6 · Layout ×3',
  'trace · forced Layout at line 19 (top level)',
  'trace · forced Layout at line 19 (top level)',
  'trace · forced Layout at line 19 (top level)',
]

export const steps: Step[] = [
  {
    title: 'Two boxes, one promoted',
    caption:
      'Two identical boxes. will-change: transform tells the browser fast is about to move, so it gives fast its own compositor layer ahead of time: a separate painted texture.',
    line: 6,
    fast: box(0, 8, true),
    slow: S0,
    stages: PIPE_IDLE,
    out: [],
  },
  {
    title: 'Layout is clean',
    caption:
      "The warm-up read lays the page out before mark('start'). Both boxes sit at offsetLeft 8: the body’s default margin.",
    line: 13,
    fast: F0,
    slow: S0,
    stages: PIPE_IDLE,
    out: [],
  },
  {
    title: 'transform: style, then the compositor',
    caption:
      'A transform never changes the layout box, so layout has nothing to redo, and fast is already painted on its own layer. In a frame, the compositor just draws that layer 10 px further right.',
    line: 16,
    fast: box(10, 8, true),
    slow: S0,
    stages: TRANSFORM,
    out: [],
  },
  {
    title: 'offsetLeft ignores the transform',
    caption:
      'Reading offsetLeft needs fresh style, so style is recalculated, but layout is still valid: no forced layout. And it says 8. offsetLeft reports the layout box, which a transform never moves.',
    line: 17,
    fast: box(10, 8, true),
    slow: S0,
    stages: { ...PIPE_IDLE, style: { state: 'run', label: 'style' }, layout: { state: 'skip', label: 'valid' } },
    out: [L.f],
  },
  {
    title: 'left: layout is stale',
    caption:
      'left is a layout property. Moving slow 10 px changes where its box sits, so style and layout are both marked stale.',
    line: 18,
    fast: box(10, 8),
    slow: box(10, 8, true),
    stages: LEFT_STALE,
    out: [L.f],
  },
  {
    title: 'Reading slow forces layout',
    caption:
      'offsetLeft on slow needs the new position, and layout is stale, so the browser lays the page out right now. offsetLeft is 18: 8 px margin plus left: 10px.',
    line: 19,
    fast: box(10, 8),
    slow: box(10, 18, true),
    stages: forced(1),
    out: [L.f, L.s1],
  },
  {
    title: 'Two more rounds',
    caption:
      'x = 20, then 30. Each time, fast costs a style recalc and nothing else; slow costs a style recalc and a full layout. fast still reports 8, slow reports 28 and 38.',
    line: 15,
    fast: box(30, 8),
    slow: box(30, 38, true),
    stages: forced(3),
    out: ALL,
  },
  {
    title: 'The trace agrees',
    caption:
      'RecalcStyle ×6: every read needed fresh style. Layout ×3, and every forced layout comes from slow’s read at the end of the loop. fast’s three reads never forced one.',
    line: 21,
    fast: box(30, 8),
    slow: box(30, 38),
    stages: forced(3),
    out: [...ALL, ...TRACE],
  },
  {
    title: 'In a frame: paint vs composite',
    caption:
      'The trace is synchronous, so it cannot show paint. In a frame, moving slow with left re-runs layout and repaints it; fast’s layer is reused and only composited at a new offset.',
    fast: box(30, 8, true),
    slow: box(30, 38),
    stages: {
      style: { state: 'frame', label: 'style' },
      layout: { state: 'forced', label: 'left only' },
      paint: { state: 'forced', label: 'left only' },
      composite: { state: 'frame', label: 'both' },
    },
    out: [...ALL, ...TRACE],
  },
  {
    title: 'A layer costs memory',
    caption:
      'Each layer is a texture in GPU memory: about width × height × 4 bytes, so 80 × 80 × 4 ≈ 25 KB here, and megabytes for a full-screen layer. Promote what is about to move, then remove will-change.',
    line: 6,
    fast: box(30, 8, true),
    slow: box(30, 38),
    stages: PIPE_IDLE,
    memory: true,
    out: [...ALL, ...TRACE],
  },
]
