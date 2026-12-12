import type { BaseStep } from '../../../components/LessonPlayer'
import type { ShadeName } from '../../../iso'

/*
 * Run in headless Edge with `node scripts/check-css.mjs margin-collapse.html` (800 × 600 viewport; the sample
 * sets body margin to 0 so every y is measured from the top of the page). Output copied verbatim.
 * a is 0–40 px, so the a→b gap is b's top minus 40.
 */
export const code = `<style>
  body { margin: 0; }
  .a, .b, .kid { height: 40px; }
  .a { margin-bottom: 30px; }
  .b { margin-top: 20px; }
  .box { background: tan; }
  .kid { margin-top: 24px; }
</style>
<div class="a"></div>
<div class="b"></div>
<div class="box"><div class="kid"></div></div>
<script>
  const $ = (s) => document.querySelector(s)
  const y = (s) => $(s).getBoundingClientRect().top
  const box = $('.box')
  const gap = () => y('.b') - 40
  const pair = () =>
    \`box \${y('.box')}, kid \${y('.kid')}\`
  console.log('a→b gap:', gap())
  console.log(pair())
  box.style.paddingTop = '1px'
  console.log('padding:', pair())
  box.style.paddingTop = ''
  box.style.display = 'flow-root'
  console.log('flow-root:', pair())
  $('.b').style.marginTop = '-10px'
  console.log('a→b gap:', gap())
</script>`

/** Things drawn on the page: three boxes, the kid inside box, and three margins. */
export type PartId = 'a' | 'b' | 'box' | 'kid' | 'a-mb' | 'b-mt' | 'kid-mt'

export interface Row {
  id: string
  label: string
  tone: ShadeName
}

export interface Step extends BaseStep {
  /** b's top edge in page px (a is always 0–40). */
  bTop: number
  /** b's margin-top in px (negative after line 26). */
  bMt: number
  /** box's border edges in page px, and whether it is a new BFC. */
  box: { top: number; bottom: number; bfc: boolean }
  /** kid's top edge in page px (its 24 px margin sits just above it). */
  kidTop: number
  /** Colour overrides for this step; everything else is slate (box: sky when it is a BFC). */
  tones: Partial<Record<PartId, ShadeName>>
  /** The margin arithmetic panel, top to bottom. */
  calc: Row[]
}

const START = { bTop: 70, bMt: 20, box: { top: 134, bottom: 174, bfc: false }, kidTop: 134 }
const PAD = { bTop: 70, bMt: 20, box: { top: 110, bottom: 175, bfc: false }, kidTop: 135 }
const ROOT = { bTop: 70, bMt: 20, box: { top: 110, bottom: 174, bfc: true }, kidTop: 134 }
const NEG = { bTop: 60, bMt: -10, box: { top: 100, bottom: 164, bfc: true }, kidTop: 124 }

const L1 = 'log · a→b gap: 30'
const L2 = 'log · box 134, kid 134'
const L3 = 'log · padding: box 110, kid 135'
const L4 = 'log · flow-root: box 110, kid 134'
const L5 = 'log · a→b gap: 20'

