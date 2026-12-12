import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run in headless Edge with `node scripts/check-css.mjs box-model.html` (800 × 600 viewport, the default
 * 8 px body margin). Output copied verbatim, including the two leading spaces of the indented lines.
 */
export const code = `<style>
  .box {
    width: 200px; padding: 20px;
    border: 5px solid; margin: 10px;
  }
  .bb { box-sizing: border-box; }
</style>
<div class="box">content-box</div>
<div class="box bb">border-box</div>
<script>
  const boxes = document.querySelectorAll('.box')
  for (const el of boxes) {
    console.log(el.className)
    console.log('  css width',
      getComputedStyle(el).width)
    console.log('  offsetWidth', el.offsetWidth)
    console.log('  clientWidth', el.clientWidth)
    console.log('  rect width',
      el.getBoundingClientRect().width)
  }
</script>`

export type BoxId = 'a' | 'b'
export type Layer = 'border' | 'padding' | 'content'
export type MeasureId = 'css' | 'offset' | 'client' | 'rect'

export interface BoxState {
  /** Layers declared so far (content is always there). */
  padding: boolean
  border: boolean
  margin: boolean
  borderBox: boolean
}

/** The span on the floor in front of a box: what width or a measurement reaches. */
export interface Bar {
  label: string
  edge: Layer
}

export interface Step extends BaseStep {
  a: BoxState
  b: BoxState
  bars: Partial<Record<BoxId, Bar>>
  /** Measurements logged so far, per box, in order. */
  logged: Record<BoxId, MeasureId[]>
  /** The measurement this step logs. */
  now?: { box: BoxId; id: MeasureId }
  /** The box this step's declaration is about. */
  focus?: BoxId
}

export const VALUES: Record<BoxId, Record<MeasureId, string>> = {
  a: { css: 'css width 200px', offset: 'offsetWidth 250', client: 'clientWidth 240', rect: 'rect width 250' },
  b: { css: 'css width 200px', offset: 'offsetWidth 200', client: 'clientWidth 190', rect: 'rect width 200' },
}

const C0: BoxState = { padding: false, border: false, margin: false, borderBox: false }
const C1 = { ...C0, padding: true }
const C2 = { ...C1, border: true }
const C3 = { ...C2, margin: true }
const BB = { ...C3, borderBox: true }

const W_A: Bar = { label: 'width 200px', edge: 'content' }
const W_B: Bar = { label: 'width 200px', edge: 'border' }
const NONE = { a: [], b: [] }
const A_ALL: MeasureId[] = ['css', 'offset', 'client', 'rect']

const OA = ['log · box', 'log ·   css width 200px', 'log ·   offsetWidth 250', 'log ·   clientWidth 240', 'log ·   rect width 250']
const OB = ['log · box bb', 'log ·   css width 200px', 'log ·   offsetWidth 200', 'log ·   clientWidth 190', 'log ·   rect width 200']

