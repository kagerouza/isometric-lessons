import type { BaseStep } from '../../../components/LessonPlayer'
import type { ShadeName } from '../../../iso'

// check-css: --trace
/*
 * Run in headless Edge with `node scripts/check-css.mjs pixel-pipeline.html --trace` (800 × 600, DPR 1).
 * Output copied verbatim. The trace counts the rendering work recorded between the two marks.
 *
 * Trace counts can vary between runs, so this sample and every quiz were run at least five times and the
 * lines shown held in every run. The 2 s wait matters: with a 100–800 ms wait, about one run in five picked
 * up layout and paint events from another Edge renderer process (a 500 × 320 internal page) that loads while
 * the browser starts, and the counts changed. After 2 s that page has settled and all runs agree.
 * PrePaint ×2 and Layerize ×2 appear even when nothing changes (a run with no write between the marks gives
 * `trace · PrePaint ×2 · Layerize ×2`): they run once per frame, and the sample waits two frames.
 */
export const code = `<style>
  .box {
    width: 100px; height: 100px;
    background: teal;
  }
</style>
<div class="box"></div>
<script>
  const box = document.querySelector('.box')
  const raf = () => new Promise(requestAnimationFrame)
  onload = () => setTimeout(async () => {
    await raf(); await raf()
    performance.mark('start')
    box.style.width = '200px'
    await raf(); await raf()
    performance.mark('end')
    console.log('width:', box.offsetWidth)
    done()
  }, 2000)
</script>`

export type StageId = 'parse' | 'style' | 'layout' | 'paint' | 'composite'

export interface Step extends BaseStep {
  /** Tone of each stage pad: amber in focus, sky ran, coral layout/paint work, green skipped, slate idle. */
  stages: Record<StageId, ShadeName>
  box: { w: number; dx: number; tone: ShadeName; label: string }
}

const S = (parse: ShadeName, style: ShadeName, layout: ShadeName, paint: ShadeName, composite: ShadeName) => ({
  parse,
  style,
  layout,
  paint,
  composite,
})
const IDLE = S('neutral', 'neutral', 'neutral', 'neutral', 'neutral')
const WIDTH_RUN = S('neutral', 'macro', 'webapi', 'webapi', 'macro')
const BOX = { w: 100, dx: 0, tone: 'neutral', label: '.box' } as const
const WIDE = { w: 200, dx: 0, tone: 'neutral', label: '.box · 200px' } as const

const L1 = 'log · width: 200'
const L2 = 'trace · RecalcStyle ×1 · Layout ×1 · PrePaint ×2 · Paint ×2 · Layerize ×2'

export const steps: Step[] = [
  {
    title: 'From file to pixels',
    caption:
      'Every frame the browser shows comes out of the same pipeline: parse, style, layout, paint, composite. A change to the page re-enters it at some stage and runs everything after.',
    line: 7,
    stages: S('macro', 'macro', 'macro', 'macro', 'macro'),
    box: BOX,
    out: [],
  },
  {
    title: 'Parse',
    caption:
      'The HTML becomes the DOM and the <style> block becomes the CSSOM. This happens as the file loads. Changing a style from script later does not parse anything again.',
    line: 2,
    stages: S('stack', 'neutral', 'neutral', 'neutral', 'neutral'),
    box: BOX,
    out: [],
  },
  {
    title: 'Style',
    caption:
      'Style matches every rule against every element and works out each element’s computed values: .box gets width 100px, height 100px, background teal.',
    line: 3,
    stages: S('macro', 'stack', 'neutral', 'neutral', 'neutral'),
    box: { ...BOX, tone: 'stack' },
    out: [],
  },
  {
    title: 'Layout',
    caption:
      'Layout turns computed values into geometry: where each box goes and how big it is. .box becomes a 100 × 100 rectangle at (8, 8), inside the body’s margin.',
    line: 3,
    stages: S('macro', 'macro', 'stack', 'neutral', 'neutral'),
    box: { ...BOX, tone: 'stack' },
    out: [],
  },
  {
    title: 'Paint',
    caption:
      'Paint records the drawing commands for each box: fill this rectangle teal. It knows colours and borders and text, and it needs layout’s geometry to know where to draw.',
    line: 4,
    stages: S('macro', 'macro', 'macro', 'stack', 'neutral'),
    box: { ...BOX, tone: 'stack' },
    out: [],
  },
  {
    title: 'Composite',
    caption:
      'Painted content lives on layers. The compositor, on its own thread and the GPU, puts the layers together into the frame, moving or fading a layer without painting it again.',
    stages: S('macro', 'macro', 'macro', 'macro', 'stack'),
    box: BOX,
    out: [],
  },
  {
    title: 'Let the page settle',
    caption:
      'The script waits 2 s after load, then two frames, so no start-up work is still pending. Now the pipeline is idle: nothing will run until something changes.',
    line: 12,
    stages: IDLE,
    box: BOX,
    out: [],
  },
  {
    title: 'Mark, then change width',
    caption:
      'performance.mark(\'start\') opens the window the trace will count. Setting width invalidates .box’s style. Nothing is drawn yet: the browser just notes that work is due.',
    line: 14,
    stages: S('neutral', 'stack', 'neutral', 'neutral', 'neutral'),
    box: { ...WIDE, tone: 'stack' },
    out: [],
  },
  {
    title: 'The next frame does the work',
    caption:
      'At the next frame the browser recalculates style. A new width means new geometry, so layout runs; new geometry means new pixels, so paint runs; then the frame is composited.',
    line: 15,
    stages: WIDTH_RUN,
    box: { ...WIDE, tone: 'webapi' },
    out: [],
  },
  {
    title: 'Read it back',
    caption: 'After mark(\'end\'), offsetWidth reports 200. Layout is already up to date by then, so this read costs nothing.',
    line: 17,
    stages: WIDTH_RUN,
    box: { ...WIDE, tone: 'micro' },
    out: [L1],
  },
  {
    title: 'The trace counts the work',
    caption:
      'Between the marks: one style recalc, one Layout, two Paint events. PrePaint and Layerize run once per frame even when nothing changes, so two frames give ×2.',
    line: 18,
    stages: WIDTH_RUN,
    box: { ...WIDE, tone: 'micro' },
    out: [L1, L2],
  },
  {
    title: 'background: paint only',
    caption:
      'Change background instead and the geometry stays put: style runs, layout is skipped, paint runs. Quiz 1 runs exactly that change; its trace has Paint but no Layout.',
    stages: S('neutral', 'macro', 'micro', 'webapi', 'macro'),
    box: { ...BOX, tone: 'webapi', label: '.box tomato' },
    out: [L1, L2],
  },
  {
    title: 'transform: composite only',
    caption:
      'Move a box that already has a transform, and only the layer moves: style runs, then the compositor. No Layout, no Paint. Quiz 2 shows the trace.',
    stages: S('neutral', 'macro', 'micro', 'micro', 'stack'),
    box: { ...BOX, dx: 50, tone: 'stack', label: '.box +50px' },
    out: [L1, L2],
  },
  {
    title: 'Enter as late as you can',
    caption:
      'A change costs its own stage and every stage after it. Geometry (width, left, font-size) costs layout and paint; colour costs paint; transform and opacity can cost only compositing.',
    stages: S('neutral', 'macro', 'webapi', 'webapi', 'macro'),
    box: WIDE,
    out: [L1, L2],
  },
]
