import type { BaseStep } from '../../../components/LessonPlayer'
import type { ShadeName } from '../../../iso'

/*
 * Run in headless Edge with `node scripts/check-css.mjs containing-block.html` (800 × 600 viewport, DPR 1).
 * Output copied verbatim. body's margin is 0, so the card's border box starts at (40, 40) and its padding
 * box at (50, 50). The bar's y is measured from the top of .box, its scroll container.
 */
export const code = `<style>
  body { margin: 0; }
  .card {
    position: relative; margin: 40px;
    width: 300px; height: 100px;
    padding: 20px; border: 10px solid;
  }
  .abs { position: absolute; top: 0; left: 0; }
  .fix { position: fixed; top: 0; left: 0; }
  .box { height: 100px; overflow: auto; }
  .sec { height: 150px; margin-bottom: 300px; }
  .bar { position: sticky; top: 0; height: 20px; }
</style>
<div class="card">
  <div class="abs"></div><div class="fix"></div>
</div>
<div class="box">
  <div class="sec"><div class="bar"></div></div>
</div>
<script>
  const $ = (s) => document.querySelector(s)
  const r = (s) => $(s).getBoundingClientRect()
  const at = (s) => \`\${r(s).x},\${r(s).y}\`
  console.log('abs', at('.abs'), '· fix', at('.fix'))
  $('.card').style.transform = 'scale(1)'
  console.log('abs', at('.abs'), '· fix', at('.fix'))
  const barY = () => r('.bar').y - r('.box').y
  $('.box').scrollTop = 60
  console.log('bar', barY())
  $('.box').scrollTop = 140
  console.log('bar', barY())
</script>`

export interface Step extends BaseStep {
  /** The card's padding box is a containing block (drawn sky) or a plain box. */
  cardCb: boolean
  /** The card has transform: scale(1). */
  transform: boolean
  /** The viewport is fix's containing block right now. */
  viewportCb: boolean
  /** Tone of the absolute box; absent until it is placed. */
  abs?: ShadeName
  /** Tone of the fixed box and whether the card has captured it. */
  fix?: { tone: ShadeName; captured: boolean }
  /** The sticky demo: scrollTop of .box in px, the bar's tone, and which reference boxes are lit. */
  scroll: number
  bar: ShadeName
  scroller: boolean
  /** .sec is the box that stops the bar. */
  secBounds: boolean
}

const BASE = { cardCb: false, transform: false, viewportCb: false, scroll: 0, bar: 'neutral', scroller: false, secBounds: false } as const
const CB = { ...BASE, cardCb: true }
const PLACED = { ...CB, abs: 'neutral', fix: { tone: 'neutral', captured: true }, transform: true } as const
const STICKY = { ...PLACED, scroller: true }

const L1 = 'log · abs 50,50 · fix 0,0'
const L2 = 'log · abs 50,50 · fix 50,50'
const L3 = 'log · bar 0'
const L4 = 'log · bar -10'

export const steps: Step[] = [
  {
    title: 'A card with padding and a border',
    caption:
      'The card sits 40 px from the page corner with a 10 px border and 20 px of padding. Inside it: an absolute box and a fixed box, both asking for top: 0; left: 0.',
    line: 3,
    ...BASE,
    out: [],
  },
  {
    title: 'relative makes a containing block',
    caption:
      'position: relative leaves the card where it is, but makes it a positioned box. Positioned boxes become the containing block for absolute descendants: the box that top and left measure from.',
    line: 4,
    ...CB,
    out: [],
  },
  {
    title: 'absolute measures from the padding box',
    caption:
      'abs climbs to its nearest positioned ancestor, the card, and puts its corner at the card’s padding box: inside the 10 px border, but ignoring the 20 px padding.',
    line: 8,
    ...CB,
    abs: 'stack',
    out: [],
  },
  {
    title: 'fixed measures from the viewport',
    caption:
      'fix skips every ancestor and measures from the viewport. top: 0; left: 0 is the window’s corner, and it would stay there while the page scrolls.',
    line: 9,
    ...CB,
    viewportCb: true,
    abs: 'neutral',
    fix: { tone: 'stack', captured: false },
    out: [],
  },
  {
    title: 'Measured',
    caption: 'abs is at (50, 50): 40 px of margin plus 10 px of border. fix is at (0, 0), the viewport corner, even though it is the card’s child.',
    line: 24,
    ...CB,
    viewportCb: true,
    abs: 'micro',
    fix: { tone: 'micro', captured: false },
    out: [L1],
  },
  {
    title: 'transform captures fixed',
    caption:
      'A transform on any ancestor, even scale(1), makes that ancestor the containing block for fixed descendants too. filter, perspective, contain: paint and will-change: transform do the same. fix drops into the card.',
    line: 25,
    ...CB,
    transform: true,
    abs: 'neutral',
    fix: { tone: 'stack', captured: true },
    out: [L1],
  },
  {
    title: 'Measured again',
    caption: 'Now both boxes report (50, 50). Inside a transformed card, “fixed” no longer means fixed to the window: it scrolls with the card, like absolute.',
    line: 26,
    ...CB,
    transform: true,
    abs: 'micro',
    fix: { tone: 'micro', captured: true },
    out: [L1, L2],
  },
  {
    title: 'sticky needs a scroll container',
    caption:
      'sticky measures from the nearest ancestor that scrolls. .box is 100 px tall with overflow: auto, so it is the bar’s scroll container. The bar sits at the top of .sec, a 150 px parent.',
    line: 12,
    ...STICKY,
    bar: 'stack',
    out: [L1, L2],
  },
  {
    title: 'Scroll 60 px: the bar sticks',
    caption:
      '.sec moves up 60 px, but top: 0 holds the bar at the scroll container’s top edge instead of letting it scroll out of view.',
    line: 28,
    ...STICKY,
    scroll: 60,
    bar: 'stack',
    out: [L1, L2],
  },
  {
    title: 'Pinned at 0',
    caption: 'Measured from the top of .box, the bar is at 0: stuck to the edge of the box that scrolls, not the viewport.',
    line: 29,
    ...STICKY,
    scroll: 60,
    bar: 'micro',
    out: [L1, L2, L3],
  },
  {
    title: 'Scroll 140 px: the parent runs out',
    caption:
      'Only 10 px of .sec is still in view. A sticky box never leaves its parent, so .sec’s bottom edge pushes the 20 px bar up and out with it.',
    line: 30,
    ...STICKY,
    scroll: 140,
    bar: 'stack',
    secBounds: true,
    out: [L1, L2, L3],
  },
  {
    title: 'Pushed to −10',
    caption: 'The bar ends at .sec’s bottom, 10 px into the box, so its top is at −10. top: 0 is a wish; the parent’s edge is a wall.',
    line: 31,
    ...STICKY,
    scroll: 140,
    bar: 'micro',
    secBounds: true,
    out: [L1, L2, L3, L4],
  },
  {
    title: 'Ask who it measures from',
    caption:
      'absolute: the nearest positioned ancestor’s padding box. fixed: the viewport, unless an ancestor has transform, filter or contain. sticky: its scroll container, bounded by its parent.',
    ...STICKY,
    scroll: 140,
    secBounds: true,
    out: [L1, L2, L3, L4],
  },
]
