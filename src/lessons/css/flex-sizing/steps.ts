import type { BaseStep } from '../../../components/LessonPlayer'
import type { ShadeName } from '../../../iso'

/*
 * Run in headless Edge with `node scripts/check-css.mjs flex-sizing.html` (800 × 600 viewport). Output copied
 * verbatim. The items are empty and the chip is a fixed-width inline-block, so no width depends on fonts.
 */
export const code = `<style>
  .row { display: flex; width: 600px; }
  .row > div { height: 40px; }
  .a { flex: 1 1 200px; }
  .b { flex: 1 1 100px; }
  .c { flex: 2 1 100px; }
  .chip { display: inline-block; width: 180px; }
</style>
<div class="row">
  <div class="a"></div>
  <div class="b"></div>
  <div class="c"></div>
</div>
<script>
  const row = document.querySelector('.row')
  const a = document.querySelector('.a')
  const widths = () => [...row.children]
    .map((el) => el.offsetWidth).join(' ')
  console.log('600:', widths())
  row.style.width = '300px'
  console.log('300:', widths())
  a.innerHTML = '<span class="chip"></span>'
  console.log('chip:', widths())
  a.style.minWidth = '0'
  console.log('min-width 0:', widths())
</script>`

export type ItemId = 'a' | 'b' | 'c'

export interface Item {
  id: ItemId
  /** Width in px. */
  w: number
  label: string
  tone: ShadeName
}

export interface Row {
  id: string
  label: string
  tone: ShadeName
}

export interface Step extends BaseStep {
  /** The flex container's width in px. */
  width: number
  /** Each item at its flex-basis, laid end to end. */
  basis: Item[]
  /** Free space after the bases (px), drawn green at the end of the basis row. */
  free?: number
  /** Each item's final width, once computed. */
  final?: Item[]
  /** The 180 px chip inside a. */
  chip: boolean
  /** One plate per item: the arithmetic for that item. */
  math: Row[]
  /** The line under the arithmetic. */
  sum?: Row
}

const it = (id: ItemId, w: number, label: string, tone: ShadeName = 'neutral'): Item => ({ id, w, label, tone })

const BASIS = [it('a', 200, 'a 200'), it('b', 100, 'b 100'), it('c', 100, 'c 100')]
const BASIS_ON = BASIS.map((i) => ({ ...i, tone: 'stack' as const }))
const BASIS_MIN = [it('a', 200, 'a 200 · min 180', 'stack'), it('b', 100, 'b 100'), it('c', 100, 'c 100')]

const GROWN = [it('a', 250, 'a 250', 'micro'), it('b', 150, 'b 150', 'micro'), it('c', 200, 'c 200', 'micro')]
const SHRUNK = [it('a', 150, 'a 150', 'micro'), it('b', 75, 'b 75', 'micro'), it('c', 75, 'c 75', 'micro')]
const FLOORED = [it('a', 180, 'a 180', 'stack'), it('b', 60, '60', 'micro'), it('c', 60, '60', 'micro')]

const FLEX: Row[] = [
  { id: 'a', label: 'a  1 1 200px', tone: 'neutral' },
  { id: 'b', label: 'b  1 1 100px', tone: 'neutral' },
  { id: 'c', label: 'c  2 1 100px', tone: 'neutral' },
]
const SHRINK_MATH: Row[] = [
  { id: 'a', label: 'a 200−50=150', tone: 'neutral' },
  { id: 'b', label: 'b 100−25=75', tone: 'neutral' },
  { id: 'c', label: 'c 100−25=75', tone: 'neutral' },
]

const L1 = 'log · 600: 250 150 200'
const L2 = 'log · 300: 150 75 75'
const L3 = 'log · chip: 180 60 60'
const L4 = 'log · min-width 0: 150 75 75'