export const steps: Step[] = [
  {
    title: 'Blocks stack, margins between',
    caption:
      'In normal block flow, a, b and box stack top to bottom. Three vertical margins are declared: a’s bottom, b’s top, and kid’s top inside box. The page runs from the back of the floor to the front.',
    line: 9,
    ...START,
    tones: {},
    calc: [
      { id: 'a-mb', label: 'a   mb 30', tone: 'neutral' },
      { id: 'b-mt', label: 'b   mt 20', tone: 'neutral' },
      { id: 'kid-mt', label: 'kid mt 24', tone: 'neutral' },
    ],
    out: [],
  },
  {
    title: 'Two margins meet',
    caption:
      'a wants 30 px below it and b wants 20 px above it. Nothing sits between the two margins: no border, no padding, no content. Margins that touch like this are called adjoining.',
    line: 5,
    ...START,
    tones: { 'a-mb': 'stack', 'b-mt': 'stack' },
    calc: [
      { id: 'a-mb', label: 'a   mb 30', tone: 'stack' },
      { id: 'b-mt', label: 'b   mt 20', tone: 'stack' },
    ],
    out: [],
  },
  {
    title: 'The larger one wins',
    caption:
      'Adjoining vertical margins collapse into one margin, as big as the largest of them. The gap is 30, not 50: b’s 20 fits inside a’s 30 and adds nothing.',
    line: 19,
    ...START,
    tones: { 'a-mb': 'micro', 'b-mt': 'webapi' },
    calc: [
      { id: 'a-mb', label: 'a   mb 30', tone: 'micro' },
      { id: 'b-mt', label: 'b   mt 20', tone: 'webapi' },
      { id: 'res', label: 'gap = max → 30', tone: 'micro' },
    ],
    out: [L1],
  },
  {
    title: 'A first child’s margin',
    caption:
      'kid is box’s first child and has margin-top: 24px. box has no border, no padding and no content above kid, so kid’s top margin touches box’s own top margin (0).',
    line: 7,
    ...START,
    tones: { 'kid-mt': 'stack' },
    calc: [
      { id: 'kid-mt', label: 'kid mt 24', tone: 'stack' },
      { id: 'box-mt', label: 'box mt 0', tone: 'neutral' },
    ],
    out: [L1],
  },
  {
    title: 'It escapes the parent',
    caption:
      'Touching margins collapse, even parent and child. The single 24 px margin ends up outside box, pushing box itself down to 134. box and kid share a top edge, and the tan background starts at 134.',
    line: 20,
    ...START,
    tones: { 'kid-mt': 'micro', box: 'stack' },
    calc: [
      { id: 'kid-mt', label: 'kid mt 24', tone: 'micro' },
      { id: 'box-mt', label: 'box mt 0', tone: 'webapi' },
      { id: 'res', label: 'box moves to 134', tone: 'micro' },
    ],
    out: [L1, L2],
  },
  {
    title: 'One pixel of padding separates them',
    caption:
      'padding-top: 1px puts something between box’s top edge and kid’s margin. They no longer touch, so they no longer collapse: box goes back up to 110 and kid’s margin stays inside it. A border does the same.',
    line: 22,
    ...PAD,
    tones: { box: 'stack', 'kid-mt': 'micro' },
    calc: [
      { id: 'pad', label: 'box pad-top 1', tone: 'stack' },
      { id: 'kid-mt', label: 'kid mt 24', tone: 'micro' },
      { id: 'res', label: 'box 110 kid 135', tone: 'micro' },
    ],
    out: [L1, L2, L3],
  },
  {
    title: 'flow-root makes a new BFC',
    caption:
      'Remove the padding and set display: flow-root instead. box now establishes a new block formatting context, and margins never collapse across a BFC’s edge: its children’s margins stay inside.',
    line: 24,
    ...ROOT,
    tones: {},
    calc: [
      { id: 'bfc', label: 'box flow-root', tone: 'stack' },
      { id: 'kid-mt', label: 'kid mt 24', tone: 'neutral' },
    ],
    out: [L1, L2, L3],
  },
  {
    title: 'Contained, with no extra pixel',
    caption:
      'box starts at 110 again and kid at exactly 134: the full 24 px sits inside box, with no padding added. overflow other than visible, flex, grid and inline-block also create a BFC.',
    line: 25,
    ...ROOT,
    tones: { 'kid-mt': 'micro' },
    calc: [
      { id: 'bfc', label: 'box flow-root', tone: 'macro' },
      { id: 'kid-mt', label: 'kid mt 24', tone: 'micro' },
      { id: 'res', label: 'box 110 kid 134', tone: 'micro' },
    ],
    out: [L1, L2, L3, L4],
  },
  {
    title: 'A negative margin',
    caption:
      'b’s margin-top becomes -10px. A negative margin pulls instead of pushing. It still adjoins a’s 30, so the two still collapse, just by a different rule.',
    line: 26,
    ...NEG,
    tones: { 'b-mt': 'stack' },
    calc: [
      { id: 'a-mb', label: 'a   mb 30', tone: 'neutral' },
      { id: 'b-mt', label: 'b   mt -10', tone: 'stack' },
    ],
    out: [L1, L2, L3, L4],
  },
  {
    title: 'Largest positive plus most negative',
    caption:
      'Collapse takes the largest positive margin and adds the most negative one: 30 + (-10) = 20. b moves up 10 px, and box and kid follow it.',
    line: 27,
    ...NEG,
    tones: { 'a-mb': 'micro', 'b-mt': 'micro' },
    calc: [
      { id: 'a-mb', label: 'a   mb 30', tone: 'micro' },
      { id: 'b-mt', label: 'b   mt -10', tone: 'micro' },
      { id: 'res', label: '30 + -10 = 20', tone: 'micro' },
    ],
    out: [L1, L2, L3, L4, L5],
  },
  {
    title: 'The whole rule',
    caption:
      'Vertical margins collapse when they touch in block flow: siblings, parent and first or last child, or an empty box’s own top and bottom. Padding, border, content or a new BFC between them stops it.',
    ...NEG,
    tones: {},
    calc: [
      { id: 'r1', label: 'max of positives', tone: 'micro' },
      { id: 'r2', label: '+ min of negatives', tone: 'micro' },
      { id: 'r3', label: 'block flow only', tone: 'macro' },
    ],
    out: [L1, L2, L3, L4, L5],
  },
]