export const steps: Step[] = [
  {
    title: 'width sizes the content',
    caption:
      'Two boxes, both 200px wide. By default box-sizing is content-box, so width: 200px is the width of the content area alone, where the text goes.',
    line: 3,
    a: C0,
    b: C0,
    bars: { a: W_A, b: W_A },
    logged: NONE,
    focus: 'a',
    out: [],
  },
  {
    title: 'Padding goes outside it',
    caption:
      'padding: 20px is added around the content, on both sides. The content stays 200px, so each box is now 240px wide from padding edge to padding edge.',
    line: 3,
    a: C1,
    b: C1,
    bars: { a: W_A, b: W_A },
    logged: NONE,
    out: [],
  },
  {
    title: 'Border goes outside that',
    caption: 'border: 5px adds another 5px on each side: 5 + 20 + 200 + 20 + 5 = 250px. Nothing has touched the 200.',
    line: 4,
    a: C2,
    b: C2,
    bars: { a: W_A, b: W_A },
    logged: NONE,
    out: [],
  },
  {
    title: 'Margin is outside the box',
    caption:
      'margin: 10px is space around the border, not part of the box. No width measurement includes it; it only pushes neighbours away.',
    line: 4,
    a: C3,
    b: C3,
    bars: { a: W_A, b: W_A },
    logged: NONE,
    out: [],
  },
  {
    title: 'border-box moves where width stops',
    caption:
      'box-sizing: border-box makes width the width of the border box. The 200px now includes padding and border, and the content shrinks to what is left: 200 − 50 = 150px.',
    line: 6,
    a: C3,
    b: BB,
    bars: { a: W_A, b: W_B },
    logged: NONE,
    focus: 'b',
    out: [],
  },
  {
    title: 'getComputedStyle: 200px',
    caption:
      'For the content-box, getComputedStyle reports width as 200px: the content width, exactly what was declared.',
    line: 15,
    a: C3,
    b: BB,
    bars: { a: { label: VALUES.a.css, edge: 'content' }, b: W_B },
    logged: { a: ['css'], b: [] },
    now: { box: 'a', id: 'css' },
    out: OA.slice(0, 2),
  },
  {
    title: 'offsetWidth: the border box',
    caption: 'offsetWidth measures from border edge to border edge: 250. It is an integer, rounded from the layout size.',
    line: 16,
    a: C3,
    b: BB,
    bars: { a: { label: VALUES.a.offset, edge: 'border' }, b: W_B },
    logged: { a: ['css', 'offset'], b: [] },
    now: { box: 'a', id: 'offset' },
    out: OA.slice(0, 3),
  },
  {
    title: 'clientWidth: the padding box',
    caption:
      'clientWidth leaves out the border (and a scrollbar, if there is one): 240, padding edge to padding edge. It is the room inside the border.',
    line: 17,
    a: C3,
    b: BB,
    bars: { a: { label: VALUES.a.client, edge: 'padding' }, b: W_B },
    logged: { a: ['css', 'offset', 'client'], b: [] },
    now: { box: 'a', id: 'client' },
    out: OA.slice(0, 4),
  },
  {
    title: 'getBoundingClientRect: what you see',
    caption:
      'The rect is the border box too, 250, but as drawn on screen: after transforms, and not rounded. Without a transform it matches offsetWidth.',
    line: 19,
    a: C3,
    b: BB,
    bars: { a: { label: VALUES.a.rect, edge: 'border' }, b: W_B },
    logged: { a: A_ALL, b: [] },
    now: { box: 'a', id: 'rect' },
    out: OA,
  },
  {
    title: 'border-box still reports 200px',
    caption:
      'getComputedStyle gives the second box 200px as well, not 150px. It reports width in the terms box-sizing gives it, which here is the border box.',
    line: 15,
    a: C3,
    b: BB,
    bars: { b: { label: VALUES.b.css, edge: 'border' } },
    logged: { a: A_ALL, b: ['css'] },
    now: { box: 'b', id: 'css' },
    out: [...OA, ...OB.slice(0, 2)],
  },
  {
    title: 'The rest shrink with it',
    caption:
      'offsetWidth and the rect are the declared 200. clientWidth drops the two 5px borders: 190. The measurements never changed meaning; the box did.',
    line: 17,
    a: C3,
    b: BB,
    bars: { b: { label: VALUES.b.client, edge: 'padding' } },
    logged: { a: A_ALL, b: A_ALL },
    now: { box: 'b', id: 'client' },
    out: [...OA, ...OB],
  },
  {
    title: 'Each number has an edge',
    caption:
      'offsetWidth and the rect stop at the border edge, clientWidth at the padding edge. width stops at the content edge or the border edge, and box-sizing picks which.',
    a: C3,
    b: BB,
    bars: { a: W_A, b: W_B },
    logged: { a: A_ALL, b: A_ALL },
    out: [...OA, ...OB],
  },
]