export const steps: Step[] = [
  {
    title: 'flex: grow shrink basis',
    caption:
      'Each item gets three numbers: flex-grow, flex-shrink, flex-basis. a is 1 1 200px, b is 1 1 100px, c is 2 1 100px. The container is 600 px wide.',
    line: 4,
    width: 600,
    basis: BASIS,
    chip: false,
    math: FLEX.map((r) => ({ ...r, tone: 'stack' })),
    out: [],
  },
  {
    title: 'Start from flex-basis',
    caption:
      'Every item starts at its flex-basis, its hypothetical size before any flexing: 200 + 100 + 100 = 400 px, laid end to end along the main axis.',
    line: 5,
    width: 600,
    basis: BASIS_ON,
    chip: false,
    math: FLEX,
    sum: { id: 'sum', label: 'bases: 200 + 100 + 100 = 400', tone: 'neutral' },
    out: [],
  },
  {
    title: '200 px of free space',
    caption:
      'The container is 600 px and the bases take 400, so 200 px is left over. Positive free space means the items grow; flex-shrink plays no part.',
    line: 2,
    width: 600,
    basis: BASIS,
    free: 200,
    chip: false,
    math: FLEX,
    sum: { id: 'sum', label: 'free: 600 − 400 = +200', tone: 'micro' },
    out: [],
  },
  {
    title: 'Shared out by flex-grow',
    caption:
      'Grow factors 1 : 1 : 2 add up to 4, so each share is 200 / 4 = 50 px. a gets 50, b 50, c 100. The bases differ, so the final widths are not in a 1 : 1 : 2 ratio.',
    line: 19,
    width: 600,
    basis: BASIS,
    free: 200,
    final: GROWN,
    chip: false,
    math: [
      { id: 'a', label: 'a 200+50=250', tone: 'neutral' },
      { id: 'b', label: 'b 100+50=150', tone: 'neutral' },
      { id: 'c', label: 'c 100+100=200', tone: 'neutral' },
    ],
    sum: { id: 'sum', label: '200 ÷ (1+1+2) = 50 per grow', tone: 'micro' },
    out: [L1],
  },
  {
    title: 'Now the row is too narrow',
    caption:
      'At 300 px the same 400 px of bases overflow by 100. Negative free space means the items shrink, and flex-grow plays no part, so c’s 2 no longer matters.',
    line: 20,
    width: 300,
    basis: BASIS,
    chip: false,
    math: [
      { id: 'a', label: 'a 1 × 200', tone: 'stack' },
      { id: 'b', label: 'b 1 × 100', tone: 'stack' },
      { id: 'c', label: 'c 1 × 100', tone: 'stack' },
    ],
    sum: { id: 'sum', label: 'overflow: 400 − 300 = 100', tone: 'webapi' },
    out: [L1],
  },
  {
    title: 'Shrink is weighted by size',
    caption:
      'Each item gives up its share of the 100 px in proportion to flex-shrink × flex-basis: 200, 100, 100 out of 400. a loses 50, b and c lose 25 each. Big items shrink more.',
    line: 21,
    width: 300,
    basis: BASIS,
    final: SHRUNK,
    chip: false,
    math: SHRINK_MATH,
    sum: { id: 'sum', label: '100 × 200/400 = 50 off a', tone: 'webapi' },
    out: [L1, L2],
  },
  {
    title: 'Content goes into a',
    caption:
      'a gets a 180 px inline-block. A flex item’s min-width defaults to auto, which works out to its min-content width: a can no longer be narrower than 180.',
    line: 22,
    width: 300,
    basis: BASIS_MIN,
    final: SHRUNK.map((i) => (i.id === 'a' ? { ...i, tone: 'webapi' as const } : i)),
    chip: true,
    math: [
      { id: 'a', label: 'a min 180', tone: 'stack' },
      { id: 'b', label: 'b min 0', tone: 'neutral' },
      { id: 'c', label: 'c min 0', tone: 'neutral' },
    ],
    sum: { id: 'sum', label: 'a’s 150 is below its 180 floor', tone: 'webapi' },
    out: [L1, L2],
  },
  {
    title: 'The floor stops the shrink',
    caption:
      'a is frozen at 180 and the shrink runs again for the others: 300 − 180 leaves 120 for b and c, whose 200 px of bases overflow by 80. Equal weights, so each loses 40.',
    line: 23,
    width: 300,
    basis: BASIS_MIN,
    final: FLOORED,
    chip: true,
    math: [
      { id: 'a', label: 'a frozen 180', tone: 'stack' },
      { id: 'b', label: 'b 100−40=60', tone: 'neutral' },
      { id: 'c', label: 'c 100−40=60', tone: 'neutral' },
    ],
    sum: { id: 'sum', label: 'left: 300 − 180 = 120 for b, c', tone: 'micro' },
    out: [L1, L2, L3],
  },
  {
    title: 'min-width: 0 removes the floor',
    caption:
      'With min-width: 0, a shrinks like an empty item again: 150 75 75. The chip now overflows a. This is the fix when a long word or a pre block refuses to let a flex item shrink.',
    line: 25,
    width: 300,
    basis: BASIS,
    final: SHRUNK,
    chip: true,
    math: SHRINK_MATH,
    sum: { id: 'sum', label: 'min-width: 0 → no floor', tone: 'micro' },
    out: [L1, L2, L3, L4],
  },
  {
    title: 'The order of work',
    caption:
      'Lay out the bases, measure the free space, grow or shrink by weight, then clamp anything that broke its min or max and share the rest again. The console shows only the last answer.',
    width: 300,
    basis: BASIS,
    final: SHRUNK,
    chip: true,
    math: [
      { id: 'a', label: '1 bases', tone: 'neutral' },
      { id: 'b', label: '2 grow / shrink', tone: 'neutral' },
      { id: 'c', label: '3 clamp, repeat', tone: 'neutral' },
    ],
    out: [L1, L2, L3, L4],
  },
]
