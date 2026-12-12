import type { BaseStep } from '../../../components/LessonPlayer'
import type { ShadeName } from '../../../iso'

/*
 * Run in headless Edge with `node scripts/check-css.mjs formatting-contexts.html` (800 × 600 viewport; the
 * sample sets body margin to 0). Output copied verbatim. .box has font-size: 0 so its line box is exactly as
 * tall as the 20 px chips, whatever fonts the machine has.
 */
export const code = `<style>
  body { margin: 0; }
  .box { font-size: 0; }
  .float { float: left; width: 100px; height: 100px; }
  .chip { display: inline-block;
    width: 60px; height: 20px; }
  .next { height: 40px; background: tan; }
</style>
<div class="box">
  <div class="float"></div>
  <span class="chip"></span><span class="chip"></span>
</div>
<div class="next"></div>
<script>
  const $ = (s) => document.querySelector(s)
  const r = (s) => $(s).getBoundingClientRect()
  const xs = [...document.querySelectorAll('.chip')]
    .map((c) => c.offsetLeft).join(', ')
  console.log('chips x:', xs)
  console.log('box height:', r('.box').height)
  const next = () => {
    const { x, y, width } = r('.next')
    return \`x \${x}, y \${y}, width \${width}\`
  }
  console.log('next:', next())
  $('.next').style.display = 'flow-root'
  console.log('next:', next())
  $('.box').style.display = 'flow-root'
  console.log('box height:', r('.box').height)
  console.log('next:', next())
</script>`

export type PartId = 'box' | 'float' | 'chips' | 'next'

export interface Row {
  id: string
  label: string
  tone: ShadeName
}

export interface Step extends BaseStep {
  /** box's height in px (0–20 before it is a BFC, 0–100 after). */
  boxH: number
  /** next's border box in page px. */
  next: { x: number; y: number; w: number }
  boxBfc: boolean
  nextBfc: boolean
  /** Colour overrides; otherwise slate (sky for a box that is a BFC). */
  tones: Partial<Record<PartId, ShadeName>>
  /** The formatting contexts in play, left to right. */
  ctx: Row[]
}

const FLAT = { boxH: 20, next: { x: 0, y: 20, w: 800 }, boxBfc: false, nextBfc: false }
const BESIDE = { boxH: 20, next: { x: 100, y: 20, w: 700 }, boxBfc: false, nextBfc: true }
const HELD = { boxH: 100, next: { x: 0, y: 100, w: 800 }, boxBfc: true, nextBfc: true }

const ROOT: Row = { id: 'root', label: 'root · BFC', tone: 'macro' }
const IFC: Row = { id: 'ifc', label: 'box: inline', tone: 'macro' }
const NEXT: Row = { id: 'next', label: 'next · BFC', tone: 'macro' }
const BOX: Row = { id: 'box', label: 'box · BFC', tone: 'macro' }

const L1 = 'log · chips x: 100, 160'
const L2 = 'log · box height: 20'
const L3 = 'log · next: x 0, y 20, width 800'
const L4 = 'log · next: x 100, y 20, width 700'
const L5 = 'log · box height: 100'
const L6 = 'log · next: x 0, y 100, width 800'

export const steps: Step[] = [
  {
    title: 'Block boxes stack',
    caption:
      'box and next are block-level, so they take part in block flow: one under another, each as wide as its container. The root element sets up this block formatting context (BFC) for the whole page.',
    line: 9,
    ...FLAT,
    tones: {},
    ctx: [ROOT],
    out: [],
  },
  {
    title: 'Inline boxes line up',
    caption:
      'The chips are inline-level. Inside box they sit side by side in a line box, like words in a sentence. box holds only inline content, so it lays it out in an inline formatting context.',
    line: 11,
    ...FLAT,
    tones: { chips: 'stack' },
    ctx: [ROOT, { ...IFC, tone: 'stack' }],
    out: [],
  },
  {
    title: 'A float leaves the flow',
    caption:
      'float: left takes the 100 × 100 box out of normal flow and pushes it to the left edge. It no longer takes up space in block flow, but the content around it still has to make room.',
    line: 4,
    ...FLAT,
    tones: { float: 'stack' },
    ctx: [ROOT, IFC],
    out: [],
  },
  {
    title: 'Lines wrap around floats',
    caption:
      'Line boxes get shorter where a float is, so the chips start at 100 and 160 instead of 0 and 60. Inline flow always makes room for floats.',
    line: 19,
    ...FLAT,
    tones: { chips: 'micro' },
    ctx: [ROOT, IFC],
    out: [L1],
  },
  {
    title: 'The parent ignores the float',
    caption:
      'box is only 20 px tall: its height comes from its in-flow content, the one line of chips. The 100 px float is not in flow, so it hangs 80 px out of the bottom.',
    line: 20,
    ...FLAT,
    tones: { box: 'stack', float: 'webapi' },
    ctx: [ROOT, IFC],
    out: [L1, L2],
  },
  {
    title: 'Blocks ignore floats too',
    caption:
      'next starts at y 20, right under box, and its box runs the full 800 px, underneath the float. Block boxes in the same BFC do not move for floats; only their line boxes would.',
    line: 25,
    ...FLAT,
    tones: { next: 'stack', float: 'webapi' },
    ctx: [ROOT, IFC],
    out: [L1, L2, L3],
  },
  {
    title: 'flow-root on next',
    caption:
      'display: flow-root makes next establish a new BFC. The border box of a BFC root may not overlap floats from the context around it.',
    line: 26,
    ...BESIDE,
    tones: { next: 'stack', float: 'webapi' },
    ctx: [ROOT, IFC, { ...NEXT, tone: 'stack' }],
    out: [L1, L2, L3],
  },
  {
    title: 'It moves beside the float',
    caption:
      'So next narrows to sit beside the float: x 100, width 700. This is how a sidebar float and a main column live side by side without overlapping.',
    line: 27,
    ...BESIDE,
    tones: { float: 'webapi' },
    ctx: [ROOT, IFC, NEXT],
    out: [L1, L2, L3, L4],
  },
  {
    title: 'flow-root on box',
    caption:
      'Now box gets display: flow-root. Floats belong to the BFC they are in, and a BFC root grows to contain all of its floats.',
    line: 28,
    ...HELD,
    tones: { box: 'stack' },
    ctx: [ROOT, { ...BOX, tone: 'stack' }, NEXT],
    out: [L1, L2, L3, L4],
  },
  {
    title: 'The float is contained',
    caption:
      'box is 100 px tall now, the float’s full height. No clearfix, no extra element: a new BFC is the clean way to make a parent wrap its floats.',
    line: 29,
    ...HELD,
    tones: { float: 'micro' },
    ctx: [ROOT, BOX, NEXT],
    out: [L1, L2, L3, L4, L5],
  },
  {
    title: 'next is back to full width',
    caption:
      'The float now ends inside box, so nothing is beside next any more. It starts at y 100 and takes the full 800 px again.',
    line: 30,
    ...HELD,
    tones: { next: 'micro' },
    ctx: [ROOT, BOX, NEXT],
    out: [L1, L2, L3, L4, L5, L6],
  },
  {
    title: 'What a BFC does',
    caption:
      'A new BFC is a sealed layout room. It contains its floats, it does not overlap floats outside it, and its children’s margins never collapse through its edge.',
    ...HELD,
    tones: {},
    ctx: [
      { id: 'r1', label: 'holds floats', tone: 'micro' },
      { id: 'r2', label: 'avoids floats', tone: 'micro' },
      { id: 'r3', label: 'keeps margins', tone: 'micro' },
    ],
    out: [L1, L2, L3, L4, L5, L6],
  },
  {
    title: 'What makes one',
    caption:
      'display: flow-root, overflow other than visible, inline-block, floats and absolute boxes, flex and grid items, table cells, and contain: layout or paint. flow-root is the one with no side effects.',
    ...HELD,
    tones: {},
    ctx: [
      { id: 'r1', label: 'flow-root', tone: 'macro' },
      { id: 'r2', label: 'overflow', tone: 'macro' },
      { id: 'r3', label: 'flex item', tone: 'macro' },
    ],
    out: [L1, L2, L3, L4, L5, L6],
  },
]
